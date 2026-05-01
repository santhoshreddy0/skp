"use client";

import { useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import "./styles/onboarding.css";
import "./styles/onboarding-mobile.css";
import "./styles/prompt-bar.css";
import "./styles/animations.css";
import "./styles/option-cards.css";
import "./styles/direction-cards.css";
import "./styles/where-at.css";
import "./styles/driving-change.css";
import "./styles/your-wants.css";
import "./styles/video-resume.css";

import { cn } from "@lib/utils";
import { useMediaQuery } from "../../../lib/hooks/useMediaQuery";
import { ONBOARDING_MESSAGES } from "./constants/messages";
import {
  ONBOARDING_STEP_ABOUT_YOU,
  ONBOARDING_STEP_DIRECTION,
  ONBOARDING_STEP_WHERE_YOU_AT,
  ONBOARDING_STEP_DRIVING_CHANGE,
  ONBOARDING_STEP_FOCUS_YOUR_WANTS,
  ONBOARDING_STEP_VIDEO_RESUME,
} from "./constants/steps";
import { DRIVING_CHANGE_REASON_OPTIONS } from "./constants/driving-change-reason-options";
import { DRIVING_CHANGE_COMFORT_OPTIONS } from "./constants/driving-change-comfort-options";
import { YOUR_WANTS_SKILL_OPTIONS } from "./constants/your-wants-skill-options";
import { YOUR_WANTS_NOT_WANT_OPTIONS } from "./constants/your-wants-not-want-options";
import { VIDEO_RESUME_INTRO_OPTIONS } from "./constants/video-resume-intro-options";
import { WHERE_MOVE_OPTIONS } from "./constants/where-move-options";
import { WHERE_RESUME_OPTIONS } from "./constants/where-resume-options";
import { WORK_SETTING_OPTIONS } from "./constants/options";
import { ROLE_SENTIMENT_OPTIONS } from "./constants/sentiment-options";
import { DIRECTION_ROLE_OPTIONS } from "./constants/direction-role-options";
import { DIRECTION_EXPLORING_OPTIONS } from "./constants/direction-exploring-options";
import { DIRECTION_WORK_SETUP_OPTIONS } from "./constants/direction-work-setup-options";
import { DIRECTION_MOCK_JOBS } from "./constants/direction-mock-jobs";
import { DIRECTION_APPLIED_ROLE_SUGGESTIONS } from "./constants/direction-applied-suggestions";
import { getDirectionAppliedMainSuggestions } from "./utils/get-direction-applied-main-suggestions";
import { isGeneratingPromptOnlyView } from "./constants/onboarding-transition";
import {
  resolveAcknowledgement,
  resolveAcknowledgementTone,
  resolveOnboardingBack,
  resolvePromptPlaceholder,
  resolvePromptValue,
} from "./utils/onboarding-flow-derivations";
import {
  DIRECTION_YEAR_VISION_MIN,
  SELECTION_OPTIONAL_TEXT_MIN,
} from "./constants/validation";
import { useOnboardingFlow } from "./hooks/useOnboardingFlow";
import { ProgressBar } from "./components/shared/ProgressBar";
import { PromptBar } from "./components/shared/PromptBar";
import { WelcomeScreen } from "./components/steps/WelcomeScreen";
import { QuestionHeading } from "./components/shared/QuestionHeading";
import { AskNameHeading } from "./components/shared/AskNameHeading";
import { LoadingState } from "./components/shared/LoadingState";
import { TwoLineQuestion } from "./components/shared/TwoLineQuestion";
import { OptionCardGrid } from "./components/cards/OptionCardGrid";
import { DirectionRoleCardGrid } from "./components/cards/DirectionRoleCardGrid";
import { DirectionIconCardGrid } from "./components/cards/DirectionIconCardGrid";
import { JobMatchesStrip } from "./components/direction/JobMatchesStrip";
import { AppliedRoleSuggestionsList } from "./components/direction/AppliedRoleSuggestionsList";
import { JobMatchSelectedRoleTags } from "./components/direction/JobMatchSelectedRoleTags";
import { WhereAtCardGrid } from "./components/where-at/WhereAtCardGrid";
import { WhereResumeSubheading } from "./components/where-at/WhereResumeSubheading";
import { DrivingChangeCardGrid } from "./components/driving-change/DrivingChangeCardGrid";

function isDirectionView(
  v: string,
): v is `direction_${string}` | `generating_direction_${string}` {
  return (
    v.startsWith("direction_") ||
    v.startsWith("generating_direction") ||
    v === "generating_to_direction"
  );
}

function isWhereView(v: string): boolean {
  return v.startsWith("where_at_") || v.startsWith("generating_where_");
}

function isDrivingChangeView(v: string): boolean {
  return (
    v.startsWith("driving_change_") ||
    v.startsWith("generating_driving_change_")
  );
}

function isYourWantsView(v: string): boolean {
  return v.startsWith("your_wants_") || v.startsWith("generating_your_wants_");
}

function isVideoResumeView(v: string): boolean {
  return (
    v.startsWith("video_resume_") || v.startsWith("generating_video_resume_")
  );
}

export function OnboardingFlow() {
  const flow = useOnboardingFlow();
  const router = useRouter();
  /* Align with onboarding-mobile.css: same breakpoint band as `not (min-width: 769px)` */
  const mobileOnboardingLayout = useMediaQuery("(max-width: 768.98px)");
  const handleWelcomeMobileBack = useCallback(() => {
    router.back();
  }, [router]);
  const {
    snapshot,
    setDraftInput,
    goToAskName,
    goBackFromAskName,
    goBackFromNameAck,
    goBackFromAskRole,
    goBackFromRoleAck,
    goBackFromWorkSetting,
    goBackFromWorkSettingAck,
    goBackFromSentiment,
    goBackFromSentimentAck,
    goBackDirectionOpen,
    goBackDirectionFirstAck,
    goBackDirectionRoleSuggestions,
    goBackDirectionRoleAck,
    goBackDirectionExploring,
    goBackDirectionExploringAck,
    goBackDirectionAppliedRoles,
    goBackDirectionJobMatches,
    goBackDirectionWorkSetup,
    goBackDirectionWorkSetupAck,
    goBackWhereAtMove,
    goBackWhereAtMoveAck,
    goBackWhereAtResume,
    goBackWhereAtResumeAck,
    goBackDrivingChangeReasons,
    goBackDrivingChangeReasonsAck,
    goBackDrivingChangeComfort,
    goBackDrivingChangeComfortAck,
    goBackYourWantsSkills,
    goBackYourWantsSkillsAck,
    goBackYourWantsNotWants,
    goBackYourWantsNotWantsAck,
    goBackVideoResumeIntro,
    goBackVideoResumeIntroAck,
    toggleWorkSetting,
    toggleSentiment,
    toggleDirectionRole,
    toggleDirectionExploring,
    toggleDirectionWorkSetup,
    selectWhereMove,
    selectWhereResume,
    selectVideoResumeIntro,
    toggleDrivingReason,
    selectDrivingComfort,
    toggleYourWantsSkill,
    toggleYourWantsNotWant,
    addAppliedRoleChip,
    removeAppliedRoleChip,
    removeJobMatchFooterLabel,
    submitName,
    continueFromNameAck,
    submitRole,
    continueFromRoleAck,
    submitWorkSetting,
    continueFromWorkSettingAck,
    submitSentiment,
    continueFromSentimentAck,
    submitDirectionOpen,
    continueFromDirectionFirstAck,
    skipDirectionRoles,
    submitDirectionRoles,
    continueFromDirectionRoleAck,
    submitDirectionExploring,
    continueFromDirectionExploringAck,
    submitDirectionAppliedRoles,
    submitDirectionJobMatches,
    skipDirectionWorkSetup,
    submitDirectionWorkSetup,
    continueFromDirectionWorkSetupAck,
    submitWhereMove,
    submitWhereMoveAck,
    submitWhereResume,
    submitWhereResumeAck,
    submitDrivingChangeReasons,
    submitDrivingChangeReasonsAck,
    submitDrivingChangeComfort,
    submitDrivingChangeComfortAck,
    submitYourWantsSkills,
    submitYourWantsSkillsAck,
    submitYourWantsNotWants,
    submitYourWantsNotWantsAck,
    submitVideoResumeIntro,
    submitVideoResumeIntroAck,
  } = flow;

  const {
    view,
    draftInput,
    validationError,
    aiLineForName,
    aiLineForRole,
    aiLineWorkSetting,
    aiLineSentiment,
    displayName,
    currentRole,
    selectedWorkSettingIds,
    selectedSentimentIds,
    workSettingSummary,
    sentimentSummary,
    directionYearVision,
    aiDirectionFirst,
    aiDirectionRoles,
    selectedDirectionRoleIds,
    directionRoleSummary,
    selectedExploringIds,
    exploringSummary,
    aiDirectionExploring,
    jobMatchFooterLabels,
    aiDirectionWorkSetup,
    selectedDirectionWorkSetupIds,
    directionWorkSetupSummary,
    appliedRoleChips,
    whereMoveSelectedId,
    whereResumeSelectedId,
    aiWhereMoveAck,
    aiWhereResumeAck,
    selectedDrivingReasonIds,
    aiDrivingChangeReasonsAck,
    selectedDrivingComfortId,
    aiDrivingChangeComfortAck,
    selectedYourWantsSkillIds,
    aiYourWantsSkillsAck,
    selectedYourWantsNotWantIds,
    aiYourWantsNotWantsAck,
    videoResumeSelectedId,
    aiVideoResumeIntroAck,
    namePhase,
    rolePhase,
    workSettingPhase,
    sentimentPhase,
    directionOpenPhase,
    directionRolesPhase,
    directionExploringPhase,
    directionAppliedRolesPhase,
    directionJobMatchesPhase,
    directionWorkSetupPhase,
    aiLineDirectionAppliedRoles,
    aiLineDirectionJobMatches,
    whereAtMovePhase,
    whereAtResumePhase,
    drivingReasonsPhase,
    drivingComfortPhase,
    yourWantsSkillsPhase,
    yourWantsNotWantsPhase,
    videoResumeIntroPhase,
    showDelayedNavLoader,
  } = snapshot;

  const aboutYouPromptLocked =
    (view === "ask_name" && namePhase !== "idle") ||
    (view === "ask_role" && rolePhase !== "idle") ||
    (view === "work_setting" && workSettingPhase !== "idle") ||
    (view === "sentiment" && sentimentPhase !== "idle");

  const directionPromptLocked =
    (view === "direction_open_question" && directionOpenPhase !== "idle") ||
    (view === "direction_role_suggestions" && directionRolesPhase !== "idle") ||
    (view === "direction_exploring" && directionExploringPhase !== "idle") ||
    (view === "direction_applied_roles" &&
      directionAppliedRolesPhase !== "idle") ||
    (view === "direction_job_matches" && directionJobMatchesPhase !== "idle") ||
    (view === "direction_work_setup" && directionWorkSetupPhase !== "idle");

  const laterStepsPromptLocked =
    (view === "where_at_move" && whereAtMovePhase !== "idle") ||
    (view === "where_at_resume" && whereAtResumePhase !== "idle") ||
    (view === "driving_change_reasons" && drivingReasonsPhase !== "idle") ||
    (view === "driving_change_comfort" && drivingComfortPhase !== "idle") ||
    (view === "your_wants_skills" && yourWantsSkillsPhase !== "idle") ||
    (view === "your_wants_not_wants" && yourWantsNotWantsPhase !== "idle") ||
    (view === "video_resume_intro" && videoResumeIntroPhase !== "idle");

  const inlinePromptLocked =
    aboutYouPromptLocked || directionPromptLocked || laterStepsPromptLocked;

  const delayedNavLoaderOverlay = showDelayedNavLoader ? (
    <div
      className="absolute inset-0 flex min-h-[120px] items-center justify-center bg-white/70"
      role="status"
      aria-live="polite"
      aria-label={ONBOARDING_MESSAGES.loading}
    >
      <div className="relative size-12 shrink-0" aria-hidden>
        <div className="absolute inset-[-8.33%]">
          <div className="onboarding-figma-loader-ring onboarding-figma-loader-spin size-full max-w-none" />
        </div>
      </div>
    </div>
  ) : null;

  const appliedRoleMainSuggestions = useMemo(
    () =>
      view === "direction_applied_roles"
        ? getDirectionAppliedMainSuggestions(
            draftInput,
            DIRECTION_APPLIED_ROLE_SUGGESTIONS,
            appliedRoleChips,
          )
        : [],
    [view, draftInput, appliedRoleChips],
  );

  const showFullHeader = view !== "welcome";
  const directionPhase = isDirectionView(view);
  const wherePhase = isWhereView(view);
  const drivingChangePhase = isDrivingChangeView(view);
  const yourWantsPhase = isYourWantsView(view);
  const videoResumePhase = isVideoResumeView(view);

  const progressMeta = useMemo(() => {
    if (view === "welcome") {
      return {
        stepNumber: ONBOARDING_STEP_ABOUT_YOU.stepNumber,
        label: ONBOARDING_STEP_ABOUT_YOU.label,
        totalSegments: ONBOARDING_STEP_ABOUT_YOU.totalProgressSegments,
        activeSegmentIndex: 0,
      };
    }
    if (videoResumePhase) {
      return {
        stepNumber: ONBOARDING_STEP_VIDEO_RESUME.stepNumber,
        label: ONBOARDING_STEP_VIDEO_RESUME.label,
        totalSegments: ONBOARDING_STEP_VIDEO_RESUME.totalProgressSegments,
        activeSegmentIndex: 5,
      };
    }
    if (yourWantsPhase) {
      return {
        stepNumber: ONBOARDING_STEP_FOCUS_YOUR_WANTS.stepNumber,
        label: ONBOARDING_STEP_FOCUS_YOUR_WANTS.label,
        totalSegments: ONBOARDING_STEP_FOCUS_YOUR_WANTS.totalProgressSegments,
        activeSegmentIndex: 4,
      };
    }
    if (drivingChangePhase) {
      return {
        stepNumber: ONBOARDING_STEP_DRIVING_CHANGE.stepNumber,
        label: ONBOARDING_STEP_DRIVING_CHANGE.label,
        totalSegments: ONBOARDING_STEP_DRIVING_CHANGE.totalProgressSegments,
        activeSegmentIndex: 3,
      };
    }
    if (wherePhase) {
      return {
        stepNumber: ONBOARDING_STEP_WHERE_YOU_AT.stepNumber,
        label: ONBOARDING_STEP_WHERE_YOU_AT.label,
        totalSegments: ONBOARDING_STEP_WHERE_YOU_AT.totalProgressSegments,
        activeSegmentIndex: 2,
      };
    }
    if (directionPhase) {
      return {
        stepNumber: ONBOARDING_STEP_DIRECTION.stepNumber,
        label: ONBOARDING_STEP_DIRECTION.label,
        totalSegments: ONBOARDING_STEP_DIRECTION.totalProgressSegments,
        activeSegmentIndex: 1,
      };
    }
    return {
      stepNumber: ONBOARDING_STEP_ABOUT_YOU.stepNumber,
      label: ONBOARDING_STEP_ABOUT_YOU.label,
      totalSegments: ONBOARDING_STEP_ABOUT_YOU.totalProgressSegments,
      activeSegmentIndex: 0,
    };
  }, [
    view,
    directionPhase,
    wherePhase,
    drivingChangePhase,
    yourWantsPhase,
    videoResumePhase,
  ]);

  const isWelcomeLogoOnlyDesktop =
    view === "welcome" && !mobileOnboardingLayout;

  const showBack = view !== "welcome" && !view.startsWith("generating_");

  const onBack = resolveOnboardingBack(view, {
    goBackFromAskName,
    goBackFromNameAck,
    goBackFromAskRole,
    goBackFromRoleAck,
    goBackFromWorkSetting,
    goBackFromWorkSettingAck,
    goBackFromSentiment,
    goBackFromSentimentAck,
    goBackDirectionOpen,
    goBackDirectionFirstAck,
    goBackDirectionRoleSuggestions,
    goBackDirectionRoleAck,
    goBackDirectionExploring,
    goBackDirectionExploringAck,
    goBackDirectionAppliedRoles,
    goBackDirectionJobMatches,
    goBackDirectionWorkSetup,
    goBackDirectionWorkSetupAck,
    goBackWhereAtMove,
    goBackWhereAtMoveAck,
    goBackWhereAtResume,
    goBackWhereAtResumeAck,
    goBackDrivingChangeReasons,
    goBackDrivingChangeReasonsAck,
    goBackDrivingChangeComfort,
    goBackDrivingChangeComfortAck,
    goBackYourWantsSkills,
    goBackYourWantsSkillsAck,
    goBackYourWantsNotWants,
    goBackYourWantsNotWantsAck,
    goBackVideoResumeIntro,
    goBackVideoResumeIntroAck,
  });

  const showSkipQuestion =
    view === "direction_role_suggestions" || view === "direction_work_setup";

  const onSkipQuestion =
    view === "direction_role_suggestions"
      ? () => void skipDirectionRoles()
      : view === "direction_work_setup"
        ? skipDirectionWorkSetup
        : undefined;

  const promptPlaceholder = resolvePromptPlaceholder(view);

  const handlePromptChange = (v: string) => {
    if (
      view.startsWith("generating") ||
      view === "name_ack" ||
      view === "role_ack" ||
      view === "work_setting_ack" ||
      view === "sentiment_ack" ||
      view === "direction_first_ack" ||
      view === "direction_role_ack" ||
      view === "direction_exploring_ack" ||
      view === "direction_work_setup_ack" ||
      view === "welcome" ||
      inlinePromptLocked
    ) {
      return;
    }
    setDraftInput(v);
  };

  const handlePromptSubmit = () => {
    if (view === "ask_name") void submitName();
    else if (view === "name_ack") void continueFromNameAck();
    else if (view === "ask_role") void submitRole();
    else if (view === "role_ack") continueFromRoleAck();
    else if (view === "work_setting") void submitWorkSetting();
    else if (view === "work_setting_ack") continueFromWorkSettingAck();
    else if (view === "sentiment") void submitSentiment();
    else if (view === "sentiment_ack") void continueFromSentimentAck();
    else if (view === "direction_open_question") void submitDirectionOpen();
    else if (view === "direction_first_ack")
      void continueFromDirectionFirstAck();
    else if (view === "direction_role_suggestions") void submitDirectionRoles();
    else if (view === "direction_role_ack") void continueFromDirectionRoleAck();
    else if (view === "direction_exploring") void submitDirectionExploring();
    else if (view === "direction_exploring_ack")
      void continueFromDirectionExploringAck();
    else if (view === "direction_applied_roles")
      void submitDirectionAppliedRoles();
    else if (view === "direction_job_matches") void submitDirectionJobMatches();
    else if (view === "direction_work_setup") void submitDirectionWorkSetup();
    else if (view === "direction_work_setup_ack")
      continueFromDirectionWorkSetupAck();
    else if (view === "where_at_move") void submitWhereMove();
    else if (view === "where_at_move_ack") void submitWhereMoveAck();
    else if (view === "where_at_resume") void submitWhereResume();
    else if (view === "where_at_resume_ack") void submitWhereResumeAck();
    else if (view === "driving_change_reasons")
      void submitDrivingChangeReasons();
    else if (view === "driving_change_reasons_ack")
      void submitDrivingChangeReasonsAck();
    else if (view === "driving_change_comfort")
      void submitDrivingChangeComfort();
    else if (view === "driving_change_comfort_ack")
      void submitDrivingChangeComfortAck();
    else if (view === "your_wants_skills") void submitYourWantsSkills();
    else if (view === "your_wants_skills_ack") void submitYourWantsSkillsAck();
    else if (view === "your_wants_not_wants") void submitYourWantsNotWants();
    else if (view === "your_wants_not_wants_ack")
      void submitYourWantsNotWantsAck();
    else if (view === "video_resume_intro") void submitVideoResumeIntro();
    else if (view === "video_resume_intro_ack")
      void submitVideoResumeIntroAck();
  };

  const promptValue = resolvePromptValue(view, {
    draftInput,
    displayName,
    currentRole,
    workSettingSummary,
    sentimentSummary,
    directionYearVision,
    directionRoleSummary,
    exploringSummary,
    directionWorkSetupSummary,
  });

  const promptReadOnly =
    inlinePromptLocked ||
    view === "name_ack" ||
    view === "role_ack" ||
    view === "work_setting_ack" ||
    view === "sentiment_ack" ||
    view === "direction_first_ack" ||
    view === "direction_role_ack" ||
    view === "direction_exploring_ack" ||
    view === "direction_work_setup_ack";

  const promptDisabled = view === "welcome" || view.startsWith("generating");

  const draftOk = draftInput.trim().length >= SELECTION_OPTIONAL_TEXT_MIN;
  const workSettingSubmitOk = selectedWorkSettingIds.length > 0 || draftOk;
  const sentimentSubmitOk = selectedSentimentIds.length > 0 || draftOk;
  const directionRolesOk = selectedDirectionRoleIds.length > 0 || draftOk;
  const directionExploringOk = selectedExploringIds.length > 0 || draftOk;
  const directionWorkSetupOk =
    selectedDirectionWorkSetupIds.length > 0 || draftOk;
  const directionAppliedRolesOk = appliedRoleChips.length > 0 || draftOk;
  const whereMoveOk = whereMoveSelectedId !== null || draftOk;
  const whereResumeOk = whereResumeSelectedId !== null || draftOk;
  const drivingReasonsOk = selectedDrivingReasonIds.length > 0 || draftOk;
  const drivingComfortOk = selectedDrivingComfortId !== null || draftOk;
  const yourWantsSkillsOk = selectedYourWantsSkillIds.length > 0 || draftOk;
  const yourWantsNotWantsOk = selectedYourWantsNotWantIds.length > 0 || draftOk;
  const videoResumeIntroOk = videoResumeSelectedId !== null || draftOk;

  const submitDisabled =
    inlinePromptLocked ||
    (view === "ask_name" && draftInput.trim().length === 0) ||
    (view === "ask_role" && draftInput.trim().length === 0) ||
    (view === "work_setting" && !workSettingSubmitOk) ||
    (view === "sentiment" && !sentimentSubmitOk) ||
    (view === "direction_open_question" &&
      draftInput.trim().length < DIRECTION_YEAR_VISION_MIN) ||
    (view === "direction_role_suggestions" && !directionRolesOk) ||
    (view === "direction_exploring" && !directionExploringOk) ||
    (view === "direction_applied_roles" && !directionAppliedRolesOk) ||
    (view === "direction_work_setup" && !directionWorkSetupOk) ||
    (view === "where_at_move" && !whereMoveOk) ||
    (view === "where_at_resume" && !whereResumeOk) ||
    (view === "driving_change_reasons" && !drivingReasonsOk) ||
    (view === "driving_change_comfort" && !drivingComfortOk) ||
    (view === "your_wants_skills" && !yourWantsSkillsOk) ||
    (view === "your_wants_not_wants" && !yourWantsNotWantsOk) ||
    (view === "video_resume_intro" && !videoResumeIntroOk);

  const isGenerating = view.startsWith("generating");
  const generatingPromptOnly = isGeneratingPromptOnlyView(view);
  const showMainSpinner = isGenerating && !generatingPromptOnly;

  const showPromptFooter = !isGenerating || generatingPromptOnly;

  const validationForPrompt =
    view === "ask_name" ||
    view === "ask_role" ||
    view === "work_setting" ||
    view === "sentiment" ||
    view === "direction_open_question" ||
    view === "direction_role_suggestions" ||
    view === "direction_exploring" ||
    view === "direction_applied_roles" ||
    view === "direction_work_setup" ||
    view === "where_at_move" ||
    view === "where_at_resume" ||
    view === "driving_change_reasons" ||
    view === "driving_change_comfort" ||
    view === "your_wants_skills" ||
    view === "your_wants_not_wants" ||
    view === "video_resume_intro"
      ? validationError
      : null;

  const promptSubmitDisabled = promptDisabled || submitDisabled;

  const acknowledgement = resolveAcknowledgement(view, {
    namePhase,
    rolePhase,
    workSettingPhase,
    sentimentPhase,
    directionOpenPhase,
    directionRolesPhase,
    directionExploringPhase,
    directionAppliedRolesPhase,
    directionJobMatchesPhase,
    directionWorkSetupPhase,
    whereAtMovePhase,
    whereAtResumePhase,
    drivingReasonsPhase,
    drivingComfortPhase,
    yourWantsSkillsPhase,
    yourWantsNotWantsPhase,
    videoResumeIntroPhase,
    aiLineForName,
    aiLineForRole,
    aiLineWorkSetting,
    aiLineSentiment,
    aiDirectionFirst,
    aiDirectionRoles,
    aiDirectionExploring,
    aiLineDirectionAppliedRoles,
    aiLineDirectionJobMatches,
    aiDirectionWorkSetup,
    aiWhereMoveAck,
    aiWhereResumeAck,
    aiDrivingChangeReasonsAck,
    aiDrivingChangeComfortAck,
    aiYourWantsSkillsAck,
    aiYourWantsNotWantsAck,
    aiVideoResumeIntroAck,
  });

  const acknowledgementTone = resolveAcknowledgementTone(view);

  const hasTallPromptFooter =
    !!acknowledgement ||
    (view === "direction_applied_roles" && appliedRoleChips.length > 0) ||
    (view === "direction_job_matches" && jobMatchFooterLabels.length > 0) ||
    (view === "direction_applied_roles" &&
      mobileOnboardingLayout &&
      appliedRoleMainSuggestions.length > 0);

  return (
    <div
      className={cn(
        "onboarding-page",
        view === "welcome" && "onboarding-page--welcome",
        showFullHeader &&
          (directionPhase ||
          wherePhase ||
          drivingChangePhase ||
          yourWantsPhase ||
          videoResumePhase
            ? "onboarding-page--direction"
            : "onboarding-page--steps"),
        hasTallPromptFooter && "onboarding-page--tall-prompt-footer",
        view === "direction_applied_roles" &&
          mobileOnboardingLayout &&
          "onboarding-page--direction-applied-roles-figma",
        view === "direction_job_matches" &&
          mobileOnboardingLayout &&
          "onboarding-page--direction-job-matches-figma",
      )}
    >
      <ProgressBar
        variant={isWelcomeLogoOnlyDesktop ? "logo_only" : "full"}
        progressMeta={progressMeta}
        showBack={view === "welcome" ? mobileOnboardingLayout : showBack}
        onBack={
          view === "welcome" && mobileOnboardingLayout
            ? handleWelcomeMobileBack
            : onBack
        }
        showSkipQuestion={showSkipQuestion}
        onSkipQuestion={onSkipQuestion}
        mobileHeaderLayout={mobileOnboardingLayout && !isWelcomeLogoOnlyDesktop}
      />

      <main className="onboarding-main">
        <div className="onboarding-main__shell">
          <div className="onboarding-main__inner flex min-h-0 w-full max-w-[832px] flex-1 flex-col items-center justify-center gap-12 px-6">
            {view === "welcome" ? (
              <WelcomeScreen onContinue={goToAskName} />
            ) : null}

            {view === "ask_name" ? (
              <div className="onboarding-ask-name relative flex w-full max-w-[832px] flex-col items-center justify-center">
                <AskNameHeading />
                {delayedNavLoaderOverlay}
              </div>
            ) : null}

            {showMainSpinner ? <LoadingState /> : null}

            {view === "name_ack" && aiLineForName ? (
              <div className="flex max-w-[832px] flex-col items-center gap-4 text-center">
                <p className="font-[family-name:var(--font-lexend)] text-base font-semibold leading-snug text-[#001a32] laptop:text-lg">
                  {ONBOARDING_MESSAGES.roleIntro(displayName)}
                </p>
                <QuestionHeading text={ONBOARDING_MESSAGES.questions.role} />
              </div>
            ) : null}

            {view === "ask_role" ? (
              <div className="relative flex w-full max-w-[832px] flex-col items-center gap-4 text-center">
                <p className="font-[family-name:var(--font-lexend)] text-base font-semibold leading-snug text-[#001a32] laptop:text-lg">
                  {ONBOARDING_MESSAGES.roleIntro(displayName)}
                </p>
                <QuestionHeading text={ONBOARDING_MESSAGES.questions.role} />
                {delayedNavLoaderOverlay}
              </div>
            ) : null}

            {view === "work_setting" ? (
              <div className="relative flex w-full max-w-[832px] flex-col items-center gap-12">
                <TwoLineQuestion
                  heading={ONBOARDING_MESSAGES.questions.workSetting.heading}
                  subheading={ONBOARDING_MESSAGES.questions.workSetting.sub}
                />
                <OptionCardGrid
                  options={WORK_SETTING_OPTIONS}
                  selectedIds={selectedWorkSettingIds}
                  onToggle={toggleWorkSetting}
                />
                {delayedNavLoaderOverlay}
              </div>
            ) : null}

            {view === "sentiment" ? (
              <div className="relative flex w-full max-w-[832px] flex-col items-center gap-12">
                <TwoLineQuestion
                  heading={ONBOARDING_MESSAGES.questions.sentiment.heading}
                  subheading={ONBOARDING_MESSAGES.questions.sentiment.sub}
                />
                <OptionCardGrid
                  options={ROLE_SENTIMENT_OPTIONS}
                  selectedIds={selectedSentimentIds}
                  onToggle={toggleSentiment}
                />
                {delayedNavLoaderOverlay}
              </div>
            ) : null}

            {view === "direction_open_question" ? (
              <div className="relative flex w-full max-w-[832px] flex-col items-center">
                <TwoLineQuestion
                  heading={ONBOARDING_MESSAGES.direction.open.heading}
                  subheading={ONBOARDING_MESSAGES.direction.open.sub}
                />
                {delayedNavLoaderOverlay}
              </div>
            ) : null}

            {view === "direction_first_ack" && aiDirectionFirst ? (
              <TwoLineQuestion
                heading={ONBOARDING_MESSAGES.direction.open.heading}
                subheading={ONBOARDING_MESSAGES.direction.open.sub}
              />
            ) : null}

            {view === "direction_role_suggestions" ? (
              <div className="relative flex w-full max-w-[832px] flex-col items-center gap-12">
                <TwoLineQuestion
                  heading={
                    ONBOARDING_MESSAGES.direction.roleSuggestions.heading
                  }
                  subheading={ONBOARDING_MESSAGES.direction.roleSuggestions.sub}
                />
                <DirectionRoleCardGrid
                  options={DIRECTION_ROLE_OPTIONS}
                  selectedIds={selectedDirectionRoleIds}
                  onToggle={toggleDirectionRole}
                />
                {delayedNavLoaderOverlay}
              </div>
            ) : null}

            {view === "direction_role_ack" && aiDirectionRoles ? (
              <>
                <TwoLineQuestion
                  heading={
                    ONBOARDING_MESSAGES.direction.roleSuggestions.heading
                  }
                  subheading={ONBOARDING_MESSAGES.direction.roleSuggestions.sub}
                />
                <DirectionRoleCardGrid
                  options={DIRECTION_ROLE_OPTIONS}
                  selectedIds={selectedDirectionRoleIds}
                  onToggle={() => {}}
                  readOnly
                />
              </>
            ) : null}

            {view === "direction_exploring" ? (
              <div className="relative flex w-full max-w-[832px] flex-col items-center gap-12">
                <TwoLineQuestion
                  heading={ONBOARDING_MESSAGES.direction.exploring.heading}
                  subheading={ONBOARDING_MESSAGES.direction.exploring.sub}
                />
                <DirectionIconCardGrid
                  options={DIRECTION_EXPLORING_OPTIONS}
                  selectedIds={selectedExploringIds}
                  onToggle={toggleDirectionExploring}
                  variant="exploring"
                />
                {delayedNavLoaderOverlay}
              </div>
            ) : null}

            {view === "direction_exploring_ack" && aiDirectionExploring ? (
              <>
                <TwoLineQuestion
                  heading={ONBOARDING_MESSAGES.direction.exploring.heading}
                  subheading={ONBOARDING_MESSAGES.direction.exploring.sub}
                />
                <DirectionIconCardGrid
                  options={DIRECTION_EXPLORING_OPTIONS}
                  selectedIds={selectedExploringIds}
                  onToggle={() => {}}
                  variant="exploring"
                  readOnly
                />
              </>
            ) : null}

            {view === "direction_applied_roles" ? (
              <div className="onboarding-direction-applied-roles relative flex w-full max-w-[832px] flex-col items-center gap-6 px-2 text-center">
                {mobileOnboardingLayout ? (
                  <TwoLineQuestion
                    className="onboarding-applied-roles-two-line px-2"
                    heading={ONBOARDING_MESSAGES.direction.appliedRoles.sub}
                    subheading={
                      ONBOARDING_MESSAGES.direction.appliedRoles.heading
                    }
                  />
                ) : (
                  <>
                    <p className="font-[family-name:var(--font-lexend)] text-base font-semibold leading-[1.375] tracking-[-0.02em] text-[#001a32]">
                      {ONBOARDING_MESSAGES.direction.appliedRoles.sub}
                    </p>
                    <h2 className="font-[family-name:var(--font-lexend)] text-xl font-bold leading-snug tracking-[-0.02em] text-[#001a32] laptop:text-2xl">
                      {ONBOARDING_MESSAGES.direction.appliedRoles.heading}
                    </h2>
                  </>
                )}
                {!mobileOnboardingLayout &&
                appliedRoleMainSuggestions.length > 0 ? (
                  <div className="onboarding-applied-main-panel">
                    <AppliedRoleSuggestionsList
                      suggestions={appliedRoleMainSuggestions}
                      onPick={addAppliedRoleChip}
                    />
                  </div>
                ) : null}
                {delayedNavLoaderOverlay}
              </div>
            ) : null}

            {view === "direction_job_matches" ? (
              <div
                className={cn(
                  "onboarding-direction-job-matches relative flex w-full max-w-[832px] flex-col items-center",
                  mobileOnboardingLayout ? "gap-[10px]" : "gap-6",
                )}
              >
                <h2 className="text-center font-[family-name:var(--font-lexend)] text-lg font-semibold leading-[1.2] tracking-[-0.02em] text-[#001a32]">
                  {ONBOARDING_MESSAGES.direction.jobMatches.heading}
                </h2>
                {mobileOnboardingLayout ? (
                  <div className="onboarding-job-matches-strip-bleed w-full min-w-0">
                    <JobMatchesStrip jobs={DIRECTION_MOCK_JOBS} />
                  </div>
                ) : (
                  <JobMatchesStrip jobs={DIRECTION_MOCK_JOBS} />
                )}
                <p className="max-w-[788px] text-center font-[family-name:var(--font-be-vietnam-pro)] text-lg font-medium leading-[1.2] tracking-[-0.02em] text-[#001a32]">
                  {ONBOARDING_MESSAGES.direction.jobMatches.body}
                </p>
                {delayedNavLoaderOverlay}
              </div>
            ) : null}

            {view === "direction_work_setup" ? (
              <div className="relative flex w-full max-w-[832px] flex-col items-center gap-12">
                <TwoLineQuestion
                  heading={ONBOARDING_MESSAGES.direction.workSetup.heading}
                  subheading={ONBOARDING_MESSAGES.direction.workSetup.sub}
                />
                <DirectionIconCardGrid
                  options={DIRECTION_WORK_SETUP_OPTIONS}
                  selectedIds={selectedDirectionWorkSetupIds}
                  onToggle={toggleDirectionWorkSetup}
                  variant="work_setup"
                />
                {delayedNavLoaderOverlay}
              </div>
            ) : null}

            {view === "direction_work_setup_ack" && aiDirectionWorkSetup ? (
              <>
                <TwoLineQuestion
                  heading={ONBOARDING_MESSAGES.direction.workSetup.heading}
                  subheading={ONBOARDING_MESSAGES.direction.workSetup.sub}
                />
                <DirectionIconCardGrid
                  options={DIRECTION_WORK_SETUP_OPTIONS}
                  selectedIds={selectedDirectionWorkSetupIds}
                  onToggle={() => {}}
                  variant="work_setup"
                  readOnly
                />
              </>
            ) : null}

            {view === "where_at_move" ? (
              <div className="relative onboarding-where-at-stack">
                <p className="onboarding-where-at-heading">
                  {ONBOARDING_MESSAGES.whereAt.move.heading}
                </p>
                <p className="onboarding-where-at-sub">
                  {ONBOARDING_MESSAGES.whereAt.move.sub}
                </p>
                <WhereAtCardGrid
                  options={WHERE_MOVE_OPTIONS}
                  selectedId={whereMoveSelectedId}
                  onSelect={selectWhereMove}
                />
                {delayedNavLoaderOverlay}
              </div>
            ) : null}

            {(view === "where_at_move_ack" ||
              view === "generating_where_resume_transition") &&
            aiWhereMoveAck ? (
              <div className="onboarding-where-at-stack">
                <p className="onboarding-where-at-heading">
                  {ONBOARDING_MESSAGES.whereAt.move.heading}
                </p>
                <p className="onboarding-where-at-sub">
                  {ONBOARDING_MESSAGES.whereAt.move.sub}
                </p>
                <WhereAtCardGrid
                  options={WHERE_MOVE_OPTIONS}
                  selectedId={whereMoveSelectedId}
                  onSelect={() => {}}
                  readOnly
                />
              </div>
            ) : null}

            {view === "where_at_resume" ? (
              <div className="relative onboarding-where-at-stack">
                <p className="onboarding-where-at-heading">
                  {ONBOARDING_MESSAGES.whereAt.resume.heading}
                </p>
                <WhereResumeSubheading />
                <WhereAtCardGrid
                  options={WHERE_RESUME_OPTIONS}
                  selectedId={whereResumeSelectedId}
                  onSelect={selectWhereResume}
                />
                {delayedNavLoaderOverlay}
              </div>
            ) : null}

            {view === "where_at_resume_ack" && aiWhereResumeAck ? (
              <div className="onboarding-where-at-stack">
                <p className="onboarding-where-at-heading">
                  {ONBOARDING_MESSAGES.whereAt.resume.heading}
                </p>
                <WhereResumeSubheading />
                <WhereAtCardGrid
                  options={WHERE_RESUME_OPTIONS}
                  selectedId={whereResumeSelectedId}
                  onSelect={() => {}}
                  readOnly
                />
              </div>
            ) : null}

            {view === "driving_change_reasons" ? (
              <div className="relative onboarding-driving-change-stack">
                <p className="onboarding-driving-change-reasons-intro">
                  {ONBOARDING_MESSAGES.drivingChange.reasons.heading}
                </p>
                <p className="onboarding-driving-change-reasons-question">
                  {ONBOARDING_MESSAGES.drivingChange.reasons.sub}
                </p>
                <DrivingChangeCardGrid
                  options={DRIVING_CHANGE_REASON_OPTIONS}
                  variant="compact"
                  mode="multi"
                  selectedIds={selectedDrivingReasonIds}
                  selectedIdSingle={null}
                  onToggle={toggleDrivingReason}
                />
                {delayedNavLoaderOverlay}
              </div>
            ) : null}

            {(view === "driving_change_reasons_ack" ||
              view === "generating_driving_change_comfort_transition") &&
            aiDrivingChangeReasonsAck ? (
              <div className="onboarding-driving-change-stack">
                <p className="onboarding-driving-change-reasons-intro">
                  {ONBOARDING_MESSAGES.drivingChange.reasons.heading}
                </p>
                <p className="onboarding-driving-change-reasons-question">
                  {ONBOARDING_MESSAGES.drivingChange.reasons.sub}
                </p>
                <DrivingChangeCardGrid
                  options={DRIVING_CHANGE_REASON_OPTIONS}
                  variant="compact"
                  mode="multi"
                  selectedIds={selectedDrivingReasonIds}
                  selectedIdSingle={null}
                  onToggle={() => {}}
                  readOnly
                />
              </div>
            ) : null}

            {view === "driving_change_comfort" ? (
              <div className="relative onboarding-where-at-stack">
                <p className="onboarding-where-at-heading">
                  {ONBOARDING_MESSAGES.drivingChange.comfort.heading}
                </p>
                <p className="onboarding-driving-change-comfort-sub">
                  {ONBOARDING_MESSAGES.drivingChange.comfort.sub}
                </p>
                <DrivingChangeCardGrid
                  options={DRIVING_CHANGE_COMFORT_OPTIONS}
                  variant="tall"
                  mode="single"
                  selectedIds={[]}
                  selectedIdSingle={selectedDrivingComfortId}
                  onToggle={selectDrivingComfort}
                />
                {delayedNavLoaderOverlay}
              </div>
            ) : null}

            {view === "driving_change_comfort_ack" &&
            aiDrivingChangeComfortAck ? (
              <div className="onboarding-where-at-stack">
                <p className="onboarding-where-at-heading">
                  {ONBOARDING_MESSAGES.drivingChange.comfort.heading}
                </p>
                <p className="onboarding-driving-change-comfort-sub">
                  {ONBOARDING_MESSAGES.drivingChange.comfort.sub}
                </p>
                <DrivingChangeCardGrid
                  options={DRIVING_CHANGE_COMFORT_OPTIONS}
                  variant="tall"
                  mode="single"
                  selectedIds={[]}
                  selectedIdSingle={selectedDrivingComfortId}
                  onToggle={() => {}}
                  readOnly
                />
              </div>
            ) : null}

            {view === "your_wants_skills" ? (
              <div className="relative onboarding-your-wants-stack">
                <p className="onboarding-where-at-heading">
                  {ONBOARDING_MESSAGES.yourWants.skills.heading}
                </p>
                <p className="onboarding-where-at-sub">
                  {ONBOARDING_MESSAGES.yourWants.skills.sub}
                </p>
                <DrivingChangeCardGrid
                  options={YOUR_WANTS_SKILL_OPTIONS}
                  variant="compact"
                  mode="multi"
                  selectedIds={selectedYourWantsSkillIds}
                  selectedIdSingle={null}
                  onToggle={toggleYourWantsSkill}
                />
                {delayedNavLoaderOverlay}
              </div>
            ) : null}

            {(view === "your_wants_skills_ack" ||
              view === "generating_your_wants_not_wants_transition") &&
            aiYourWantsSkillsAck ? (
              <div className="onboarding-your-wants-stack">
                <p className="onboarding-where-at-heading">
                  {ONBOARDING_MESSAGES.yourWants.skills.heading}
                </p>
                <p className="onboarding-where-at-sub">
                  {ONBOARDING_MESSAGES.yourWants.skills.sub}
                </p>
                <DrivingChangeCardGrid
                  options={YOUR_WANTS_SKILL_OPTIONS}
                  variant="compact"
                  mode="multi"
                  selectedIds={selectedYourWantsSkillIds}
                  selectedIdSingle={null}
                  onToggle={() => {}}
                  readOnly
                />
              </div>
            ) : null}

            {view === "your_wants_not_wants" ? (
              <div className="relative onboarding-your-wants-stack">
                <p className="onboarding-your-wants-not-wants-intro">
                  {ONBOARDING_MESSAGES.yourWants.notWants.intro}
                </p>
                <p className="onboarding-where-at-sub">
                  {ONBOARDING_MESSAGES.yourWants.notWants.sub}
                </p>
                <DrivingChangeCardGrid
                  options={YOUR_WANTS_NOT_WANT_OPTIONS}
                  variant="compact"
                  mode="multi"
                  selectedIds={selectedYourWantsNotWantIds}
                  selectedIdSingle={null}
                  onToggle={toggleYourWantsNotWant}
                />
                {delayedNavLoaderOverlay}
              </div>
            ) : null}

            {view === "your_wants_not_wants_ack" && aiYourWantsNotWantsAck ? (
              <div className="onboarding-your-wants-stack">
                <p className="onboarding-your-wants-not-wants-intro">
                  {ONBOARDING_MESSAGES.yourWants.notWants.intro}
                </p>
                <p className="onboarding-where-at-sub">
                  {ONBOARDING_MESSAGES.yourWants.notWants.sub}
                </p>
                <DrivingChangeCardGrid
                  options={YOUR_WANTS_NOT_WANT_OPTIONS}
                  variant="compact"
                  mode="multi"
                  selectedIds={selectedYourWantsNotWantIds}
                  selectedIdSingle={null}
                  onToggle={() => {}}
                  readOnly
                />
              </div>
            ) : null}

            {view === "video_resume_intro" ? (
              <div className="relative onboarding-video-resume-stack">
                <p className="onboarding-video-resume-headline">
                  {ONBOARDING_MESSAGES.videoResume.headline}
                </p>
                <div className="onboarding-video-resume-body">
                  <p>{ONBOARDING_MESSAGES.videoResume.bodyP1}</p>
                  <div
                    className="onboarding-video-resume-body__spacer"
                    aria-hidden
                  />
                  <p>{ONBOARDING_MESSAGES.videoResume.bodyP2}</p>
                </div>
                <DrivingChangeCardGrid
                  options={VIDEO_RESUME_INTRO_OPTIONS}
                  variant="compact"
                  mode="single"
                  selectedIds={[]}
                  selectedIdSingle={videoResumeSelectedId}
                  onToggle={selectVideoResumeIntro}
                  gridLayout="two"
                />
                {delayedNavLoaderOverlay}
              </div>
            ) : null}

            {view === "video_resume_intro_ack" && aiVideoResumeIntroAck ? (
              <div className="onboarding-video-resume-stack">
                <p className="onboarding-video-resume-headline">
                  {ONBOARDING_MESSAGES.videoResume.headline}
                </p>
                <div className="onboarding-video-resume-body">
                  <p>{ONBOARDING_MESSAGES.videoResume.bodyP1}</p>
                  <div
                    className="onboarding-video-resume-body__spacer"
                    aria-hidden
                  />
                  <p>{ONBOARDING_MESSAGES.videoResume.bodyP2}</p>
                </div>
                <DrivingChangeCardGrid
                  options={VIDEO_RESUME_INTRO_OPTIONS}
                  variant="compact"
                  mode="single"
                  selectedIds={[]}
                  selectedIdSingle={videoResumeSelectedId}
                  onToggle={() => {}}
                  readOnly
                  gridLayout="two"
                />
              </div>
            ) : null}
          </div>
        </div>
      </main>

      <div className="onboarding-footer-slot">
        {showPromptFooter ? (
          <PromptBar
            placeholder={promptPlaceholder}
            value={promptValue}
            onChange={handlePromptChange}
            onSubmit={handlePromptSubmit}
            disabled={promptDisabled}
            readOnly={promptReadOnly}
            submitDisabled={promptSubmitDisabled}
            errorMessage={validationForPrompt}
            acknowledgement={acknowledgement}
            acknowledgementTone={acknowledgementTone}
            stackAbovePrompt={
              view === "direction_applied_roles" &&
              mobileOnboardingLayout &&
              appliedRoleMainSuggestions.length > 0 ? (
                <div className="onboarding-applied-roles-mobile-history-wrap">
                  <AppliedRoleSuggestionsList
                    suggestions={appliedRoleMainSuggestions}
                    onPick={addAppliedRoleChip}
                  />
                </div>
              ) : undefined
            }
            abovePromptField={
              view === "direction_applied_roles" &&
              appliedRoleChips.length > 0 ? (
                <JobMatchSelectedRoleTags
                  labels={appliedRoleChips}
                  onRemove={removeAppliedRoleChip}
                />
              ) : view === "direction_job_matches" &&
                jobMatchFooterLabels.length > 0 ? (
                <JobMatchSelectedRoleTags
                  labels={jobMatchFooterLabels}
                  onRemove={removeJobMatchFooterLabel}
                />
              ) : undefined
            }
            minRows={view === "welcome" ? 3 : 2}
            showGlow
          />
        ) : null}
      </div>
    </div>
  );
}
