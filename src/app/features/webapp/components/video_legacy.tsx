/**
 * ARCHIVED — not imported anywhere. Preserved for reference only.
 *
 * Removed from `video.tsx` on 2026-04-19 as part of the video-resume
 * production hardening. This file collects the code paths that no longer
 * ship in the active component:
 *
 *   1. MOCK_MODE + MockWebSocket — local dev scaffolding that faked an
 *      entire AI conversation via timers. Superseded by running the real
 *      backend-api dev server; not worth maintaining a second code path.
 *   2. Text mode — "Short on time? Type instead" path with its own session
 *      bootstrap, chat UI, answer.submit protocol, and input field.
 *   3. Silence detection UI — silence.detected / silence.cancelled WS events
 *      with a countdown banner. Legacy Deepgram-scripted path only.
 *   4. Guest mode — the unauth entry point used a placeholder user_id; the
 *      new backend requires a Firebase-authenticated user.
 *   5. Legacy WS message handlers — question.present, question.complete,
 *      session.ready, session.timeout, session.closing, processSummaryWithSkills,
 *      THINKING_MESSAGE_ID flow.
 *   6. Old session response shape — reading ws.url, ws.expires_at,
 *      voice_agent block instead of the slim {session_id, ticket_id, policy}
 *      contract.
 *
 * Nothing here compiles as-is; it is a textual archive.
 */

/* eslint-disable */
// @ts-nocheck

// ==================== MOCK MODE ====================
const MOCK_MODE = false;

const MOCK_CONVERSATION = [
  {
    role: "ai",
    text: "Tell me about a clinical skill you've recently developed or improved.",
  },
  {
    role: "user",
    text: "I've been enhancing my patient assessment skills, particularly in identifying early signs of deterioration in post-operative patients.",
  },
  {
    role: "ai",
    text: "Can you give me a specific example of how you applied this skill?",
  },
  {
    role: "user",
    text: "Last month, I noticed subtle changes in a patient's vital signs and breathing pattern. I escalated to the physician immediately, and we were able to intervene before the patient developed respiratory failure.",
  },
  {
    role: "ai",
    text: "How do you see this skill helping you in your future career?",
  },
  {
    role: "user",
    text: "Strong clinical assessment skills will help me provide better patient outcomes and prepare me for advanced practice roles like a Clinical Nurse Specialist or Nurse Practitioner.",
  },
  {
    role: "ai",
    text: "Thank you for sharing! I'll now generate a summary of your skills.",
  },
];

class MockWebSocket {
  onopen: (() => void) | null = null;
  onmessage: ((event: { data: string }) => void) | null = null;
  onerror: ((error: Event) => void) | null = null;
  onclose: ((event: { code: number; reason: string }) => void) | null = null;
  onconversationend: (() => void) | null = null;
  readyState: number = 0;

  private conversationIndex = 0;
  private conversationTimer: NodeJS.Timeout | null = null;
  private isRunning = false;

  constructor(url: string) {
    console.log("[MOCK] WebSocket connecting to:", url);
    setTimeout(() => {
      this.readyState = 1;
      this.onopen?.();
    }, 500);
  }

  startConversation() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.conversationIndex = 0;
    setTimeout(() => this.sendNextMessage(), 1000);
  }

  private sendNextMessage() {
    if (!this.isRunning || this.conversationIndex >= MOCK_CONVERSATION.length) {
      if (
        this.isRunning &&
        this.conversationIndex >= MOCK_CONVERSATION.length
      ) {
        this.isRunning = false;
        setTimeout(() => this.onconversationend?.(), 2000);
      }
      return;
    }

    const item = MOCK_CONVERSATION[this.conversationIndex]!;

    if (item.role === "ai") {
      const message = {
        type: "question.present",
        turn_id: `mock-q-${this.conversationIndex}`,
        payload: { text: item.text },
      };
      this.onmessage?.({ data: JSON.stringify(message) });
      this.conversationIndex++;

      if (this.conversationIndex >= MOCK_CONVERSATION.length) {
        this.isRunning = false;
        setTimeout(() => this.onconversationend?.(), 3000);
        return;
      }

      this.conversationTimer = setTimeout(() => this.sendNextMessage(), 3000);
    } else {
      const partialText = item.text.slice(0, 20) + "...";

      const partialMessage = {
        type: "transcript.live",
        turn_id: `mock-t-${this.conversationIndex}`,
        payload: {
          chunk: partialText,
          accumulated: partialText,
          question_id: `q-${this.conversationIndex}`,
        },
      };
      this.onmessage?.({ data: JSON.stringify(partialMessage) });

      setTimeout(() => {
        if (!this.isRunning) return;

        const finalMessage = {
          type: "transcript.live",
          turn_id: `mock-t-${this.conversationIndex}`,
          payload: {
            chunk: item.text,
            accumulated: item.text,
            question_id: `q-${this.conversationIndex}`,
          },
        };
        this.onmessage?.({ data: JSON.stringify(finalMessage) });
        this.conversationIndex++;
        this.conversationTimer = setTimeout(() => this.sendNextMessage(), 2000);
      }, 2000);
    }
  }

  stopConversation() {
    this.isRunning = false;
    if (this.conversationTimer) {
      clearTimeout(this.conversationTimer);
      this.conversationTimer = null;
    }
  }

  send(data: string | Blob | ArrayBuffer) {
    console.log("[MOCK] WebSocket send:", data);
  }

  close() {
    this.readyState = 3;
    this.stopConversation();
    this.onclose?.({ code: 1000, reason: "Normal closure" });
  }
}
// ==================== END MOCK MODE ====================

// ==================== GUEST MODE ====================
const GUEST_USER_ID = "00000000-0000-0000-0000-000000000000";
const GUEST_DISPLAY_NAME = "Guest User";

// In the active component the following branched on guestMode:
// - effectiveUserId = guestMode ? GUEST_USER_ID : user?.user_id
// - displayName     = guestMode ? GUEST_DISPLAY_NAME : profile?.full_name || ...
// ==================== END GUEST MODE ====================

// ==================== TEXT MODE: handleModeSelect branch ====================
// Ran when handleModeSelect("text") was invoked. Immediately created a session
// and opened the WebSocket — no mic/camera permissions, no MediaRecorder.
const handleModeSelect_textBranch = async (
  mode,
  effectiveUserId,
  roleId,
  displayName,
  connectWebSocket,
  setSessionId,
  sessionIdRef,
  setFlowStage,
  setWsError,
) => {
  try {
    const userId = effectiveUserId;
    if (!userId) {
      setWsError("User not authenticated");
      return;
    }

    if (MOCK_MODE) {
      const createdSessionId = `mock-session-${Date.now()}`;
      setSessionId(createdSessionId);
      const wsUrl = `mock://video-resume/${createdSessionId}`;
      connectWebSocket(createdSessionId, wsUrl, mode);
    } else {
      const sessionResponse = await /* legacyCreateSession */ null;
      const createdSessionId = sessionResponse.session_id;
      setSessionId(createdSessionId);
      sessionIdRef.current = createdSessionId;

      const timeUntilExpiry =
        /* legacyGetTimeUntilExpiry */ sessionResponse.ws.expires_at;
      if (timeUntilExpiry <= 0) {
        setWsError("Session ticket expired. Please try again.");
        return;
      }

      const wsUrl = sessionResponse.ws.url;
      connectWebSocket(createdSessionId, wsUrl, mode);
    }

    setFlowStage("recording");
  } catch (error) {
    setWsError("Failed to start text session");
  }
};
// ==================== END TEXT MODE ====================

// ==================== handleSendText — text mode answer submission ====================
const handleSendText = (
  textInput,
  wsConnectionRef,
  currentTurnId,
  setTextInput,
  setChatMessages,
  pendingQuestionRef,
  questionToUserMessageIdRef,
  setCurrentTurnId,
  setCurrentQuestionId,
  speakQuestion,
  setWsError,
  THINKING_MESSAGE_ID,
) => {
  if (textInput.trim() && wsConnectionRef.current && currentTurnId) {
    const answerMessage = {
      type: "answer.submit",
      turn_id: currentTurnId,
      payload: { text: textInput.trim() },
    };

    try {
      wsConnectionRef.current.send(JSON.stringify(answerMessage));
      const userContent = textInput;
      setTextInput("");

      const pending = pendingQuestionRef.current;
      if (pending) pendingQuestionRef.current = null;

      setChatMessages((prev) => {
        const withUser = [
          ...prev,
          {
            id: Date.now().toString(),
            sender: "user",
            content: userContent,
            timestamp: new Date(),
          },
        ];
        if (pending) {
          if (pending.question_id) {
            questionToUserMessageIdRef.current.delete(pending.question_id);
          }
          return [
            ...withUser,
            {
              id: pending.turn_id || `q-${Date.now()}`,
              sender: "ai",
              content: pending.text,
              timestamp: new Date(),
            },
          ];
        }
        return [
          ...withUser,
          {
            id: THINKING_MESSAGE_ID,
            sender: "ai",
            content: "...",
            timestamp: new Date(),
          },
        ];
      });

      if (pending) {
        if (pending.turn_id) setCurrentTurnId(pending.turn_id);
        if (pending.question_id) setCurrentQuestionId(pending.question_id);
        speakQuestion(pending.text);
      }
    } catch (error) {
      setWsError("Failed to send answer");
    }
  }
};
// ==================== END handleSendText ====================

// ==================== Legacy WS message handlers ====================
// The active connectWebSocket used to dispatch on a wider set of event types
// for the Deepgram-scripted interview path. Replaced by the voice-agent-only
// protocol (transcript.live + voice_agent.* + error).
const legacyWSMessageHandlers = (message, context) => {
  switch (message.type) {
    case "question.present": {
      // AI presents a question. Queued if previous question was unanswered
      // (no double-prompting). Pre-populates a "Listening..." user bubble.
      // Speaks the question aloud via SpeechSynthesis.
      break;
    }

    case "transcript.live": {
      // Legacy (non-voice-agent) path:
      //   Deepgram word-by-word reveal via transcriptTargetRef interval,
      //   keyed by question_id instead of turn_index.
      break;
    }

    case "session.timeout": {
      // Backend-enforced hard session limit — ended the interview.
      break;
    }

    case "session.ready": {
      // Initial ready event with policy payload.
      break;
    }

    case "question.complete": {
      // Question wrapped up — cleared silence countdown, inserted a "..."
      // thinking bubble while the backend prepared the next question.
      break;
    }

    case "silence.detected": {
      // Backend detected 6 s of silence; frontend displayed a local
      // countdown banner (Moving to next question in Xs...) until either the
      // user resumed speaking or auto-advance kicked in.
      break;
    }

    case "silence.cancelled": {
      // User spoke during the silence countdown — banner cleared.
      break;
    }

    case "session.closing": {
      // Final event carrying summary + extracted_skills; frontend ran
      // processSummaryWithSkills to highlight skill phrases in the UI.
      break;
    }
  }
};
// ==================== END Legacy WS message handlers ====================

// ==================== processSummaryWithSkills ====================
// Replaces {skill_1}, {skill_2}, ... placeholders in the LLM-generated
// summary with highlighted spans. Tied to the legacy session.closing payload.
function processSummaryWithSkills(summary, extractedSkills) {
  // (Implementation preserved inline in video.tsx at the time of archival.)
}
// ==================== END processSummaryWithSkills ====================

// ==================== Silence countdown state ====================
// const [silenceCountdown, setSilenceCountdown] = useState<number | null>(null);
// const silenceCountdownRef = useRef<NodeJS.Timeout | null>(null);
// Cleanup in handleCloseAndReturn + unmount + silence.detected/cancelled handlers.
// UI: an amber banner "Moving to next question in {silenceCountdown}s..."
// rendered inside the Talena AI chat box.
// ==================== END Silence countdown state ====================

// ==================== Mock WS recording-state effect ====================
// useEffect(() => {
//   if (!MOCK_MODE || !mockWsRef.current) return;
//   if (recordingState === "recording") mockWsRef.current.startConversation();
//   else if (recordingState === "paused") mockWsRef.current.stopConversation();
// }, [recordingState]);
// ==================== END Mock WS recording-state effect ====================

export {};
