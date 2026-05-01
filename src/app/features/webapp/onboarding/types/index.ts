export type AboutYouInlinePhase =
  | "idle"
  | "awaiting_prompt_reveal"
  | "post_reveal_hold";

/** @deprecated Use AboutYouInlinePhase */
export type AboutYouNamePhase = AboutYouInlinePhase;

export type AboutYouView =
  | "welcome"
  | "ask_name"
  | "generating_after_name"
  | "name_ack"
  | "generating_to_role"
  | "ask_role"
  | "generating_after_role"
  | "role_ack"
  | "work_setting"
  | "generating_work_setting"
  | "work_setting_ack"
  | "sentiment"
  | "generating_sentiment"
  | "sentiment_ack"
  | "generating_to_direction"
  | "direction_open_question"
  | "generating_direction_1"
  | "direction_first_ack"
  | "generating_direction_2"
  | "direction_role_suggestions"
  | "generating_direction_3"
  | "direction_role_ack"
  | "generating_direction_4"
  | "direction_exploring"
  | "generating_direction_5"
  | "direction_exploring_ack"
  | "direction_applied_roles"
  | "generating_direction_applied"
  | "direction_job_matches"
  | "generating_direction_7"
  | "direction_work_setup"
  | "generating_direction_8"
  | "direction_work_setup_ack"
  | "where_at_move"
  | "generating_where_move"
  | "where_at_move_ack"
  | "generating_where_resume_transition"
  | "where_at_resume"
  | "generating_where_resume"
  | "where_at_resume_ack"
  | "driving_change_reasons"
  | "generating_driving_change_reasons"
  | "driving_change_reasons_ack"
  | "generating_driving_change_comfort_transition"
  | "driving_change_comfort"
  | "generating_driving_change_comfort"
  | "driving_change_comfort_ack"
  | "your_wants_skills"
  | "generating_your_wants_skills"
  | "your_wants_skills_ack"
  | "generating_your_wants_not_wants_transition"
  | "your_wants_not_wants"
  | "generating_your_wants_not_wants"
  | "your_wants_not_wants_ack"
  | "video_resume_intro"
  | "generating_video_resume_intro"
  | "video_resume_intro_ack";

export type ProgressHeaderVariant = "logo_only" | "full";

export interface CardOption {
  id: string;
  icon: string;
  title: string;
  subtitle: string;
}

export interface DirectionRoleOption extends CardOption {
  tag: string;
}

export interface WhereAtOption {
  id: string;
  title: string;
  subtitle: string;
}

export interface OnboardingFlowSnapshot {
  view: AboutYouView;
  displayName: string;
  currentRole: string;
  draftInput: string;
  selectedWorkSettingIds: string[];
  selectedSentimentIds: string[];
  workSettingSummary: string;
  aiLineForName: string | null;
  aiLineForRole: string | null;
  aiLineWorkSetting: string | null;
  aiLineSentiment: string | null;
  sentimentSummary: string;
  directionYearVision: string;
  aiDirectionFirst: string | null;
  selectedDirectionRoleIds: string[];
  directionRoleSummary: string;
  aiDirectionRoles: string | null;
  selectedExploringIds: string[];
  exploringSummary: string;
  aiDirectionExploring: string | null;
  appliedRoleChips: string[];
  /** Labels shown as separate feedback cards above the prompt on job matches (Figma 15316:54868). */
  jobMatchFooterLabels: string[];
  aiDirectionWorkSetup: string | null;
  selectedDirectionWorkSetupIds: string[];
  directionWorkSetupSummary: string;
  whereMoveSelectedId: string | null;
  whereResumeSelectedId: string | null;
  aiWhereMoveAck: string | null;
  aiWhereResumeAck: string | null;
  selectedDrivingReasonIds: string[];
  aiDrivingChangeReasonsAck: string | null;
  selectedDrivingComfortId: string | null;
  aiDrivingChangeComfortAck: string | null;
  selectedYourWantsSkillIds: string[];
  aiYourWantsSkillsAck: string | null;
  selectedYourWantsNotWantIds: string[];
  aiYourWantsNotWantsAck: string | null;
  videoResumeSelectedId: string | null;
  aiVideoResumeIntroAck: string | null;
  isAwaitingMock: boolean;
  validationError: string | null;
  namePhase: AboutYouInlinePhase;
  rolePhase: AboutYouInlinePhase;
  workSettingPhase: AboutYouInlinePhase;
  sentimentPhase: AboutYouInlinePhase;
  directionOpenPhase: AboutYouInlinePhase;
  directionRolesPhase: AboutYouInlinePhase;
  directionExploringPhase: AboutYouInlinePhase;
  directionAppliedRolesPhase: AboutYouInlinePhase;
  directionJobMatchesPhase: AboutYouInlinePhase;
  directionWorkSetupPhase: AboutYouInlinePhase;
  aiLineDirectionAppliedRoles: string | null;
  aiLineDirectionJobMatches: string | null;
  whereAtMovePhase: AboutYouInlinePhase;
  whereAtResumePhase: AboutYouInlinePhase;
  drivingReasonsPhase: AboutYouInlinePhase;
  drivingComfortPhase: AboutYouInlinePhase;
  yourWantsSkillsPhase: AboutYouInlinePhase;
  yourWantsNotWantsPhase: AboutYouInlinePhase;
  videoResumeIntroPhase: AboutYouInlinePhase;
  /** True while About You auto-navigation runs longer than ONBOARDING_NAV_LOADER_THRESHOLD_MS. */
  showDelayedNavLoader: boolean;
}
