import type { AboutYouView } from "../types";

const GENERATING_PROMPT_ONLY_VIEWS = [
  "generating_to_role",
  "generating_after_role",
  "generating_work_setting",
  "generating_sentiment",
  "generating_to_direction",
  "generating_direction_1",
  "generating_direction_2",
  "generating_direction_3",
  "generating_direction_4",
  "generating_direction_5",
  "generating_direction_applied",
  "generating_direction_7",
  "generating_direction_8",
  "generating_where_move",
  "generating_where_resume",
  "generating_where_resume_transition",
  "generating_driving_change_reasons",
  "generating_driving_change_comfort",
  "generating_driving_change_comfort_transition",
  "generating_your_wants_skills",
  "generating_your_wants_not_wants",
  "generating_your_wants_not_wants_transition",
  "generating_video_resume_intro",
] as const satisfies readonly AboutYouView[];

const SET = new Set<string>(GENERATING_PROMPT_ONLY_VIEWS);

export function isGeneratingPromptOnlyView(view: AboutYouView): boolean {
  return SET.has(view);
}
