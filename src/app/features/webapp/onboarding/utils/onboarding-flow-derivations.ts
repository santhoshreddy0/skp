import { ONBOARDING_MESSAGES } from "../constants/messages";
import type { AboutYouView, OnboardingFlowSnapshot } from "../types";

export type OnboardingBackHandlers = {
  goBackFromAskName: () => void;
  goBackFromNameAck: () => void;
  goBackFromAskRole: () => void;
  goBackFromRoleAck: () => void;
  goBackFromWorkSetting: () => void;
  goBackFromWorkSettingAck: () => void;
  goBackFromSentiment: () => void;
  goBackFromSentimentAck: () => void;
  goBackDirectionOpen: () => void;
  goBackDirectionFirstAck: () => void;
  goBackDirectionRoleSuggestions: () => void;
  goBackDirectionRoleAck: () => void;
  goBackDirectionExploring: () => void;
  goBackDirectionExploringAck: () => void;
  goBackDirectionAppliedRoles: () => void;
  goBackDirectionJobMatches: () => void;
  goBackDirectionWorkSetup: () => void;
  goBackDirectionWorkSetupAck: () => void;
  goBackWhereAtMove: () => void;
  goBackWhereAtMoveAck: () => void;
  goBackWhereAtResume: () => void;
  goBackWhereAtResumeAck: () => void;
  goBackDrivingChangeReasons: () => void;
  goBackDrivingChangeReasonsAck: () => void;
  goBackDrivingChangeComfort: () => void;
  goBackDrivingChangeComfortAck: () => void;
  goBackYourWantsSkills: () => void;
  goBackYourWantsSkillsAck: () => void;
  goBackYourWantsNotWants: () => void;
  goBackYourWantsNotWantsAck: () => void;
  goBackVideoResumeIntro: () => void;
  goBackVideoResumeIntroAck: () => void;
};

export function resolveOnboardingBack(
  view: AboutYouView,
  h: OnboardingBackHandlers,
): (() => void) | undefined {
  switch (view) {
    case "ask_name":
      return h.goBackFromAskName;
    case "name_ack":
      return h.goBackFromNameAck;
    case "ask_role":
      return h.goBackFromAskRole;
    case "role_ack":
      return h.goBackFromRoleAck;
    case "work_setting":
      return h.goBackFromWorkSetting;
    case "work_setting_ack":
      return h.goBackFromWorkSettingAck;
    case "sentiment":
      return h.goBackFromSentiment;
    case "sentiment_ack":
      return h.goBackFromSentimentAck;
    case "direction_open_question":
      return h.goBackDirectionOpen;
    case "direction_first_ack":
      return h.goBackDirectionFirstAck;
    case "direction_role_suggestions":
      return h.goBackDirectionRoleSuggestions;
    case "direction_role_ack":
      return h.goBackDirectionRoleAck;
    case "direction_exploring":
      return h.goBackDirectionExploring;
    case "direction_exploring_ack":
      return h.goBackDirectionExploringAck;
    case "direction_applied_roles":
      return h.goBackDirectionAppliedRoles;
    case "direction_job_matches":
      return h.goBackDirectionJobMatches;
    case "direction_work_setup":
      return h.goBackDirectionWorkSetup;
    case "direction_work_setup_ack":
      return h.goBackDirectionWorkSetupAck;
    case "where_at_move":
      return h.goBackWhereAtMove;
    case "where_at_move_ack":
      return h.goBackWhereAtMoveAck;
    case "where_at_resume":
      return h.goBackWhereAtResume;
    case "where_at_resume_ack":
      return h.goBackWhereAtResumeAck;
    case "driving_change_reasons":
      return h.goBackDrivingChangeReasons;
    case "driving_change_reasons_ack":
      return h.goBackDrivingChangeReasonsAck;
    case "driving_change_comfort":
      return h.goBackDrivingChangeComfort;
    case "driving_change_comfort_ack":
      return h.goBackDrivingChangeComfortAck;
    case "your_wants_skills":
      return h.goBackYourWantsSkills;
    case "your_wants_skills_ack":
      return h.goBackYourWantsSkillsAck;
    case "your_wants_not_wants":
      return h.goBackYourWantsNotWants;
    case "your_wants_not_wants_ack":
      return h.goBackYourWantsNotWantsAck;
    case "video_resume_intro":
      return h.goBackVideoResumeIntro;
    case "video_resume_intro_ack":
      return h.goBackVideoResumeIntroAck;
    default:
      return undefined;
  }
}

export function resolvePromptPlaceholder(view: AboutYouView): string {
  const { prompts, direction, whereAt, drivingChange, yourWants, videoResume } =
    ONBOARDING_MESSAGES;

  switch (view) {
    case "welcome":
      return prompts.careerPath;
    case "ask_name":
    case "generating_after_name":
      return prompts.fullName;
    case "ask_role":
    case "generating_after_role":
    case "generating_to_role":
      return prompts.currentRole;
    case "generating_to_direction":
      return direction.open.placeholder;
    case "work_setting":
    case "generating_work_setting":
      return prompts.workSettingFree;
    case "sentiment":
    case "generating_sentiment":
      return prompts.sentimentFree;
    case "direction_open_question":
    case "generating_direction_1":
      return direction.open.placeholder;
    case "direction_role_suggestions":
    case "generating_direction_2":
    case "generating_direction_3":
      return direction.roleSuggestions.placeholder;
    case "direction_exploring":
    case "generating_direction_4":
    case "generating_direction_5":
      return direction.exploring.placeholder;
    case "direction_applied_roles":
    case "generating_direction_applied":
      return direction.appliedRoles.placeholder;
    case "direction_work_setup":
    case "generating_direction_7":
    case "generating_direction_8":
      return direction.workSetup.placeholder;
    case "direction_job_matches":
      return direction.jobMatches.promptPlaceholder;
    case "where_at_move":
    case "generating_where_move":
      return whereAt.move.placeholder;
    case "where_at_resume":
    case "generating_where_resume":
    case "generating_where_resume_transition":
      return whereAt.resume.placeholder;
    case "driving_change_reasons":
    case "generating_driving_change_reasons":
      return drivingChange.reasons.placeholder;
    case "driving_change_comfort":
    case "generating_driving_change_comfort":
    case "generating_driving_change_comfort_transition":
      return drivingChange.comfort.placeholder;
    case "your_wants_skills":
    case "your_wants_skills_ack":
    case "generating_your_wants_skills":
    case "your_wants_not_wants":
    case "your_wants_not_wants_ack":
    case "generating_your_wants_not_wants":
    case "generating_your_wants_not_wants_transition":
      return yourWants.sharedPlaceholder;
    case "video_resume_intro":
    case "video_resume_intro_ack":
    case "generating_video_resume_intro":
      return videoResume.placeholder;
    case "name_ack":
    case "role_ack":
      return prompts.currentRole;
    default:
      return prompts.careerPath;
  }
}

export function resolvePromptValue(
  view: AboutYouView,
  s: Pick<
    OnboardingFlowSnapshot,
    | "draftInput"
    | "displayName"
    | "currentRole"
    | "workSettingSummary"
    | "sentimentSummary"
    | "directionYearVision"
    | "directionRoleSummary"
    | "exploringSummary"
    | "directionWorkSetupSummary"
  >,
): string {
  switch (view) {
    case "name_ack":
      return s.displayName;
    case "role_ack":
      return s.currentRole;
    case "work_setting_ack":
      return s.workSettingSummary;
    case "sentiment_ack":
      return s.sentimentSummary;
    case "direction_first_ack":
      return s.directionYearVision;
    case "direction_role_ack":
      return s.directionRoleSummary;
    case "direction_exploring_ack":
      return s.exploringSummary;
    case "direction_work_setup_ack":
      return s.directionWorkSetupSummary;
    case "generating_after_name":
      return s.displayName;
    case "generating_to_role":
      return s.displayName;
    case "generating_after_role":
      return s.currentRole;
    case "generating_to_direction":
      return s.draftInput;
    default:
      return s.draftInput;
  }
}

export function resolveAcknowledgement(
  view: AboutYouView,
  s: Pick<
    OnboardingFlowSnapshot,
    | "namePhase"
    | "rolePhase"
    | "workSettingPhase"
    | "sentimentPhase"
    | "directionOpenPhase"
    | "directionRolesPhase"
    | "directionExploringPhase"
    | "directionAppliedRolesPhase"
    | "directionJobMatchesPhase"
    | "directionWorkSetupPhase"
    | "whereAtMovePhase"
    | "whereAtResumePhase"
    | "drivingReasonsPhase"
    | "drivingComfortPhase"
    | "yourWantsSkillsPhase"
    | "yourWantsNotWantsPhase"
    | "videoResumeIntroPhase"
    | "aiLineForName"
    | "aiLineForRole"
    | "aiLineWorkSetting"
    | "aiLineSentiment"
    | "aiDirectionFirst"
    | "aiDirectionRoles"
    | "aiDirectionExploring"
    | "aiLineDirectionAppliedRoles"
    | "aiLineDirectionJobMatches"
    | "aiDirectionWorkSetup"
    | "aiWhereMoveAck"
    | "aiWhereResumeAck"
    | "aiDrivingChangeReasonsAck"
    | "aiDrivingChangeComfortAck"
    | "aiYourWantsSkillsAck"
    | "aiYourWantsNotWantsAck"
    | "aiVideoResumeIntroAck"
  >,
): string | null {
  if (
    view === "ask_name" &&
    s.namePhase === "post_reveal_hold" &&
    s.aiLineForName
  ) {
    return s.aiLineForName;
  }
  if (
    view === "ask_role" &&
    s.rolePhase === "post_reveal_hold" &&
    s.aiLineForRole
  ) {
    return s.aiLineForRole;
  }
  if (
    view === "work_setting" &&
    s.workSettingPhase === "post_reveal_hold" &&
    s.aiLineWorkSetting
  ) {
    return s.aiLineWorkSetting;
  }
  if (
    view === "sentiment" &&
    s.sentimentPhase === "post_reveal_hold" &&
    s.aiLineSentiment
  ) {
    return s.aiLineSentiment;
  }
  if (
    view === "direction_open_question" &&
    s.directionOpenPhase === "post_reveal_hold" &&
    s.aiDirectionFirst
  ) {
    return s.aiDirectionFirst;
  }
  if (
    view === "direction_role_suggestions" &&
    s.directionRolesPhase === "post_reveal_hold" &&
    s.aiDirectionRoles
  ) {
    return s.aiDirectionRoles;
  }
  if (
    view === "direction_exploring" &&
    s.directionExploringPhase === "post_reveal_hold" &&
    s.aiDirectionExploring
  ) {
    return s.aiDirectionExploring;
  }
  if (
    view === "direction_applied_roles" &&
    s.directionAppliedRolesPhase === "post_reveal_hold" &&
    s.aiLineDirectionAppliedRoles
  ) {
    return s.aiLineDirectionAppliedRoles;
  }
  if (
    view === "direction_job_matches" &&
    s.directionJobMatchesPhase === "post_reveal_hold" &&
    s.aiLineDirectionJobMatches
  ) {
    return s.aiLineDirectionJobMatches;
  }
  if (
    view === "direction_work_setup" &&
    s.directionWorkSetupPhase === "post_reveal_hold" &&
    s.aiDirectionWorkSetup
  ) {
    return s.aiDirectionWorkSetup;
  }
  if (
    view === "where_at_move" &&
    s.whereAtMovePhase === "post_reveal_hold" &&
    s.aiWhereMoveAck
  ) {
    return s.aiWhereMoveAck;
  }
  if (
    view === "where_at_resume" &&
    s.whereAtResumePhase === "post_reveal_hold" &&
    s.aiWhereResumeAck
  ) {
    return s.aiWhereResumeAck;
  }
  if (
    view === "driving_change_reasons" &&
    s.drivingReasonsPhase === "post_reveal_hold" &&
    s.aiDrivingChangeReasonsAck
  ) {
    return s.aiDrivingChangeReasonsAck;
  }
  if (
    view === "driving_change_comfort" &&
    s.drivingComfortPhase === "post_reveal_hold" &&
    s.aiDrivingChangeComfortAck
  ) {
    return s.aiDrivingChangeComfortAck;
  }
  if (
    view === "your_wants_skills" &&
    s.yourWantsSkillsPhase === "post_reveal_hold" &&
    s.aiYourWantsSkillsAck
  ) {
    return s.aiYourWantsSkillsAck;
  }
  if (
    view === "your_wants_not_wants" &&
    s.yourWantsNotWantsPhase === "post_reveal_hold" &&
    s.aiYourWantsNotWantsAck
  ) {
    return s.aiYourWantsNotWantsAck;
  }
  if (
    view === "video_resume_intro" &&
    s.videoResumeIntroPhase === "post_reveal_hold" &&
    s.aiVideoResumeIntroAck
  ) {
    return s.aiVideoResumeIntroAck;
  }
  switch (view) {
    case "name_ack":
      return s.aiLineForName;
    case "role_ack":
      return s.aiLineForRole;
    case "work_setting_ack":
      return s.aiLineWorkSetting;
    case "sentiment_ack":
      return s.aiLineSentiment;
    case "direction_first_ack":
      return s.aiDirectionFirst;
    case "direction_role_ack":
      return s.aiDirectionRoles;
    case "direction_exploring_ack":
      return s.aiDirectionExploring;
    case "direction_work_setup_ack":
      return s.aiDirectionWorkSetup;
    case "where_at_move_ack":
    case "generating_where_resume_transition":
      return s.aiWhereMoveAck;
    case "where_at_resume_ack":
      return s.aiWhereResumeAck;
    case "driving_change_reasons_ack":
    case "generating_driving_change_comfort_transition":
      return s.aiDrivingChangeReasonsAck;
    case "driving_change_comfort_ack":
      return s.aiDrivingChangeComfortAck;
    case "your_wants_skills_ack":
    case "generating_your_wants_not_wants_transition":
      return s.aiYourWantsSkillsAck;
    case "your_wants_not_wants_ack":
      return s.aiYourWantsNotWantsAck;
    case "video_resume_intro_ack":
      return s.aiVideoResumeIntroAck;
    default:
      return null;
  }
}

export function resolveAcknowledgementTone(
  view: AboutYouView,
): "default" | "flat" {
  switch (view) {
    case "direction_first_ack":
    case "direction_role_ack":
    case "direction_exploring_ack":
    case "where_at_move_ack":
    case "generating_where_resume_transition":
    case "where_at_resume_ack":
    case "driving_change_reasons_ack":
    case "generating_driving_change_comfort_transition":
    case "driving_change_comfort_ack":
    case "your_wants_skills_ack":
    case "generating_your_wants_not_wants_transition":
    case "your_wants_not_wants_ack":
    case "video_resume_intro_ack":
      return "flat";
    default:
      return "default";
  }
}
