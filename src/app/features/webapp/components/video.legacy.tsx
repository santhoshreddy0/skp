"use client";

/**
 * LEGACY — Full-screen video resume recorder replaced by ScreeningPreflightLiveShell
 * (ScreeningHubModal + LiteVideoResumeSession) and /video-resume/hub?openScreening=1.
 * Not imported by the app; kept for reference / diff archaeology only.
 */

import React, { useState, useEffect, useRef, memo } from "react";
import { motion } from "framer-motion";
// import { useRouter } from "next/navigation"; // Available for future navigation needs
import Button from "../../../../components/ui/Button";
import { Icon } from "../../../../components/ui/Icon";
import {
  RecordCircleIcon,
  VideoRecordIcon,
} from "../../../../components/ui/NavIcons";
import Link from "next/link";
import { useAuth } from "@app/lib/hooks/useAuth";
import { useUserProfile } from "@app/lib/hooks/useUserProfile";
import { videoResumeAPI, WSMessage } from "@app/lib/api/endpoints/videoResume";
import { ONBOARDING_WORKSPACE_SESSION_STORAGE_KEY } from "@app/lib/api/endpoints/talentIntake";
import { readScreeningRequestIdFromStorage } from "@app/lib/screening/screening-storage";
import { useS3StreamingUpload } from "@app/lib/hooks/useS3StreamingUpload";
import {
  useVoiceSession,
  VoiceTranscript,
} from "@app/lib/hooks/useVoiceSession";

// ── Temporary diagnostic flag (set false to disable) ───────────────────
const TRACE_SESSION_START = false;

// TODO: replace hardcoded screening_id with a real value from the screening invite flow
const INTERVIEW_MODE = "screening" as const;
// const SCREENING_ID = "44444444-4444-4444-4444-444444444401";
// Hardcoded test UUID was a hazard if this legacy component were ever
// imported again — kept commented for archaeology. The active flow now
// reads the real sr_id from screening-storage at recording time.

type InputMode = "video" | "audio";
type RecordingState = "idle" | "countdown" | "recording" | "paused" | "stopped";
type FlowStage = "selection" | "recording" | "generating" | "confirmation";

interface ChatMessage {
  id: string;
  sender: "ai" | "user";
  content: string;
  timestamp: Date;
}

interface VideoResumeProps {
  isOpen: boolean;
  onClose: () => void;
  /** Used when `readScreeningRequestIdFromStorage()` is empty (e.g. `/legacy-video-resume` without a screening invite). */
  screeningRequestIdFallback?: string;
}

interface SessionPolicy {
  session_limit_seconds: number;
  wrapup_warning_seconds: number;
}

// Isolated video display component - uses direct stream prop
const VideoDisplay = memo(
  ({ stream }: { stream: MediaStream | null }) => {
    const localVideoRef = useRef<HTMLVideoElement>(null);

    useEffect(() => {
      const video = localVideoRef.current;
      if (video && stream) {
        console.log(
          "[Video] Setting srcObject, stream id:",
          stream.id,
          "active:",
          stream.active,
        );
        console.log(
          "[Video] Stream tracks:",
          stream.getTracks().map((t) => ({
            kind: t.kind,
            enabled: t.enabled,
            readyState: t.readyState,
          })),
        );
        video.srcObject = stream;
        // autoPlay attribute handles playback - no need to call play() manually
      }

      // Don't clear srcObject on cleanup - this causes the black screen
    }, [stream]);

    // Check if stream is still active
    if (!stream) {
      console.log("[Video] No stream provided");
      return (
        <div className="w-full h-full bg-gray-800 flex items-center justify-center">
          <span className="text-white">Loading camera...</span>
        </div>
      );
    }

    // Check if stream tracks are still active
    const videoTrack = stream.getVideoTracks()[0];
    if (videoTrack && videoTrack.readyState === "ended") {
      console.log("[Video] Video track has ended!");
      return (
        <div className="w-full h-full bg-gray-800 flex items-center justify-center">
          <span className="text-white">Camera disconnected</span>
        </div>
      );
    }

    return (
      <video
        ref={localVideoRef}
        autoPlay
        muted
        playsInline
        className="w-full h-full object-cover"
        style={{ transform: "scaleX(-1)" }}
      />
    );
  },
  (prevProps, nextProps) => {
    // Only re-render if stream identity changes
    return prevProps.stream === nextProps.stream;
  },
);

VideoDisplay.displayName = "VideoDisplay";

const VideoResume: React.FC<VideoResumeProps> = ({
  isOpen,
  onClose,
  screeningRequestIdFallback,
}) => {
  const { user } = useAuth();
  const { profile } = useUserProfile();
  const effectiveUserId = user?.user_id;
  const displayName = profile?.full_name || user?.full_name || "";
  const firstName = displayName.split(" ")[0] || "";
  const [inputMode, setInputMode] = useState<InputMode>("video");
  const modeString = inputMode; // "video" | "audio"
  const [recordingState, setRecordingState] = useState<RecordingState>("idle");
  const [flowStage, setFlowStage] = useState<FlowStage>("selection");
  const [recordingTime, setRecordingTime] = useState(0);
  const [countdownValue, setCountdownValue] = useState(3);
  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(
    null,
  );
  const audioRecorderRef = useRef<MediaRecorder | null>(null);
  const [wsConnection, setWsConnection] = useState<WebSocket | null>(null);
  const wsConnectionRef = useRef<WebSocket | null>(null);
  const [, setSessionId] = useState<string | null>(null);
  const [pendingSessionDetails, setPendingSessionDetails] = useState<{
    sessionId: string;
    wsUrl: string;
  } | null>(null);
  const [, setWsError] = useState<string | null>(null);
  const [showMicPermissionPopup, setShowMicPermissionPopup] =
    useState<boolean>(false);
  const {
    initiate,
    pushChunk,
    finalize,
    reset,
    uploadProgress,
    uploadError: _uploadError,
  } = useS3StreamingUpload();
  const [, setFullTranscript] = useState<string>("");
  const [skillSummary, setSkillSummary] = useState<
    React.ReactNode[] | string | null
  >(null);
  const [isSaving, setIsSaving] = useState(false);
  const [sessionPolicy, setSessionPolicy] = useState<SessionPolicy | null>(
    null,
  );
  const voiceSession = useVoiceSession();
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [, setCurrentQuestionId] = useState<string | null>(null);
  // Track which user message ID corresponds to which question_id
  const questionToUserMessageIdRef = useRef<Map<string, string>>(new Map());

  // Smooth transcript animation: target text per question_id, revealed word-by-word
  const transcriptTargetRef = useRef<Map<string, string>>(new Map());
  const transcriptRevealRef = useRef<NodeJS.Timeout | null>(null);

  // Flags for preventing audio frame sending and tracking session closure
  const isPausedRef = useRef<boolean>(false);
  const isClosingRef = useRef<boolean>(false);
  const sessionIdRef = useRef<string | null>(null);

  // Diagnostic trace (temporary)
  const traceFirstAudioIn = useRef(false);

  // TTS (Text-to-Speech) refs
  const recordingStateRef = useRef<RecordingState>("idle");
  const isTTSSpeakingRef = useRef<boolean>(false);
  const ttsUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const countdownRef = useRef<NodeJS.Timeout | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  // Countdown effect
  useEffect(() => {
    if (recordingState === "countdown") {
      if (countdownValue > 0) {
        countdownRef.current = setTimeout(() => {
          setCountdownValue((prev) => prev - 1);
        }, 1000);
      } else {
        // Countdown finished, start actual recording
        startActualRecording();
      }
    }

    return () => {
      if (countdownRef.current) {
        clearTimeout(countdownRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recordingState, countdownValue]);

  // Keep recordingStateRef in sync for TTS callbacks (avoids stale closures)
  useEffect(() => {
    recordingStateRef.current = recordingState;
  }, [recordingState]);

  // Recording timer effect
  useEffect(() => {
    if (recordingState === "recording") {
      intervalRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [recordingState]);

  // Backend controls timing - removed frontend 4s auto-stop timer
  // useEffect(() => {
  //   if (recordingState === "recording" && inputMode !== "text") {
  //     const autoStopTimer = setTimeout(() => {
  //       console.log("[Recording] Auto-stopping after 4 second");
  //       setRecordingState("stopped");
  //       setFlowStage("generating");
  //     }, 4000); // 4 second
  //
  //     return () => clearTimeout(autoStopTimer);
  //   }
  // }, [recordingState, inputMode]);

  // ── Voice agent: AI speech transcript → chat messages ─────────────────
  // AI transcripts come from the voice provider via voice_agent.transcript.
  // User transcripts come from Deepgram via transcript.live (existing handler).
  useEffect(() => {
    voiceSession.onTranscript.current = (t: VoiceTranscript) => {
      if (t.role === "ai") {
        if (t.isFinal) {
          // Replace streaming placeholder with final text
          setChatMessages((prev) => {
            const streamingId = "voice-ai-streaming";
            const withoutStreaming = prev.filter((m) => m.id !== streamingId);
            return [
              ...withoutStreaming,
              {
                id: `voice-ai-${Date.now()}`,
                sender: "ai" as const,
                content: t.text,
                timestamp: new Date(),
              },
            ];
          });
        } else {
          // Streaming delta — update or create placeholder
          setChatMessages((prev) => {
            const streamingId = "voice-ai-streaming";
            const idx = prev.findIndex((m) => m.id === streamingId);
            if (idx !== -1) {
              const updated = [...prev];
              updated[idx] = {
                ...updated[idx]!,
                content: updated[idx]!.content + t.text,
              };
              return updated;
            }
            return [
              ...prev,
              {
                id: streamingId,
                sender: "ai" as const,
                content: t.text,
                timestamp: new Date(),
              },
            ];
          });
        }
      }
      // User transcripts handled by Deepgram via transcript.live — not here
    };
  }, [voiceSession]);

  // ── Voice agent: session end callback ────────────────────────────────
  useEffect(() => {
    voiceSession.onSessionEnd.current = () => {
      setRecordingState("stopped");
      setFlowStage("generating");
    };
  }, [voiceSession]);

  // Auto-scroll chat - scroll to latest message when chatMessages changes
  // This handles both new messages AND content updates (live transcripts)
  useEffect(() => {
    if (
      chatScrollRef.current &&
      (recordingState === "recording" || recordingState === "paused") &&
      chatMessages.length > 0
    ) {
      // Minimal delay to ensure DOM is updated
      const timer = setTimeout(() => {
        if (chatScrollRef.current) {
          const container = chatScrollRef.current;
          const messages = container.querySelectorAll("[data-chat-message]");
          const lastMessage = messages[messages.length - 1] as HTMLElement;

          if (lastMessage) {
            const containerRect = container.getBoundingClientRect();
            const messageRect = lastMessage.getBoundingClientRect();

            // Check if the bottom of the message is below the container's visible area
            const messageBottom = messageRect.bottom;
            const containerBottom = containerRect.bottom;

            if (messageBottom > containerBottom) {
              // Only scroll the amount needed to show the full message
              const scrollAmount = messageBottom - containerBottom + 8; // 8px padding
              container.scrollTo({
                top: container.scrollTop + scrollAmount,
                behavior: "smooth",
              });
            }
          }
        }
      }, 100); // Minimal 100ms delay to ensure DOM is updated

      return () => clearTimeout(timer);
    }
  }, [chatMessages, recordingState]);

  // Smooth transcript reveal: chase the target text word-by-word
  useEffect(() => {
    // Flush helper: snap all bubbles to their final target text instantly
    const flushTargets = () => {
      const targets = transcriptTargetRef.current;
      if (targets.size === 0) return;
      setChatMessages((prev) => {
        let updated = prev;
        for (const [qId, targetText] of targets.entries()) {
          const msgId = questionToUserMessageIdRef.current.get(qId);
          if (!msgId) continue;
          const idx = updated.findIndex((m) => m.id === msgId);
          if (idx === -1) continue;
          if (updated[idx]!.content !== targetText) {
            if (updated === prev) updated = [...prev];
            updated[idx] = { ...updated[idx]!, content: targetText };
          }
        }
        return updated;
      });
    };

    if (recordingState !== "recording" && recordingState !== "paused") {
      if (transcriptRevealRef.current) {
        clearInterval(transcriptRevealRef.current);
        transcriptRevealRef.current = null;
      }
      // Flush any unrevealed words so nothing is lost on session end
      flushTargets();
      return;
    }

    // Run every 80ms — reveals 2 words per tick (~25 words/sec max throughput).
    // Deepgram finals arrive at ~3-5 words/sec so the reveal never falls behind.
    transcriptRevealRef.current = setInterval(() => {
      const targets = transcriptTargetRef.current;
      if (targets.size === 0) return;

      setChatMessages((prev) => {
        let updated = prev;
        let didUpdate = false;
        for (const [qId, targetText] of targets.entries()) {
          const msgId = questionToUserMessageIdRef.current.get(qId);
          if (!msgId) continue;
          const idx = updated.findIndex((m) => m.id === msgId);
          if (idx === -1) continue;

          const current = updated[idx]!.content;

          // Placeholder → show first 2 words
          if (current === "Listening..." || current === "...") {
            const words = targetText.split(" ");
            const reveal = words.slice(0, 2).join(" ");
            if (updated === prev) updated = [...prev];
            updated[idx] = { ...updated[idx]!, content: reveal };
            didUpdate = true;
            continue;
          }

          // Already caught up
          if (current === targetText) continue;

          // Reveal next 2 words
          const targetWords = targetText.split(" ");
          const currentWords = current.split(" ");
          const remaining = targetWords.length - currentWords.length;

          if (remaining <= 0) {
            // Target changed (Deepgram correction) — snap to it
            if (updated === prev) updated = [...prev];
            updated[idx] = { ...updated[idx]!, content: targetText };
            didUpdate = true;
            continue;
          }

          const newWords = targetWords.slice(
            0,
            currentWords.length + Math.min(2, remaining),
          );
          if (updated === prev) updated = [...prev];
          updated[idx] = { ...updated[idx]!, content: newWords.join(" ") };
          didUpdate = true;
        }
        return didUpdate ? updated : prev;
      });
    }, 80);

    return () => {
      if (transcriptRevealRef.current) {
        clearInterval(transcriptRevealRef.current);
        transcriptRevealRef.current = null;
      }
    };
  }, [recordingState]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // Cancel any ongoing TTS and reset refs
  const cancelTTS = () => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    isTTSSpeakingRef.current = false;
    ttsUtteranceRef.current = null;
  };

  const handleModeSelect = async (mode: InputMode) => {
    // Clear all previous session data for new session isolation
    setChatMessages([]);
    setCurrentQuestionId(null);
    questionToUserMessageIdRef.current.clear();
    setFullTranscript("");
    setSkillSummary(null);
    voiceSession.stop();
    setSessionPolicy(null);
    reset();
    setRecordingState("idle");
    setRecordingTime(0);
    setPendingSessionDetails(null);
    // Cancel any ongoing TTS
    cancelTTS();
    // Reset closing/pause flags so audio frames are not blocked
    isClosingRef.current = false;
    isPausedRef.current = false;
    transcriptTargetRef.current.clear();

    setInputMode(mode);
    setWsError(null);

    try {
      if (!effectiveUserId) {
        setWsError("User not authenticated");
        return;
      }

      // Request permissions NOW (on mode select) so the user sees a live preview
      // before they hit Start Recording. The stream is NOT recorded at this stage.
      try {
        if (mode === "video") {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: {
              width: { ideal: 1280 },
              height: { ideal: 720 },
              frameRate: { ideal: 24 },
            },
            audio: true,
          });
          mediaStreamRef.current = stream;
          setMediaStream(stream);
        } else if (mode === "audio") {
          const stream = await navigator.mediaDevices.getUserMedia({
            audio: true,
          });
          // Stop immediately — we only needed to trigger the permission prompt.
          // The actual stream is acquired fresh in startActualRecording.
          stream.getTracks().forEach((track) => track.stop());
        }
      } catch (permError) {
        const isDenied =
          permError instanceof DOMException &&
          (permError.name === "NotAllowedError" ||
            permError.name === "PermissionDismissed");
        if (isDenied) {
          console.warn(`[${mode}] Permission denied or dismissed by user.`);
        } else {
          console.error(`[${mode}] Media access failed:`, permError);
        }
        setShowMicPermissionPopup(true);
        return;
      }

      // Create session — identity comes from Firebase token, not the body.
      // workspace_session_id is read from sessionStorage so the backend can
      // link the VR session to the active talent_onboarding row (see
      // backend-api/app/controllers/video_resume.py:656).
      const workspaceSessionId =
        typeof window !== "undefined"
          ? sessionStorage
              .getItem(ONBOARDING_WORKSPACE_SESSION_STORAGE_KEY)
              ?.trim() || null
          : null;
      // Prefer real sr_id from screening invite flow; optional fallback for
      // standalone legacy route (see `legacy-video-resume/page.tsx`).
      const screeningIdFromStorage =
        readScreeningRequestIdFromStorage()?.trim() ||
        screeningRequestIdFallback?.trim() ||
        "";
      const sessionResponse = await videoResumeAPI.createSession(
        mode,
        INTERVIEW_MODE,
        screeningIdFromStorage,
        workspaceSessionId,
      );
      const createdSessionId = sessionResponse.session_id;
      setSessionId(createdSessionId);
      sessionIdRef.current = createdSessionId;
      setSessionPolicy(sessionResponse.policy);

      const wsUrl = videoResumeAPI.buildVoiceAgentWsUrl(
        createdSessionId,
        sessionResponse.ticket_id,
      );

      // Store session details for later connection (on Start Recording)
      setPendingSessionDetails({ sessionId: createdSessionId, wsUrl });

      // Go to recording stage - VideoDisplay component will handle srcObject
      setFlowStage("recording");
    } catch (error) {
      console.error("Failed to get media devices or create session:", error);
      const axiosError = error as {
        response?: { data?: { detail?: string | { msg: string }[] } };
      };
      const detail = axiosError?.response?.data?.detail;
      const errorMessage = Array.isArray(detail) ? detail[0]?.msg : detail;
      setWsError(
        errorMessage ||
          "Camera/microphone access denied or session creation failed",
      );
    }
  };

  const connectWebSocket = (sessionId: string, wsUrl: string) => {
    try {
      const ws = new WebSocket(wsUrl);
      // Binary frames carry voice agent audio
      ws.binaryType = "arraybuffer";

      ws.onopen = () => {
        console.log("[WS] Connected, session:", sessionId);
        console.log("[WS] readyState:", ws.readyState, "(1=OPEN)");
        if (TRACE_SESSION_START) {
          (window as unknown as Record<string, number>).__traceT0 =
            performance.now();
          traceFirstAudioIn.current = false;
          console.log(`[TRACE] WS opened | session=${sessionId} | t=0ms`);
        }
        // Clear default messages when WebSocket connects
        setChatMessages([]);
        questionToUserMessageIdRef.current.clear();
        setCurrentQuestionId(null);
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ws.onmessage = (event: { data: any }) => {
        // Binary frames: voice agent model audio
        if (event.data instanceof ArrayBuffer) {
          if (TRACE_SESSION_START && !traceFirstAudioIn.current) {
            traceFirstAudioIn.current = true;
            const t = Math.round(
              performance.now() -
                ((window as unknown as Record<string, number>).__traceT0 || 0),
            );
            console.log(
              `[TRACE] First AI audio received by browser | t=${t}ms | bytes=${event.data.byteLength} | playbackCtx=${voiceSession.getPlaybackState()}`,
            );
          }
          voiceSession.handleAudioData(event.data);
          return;
        }

        try {
          const message: WSMessage = JSON.parse(event.data);
          console.log("[WS] Message received:", message.type, message.payload);

          switch (message.type) {
            case "transcript.live": {
              // User speech transcript from Deepgram (via orchestrator)
              const accumulated = message.payload?.accumulated;
              const turnKey = String(message.payload?.turn_index);
              if (accumulated && turnKey) {
                setChatMessages((prev) => {
                  const existingId =
                    questionToUserMessageIdRef.current.get(turnKey);
                  if (existingId) {
                    const idx = prev.findIndex((m) => m.id === existingId);
                    if (idx !== -1) {
                      const updated = [...prev];
                      updated[idx] = {
                        ...updated[idx]!,
                        content: accumulated,
                      };
                      return updated;
                    }
                  }
                  const newId = `transcript-${turnKey}-${Date.now()}`;
                  questionToUserMessageIdRef.current.set(turnKey, newId);
                  return [
                    ...prev,
                    {
                      id: newId,
                      sender: "user" as const,
                      content: accumulated,
                      timestamp: new Date(),
                    },
                  ];
                });
              }
              break;
            }

            case "error":
              // Error from server - use message field
              const errorMessage =
                message.payload?.message || message.payload?.error;
              if (errorMessage) {
                console.error("WebSocket error:", errorMessage);
                setWsError(errorMessage);
              }
              break;

            // ── Voice agent events ─────────────────────────────────
            case "voice_agent.ready":
              console.log("[VoiceAgent] Provider connected");
              if (TRACE_SESSION_START) {
                const t = Math.round(
                  performance.now() -
                    ((window as unknown as Record<string, number>).__traceT0 ||
                      0),
                );
                console.log(`[TRACE] voice_agent.ready received | t=${t}ms`);
              }
              break;

            case "voice_agent.transcript":
              if (message.payload) {
                voiceSession.onTranscript.current?.({
                  role: message.payload.role === "ai" ? "ai" : "user",
                  text: message.payload.text || "",
                  isFinal: message.payload.is_final ?? true,
                });
              }
              break;

            case "voice_agent.end":
              console.log("[VoiceAgent] Session ended by server");
              voiceSession.onSessionEnd.current?.();
              break;

            default:
              console.log("Unknown message type:", message.type);
          }
        } catch {
          console.log("WebSocket raw message:", event.data);
        }
      };

      ws.onerror = (error: Event) => {
        console.error("[WS] Error:", error);
        setWsError("WebSocket connection failed");

        // Set closing flag to prevent further audio frame sending
        isClosingRef.current = true;

        // Clean up media on WebSocket error
        if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach((track) => {
            track.stop();
            console.log("[Cleanup] Stopped track on WS error:", track.kind);
          });
          setMediaStream(null);
          mediaStreamRef.current = null;
        }

        // Don't try to send messages after error
        setWsConnection(null);
        wsConnectionRef.current = null;
      };

      ws.onclose = (event: { code: number; reason: string }) => {
        console.log("[WS] Closed, code:", event.code, "reason:", event.reason);

        // Set closing flag
        isClosingRef.current = true;

        // Handle different close codes
        if (event.code === 1008) {
          // Policy violation - ticket invalid/expired/consumed/unauthorized origin
          const errorMessage =
            "Connection rejected. Possible reasons:\n" +
            "• Ticket expired (>5 minutes since creation)\n" +
            "• Ticket already used (single-use only)\n" +
            "• Invalid ticket or unauthorized origin\n\n" +
            "Please create a new session.";
          console.error("[WS] Policy violation:", errorMessage);
          setWsError(errorMessage);

          // Clean up media on connection rejection
          if (mediaStreamRef.current) {
            mediaStreamRef.current.getTracks().forEach((track) => {
              track.stop();
              console.log(
                "[Cleanup] Stopped track on WS rejection:",
                track.kind,
              );
            });
            setMediaStream(null);
            mediaStreamRef.current = null;
          }

          // Reset to selection stage so user can try again
          setFlowStage("selection");
          setRecordingState("idle");
        } else if (event.code === 1006) {
          // Abnormal closure (network issue)
          setWsError("Connection failed. Please try again.");
          voiceSession.stop();
        } else if (event.code === 1000) {
          // Normal closure
          console.log("[WS] Session completed normally");
          voiceSession.stop();
        } else if (event.code === 1011) {
          // Internal server error
          console.error("[WS] Server error occurred");
          setWsError("Server error occurred. Please try again.");
          voiceSession.stop();
        } else if (event.code === 1013) {
          // Voice service unavailable — engine pre-connect failed
          setWsError(
            "Voice service is currently unavailable. Please try again.",
          );
          voiceSession.stop();
        } else {
          console.log("[WS] Connection closed:", event.code);
        }

        setWsConnection(null);
        wsConnectionRef.current = null;

        // Clean up media tracks
        if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach((track) => track.stop());
          setMediaStream(null);
          mediaStreamRef.current = null;
        }
      };

      setWsConnection(ws);
      wsConnectionRef.current = ws;
    } catch (error: unknown) {
      console.error("Failed to connect WebSocket:", error);
      setWsError("Failed to connect to session");
    }
  };

  const handleStartRecording = async () => {
    // Permissions were already requested in handleModeSelect.
    // For video: the preview stream is already active (mediaStreamRef).
    // For audio: permission was granted but stream was released — it will
    //   be re-acquired fresh in startActualRecording.
    setCountdownValue(3);
    setRecordingState("countdown");
  };

  // Shared helper: create and start MediaRecorder (and video-mode audio recorder) for a given stream.
  const createAndStartMediaRecorder = (stream: MediaStream) => {
    let mimeTypes: string[];
    if (inputMode === "audio") {
      mimeTypes = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/ogg;codecs=opus",
        "audio/ogg",
      ];
    } else {
      mimeTypes = [
        "video/webm;codecs=vp9,opus",
        "video/webm;codecs=vp8,opus",
        "video/webm",
        "video/mp4",
      ];
    }

    let options: MediaRecorderOptions = {};
    let selectedMimeType: string | undefined;
    for (const mimeType of mimeTypes) {
      if (MediaRecorder.isTypeSupported(mimeType)) {
        selectedMimeType = mimeType;
        if (inputMode === "video") {
          options = {
            mimeType,
            videoBitsPerSecond: 2000000,
            audioBitsPerSecond: 128000,
          };
        } else if (inputMode === "audio") {
          options = { mimeType, audioBitsPerSecond: 128000 };
        } else {
          options = { mimeType };
        }
        console.log(
          `[MediaRecorder] Using MIME type: ${mimeType} for mode: ${inputMode}`,
        );
        break;
      }
    }

    if (!selectedMimeType) {
      console.warn(
        `[MediaRecorder] No supported MIME type for ${inputMode}, using default`,
      );
    }

    const streamToRecord =
      inputMode === "audio" ? new MediaStream(stream.getAudioTracks()) : stream;

    const recorder = new MediaRecorder(streamToRecord, options);
    setMediaRecorder(recorder);

    const chunks: Blob[] = [];
    let mainSendCount = 0;
    let mainBlockLogged = false;
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunks.push(event.data);

        // Stream chunk to S3 multipart upload
        if (inputMode === "audio" || inputMode === "video") {
          pushChunk(event.data);
        }

        if (
          !isPausedRef.current &&
          !isClosingRef.current &&
          wsConnectionRef.current &&
          wsConnectionRef.current.readyState === WebSocket.OPEN &&
          (inputMode === "audio" || inputMode === "video")
        ) {
          try {
            if (
              inputMode === "audio" &&
              wsConnectionRef.current instanceof WebSocket
            ) {
              wsConnectionRef.current.send(event.data);
              mainSendCount++;
              if (mainSendCount === 1) {
                console.log("[Audio] First audio frame sent to WS");
              }
            }
          } catch (error) {
            console.error("[WS] Failed to send audio frame:", error);
          }
          mainBlockLogged = false;
        } else if (inputMode === "audio" && !mainBlockLogged) {
          console.warn("[Audio] Frames blocked:", {
            paused: isPausedRef.current,
            closing: isClosingRef.current,
            wsOpen: wsConnectionRef.current?.readyState === WebSocket.OPEN,
          });
          mainBlockLogged = true;
        }
      }
    };

    recorder.onerror = (event) => {
      console.error(`[MediaRecorder] Error in ${inputMode} mode:`, event);
    };

    recorder.onstop = () => {
      console.log(
        `[MediaRecorder] Stopped (${inputMode}), chunks: ${chunks.length}`,
      );
    };

    // Warn if no ondataavailable fires within 2s (recording not producing data)
    const dataCheckTimer = setTimeout(() => {
      if (chunks.length === 0) {
        console.warn(
          `[MediaRecorder] No data after 2s — ${inputMode} recording may not be working`,
          {
            recorderState: recorder.state,
            streamActive: stream.active,
            audioTracks: stream.getAudioTracks().length,
            videoTracks: stream.getVideoTracks().length,
          },
        );
      }
    }, 2000);
    const origOnStop = recorder.onstop;
    recorder.onstop = function (this: MediaRecorder, e: Event) {
      clearTimeout(dataCheckTimer);
      origOnStop?.call(this, e);
    };

    if (inputMode === "video" && stream) {
      const audioTracks = stream.getAudioTracks();
      if (audioTracks.length > 0) {
        const audioStream = new MediaStream(audioTracks);
        const audioMimeTypes = [
          "audio/webm;codecs=opus",
          "audio/webm",
          "audio/ogg;codecs=opus",
          "audio/ogg",
        ];
        let audioMimeType: string | undefined;
        for (const mimeType of audioMimeTypes) {
          if (MediaRecorder.isTypeSupported(mimeType)) {
            audioMimeType = mimeType;
            break;
          }
        }
        if (audioMimeType) {
          const audioRecorder = new MediaRecorder(audioStream, {
            mimeType: audioMimeType,
            audioBitsPerSecond: 128000,
          });
          let videoAudioSendCount = 0;
          let videoAudioBlockLogged = false;
          let totalChunksProduced = 0;
          let headerChunk: Blob | null = null; // WebM header from first chunk
          let headerSent = false;
          const pendingQueue: Blob[] = []; // chunks queued while guards blocked

          audioRecorder.ondataavailable = (event) => {
            if (event.data.size === 0) return;
            totalChunksProduced++;

            // Diagnostic: inspect first chunk header bytes
            if (totalChunksProduced === 1) {
              event.data
                .slice(0, 16)
                .arrayBuffer()
                .then((buf) => {
                  const bytes = new Uint8Array(buf);
                  const hex = Array.from(bytes)
                    .map((b) => b.toString(16).padStart(2, "0"))
                    .join(" ");
                  const isWebm =
                    bytes[0] === 0x1a &&
                    bytes[1] === 0x45 &&
                    bytes[2] === 0xdf &&
                    bytes[3] === 0xa3;
                  console.log(
                    `[Video] First audio chunk: ${event.data.size}B, webm=${isWebm}, hex=[${hex}]`,
                  );
                });
              // Always save the first chunk as header — needed by Deepgram
              headerChunk = event.data;
            }

            // During TTS, drop audio frames (they contain TTS audio from mic)
            // but only AFTER capturing the first chunk (WebM header) above
            if (isTTSSpeakingRef.current) return;

            const wsReady =
              !isPausedRef.current &&
              !isClosingRef.current &&
              wsConnectionRef.current &&
              wsConnectionRef.current.readyState === WebSocket.OPEN &&
              wsConnectionRef.current instanceof WebSocket;

            if (!wsReady) {
              // Queue chunks so the header isn't lost
              if (pendingQueue.length < 20) {
                pendingQueue.push(event.data);
              }
              if (!videoAudioBlockLogged) {
                console.warn("[Video] Audio frames queued:", {
                  chunk: totalChunksProduced,
                  paused: isPausedRef.current,
                  closing: isClosingRef.current,
                  wsOpen:
                    wsConnectionRef.current?.readyState === WebSocket.OPEN,
                });
                videoAudioBlockLogged = true;
              }
              return;
            }

            try {
              // Flush queued chunks first (includes header if it was queued)
              if (pendingQueue.length > 0) {
                console.log(
                  `[Video] Flushing ${pendingQueue.length} queued audio chunks`,
                );
                for (const queued of pendingQueue) {
                  (wsConnectionRef.current as WebSocket).send(queued);
                  videoAudioSendCount++;
                }
                pendingQueue.length = 0;
                headerSent = true;
              }

              // If header wasn't sent yet (guards were never blocked, no queue),
              // the current chunk IS the stream — just send it
              if (!headerSent && headerChunk && totalChunksProduced > 1) {
                headerSent = true;
              }

              (wsConnectionRef.current as WebSocket).send(event.data);
              videoAudioSendCount++;

              if (videoAudioSendCount === 1) {
                console.log("[Video] First audio frame sent to WS");
              } else if (videoAudioSendCount % 100 === 0) {
                console.log(
                  `[Video] Audio frames sent: ${videoAudioSendCount}`,
                );
              }
              videoAudioBlockLogged = false;
            } catch (error) {
              console.error("[WS] Failed to send audio frame:", error);
            }
          };
          audioRecorder.start(250);
          audioRecorderRef.current = audioRecorder;
          console.log(
            `[Video] Audio recorder started (250ms, ${audioMimeType})`,
          );
        } else {
          console.warn(
            "[Video] No supported audio MIME type — audio NOT sent to WS",
          );
        }
      } else {
        console.warn(
          "[Video] No audio tracks in stream — audio NOT sent to WS",
        );
      }
    }

    // Audio mode: 250ms for low-latency transcription (main recorder sends to WS)
    // Video mode: 1000ms (video chunks are local; separate audioRecorder sends at 250ms)
    recorder.start(inputMode === "audio" ? 250 : 1000);
    setRecordingState("recording");
    setRecordingTime(0);
  };

  // S3-only MediaRecorder — captures audio/video for S3 upload without sending to WebSocket.
  // Used by the voice agent path (which has its own PCM pipeline for real-time audio).
  const createS3Recorder = (stream: MediaStream) => {
    const mimeTypes =
      inputMode === "audio"
        ? [
            "audio/webm;codecs=opus",
            "audio/webm",
            "audio/ogg;codecs=opus",
            "audio/ogg",
          ]
        : [
            "video/webm;codecs=vp9,opus",
            "video/webm;codecs=vp8,opus",
            "video/webm",
            "video/mp4",
          ];

    let options: MediaRecorderOptions = {};
    for (const mimeType of mimeTypes) {
      if (MediaRecorder.isTypeSupported(mimeType)) {
        if (inputMode === "video") {
          options = {
            mimeType,
            videoBitsPerSecond: 2000000,
            audioBitsPerSecond: 128000,
          };
        } else {
          options = { mimeType, audioBitsPerSecond: 128000 };
        }
        console.log(
          `[S3Recorder] Using MIME type: ${mimeType} for mode: ${inputMode}`,
        );
        break;
      }
    }

    const streamToRecord =
      inputMode === "audio" ? new MediaStream(stream.getAudioTracks()) : stream;

    const recorder = new MediaRecorder(streamToRecord, options);
    setMediaRecorder(recorder);

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        pushChunk(event.data);
      }
    };

    recorder.onerror = (event) => {
      console.error(`[S3Recorder] Error in ${inputMode} mode:`, event);
    };

    recorder.onstop = () => {
      console.log(`[S3Recorder] Stopped (${inputMode})`);
    };

    recorder.start(inputMode === "audio" ? 250 : 1000);
    console.log(`[S3Recorder] Started for ${inputMode} mode`);
  };

  const startActualRecording = async () => {
    if (!sessionPolicy) {
      console.error("[VoiceAgent] Cannot start — session policy missing");
      setWsError("Session setup incomplete. Please try again.");
      setRecordingState("idle");
      return;
    }

    try {
      // Connect the WS (URL built from session_id + ticket_id)
      if (pendingSessionDetails) {
        connectWebSocket(
          pendingSessionDetails.sessionId,
          pendingSessionDetails.wsUrl,
        );
        setPendingSessionDetails(null);
      }

      // Acquire mic stream (reuse existing or get new)
      let micStream = mediaStreamRef.current;
      if (!micStream || !micStream.active) {
        micStream = await navigator.mediaDevices.getUserMedia({
          audio: true,
        });
        mediaStreamRef.current = micStream;
        setMediaStream(micStream);
      }

      // Wait briefly for WS to open before starting voice session
      const waitForWs = () =>
        new Promise<void>((resolve, reject) => {
          const maxWait = 3000;
          const start = Date.now();
          const check = () => {
            if (wsConnectionRef.current?.readyState === WebSocket.OPEN) {
              resolve();
            } else if (Date.now() - start > maxWait) {
              reject(new Error("WebSocket connection timeout"));
            } else {
              setTimeout(check, 100);
            }
          };
          check();
        });

      await waitForWs();

      // Initiate S3 multipart upload for recording capture
      if (sessionIdRef.current && effectiveUserId) {
        await initiate(sessionIdRef.current, effectiveUserId, inputMode);
      }

      // Start MediaRecorder for S3 capture (parallel to PCM voice session)
      createS3Recorder(micStream);

      voiceSession.start(
        {
          sessionLimitSeconds: sessionPolicy.session_limit_seconds,
          wrapupWarningSeconds: sessionPolicy.wrapup_warning_seconds,
        },
        wsConnectionRef.current!,
        micStream,
      );

      setRecordingState("recording");
      setRecordingTime(0);
    } catch (err) {
      console.error("[VoiceAgent] Failed to start:", err);
      setWsError(
        err instanceof Error
          ? err.message
          : "Voice agent connection failed. Please try again.",
      );
      setRecordingState("idle");
    }
  };

  const handlePauseRecording = () => {
    // Cancel TTS if speaking — user explicitly paused
    if (isTTSSpeakingRef.current) {
      cancelTTS();
    }

    // Set pause flag to prevent audio frame sending
    isPausedRef.current = true;

    // Send pause message to backend
    if (
      wsConnectionRef.current &&
      wsConnectionRef.current.readyState === WebSocket.OPEN
    ) {
      try {
        wsConnectionRef.current.send(JSON.stringify({ type: "session.pause" }));
        console.log("[WS] Sent session.pause");
      } catch (error) {
        console.error("[WS] Failed to send pause:", error);
      }
    } else {
      console.warn("[WS] Cannot pause: WebSocket not connected");
    }

    // Pause MediaRecorder
    if (mediaRecorder && mediaRecorder.state === "recording") {
      mediaRecorder.pause();
      setRecordingState("paused");
    } else {
      setRecordingState("paused");
    }

    // Pause audio recorder for video mode
    if (
      audioRecorderRef.current &&
      audioRecorderRef.current.state === "recording"
    ) {
      audioRecorderRef.current.pause();
    }

    // Release microphone in audio mode so browser task bar red icon goes away
    if (inputMode === "audio" && mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => {
        track.stop();
        console.log("[Pause] Stopped audio track to release mic:", track.kind);
      });
      setMediaStream(null);
      mediaStreamRef.current = null;
    }
  };

  const handleResumeRecording = async () => {
    // Clear pause flag to allow audio frame sending
    isPausedRef.current = false;

    // Send resume message to backend
    if (
      wsConnectionRef.current &&
      wsConnectionRef.current.readyState === WebSocket.OPEN
    ) {
      try {
        wsConnectionRef.current.send(
          JSON.stringify({ type: "session.resume" }),
        );
        console.log("[WS] Sent session.resume");
      } catch (error) {
        console.error("[WS] Failed to send resume:", error);
      }
    } else {
      console.warn("[WS] Cannot resume: WebSocket not connected");
    }

    // Audio mode: mic was released on pause — re-acquire and start new MediaRecorder
    if (inputMode === "audio") {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
        });
        mediaStreamRef.current = stream;
        setMediaStream(stream);

        if (mediaRecorder && mediaRecorder.state === "paused") {
          mediaRecorder.stop();
        }

        createAndStartMediaRecorder(stream);
      } catch (error) {
        console.error("[Resume] Failed to re-acquire microphone:", error);
        setWsError("Could not access microphone. Please try again.");
        setRecordingState("paused");
        isPausedRef.current = true;
      }
      return;
    }

    // Video mode: resume existing MediaRecorder
    if (mediaRecorder && mediaRecorder.state === "paused") {
      mediaRecorder.resume();
      setRecordingState("recording");
    } else {
      setRecordingState("recording");
    }

    if (
      audioRecorderRef.current &&
      audioRecorderRef.current.state === "paused"
    ) {
      audioRecorderRef.current.resume();
    }
  };

  // Note: handleStopRecording is available for manual stop button if needed
  // const handleStopRecording = () => {
  //   setRecordingState("stopped");
  //   setFlowStage("generating");
  // };

  // Note: handleExploreCareerPaths is available for career exploration button if needed
  // const handleExploreCareerPaths = () => {
  //   router.push("/matches");
  //   onClose();
  // };

  // Close modal and return to the page where the modal was opened
  const handleCloseAndReturn = () => {
    // Set closing flag to prevent any further audio frame sending
    isClosingRef.current = true;

    // Stop voice agent session if active
    voiceSession.stop();
    setSessionPolicy(null);

    // Cancel any ongoing TTS
    cancelTTS();

    // Clear all timers
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (countdownRef.current) {
      clearTimeout(countdownRef.current);
      countdownRef.current = null;
    }
    if (transcriptRevealRef.current) {
      clearInterval(transcriptRevealRef.current);
      transcriptRevealRef.current = null;
    }
    transcriptTargetRef.current.clear();

    // Stop all recorders first
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
      try {
        mediaRecorder.ondataavailable = null;
        mediaRecorder.onstop = null;
        mediaRecorder.stop();
      } catch (error) {
        console.error("[Cleanup] Error stopping mediaRecorder:", error);
      }
    }

    if (
      audioRecorderRef.current &&
      audioRecorderRef.current.state !== "inactive"
    ) {
      try {
        audioRecorderRef.current.ondataavailable = null;
        audioRecorderRef.current.stop();
        audioRecorderRef.current = null;
      } catch (error) {
        console.error("[Cleanup] Error stopping audioRecorder:", error);
      }
    }

    // Send session.close if WebSocket is open
    if (
      wsConnectionRef.current &&
      wsConnectionRef.current.readyState === WebSocket.OPEN
    ) {
      try {
        wsConnectionRef.current.send(JSON.stringify({ type: "session.close" }));
        console.log("[WS] Sent session.close");
        // Give a small delay for the message to be sent before closing
        setTimeout(() => {
          if (wsConnectionRef.current) {
            // Remove event handlers to prevent memory leaks
            wsConnectionRef.current.onopen = null;
            wsConnectionRef.current.onmessage = null;
            wsConnectionRef.current.onerror = null;
            wsConnectionRef.current.onclose = null;
            wsConnectionRef.current.close();
            wsConnectionRef.current = null;
          }
        }, 100);
      } catch (error) {
        console.error("[WS] Failed to send close:", error);
        // Close anyway if send failed
        if (wsConnectionRef.current) {
          wsConnectionRef.current.onopen = null;
          wsConnectionRef.current.onmessage = null;
          wsConnectionRef.current.onerror = null;
          wsConnectionRef.current.onclose = null;
          wsConnectionRef.current.close();
          wsConnectionRef.current = null;
        }
      }
    }

    // Clean up media stream
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => {
        track.stop();
        console.log("[Cleanup] Stopped track:", track.kind);
      });
      setMediaStream(null);
      mediaStreamRef.current = null;
    }

    // Clear Map references
    questionToUserMessageIdRef.current.clear();

    // Clear WebSocket connection state
    setWsConnection(null);

    // Clear pending session details
    setPendingSessionDetails(null);

    onClose();
  };

  const handleReRecord = () => {
    // Stop voice agent session if active
    voiceSession.stop();
    setSessionPolicy(null);

    // Cancel any ongoing TTS
    cancelTTS();

    // Clean up media stream
    if (mediaStream) {
      mediaStream.getTracks().forEach((track) => track.stop());
      setMediaStream(null);
      mediaStreamRef.current = null;
    }
    if (mediaRecorder) {
      setMediaRecorder(null);
    }
    // Clean up WebSocket connection
    if (wsConnection) {
      wsConnection.close();
      setWsConnection(null);
      wsConnectionRef.current = null;
    }
    setSessionId(null);
    setWsError(null);

    // Reset recording data
    reset();
    setFullTranscript("");
    setSkillSummary(null);
    setCurrentQuestionId(null);
    questionToUserMessageIdRef.current.clear();

    setFlowStage("selection");
    setRecordingState("idle");
    setRecordingTime(0);
    setCountdownValue(3);
    // Reset closing/pause flags so audio frames are not blocked on re-record
    isClosingRef.current = false;
    isPausedRef.current = false;
    transcriptTargetRef.current.clear();
  };

  // Handle save artifact when conversation ends (triggered by state change)
  useEffect(() => {
    if (
      recordingState !== "stopped" ||
      flowStage !== "generating" ||
      isSaving
    ) {
      return;
    }

    const saveArtifactOnConversationEnd = async () => {
      setIsSaving(true);

      // Stop the media recorder and collect final data
      if (mediaRecorder && mediaRecorder.state !== "inactive") {
        mediaRecorder.stop();
      }

      // Stop the audio recorder if it exists
      if (
        audioRecorderRef.current &&
        audioRecorderRef.current.state !== "inactive"
      ) {
        audioRecorderRef.current.stop();
      }

      // Wait a bit for final chunks to be collected
      await new Promise((resolve) => setTimeout(resolve, 500));

      // ============================================================================
      // TEMPORARILY DISABLED: Finalize API and blob creation
      // TODO: Uncomment when ready to re-enable finalize API functionality
      // This prevents creating unnecessary blobs and making API calls
      // ============================================================================

      // Save artifact if we have a session
      // For text mode, chunks will be empty (no media recording)
      // For audio/video modes, chunks should contain recorded data
      // const chunks = recordedChunksRef.current;
      // console.log("[SaveArtifact] Checking conditions:", {
      //   hasSessionId: !!sessionId,
      //   sessionId,
      //   mode: inputMode,
      //   recordedChunksCount: chunks.length,
      // });

      // Text mode: call finalize without media file
      // Audio/Video modes: require chunks to be present
      // const hasRequiredData = inputMode === "text" || chunks.length > 0;

      // if (sessionId && hasRequiredData) {
      //   try {
      //     let blob: Blob | undefined;

      //     // Only create blob for audio/video modes
      //     if (inputMode !== "text" && chunks.length > 0) {
      //       // Use appropriate MIME type based on mode
      //       // Fallback to mode-specific defaults if MediaRecorder mimeType is not available
      //       const mimeType =
      //         mediaRecorder?.mimeType ||
      //         (inputMode === "audio" ? "audio/webm" : "video/webm");
      //       blob = new Blob(chunks, { type: mimeType });

      //       // Validate blob is not empty
      //       if (blob.size === 0) {
      //         console.error("[SaveArtifact] Blob is empty, cannot save");
      //         setWsError("Recording is empty. Please try again.");
      //         setIsSaving(false);
      //         return;
      //       }

      //       // Log file size for debugging (warn if unusually large)
      //       const fileSizeMB = blob.size / (1024 * 1024);
      //       const maxRecommendedSizeMB = inputMode === "audio" ? 5 : 50; // 5MB for audio, 50MB for video

      //       console.log("[SaveArtifact] Creating blob:", {
      //         sessionId,
      //         blobSize: blob.size,
      //         blobSizeMB: fileSizeMB.toFixed(2),
      //         mimeType,
      //         mode: inputMode,
      //         transcriptLength: fullTranscript.length,
      //       });

      //       if (fileSizeMB > maxRecommendedSizeMB) {
      //         console.warn(
      //           `[SaveArtifact] Large file size detected: ${fileSizeMB.toFixed(2)}MB (recommended max: ${maxRecommendedSizeMB}MB)`,
      //         );
      //       }
      //     } else {
      //       console.log("[SaveArtifact] Text mode - no media file to upload");
      //     }

      //     if (MOCK_MODE) {
      //       console.log("[MOCK] Simulating artifact save...");
      //       await new Promise((resolve) => setTimeout(resolve, 1500));

      //       // Extract user responses from chat messages
      //       const userResponses = chatMessages
      //         .filter((msg) => msg.sender === "user")
      //         .map((msg) => msg.content);

      //       // Generate skill summary based on conversation
      //       const generatedSummary = generateMockSkillSummary(
      //         userResponses,
      //         firstName || "User",
      //       );

      //       const mockResponse = {
      //         artifact_id: `mock-artifact-${Date.now()}`,
      //         video_url: "https://mock-cdn.example.com/video.webm",
      //         skill_summary: generatedSummary,
      //       };
      //       console.log("[MOCK] Artifact saved:", mockResponse);
      //       console.log("[MOCK] User responses used:", userResponses);
      //       setSkillSummary(mockResponse.skill_summary);
      //     } else {
      //       console.log("[SaveArtifact] Calling API...", {
      //         sessionId,
      //         mode: inputMode,
      //         blobSize: blob?.size || 0,
      //         hasBlob: !!blob,
      //       });

      //       const response = await videoResumeAPI.saveArtifact(sessionId, {
      //         save: true,
      //         mode: inputMode,
      //         videoBlob: inputMode === "video" ? blob : undefined,
      //         audioBlob: inputMode === "audio" ? blob : undefined,
      //       });

      //       console.log("[SaveArtifact] Success:", response);
      //       // Response now only contains status: "saved" | "discarded"
      //       if (response.status === "saved") {
      //         console.log("[SaveArtifact] Artifact saved successfully");
      //       }
      //     }
      //   } catch (error: unknown) {
      //     console.error("[SaveArtifact] Failed:", error);
      //     const axiosError = error as {
      //       response?: {
      //         status?: number;
      //         data?: unknown;
      //       };
      //       message?: string;
      //       code?: string;
      //     };

      //     // Handle specific error cases with user-friendly messages
      //     if (axiosError.code === "ERR_NETWORK" || axiosError.message?.includes("Network Error")) {
      //       console.error("[SaveArtifact] Network error - possible CORS issue");
      //       setWsError(
      //         "Network error. Please check your connection or contact support if the issue persists.",
      //       );
      //     } else if (axiosError.response?.status === 413) {
      //       const fileSizeMB = (recordedChunksRef.current.reduce((acc, c) => acc + c.size, 0) / (1024 * 1024)).toFixed(2);
      //       console.error(`[SaveArtifact] File too large: ${fileSizeMB}MB`);
      //       setWsError(
      //         `File size (${fileSizeMB}MB) exceeds server limit. Please try a shorter recording.`,
      //       );
      //     } else if (axiosError.response?.status === 422) {
      //       console.error("[SaveArtifact] Validation error:", axiosError.response.data);
      //       setWsError("Invalid file format. Please try recording again.");
      //     } else {
      //       const errorMessage =
      //         typeof axiosError.response?.data === "string"
      //           ? axiosError.response.data
      //           : axiosError.message || "Failed to save recording. Please try again.";
      //       console.error("[SaveArtifact] Error details:", axiosError.response?.data || axiosError.message);
      //       setWsError(errorMessage);
      //     }
      //   }
      // } else if (sessionId && !hasRequiredData) {
      //   // Session exists but missing required data (audio/video mode without chunks)
      //   console.error("[SaveArtifact] Session exists but no recorded data available");
      //   setWsError("No recording data found. Please try recording again.");
      //   setIsSaving(false);
      // }

      // ============================================================================
      // END OF DISABLED CODE
      // ============================================================================

      // Upload to S3 (streaming — parts were already uploading during recording)
      try {
        await finalize();
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : "Upload failed. Please try again.";
        setWsError(msg);
        // Don't block progress — still show confirmation
      }

      setIsSaving(false);
      setFlowStage("confirmation");

      // Stop video stream and camera
      if (mediaStream) {
        mediaStream.getTracks().forEach((track) => track.stop());
        setMediaStream(null);
        mediaStreamRef.current = null;
      }
    };

    saveArtifactOnConversationEnd();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recordingState, flowStage]);

  // Handle browser close/refresh events
  useEffect(() => {
    const handleBeforeUnload = () => {
      // Stop voice agent session on page close/refresh
      voiceSession.stop();

      // Send session.close on page close/refresh
      if (
        wsConnectionRef.current &&
        wsConnectionRef.current.readyState === WebSocket.OPEN
      ) {
        try {
          wsConnectionRef.current.send(
            JSON.stringify({ type: "session.close" }),
          );
          console.log("[Cleanup] Sent session.close on beforeunload");
        } catch (error) {
          console.error(
            "[Cleanup] Failed to send session.close on beforeunload:",
            error,
          );
        }
      }
    };

    const handleVisibilityChange = () => {
      // If page becomes hidden (tab switch, minimize, etc.), we might want to pause
      // But for now, we'll just log it
      if (document.hidden) {
        console.log("[Cleanup] Page hidden");
      } else {
        console.log("[Cleanup] Page visible");
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  // Cleanup on unmount only - use refs to avoid dependency issues
  useEffect(() => {
    return () => {
      // Only cleanup on actual unmount, not on dependency changes
      console.log("[Cleanup] Component unmounting, cleaning up resources");

      isClosingRef.current = true;

      // Stop voice agent session
      voiceSession.stop();

      // Cancel any ongoing TTS
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      isTTSSpeakingRef.current = false;
      ttsUtteranceRef.current = null;

      // 1. Clear all timers
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (transcriptRevealRef.current) {
        clearInterval(transcriptRevealRef.current);
        transcriptRevealRef.current = null;
      }
      if (countdownRef.current) {
        clearTimeout(countdownRef.current);
        countdownRef.current = null;
      }
      transcriptTargetRef.current.clear();

      // 2. Stop and clear recorders
      if (mediaRecorder && mediaRecorder.state !== "inactive") {
        try {
          mediaRecorder.ondataavailable = null;
          mediaRecorder.onstop = null;
          mediaRecorder.stop();
        } catch (error) {
          console.error(
            "[Cleanup] Error stopping mediaRecorder on unmount:",
            error,
          );
        }
      }
      if (
        audioRecorderRef.current &&
        audioRecorderRef.current.state !== "inactive"
      ) {
        try {
          audioRecorderRef.current.ondataavailable = null;
          audioRecorderRef.current.stop();
          audioRecorderRef.current = null;
        } catch (error) {
          console.error(
            "[Cleanup] Error stopping audioRecorder on unmount:",
            error,
          );
        }
      }

      // 3. Send session.close
      if (
        wsConnectionRef.current &&
        wsConnectionRef.current.readyState === WebSocket.OPEN
      ) {
        try {
          wsConnectionRef.current.send(
            JSON.stringify({ type: "session.close" }),
          );
          console.log("[Cleanup] Sent session.close on unmount");
          // Close after a brief delay to allow message to be sent
          setTimeout(() => {
            if (wsConnectionRef.current) {
              // Remove event handlers to prevent memory leaks
              wsConnectionRef.current.onopen = null;
              wsConnectionRef.current.onmessage = null;
              wsConnectionRef.current.onerror = null;
              wsConnectionRef.current.onclose = null;
              wsConnectionRef.current.close();
              wsConnectionRef.current = null;
            }
          }, 100);
        } catch (error) {
          console.error(
            "[Cleanup] Failed to send session.close on unmount:",
            error,
          );
          // Close anyway
          if (wsConnectionRef.current) {
            wsConnectionRef.current.onopen = null;
            wsConnectionRef.current.onmessage = null;
            wsConnectionRef.current.onerror = null;
            wsConnectionRef.current.onclose = null;
            wsConnectionRef.current.close();
            wsConnectionRef.current = null;
          }
        }
      } else if (wsConnectionRef.current) {
        // Close even if not open
        wsConnectionRef.current.close();
        wsConnectionRef.current = null;
      }

      // 4. Clean up media stream
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
        mediaStreamRef.current = null;
      }

      // 5. Clear Map references
      questionToUserMessageIdRef.current.clear();

      // 6. Clear session ID ref
      sessionIdRef.current = null;
    };
  }, []); // Empty dependency array - only runs on unmount

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="relative w-[960px] h-[720px] 2k:w-[1280px] 2k:h-[880px] bg-white rounded-[24px] shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Close Button */}
        <button
          onClick={handleCloseAndReturn}
          className="absolute top-9 right-9 2k:top-12 2k:right-12 z-50 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors w-8 h-8 2k:w-9 2k:h-9"
          aria-label="Close"
        >
          <Icon
            name="x"
            size="sm"
            className="w-[18px] h-[18px] 2k:w-5 2k:h-5 text-[#001A32]"
          />
        </button>

        {/* Selection Screen */}
        {flowStage === "selection" && (
          <>
            {/* Header Section */}
            <div className="px-9 pt-9 2k:px-12 2k:pt-12 flex justify-between items-start">
              <div className="flex flex-col gap-3">
                {/* Icon */}
                <div
                  className="w-9 h-9 2k:w-16 2k:h-16 rounded-[18px] 2k:rounded-[32px] flex items-center justify-center"
                  style={{
                    backgroundColor: "rgba(207, 249, 245, 0.31)",
                  }}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    className="w-[20px] h-5 2k:w-[36px] 2k:h-[36px]"
                  >
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M8.5 9.61309V14.3869C8.5 16.0718 10.4261 17.0768 11.864 16.1422L15.5365 13.7552C16.8212 12.9202 16.8212 11.0798 15.5365 10.2448L11.864 7.85784C10.4261 6.92324 8.5 7.92821 8.5 9.61309ZM10.3367 14.917C10.1172 14.8024 10 14.6124 10 14.3869V9.61309C10 9.38758 10.1172 9.19756 10.3367 9.08302C10.5583 8.96739 10.8183 8.96715 11.0466 9.11554L14.719 11.5024C15.0937 11.7459 15.0937 12.2541 14.719 12.4976L11.0466 14.8845C10.8183 15.0328 10.5583 15.0326 10.3367 14.917Z"
                      fill="var(--color-background-brand)"
                    />
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12ZM20.5 12C20.5 16.6944 16.6944 20.5 12 20.5C7.30558 20.5 3.5 16.6944 3.5 12C3.5 7.30558 7.30558 3.5 12 3.5C16.6944 3.5 20.5 7.30558 20.5 12Z"
                      fill="var(--color-background-brand)"
                    />
                  </svg>
                </div>

                {/* Title */}
                <h2
                  className="font-semibold text-text-primary text-[24px] 2k:text-[32px] h-[30px] 2k:h-[40px] leading-normal"
                  style={{
                    fontFamily: "Lexend, sans-serif",
                  }}
                >
                  Stand Out with a Video Resume!
                </h2>

                {/* Description */}
                <p
                  className="text-text-tertiary text-[12px] 2k:text-[14px] h-[17px] leading-normal"
                  style={{
                    fontFamily: "Be Vietnam Pro, sans-serif",
                  }}
                >
                  Our AI will guide you through simple interview. Each video
                  about 1 min, but makes a big impact.
                </p>
              </div>
            </div>

            {/* Main Content Container */}
            <div className="px-9 pt-9 2k:px-12 2k:pt-9">
              <div className="w-full bg-[#f6f6f6] rounded-[15px] relative h-[425px] 2k:h-[503px] overflow-hidden">
                {/* Text Content - Left Side */}
                <div className="absolute top-9 left-9 w-[347px] 2k:w-[393px] flex flex-col gap-3">
                  <div className="flex items-center gap-2">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 16 16"
                      fill="none"
                      className="w-4 h-4 2k:w-5 2k:h-5"
                    >
                      <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M5.2 10.5661C5.2 12.0638 6.74087 12.9571 7.89123 12.1264L10.8292 10.0047C11.8569 9.26244 11.8569 7.62645 10.8292 6.88423L7.89123 4.76253C6.74087 3.93177 5.2 4.82507 5.2 6.32275V10.5661ZM6.4 10.5661V6.32275C6.4 6.12229 6.49372 5.95338 6.66933 5.85157C6.84663 5.74879 7.05464 5.74858 7.23728 5.88048L10.1752 8.00217C10.4749 8.21861 10.4749 8.67028 10.1752 8.88672L7.23728 11.0084C7.05464 11.1403 6.84663 11.1401 6.66933 11.0373C6.49372 10.9355 6.4 10.7666 6.4 10.5661Z"
                        fill="#363538"
                      />
                      <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M12.8 0H3.2C1.43269 0 0 1.59188 0 3.55556V12.4444C0 14.4081 1.43269 16 3.2 16H12.8C14.5673 16 16 14.4081 16 12.4444V3.55556C16 1.59188 14.5673 0 12.8 0ZM3.2 1.33333H12.8C13.9046 1.33333 14.8 2.32826 14.8 3.55556V12.4444C14.8 13.6717 13.9046 14.6667 12.8 14.6667H3.2C2.09543 14.6667 1.2 13.6717 1.2 12.4444V3.55556C1.2 2.32826 2.09543 1.33333 3.2 1.33333Z"
                        fill="#363538"
                      />
                    </svg>
                    <h3
                      className="font-bold text-[#001A32] text-[16px] 2k:text-[20px]"
                      style={{
                        fontFamily: "Be Vietnam Pro, sans-serif",
                      }}
                    >
                      Increase the chance of getting hired
                    </h3>
                  </div>
                  <p
                    className="text-[#001A32] font-light text-[12px] 2k:text-[14px]"
                    style={{
                      fontFamily: "Be Vietnam Pro, sans-serif",
                    }}
                  >
                    Talents with skills videos have a 70% higher chance of
                    catching the attention of hiring managers.
                  </p>
                </div>

                {/* User Photo - Center */}
                <div className="absolute left-1/2 -translate-x-1/2 top-[100px] 2k:top-[107px] w-[302px] h-[302px] 2k:w-[399px] 2k:h-[399px]">
                  <img
                    src="/Video_Resume_Woman.svg"
                    alt="User"
                    className="w-full h-full object-contain"
                  />
                </div>

                {/* Talena AI Chat Box - Right Side */}
                <div className="absolute left-[596px] 2k:left-[880px] top-[124px] w-[268px] flex flex-col gap-3">
                  {/* Talena AI Name */}
                  <div className="flex items-center gap-2">
                    <img
                      src="/Talena-AI-Icon.svg"
                      alt="Pivotor AI"
                      className="w-3.5 h-3.5 2k:w-4 2k:h-4"
                    />
                    <span
                      className="text-[#001A32] font-medium text-[14px] 2k:text-[16px]"
                      style={{
                        fontFamily: "Be Vietnam Pro, sans-serif",
                      }}
                    >
                      Pivotor AI
                    </span>
                  </div>

                  {/* AI Chat Bubble */}
                  <div className="bg-white rounded-tl-[15px] rounded-tr-[15px] rounded-br-[15px] p-3 w-[237px] h-[58px] flex items-center">
                    <p
                      className="text-black text-[12px] leading-[17px]"
                      style={{
                        fontFamily: "Be Vietnam Pro, sans-serif",
                      }}
                    >
                      {firstName || "You"}, tell me more about this new skill
                      that you&apos;ve acquired.
                    </p>
                  </div>

                  {/* User Input Field - Figma: white pill, subtle shadow */}
                  <div
                    className="bg-white w-[237px] h-[40px] rounded-[9999px] flex items-center px-4 self-end"
                    style={{
                      boxShadow: "0 2px 6px rgba(0, 0, 0, 0.08)",
                      fontFamily: "Be Vietnam Pro, sans-serif",
                    }}
                  >
                    <p className="text-text-tertiary text-[12px] leading-[17px]">
                      Your Answer...
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons - Footer */}
            <div className="flex gap-3 2k:gap-6 justify-end px-9 pt-9 pb-9 2k:px-12 2k:pt-9 2k:pb-12">
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              >
                <button
                  onClick={() => handleModeSelect("audio")}
                  className="flex items-center justify-center gap-1 2k:gap-3 w-[200px] h-11 2k:w-[250px] 2k:h-16 rounded-[50px] bg-white border border-[#46E9D9] text-[#001A32] hover:bg-[#f0fffe] transition-colors"
                  style={{
                    fontFamily: "Lexend, sans-serif",
                  }}
                >
                  <Icon
                    name="mic"
                    size="sm"
                    className="w-[14px] h-[19px] 2k:w-[17px] 2k:h-[23px]"
                  />
                  <span className="font-medium text-[14px] 2k:text-[18px]">
                    Record audio
                  </span>
                </button>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              >
                <button
                  onClick={() => handleModeSelect("video")}
                  className="flex items-center justify-center gap-1 2k:gap-3 w-[200px] h-11 2k:w-[250px] 2k:h-16 rounded-[50px] bg-[#6BEDE1] text-[#001A32] hover:bg-background-brand transition-colors"
                  style={{
                    fontFamily: "Lexend, sans-serif",
                  }}
                >
                  <VideoRecordIcon className="w-[19px] h-[13px] 2k:w-[23px] 2k:h-[16px]" />
                  <span className="font-medium text-[14px] 2k:text-[18px]">
                    Record video
                  </span>
                </button>
              </motion.div>
            </div>
          </>
        )}

        {/* Recording Screen */}
        {flowStage === "recording" && (
          <>
            {/* Header for Recording Stage */}
            <div className="flex items-start justify-between px-9 pt-9 2k:px-12 2k:pt-12">
              <h2
                className="font-semibold text-text-primary text-[24px] 2k:text-[32px] h-[30px] 2k:h-[40px] leading-normal"
                style={{ fontFamily: "Lexend, sans-serif" }}
              >
                {firstName || "Your"}&apos;s {modeString} resume
              </h2>
            </div>

            {/* Video Screen Container */}
            <div className="flex-1 px-9 pt-6 pb-6 2k:px-12 2k:pt-6 2k:pb-6">
              <div className="w-full h-full rounded-[24px] overflow-hidden relative">
                {/* Video/Audio Content */}
                {inputMode === "video" && (
                  <div className="absolute inset-0 bg-black">
                    <VideoDisplay stream={mediaStream} />
                  </div>
                )}

                {inputMode === "audio" && (
                  <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-2 mb-8">
                        {[...Array(20)].map((_, i) => {
                          const isPlaying = recordingState === "recording";
                          const baseHeight = 20 + (i % 5) * 8;
                          return (
                            <motion.div
                              key={i}
                              className="w-1 bg-background-brand rounded-full"
                              initial={{ height: `${baseHeight}px` }}
                              animate={
                                isPlaying
                                  ? {
                                      height: [
                                        `${baseHeight}px`,
                                        `${baseHeight + 30 + (i % 3) * 20}px`,
                                        `${baseHeight}px`,
                                      ],
                                    }
                                  : { height: `${baseHeight}px` }
                              }
                              transition={
                                isPlaying
                                  ? { duration: 0.5, repeat: Infinity }
                                  : { duration: 0 }
                              }
                            />
                          );
                        })}
                      </div>
                      <div className="w-[115px] h-[115px] rounded-full border-4 border-white shadow-lg mx-auto">
                        <div className="w-full h-full rounded-full bg-gradient-to-br from-[#46E9D9] to-[#8C72FF] flex items-center justify-center">
                          <Icon name="user" size="xl" className="text-white" />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Recording Indicator - top left */}
                {(recordingState === "recording" ||
                  recordingState === "paused") && (
                  <div
                    className="absolute top-6 left-6 flex items-center gap-2 px-4 py-3 rounded-[70px]"
                    style={{
                      fontFamily: "Be Vietnam Pro, sans-serif",
                      backgroundColor: "rgba(0, 0, 0, 0.2)",
                    }}
                  >
                    {/* Red recording dot */}
                    <div className="w-5 h-5 flex items-center justify-center">
                      <div className="w-[10px] h-[10px] rounded-full bg-[#FF5257]" />
                    </div>
                    <span className="text-white text-[20px] font-medium leading-[30px]">
                      {recordingState === "paused" ? "Paused" : "Recording"}
                    </span>
                  </div>
                )}

                {/* Timer Indicator - bottom center */}
                {(recordingState === "recording" ||
                  recordingState === "paused") && (
                  <div
                    className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-3 rounded-[70px]"
                    style={{
                      fontFamily: "Be Vietnam Pro, sans-serif",
                      backgroundColor: "rgba(0, 0, 0, 0.2)",
                    }}
                  >
                    {/* Clock icon */}
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      className="text-white"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="9"
                        stroke="currentColor"
                        strokeWidth="2"
                      />
                      <path
                        d="M12 7V12L15 15"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span className="text-white text-[20px] font-medium leading-[30px]">
                      {voiceSession.isActive
                        ? formatTime(voiceSession.remainingSeconds)
                        : formatTime(recordingTime)}
                    </span>
                  </div>
                )}

                {/* Talena AI Box - Frosted Glass */}
                <div
                  className="absolute top-6 right-6 w-[272px] 2k:w-[324px] h-[476px] 2k:h-[560px] p-4 rounded-[12px] flex flex-col overflow-hidden"
                  style={{
                    backgroundColor: "rgba(246, 246, 246, 0.2)",
                    backdropFilter: "blur(20px)",
                    WebkitBackdropFilter: "blur(20px)",
                    border: "1px solid rgba(255, 255, 255, 0.25)",
                  }}
                >
                  {/* Talena AI Name */}
                  <div className="flex items-center gap-2 mb-4">
                    <img
                      src="/Talena-AI-Icon.svg"
                      alt="Pivotor AI"
                      className="w-5 h-5"
                    />
                    <span
                      className="text-[#001A32] font-medium text-[20px]"
                      style={{ fontFamily: "Be Vietnam Pro, sans-serif" }}
                    >
                      Pivotor AI
                    </span>
                  </div>

                  {/* Chat Messages - Only show when actually recording */}
                  <div
                    ref={chatScrollRef}
                    className="chat-scroll-container flex-1 overflow-y-auto flex flex-col gap-2"
                    style={{
                      scrollbarWidth: "none" /* Firefox */,
                      msOverflowStyle: "none" /* IE and Edge */,
                    }}
                  >
                    {(recordingState === "recording" ||
                      recordingState === "paused") &&
                      chatMessages.map((message, index) => (
                        <motion.div
                          key={message.id}
                          data-chat-message={index}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.05, duration: 0.3 }}
                          className={`flex flex-col ${
                            message.sender === "user"
                              ? "items-end pl-4 2k:pl-6"
                              : "items-start pr-4 2k:pr-6"
                          }`}
                        >
                          <div
                            className={`p-3 max-w-[254px] text-[12px] leading-[1.5] ${
                              message.sender === "user"
                                ? "bg-purple-400 text-white rounded-tl-[17px] rounded-tr-[17px] rounded-bl-[17px]"
                                : "bg-white text-black rounded-tl-[17px] rounded-tr-[17px] rounded-br-[17px]"
                            }`}
                            style={{
                              fontFamily: "Be Vietnam Pro, sans-serif",
                            }}
                          >
                            <p>{message.content}</p>
                          </div>
                        </motion.div>
                      ))}
                  </div>
                  <style jsx>{`
                    .chat-scroll-container::-webkit-scrollbar {
                      display: none;
                    }
                  `}</style>
                </div>
              </div>
            </div>

            {/* Recording Control Buttons */}
            <div className="flex justify-center pb-9 2k:pb-12">
              {recordingState === "idle" && (
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                >
                  <button
                    onClick={handleStartRecording}
                    className="flex items-center justify-center gap-3 w-[200px] h-11 2k:w-[250px] 2k:h-16 rounded-[50px] bg-white border-[1.5px] border-[#46E9D9] text-text-primary hover:bg-[#f0fffe] transition-colors"
                    style={{ fontFamily: "Lexend, sans-serif" }}
                  >
                    <RecordCircleIcon className="w-4 h-4 2k:w-5 2k:h-5" />
                    <span className="font-medium text-[14px] 2k:text-[18px]">
                      Start recording
                    </span>
                  </button>
                </motion.div>
              )}

              {/* Countdown Display */}
              {recordingState === "countdown" && countdownValue > 0 && (
                <div
                  className="flex flex-col items-center justify-center w-16 h-11 2k:w-16 2k:h-16 p-[10px]"
                  style={{ fontFamily: "Be Vietnam Pro, sans-serif" }}
                >
                  <motion.span
                    key={countdownValue}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 1.5, opacity: 0 }}
                    className="text-[#001a32] text-[36px] 2k:text-[48px] font-semibold leading-[48px] 2k:leading-[60px]"
                  >
                    {countdownValue}
                  </motion.span>
                </div>
              )}

              {recordingState === "recording" && (
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                >
                  <button
                    onClick={handlePauseRecording}
                    className="flex items-center justify-center gap-3 w-[200px] h-11 2k:w-[250px] 2k:h-16 rounded-[50px] bg-white border-[1.5px] border-[#46E9D9] text-text-primary hover:bg-[#f0fffe] transition-colors"
                    style={{ fontFamily: "Lexend, sans-serif" }}
                  >
                    <Icon
                      name="pause"
                      size="sm"
                      className="w-4 h-4 2k:w-5 2k:h-5"
                    />
                    <span className="font-medium text-[14px] 2k:text-[18px]">
                      Pause
                    </span>
                  </button>
                </motion.div>
              )}

              {recordingState === "paused" && (
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                >
                  <button
                    onClick={handleResumeRecording}
                    className="flex items-center justify-center gap-3 w-[200px] h-11 2k:w-[250px] 2k:h-16 rounded-[50px] bg-white border-[1.5px] border-[#46E9D9] text-text-primary hover:bg-[#f0fffe] transition-colors"
                    style={{ fontFamily: "Lexend, sans-serif" }}
                  >
                    <Icon
                      name="play"
                      size="sm"
                      className="w-4 h-4 2k:w-5 2k:h-5"
                    />
                    <span className="font-medium text-[14px] 2k:text-[18px]">
                      Resume
                    </span>
                  </button>
                </motion.div>
              )}
            </div>
          </>
        )}

        {/* Generating Stage */}
        {flowStage === "generating" && (
          <>
            {/* Header */}
            <div className="flex items-start justify-between px-9 pt-9 2k:px-12 2k:pt-12">
              <h2
                className="font-semibold text-text-primary text-[24px] 2k:text-[32px] h-[30px] 2k:h-[40px] leading-normal"
                style={{ fontFamily: "Lexend, sans-serif" }}
              >
                {firstName || "Your"}&apos;s {modeString} resume
              </h2>
            </div>

            {/* Video Screen with Dark Overlay */}
            <div className="flex-1 px-9 pt-6 pb-6 2k:px-12 2k:pt-6 2k:pb-6">
              <div className="w-full h-full rounded-[24px] overflow-hidden relative flex items-center justify-center">
                {/* Background - Gray Placeholder (same size as recording video area) */}
                <div className="absolute inset-0 bg-gradient-to-br from-gray-200 to-gray-300" />
                {/* Dark Overlay */}
                <div className="absolute inset-0 bg-black/20 rounded-[24px]" />

                {/* Generating Popup */}
                <div
                  className="relative bg-white w-[684px] h-[384px] rounded-[12px] flex flex-col items-center justify-center gap-9 px-16 py-9"
                  style={{
                    boxShadow: "2px 2px 7px 2px rgba(191, 191, 191, 0.25)",
                  }}
                >
                  {/* Loading Spinner */}
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    className="w-12 h-12"
                  >
                    <Icon
                      name="loader-2"
                      size="xl"
                      className="w-12 h-12 text-[#001a32]"
                    />
                  </motion.div>
                  {/* Text */}
                  <p
                    className="text-[24px] text-text-primary font-semibold text-center"
                    style={{ fontFamily: "Lexend, sans-serif" }}
                  >
                    {isSaving && uploadProgress > 0
                      ? `Uploading recording... ${uploadProgress}%`
                      : isSaving
                        ? `Saving your ${modeString} resume...`
                        : "Pivotor is generating your skill summary"}
                  </p>
                </div>
              </div>
            </div>

            {/* Spacer to match recording stage button area height */}
            <div className="pb-9 2k:pb-12">
              <div className="h-11 2k:h-16" />
            </div>
          </>
        )}

        {/* Confirmation Stage */}
        {flowStage === "confirmation" && (
          <div className="flex flex-col gap-6 2k:gap-9 p-9 2k:p-12 h-full">
            {/* Header */}
            <div className="flex items-start justify-between">
              <h2
                className="font-semibold text-text-primary text-[24px] 2k:text-[32px] leading-normal"
                style={{ fontFamily: "Lexend, sans-serif" }}
              >
                {firstName || "Your"}&apos;s {modeString} resume
              </h2>
            </div>

            {/* Video Screen with Dark Overlay and Popup */}
            <div className="flex-1 rounded-[24px] overflow-hidden relative flex items-center justify-center">
              {/* Background - Gradient */}
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, #ECEBFF 0%, #E5F1FF 100%)",
                }}
              />

              {/* Confirmation Popup */}
              <div
                className="relative bg-white w-[684px] h-[384px] rounded-[12px] flex flex-col items-center justify-center gap-9 px-16 py-9"
                style={{
                  boxShadow: "2px 2px 7px 2px rgba(191, 191, 191, 0.25)",
                }}
              >
                {/* Top Section - Title and Description */}
                <div className="flex flex-col gap-4 items-center text-center w-full">
                  <h3
                    className="text-[24px] font-semibold text-text-primary"
                    style={{ fontFamily: "Lexend, sans-serif" }}
                  >
                    Dive into
                    <br />
                    new career possibilities.
                  </h3>
                  <p
                    className="text-[16px] text-text-tertiary font-light leading-[20px]"
                    style={{ fontFamily: "Be Vietnam Pro, sans-serif" }}
                  >
                    Your skills are looking sharp, and we&apos;ve noticed.
                    <br />
                    Check out Pivotor AI&apos;s career path suggestions now.
                  </p>
                </div>

                {/* Bottom Section - Skills Summary */}
                <div className="flex flex-col gap-3 items-center w-full">
                  <div className="flex flex-col gap-4 w-full">
                    <h4
                      className="text-[24px] font-semibold text-text-primary text-center"
                      style={{ fontFamily: "Lexend, sans-serif" }}
                    >
                      Pivotor AI&apos;s summary of your skills
                    </h4>
                    {/* Gray Box */}
                    <div
                      className="w-full rounded-[12px] p-3"
                      style={{ backgroundColor: "rgba(212, 212, 212, 0.2)" }}
                    >
                      <p
                        className="text-[14px] text-[#001a32] leading-normal"
                        style={{ fontFamily: "Be Vietnam Pro, sans-serif" }}
                      >
                        {skillSummary ? (
                          // Display skill summary from API (with highlighted skills if processed)
                          Array.isArray(skillSummary) ? (
                            skillSummary
                          ) : (
                            <span className="font-extralight">
                              {skillSummary}
                            </span>
                          )
                        ) : (
                          // Default fallback text
                          <>
                            <span className="font-extralight">
                              {firstName || "You"} excel in pediatric care,{" "}
                            </span>
                            <span className="font-medium italic text-purple-400">
                              combining collaborative care planning
                            </span>
                            <span className="font-extralight">, </span>
                            <span className="font-medium italic text-purple-400">
                              precise documentation
                            </span>
                            <span className="font-extralight">, and </span>
                            <span className="font-medium italic text-purple-400">
                              patient-centered decision-making
                            </span>
                            <span className="font-extralight">
                              {" "}
                              to catch issues early and improve outcomes.
                            </span>
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                  {/* Link */}
                  <p
                    className="text-[14px] text-[#001a32] italic font-thin text-center"
                    style={{ fontFamily: "Be Vietnam Pro, sans-serif" }}
                  >
                    Want to review your resume?{" "}
                    <Link href="/profile" className="underline">
                      Take me to My Profile
                    </Link>
                  </p>
                </div>
              </div>
            </div>

            {/* Confirmation CTAs */}
            <div className="flex gap-3 2k:gap-6 justify-end">
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              >
                <button
                  onClick={handleReRecord}
                  className="flex items-center justify-center gap-1 2k:gap-3 w-[200px] h-11 2k:w-[250px] 2k:h-16 rounded-[50px] bg-white border-[1.5px] border-[#46E9D9] text-[#001a32] hover:bg-[#f0fffe] transition-colors"
                  style={{ fontFamily: "Lexend, sans-serif" }}
                >
                  <VideoRecordIcon className="w-[19px] h-[13px] 2k:w-[23px] 2k:h-[16px]" />
                  <span className="font-medium text-[14px] 2k:text-[18px]">
                    Re-record
                  </span>
                </button>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              >
                <button
                  onClick={handleCloseAndReturn}
                  className="flex items-center justify-center gap-3 w-[180px] h-11 2k:w-[200px] 2k:h-16 rounded-[42px] bg-background-brand text-text-primary hover:bg-[#3dd9c9] transition-colors cursor-pointer"
                  style={{ fontFamily: "Lexend, sans-serif" }}
                >
                  <span className="font-medium text-[14px] 2k:text-[18px]">
                    Close
                  </span>
                </button>
              </motion.div>
            </div>
          </div>
        )}
      </motion.div>

      {/* Microphone / camera permission denied popup */}
      {showMicPermissionPopup && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
          aria-modal="true"
          role="alertdialog"
          aria-labelledby="permission-popup-title"
          aria-describedby="permission-popup-desc"
        >
          <div className="bg-white rounded-[24px] shadow-2xl max-w-md w-full p-6 2k:p-8 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: "rgba(255, 82, 87, 0.15)" }}
              >
                <Icon
                  name="mic"
                  size="md"
                  className="w-5 h-5 text-[#FF5257]"
                  aria-hidden
                />
              </div>
              <h3
                id="permission-popup-title"
                className="font-semibold text-[#001A32] text-[18px] 2k:text-[20px]"
                style={{ fontFamily: "Lexend, sans-serif" }}
              >
                {inputMode === "video"
                  ? "Microphone and camera access required"
                  : "Microphone access required"}
              </h3>
            </div>
            <p
              id="permission-popup-desc"
              className="text-[#5C6B7A] text-[14px] 2k:text-[16px] leading-relaxed"
              style={{ fontFamily: "Be Vietnam Pro, sans-serif" }}
            >
              {inputMode === "video"
                ? "Video recording needs microphone and camera access. Please allow both permissions in your browser and try again."
                : "Audio recording needs microphone access. Please allow microphone permission in your browser and try again."}
            </p>
            <div className="flex justify-end pt-2">
              <Button
                variant="primary"
                onClick={() => setShowMicPermissionPopup(false)}
                className="bg-[#FF5257] text-white hover:bg-[#e0484d] border-0"
              >
                OK
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoResume;
