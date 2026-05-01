export enum JournalingAudioSessionPhase {
  Connecting = "connecting",
  Live = "live",
}

export const JOURNALING_AUDIO_PHASE_ADVANCE_MS = 2800;

export const JOURNALING_AI_QUESTION_REVEAL_DELAY_MS = 900;

export const JOURNALING_USER_TRANSCRIPT_REVEAL_DELAY_MS = 700;

export const JOURNALING_USER_FOLLOWUP_REVEAL_DELAY_MS = 450;

export const JOURNALING_AUDIO_UI = {
  AI_ASSISTANT_NAME: "Nisa AI",
  AI_SPEAKING_STATUS: "Nisa is speaking",
  SESSION_MODE_LABEL: "Journaling",
  MAX_DURATION_SECONDS: 10 * 60,
  DEMO_ELAPSED_SECONDS: 2 * 60 + 36,
  END_CALL_CTA: "End call",
  CLOSE_ESCAPE_HINT: "End journaling session",
} as const;

export const JOURNALING_AUDIO_AI_QUESTION_TEMPLATE =
  "{name}, tell me more about this new skill that you’ve acquired." as const;

export const JOURNALING_AUDIO_MOCK_USER_TRANSCRIPT =
  "I worked with a multidisciplinary team to adapt a care plan for a teenager with cystic fibrosis, making sure their treatments fit around school and social activities without compromising their health. I kept timely, detailed records of their lung function, weight, and adherence, which helped us catch subtle signs of decline early. This allowed us to adjust their plan quickly and keep them active in school and with friends." as const;

export const JOURNALING_AUDIO_MOCK_USER_FOLLOWUP =
  "The experience reinforced for me how accurate documentation isn’t just paperwork — it’s a tool that directly impacts patient outcomes, and it’s something I consistently bring to my practice." as const;

export function formatJournalingSessionTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, "0")}`;
}

export function formatJournalingSessionDurationProse(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m} min ${r} sec`;
}

export function buildJournalingAiQuestion(firstName: string): string {
  const name = firstName.trim() || "there";
  return JOURNALING_AUDIO_AI_QUESTION_TEMPLATE.replace("{name}", name);
}
