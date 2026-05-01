import { useState, useRef, useCallback, useEffect } from "react";

// ── Types ──────────────────────────────────────────────────────────────────

export interface VoiceSessionConfig {
  sessionLimitSeconds: number;
  wrapupWarningSeconds: number;
}

export interface VoiceTranscript {
  role: "ai" | "user";
  text: string;
  isFinal: boolean;
  turnIndex?: number;
  refined?: boolean;
}

// ── Constants ──────────────────────────────────────────────────────────────

const VOICE_SAMPLE_RATE = 24000; // Must match backend provider (OpenAI = 24kHz)
const PCM_BUFFER_SIZE = 4096; // ScriptProcessorNode buffer size

// ── Temporary diagnostic flag (set false to disable) ───────────────────
const TRACE_SESSION_START = false;

// ── Helpers ────────────────────────────────────────────────────────────────

/** Linear resample from one sample rate to another. */
function resampleBuffer(
  input: Float32Array,
  fromRate: number,
  toRate: number,
): Float32Array {
  if (fromRate === toRate) return input;
  const ratio = fromRate / toRate;
  const outputLength = Math.round(input.length / ratio);
  const output = new Float32Array(outputLength);
  for (let i = 0; i < outputLength; i++) {
    const srcIndex = i * ratio;
    const low = Math.floor(srcIndex);
    const high = Math.min(low + 1, input.length - 1);
    const frac = srcIndex - low;
    output[i] = input[low]! * (1 - frac) + input[high]! * frac;
  }
  return output;
}

// ── Hook ───────────────────────────────────────────────────────────────────

export function useVoiceSession() {
  const [isActive, setIsActive] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Refs for session state (no re-renders during streaming)
  const wsRef = useRef<WebSocket | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const playbackContextRef = useRef<AudioContext | null>(null);
  const playbackTimeRef = useRef(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const wrapupSentRef = useRef(false);
  const remainingRef = useRef(0);
  const isActiveRef = useRef(false);

  // Callbacks as refs so consumer can update without hook re-run
  const onTranscript = useRef<((t: VoiceTranscript) => void) | null>(null);
  const onSessionEnd = useRef<(() => void) | null>(null);

  // Diagnostic trace (temporary)
  const traceT0Ref = useRef(0);
  const traceFirstCaptureRef = useRef(false);
  const traceFirstSendRef = useRef(false);
  const traceFirstPlayRef = useRef(false);

  // ── Stop / Cleanup ─────────────────────────────────────────────────────

  const stop = useCallback(() => {
    const wasActive = isActiveRef.current;
    isActiveRef.current = false;

    // Clear timer
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    // Disconnect audio capture pipeline
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current.onaudioprocess = null;
      processorRef.current = null;
    }
    if (sourceRef.current) {
      sourceRef.current.disconnect();
      sourceRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }

    // Close playback context
    if (playbackContextRef.current) {
      playbackContextRef.current.close().catch(() => {});
      playbackContextRef.current = null;
    }
    playbackTimeRef.current = 0;

    wrapupSentRef.current = false;
    wsRef.current = null;

    setIsActive(false);
    setRemainingSeconds(0);

    if (wasActive) {
      onSessionEnd.current?.();
    }
  }, []);

  // ── Start ──────────────────────────────────────────────────────────────

  const start = useCallback(
    (config: VoiceSessionConfig, ws: WebSocket, micStream: MediaStream) => {
      if (isActiveRef.current) {
        console.warn("[VoiceSession] Already active, ignoring start()");
        return;
      }

      setError(null);
      wsRef.current = ws;
      isActiveRef.current = true;

      if (TRACE_SESSION_START) {
        traceT0Ref.current = performance.now();
        traceFirstCaptureRef.current = false;
        traceFirstSendRef.current = false;
        traceFirstPlayRef.current = false;
        console.log(`[TRACE] voiceSession.start() called | t=0ms`);
      }

      try {
        // ── PCM capture from mic via ScriptProcessorNode ──────────────
        const audioCtx = new AudioContext({ sampleRate: VOICE_SAMPLE_RATE });
        audioContextRef.current = audioCtx;

        // Verify actual sample rate — browser may not support 24kHz
        const actualRate = audioCtx.sampleRate;
        if (actualRate !== VOICE_SAMPLE_RATE) {
          console.warn(
            `[VoiceSession] Requested ${VOICE_SAMPLE_RATE}Hz but got ${actualRate}Hz — will resample`,
          );
        }

        const source = audioCtx.createMediaStreamSource(micStream);
        sourceRef.current = source;

        // ScriptProcessorNode: captures raw PCM samples
        const processor = audioCtx.createScriptProcessor(PCM_BUFFER_SIZE, 1, 1);
        processorRef.current = processor;

        processor.onaudioprocess = (event) => {
          if (
            !isActiveRef.current ||
            !wsRef.current ||
            wsRef.current.readyState !== WebSocket.OPEN
          ) {
            return;
          }

          const float32 = event.inputBuffer.getChannelData(0);

          if (TRACE_SESSION_START && !traceFirstCaptureRef.current) {
            traceFirstCaptureRef.current = true;
            const t = Math.round(performance.now() - traceT0Ref.current);
            console.log(
              `[TRACE] First mic frame captured | t=${t}ms | audioCtx.state=${audioCtx.state}`,
            );
          }

          // Resample if browser gave us a different rate than 24kHz
          const samples =
            actualRate !== VOICE_SAMPLE_RATE
              ? resampleBuffer(float32, actualRate, VOICE_SAMPLE_RATE)
              : float32;

          // Convert Float32 samples to Int16 PCM
          const int16 = new Int16Array(samples.length);
          for (let i = 0; i < samples.length; i++) {
            const s = Math.max(-1, Math.min(1, samples[i]!));
            int16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
          }

          // Send as binary frame on the existing WS
          wsRef.current.send(int16.buffer);

          if (TRACE_SESSION_START && !traceFirstSendRef.current) {
            traceFirstSendRef.current = true;
            const t = Math.round(performance.now() - traceT0Ref.current);
            console.log(
              `[TRACE] First mic frame sent via WS | t=${t}ms | wsState=${wsRef.current?.readyState} | bytes=${int16.buffer.byteLength}`,
            );
          }
        };

        source.connect(processor);
        // Connect through a zero-gain node to prevent mic audio from playing
        // through speakers (which would cause feedback). ScriptProcessorNode
        // requires being connected to the audio graph to fire onaudioprocess.
        const silentGain = audioCtx.createGain();
        silentGain.gain.value = 0;
        processor.connect(silentGain);
        silentGain.connect(audioCtx.destination);

        // ── Audio playback context ────────────────────────────────────
        playbackContextRef.current = new AudioContext({
          sampleRate: VOICE_SAMPLE_RATE,
        });
        playbackTimeRef.current = 0;

        // ── Session timer ─────────────────────────────────────────────
        remainingRef.current = config.sessionLimitSeconds;
        setRemainingSeconds(config.sessionLimitSeconds);

        timerRef.current = setInterval(() => {
          remainingRef.current -= 1;
          setRemainingSeconds(remainingRef.current);

          // Wrap-up warning
          if (
            !wrapupSentRef.current &&
            remainingRef.current <= config.wrapupWarningSeconds &&
            remainingRef.current > 0
          ) {
            wrapupSentRef.current = true;
            sendWrapupWarning();
          }

          // Hard stop
          if (remainingRef.current <= 0) {
            console.log("[VoiceSession] Session time limit reached");
            stop();
          }
        }, 1000);

        setIsActive(true);
        console.log("[VoiceSession] Started — capturing PCM at 24kHz");
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to start voice session";
        console.error("[VoiceSession] Start failed:", err);
        setError(message);
        isActiveRef.current = false;
      }
    },
    [stop],
  );

  // ── Handle incoming WS messages (called from video.tsx onmessage) ──────

  const handleAudioData = useCallback((pcmBytes: ArrayBuffer) => {
    const ctx = playbackContextRef.current;
    if (!ctx || !isActiveRef.current) return;

    if (TRACE_SESSION_START && !traceFirstPlayRef.current) {
      traceFirstPlayRef.current = true;
      const t = Math.round(performance.now() - traceT0Ref.current);
      console.log(
        `[TRACE] First handleAudioData | t=${t}ms | playbackCtx.state=${ctx.state} | bytes=${pcmBytes.byteLength}`,
      );
    }

    // Decode PCM16 bytes to Float32 for Web Audio playback
    const int16 = new Int16Array(pcmBytes);
    const float32 = new Float32Array(int16.length);
    for (let i = 0; i < int16.length; i++) {
      float32[i] = int16[i]! / 0x8000;
    }

    // Create audio buffer and schedule playback
    const buffer = ctx.createBuffer(1, float32.length, VOICE_SAMPLE_RATE);
    buffer.copyToChannel(float32, 0);

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);

    // Schedule at the right time to avoid gaps
    const now = ctx.currentTime;
    const startTime = Math.max(now, playbackTimeRef.current);
    source.start(startTime);
    playbackTimeRef.current = startTime + buffer.duration;
  }, []);

  // ── Send wrap-up warning to backend ────────────────────────────────────

  const sendWrapupWarning = useCallback(() => {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) return;

    console.log("[VoiceSession] Sending wrap-up warning");
    try {
      ws.send(JSON.stringify({ type: "voice_agent.wrapup" }));
    } catch (err) {
      console.warn("[VoiceSession] Failed to send wrap-up:", err);
    }
  }, []);

  // ── Cleanup on unmount ─────────────────────────────────────────────────

  useEffect(() => {
    return () => {
      isActiveRef.current = false;
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      if (processorRef.current) {
        processorRef.current.disconnect();
        processorRef.current = null;
      }
      if (sourceRef.current) {
        sourceRef.current.disconnect();
        sourceRef.current = null;
      }
      if (audioContextRef.current) {
        audioContextRef.current.close().catch(() => {});
        audioContextRef.current = null;
      }
      if (playbackContextRef.current) {
        playbackContextRef.current.close().catch(() => {});
        playbackContextRef.current = null;
      }
    };
  }, []);

  const getPlaybackState = useCallback(
    () => playbackContextRef.current?.state ?? "null",
    [],
  );

  return {
    start,
    stop,
    isActive,
    remainingSeconds,
    error,
    handleAudioData,
    onTranscript,
    onSessionEnd,
    getPlaybackState,
  };
}
