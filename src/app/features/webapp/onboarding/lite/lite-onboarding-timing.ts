export const LITE_INLINE_FEEDBACK_MIN_MS = 800;
export const LITE_INLINE_FEEDBACK_MAX_MS = 1200;

export const LITE_POST_FEEDBACK_HOLD_MS = 3000;

export const LITE_NAV_LOADER_THRESHOLD_MS = 3000;

export function liteRandomFeedbackDelayMs(): number {
  const span = LITE_INLINE_FEEDBACK_MAX_MS - LITE_INLINE_FEEDBACK_MIN_MS + 1;
  return LITE_INLINE_FEEDBACK_MIN_MS + Math.floor(Math.random() * span);
}
