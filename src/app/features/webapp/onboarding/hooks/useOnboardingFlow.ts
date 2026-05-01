"use client";

import { isAxiosError } from "axios";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type MutableRefObject,
  type SetStateAction,
} from "react";
import { useRouter } from "next/navigation";
import { useAppDispatch } from "@app/lib/redux/hooks";
import { markOnboardingComplete } from "@app/lib/redux/slices/authSlice";
import type { AboutYouInlinePhase, OnboardingFlowSnapshot } from "../types";
import {
  ONBOARDING_INTAKE_SESSION_STORAGE_KEY,
  ONBOARDING_WORKSPACE_SESSION_STORAGE_KEY,
  talentIntakeAPI,
  type PromptStreamEvent,
} from "@app/lib/api/endpoints/talentIntake";
import {
  buildAboutYouDetails,
  buildDirectionDetails,
  buildDrivingChangeDetails,
  buildOpeningDetails,
  buildWhereAtDetails,
  buildYourWantsDetails,
} from "../services/talent-intake-mappers";
import {
  validateCurrentRole,
  validateDirectionExploringInput,
  validateDirectionRolesInput,
  validateDirectionAppliedRolesInput,
  validateDirectionWorkSetupInput,
  validateWhereAtPick,
  validateDirectionYearVision,
  validateDisplayName,
  validateSentimentInput,
  validateWorkSettingInput,
} from "../utils/validators";
import { buildCardSelectionSummary } from "../utils/build-selection-summary";
import { composeWhereAtPrompt } from "../utils/build-where-at-prompt";
import { composeDrivingReasonsAck } from "../utils/compose-driving-change-prompt";
import {
  composeChipsInlineDraft,
  composeMultiSelectInlineDraft,
  composeSingleSelectInlineDraft,
  extractManualFromChipsInlineDraft,
  extractManualFromMultiSelectInlineDraft,
  extractManualFromSingleSelectInlineDraft,
} from "../utils/compose-inline-prompt-draft";
import {
  composeYourWantsNotWantsSummary,
  composeYourWantsSkillsInsight,
  composeYourWantsSkillsSummary,
} from "../utils/compose-your-wants-prompt";
import {
  buildDirectionRoleSummary,
  directionJobMatchPillLabel,
} from "../utils/build-direction-role-summary";
import { WORK_SETTING_OPTIONS } from "../constants/options";
import { ROLE_SENTIMENT_OPTIONS } from "../constants/sentiment-options";
import { DIRECTION_ROLE_OPTIONS } from "../constants/direction-role-options";
import { DIRECTION_EXPLORING_OPTIONS } from "../constants/direction-exploring-options";
import { DIRECTION_WORK_SETUP_OPTIONS } from "../constants/direction-work-setup-options";
import { WHERE_MOVE_OPTIONS } from "../constants/where-move-options";
import { WHERE_RESUME_OPTIONS } from "../constants/where-resume-options";
import { DRIVING_CHANGE_REASON_OPTIONS } from "../constants/driving-change-reason-options";
import { DRIVING_CHANGE_COMFORT_OPTIONS } from "../constants/driving-change-comfort-options";
import { YOUR_WANTS_SKILL_OPTIONS } from "../constants/your-wants-skill-options";
import { YOUR_WANTS_NOT_WANT_OPTIONS } from "../constants/your-wants-not-want-options";
import { VIDEO_RESUME_INTRO_OPTIONS } from "../constants/video-resume-intro-options";
import { ONBOARDING_MESSAGES } from "../constants/messages";
import {
  ONBOARDING_NAME_INLINE_FEEDBACK_DELAY_MS,
  ONBOARDING_NAME_POST_REVEAL_HOLD_MS,
  ONBOARDING_NAV_LOADER_THRESHOLD_MS,
  ONBOARDING_PROMPT_ONLY_BEAT_MS,
} from "../constants/onboarding-timing";
import {
  fetchMockDirectionExploringAck,
  fetchMockDirectionFirstAck,
  fetchMockDirectionJobMatchesTransition,
  fetchMockDirectionRolesAck,
  fetchMockDirectionWorkSetupAck,
  fetchMockEnterDirection,
  fetchMockWhereMoveAck,
  fetchMockWhereResumeAck,
  fetchMockDrivingChangeReasonsAck,
  fetchMockDrivingChangeComfortAck,
  fetchMockYourWantsNotWantsAck,
  fetchMockYourWantsNotWantsTransition,
  fetchMockYourWantsSkillsTransition,
  fetchMockVideoResumeIntroTransition,
  fetchMockNameAcknowledgment,
  fetchMockRoleAcknowledgment,
  fetchMockSentimentAcknowledgment,
  fetchMockTransitionToRole,
  fetchMockWorkSettingAcknowledgment,
  mockDelay,
} from "../services/onboarding-mock";

export function useOnboardingFlow() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [view, setView] = useState<OnboardingFlowSnapshot["view"]>("welcome");
  const [displayName, setDisplayName] = useState("");
  const [currentRole, setCurrentRole] = useState("");
  const [draftInput, setDraftInput] = useState("");
  const draftInputLatestRef = useRef("");
  draftInputLatestRef.current = draftInput;
  const [selectedWorkSettingIds, setSelectedWorkSettingIds] = useState<
    string[]
  >([]);
  const [selectedSentimentIds, setSelectedSentimentIds] = useState<string[]>(
    [],
  );
  const [workSettingSummary, setWorkSettingSummary] = useState("");
  const [sentimentSummary, setSentimentSummary] = useState("");
  const [aiLineForName, setAiLineForName] = useState<string | null>(null);
  const [aiLineForRole, setAiLineForRole] = useState<string | null>(null);
  const [aiLineWorkSetting, setAiLineWorkSetting] = useState<string | null>(
    null,
  );
  const [aiLineSentiment, setAiLineSentiment] = useState<string | null>(null);

  const [directionYearVision, setDirectionYearVision] = useState("");
  const [aiDirectionFirst, setAiDirectionFirst] = useState<string | null>(null);
  const [selectedDirectionRoleIds, setSelectedDirectionRoleIds] = useState<
    string[]
  >([]);
  const [directionRoleCapture, setDirectionRoleCapture] = useState<{
    ids: string[];
    freeText: string;
  } | null>(null);
  const [directionRoleSummary, setDirectionRoleSummary] = useState("");
  const [aiDirectionRoles, setAiDirectionRoles] = useState<string | null>(null);
  const [selectedExploringIds, setSelectedExploringIds] = useState<string[]>(
    [],
  );
  const [exploringCapture, setExploringCapture] = useState<{
    ids: string[];
    freeText: string;
  } | null>(null);
  const [exploringSummary, setExploringSummary] = useState("");
  const [aiDirectionExploring, setAiDirectionExploring] = useState<
    string | null
  >(null);
  const [appliedRoleChips, setAppliedRoleChips] = useState<string[]>([]);
  const [appliedRolesCapture, setAppliedRolesCapture] = useState<{
    chips: string[];
    draft: string;
  } | null>(null);
  const [jobMatchFooterLabels, setJobMatchFooterLabels] = useState<string[]>(
    [],
  );
  const [selectedDirectionWorkSetupIds, setSelectedDirectionWorkSetupIds] =
    useState<string[]>([]);
  const [directionWorkSetupSummary, setDirectionWorkSetupSummary] =
    useState("");
  const [aiDirectionWorkSetup, setAiDirectionWorkSetup] = useState<
    string | null
  >(null);

  const [whereMoveSelectedId, setWhereMoveSelectedId] = useState<string | null>(
    null,
  );
  const [whereResumeSelectedId, setWhereResumeSelectedId] = useState<
    string | null
  >(null);
  const [aiWhereMoveAck, setAiWhereMoveAck] = useState<string | null>(null);
  const [aiWhereResumeAck, setAiWhereResumeAck] = useState<string | null>(null);
  const [whereAtMoveCapture, setWhereAtMoveCapture] = useState<{
    selectedId: string | null;
    phaseFree: string;
    ackDraft: string;
  } | null>(null);
  const [whereAtResumeCapture, setWhereAtResumeCapture] = useState<{
    selectedId: string | null;
    phaseFree: string;
    ackDraft: string;
  } | null>(null);

  const [selectedDrivingReasonIds, setSelectedDrivingReasonIds] = useState<
    string[]
  >([]);
  const [aiDrivingChangeReasonsAck, setAiDrivingChangeReasonsAck] = useState<
    string | null
  >(null);
  const [drivingReasonsCapture, setDrivingReasonsCapture] = useState<{
    ids: string[];
    phaseFree: string;
    ackDraft: string;
  } | null>(null);
  const [selectedDrivingComfortId, setSelectedDrivingComfortId] = useState<
    string | null
  >(null);
  const [aiDrivingChangeComfortAck, setAiDrivingChangeComfortAck] = useState<
    string | null
  >(null);
  const [drivingComfortCapture, setDrivingComfortCapture] = useState<{
    selectedId: string | null;
    phaseFree: string;
    ackDraft: string;
  } | null>(null);

  const [selectedYourWantsSkillIds, setSelectedYourWantsSkillIds] = useState<
    string[]
  >([]);
  const [aiYourWantsSkillsAck, setAiYourWantsSkillsAck] = useState<
    string | null
  >(null);
  const [yourWantsSkillsCapture, setYourWantsSkillsCapture] = useState<{
    ids: string[];
    phaseFree: string;
    ackDraft: string;
  } | null>(null);
  const [selectedYourWantsNotWantIds, setSelectedYourWantsNotWantIds] =
    useState<string[]>([]);
  const [aiYourWantsNotWantsAck, setAiYourWantsNotWantsAck] = useState<
    string | null
  >(null);
  const [yourWantsNotWantsCapture, setYourWantsNotWantsCapture] = useState<{
    ids: string[];
    phaseFree: string;
    ackDraft: string;
  } | null>(null);

  const [videoResumeSelectedId, setVideoResumeSelectedId] = useState<
    string | null
  >(null);
  const [aiVideoResumeIntroAck, setAiVideoResumeIntroAck] = useState<
    string | null
  >(null);
  const [videoResumeIntroCapture, setVideoResumeIntroCapture] = useState<{
    selectedId: string | null;
    phaseFree: string;
    ackDraft: string;
  } | null>(null);

  const [isAwaitingMock, setIsAwaitingMock] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [workspaceSessionId, setWorkspaceSessionId] = useState<string | null>(
    () =>
      typeof window !== "undefined"
        ? sessionStorage.getItem(ONBOARDING_WORKSPACE_SESSION_STORAGE_KEY)
        : null,
  );
  const [intakeSessionId, setIntakeSessionId] = useState<string | null>(() =>
    typeof window !== "undefined"
      ? sessionStorage.getItem(ONBOARDING_INTAKE_SESSION_STORAGE_KEY)
      : null,
  );
  const intakeSessionIdRef = useRef<string | null>(null);
  intakeSessionIdRef.current = intakeSessionId;
  const intakeBootstrapPromiseRef = useRef<Promise<void> | null>(null);
  const intakeSubmitInFlightRef = useRef(false);
  const videoResumeAckApiInFlightRef = useRef(false);
  const latestHtxEventRef = useRef<PromptStreamEvent | null>(null);

  const [namePhase, setNamePhase] = useState<AboutYouInlinePhase>("idle");
  const [rolePhase, setRolePhase] = useState<AboutYouInlinePhase>("idle");
  const [workSettingPhase, setWorkSettingPhase] =
    useState<AboutYouInlinePhase>("idle");
  const [sentimentPhase, setSentimentPhase] =
    useState<AboutYouInlinePhase>("idle");
  const [directionOpenPhase, setDirectionOpenPhase] =
    useState<AboutYouInlinePhase>("idle");
  const [directionRolesPhase, setDirectionRolesPhase] =
    useState<AboutYouInlinePhase>("idle");
  const [directionExploringPhase, setDirectionExploringPhase] =
    useState<AboutYouInlinePhase>("idle");
  const [directionAppliedRolesPhase, setDirectionAppliedRolesPhase] =
    useState<AboutYouInlinePhase>("idle");
  const [directionJobMatchesPhase, setDirectionJobMatchesPhase] =
    useState<AboutYouInlinePhase>("idle");
  const [directionWorkSetupPhase, setDirectionWorkSetupPhase] =
    useState<AboutYouInlinePhase>("idle");
  const [aiLineDirectionAppliedRoles, setAiLineDirectionAppliedRoles] =
    useState<string | null>(null);
  const [aiLineDirectionJobMatches, setAiLineDirectionJobMatches] = useState<
    string | null
  >(null);
  const [whereAtMovePhase, setWhereAtMovePhase] =
    useState<AboutYouInlinePhase>("idle");
  const [whereAtResumePhase, setWhereAtResumePhase] =
    useState<AboutYouInlinePhase>("idle");
  const [drivingReasonsPhase, setDrivingReasonsPhase] =
    useState<AboutYouInlinePhase>("idle");
  const [drivingComfortPhase, setDrivingComfortPhase] =
    useState<AboutYouInlinePhase>("idle");
  const [yourWantsSkillsPhase, setYourWantsSkillsPhase] =
    useState<AboutYouInlinePhase>("idle");
  const [yourWantsNotWantsPhase, setYourWantsNotWantsPhase] =
    useState<AboutYouInlinePhase>("idle");
  const [videoResumeIntroPhase, setVideoResumeIntroPhase] =
    useState<AboutYouInlinePhase>("idle");
  const [showDelayedNavLoader, setShowDelayedNavLoader] = useState(false);

  const selectedSentimentIdsCommittedRef = useRef<string[]>([]);
  const whereResumeSelectedIdCommittedRef = useRef<string | null>(null);
  const selectedDrivingComfortIdCommittedRef = useRef<string | null>(null);
  selectedSentimentIdsCommittedRef.current = selectedSentimentIds;
  whereResumeSelectedIdCommittedRef.current = whereResumeSelectedId;
  selectedDrivingComfortIdCommittedRef.current = selectedDrivingComfortId;

  const nameSubmitGenerationRef = useRef(0);
  const nameSubmitInFlightRef = useRef(false);
  const namePostRevealTimeoutRef = useRef<number | null>(null);

  const roleSubmitGenerationRef = useRef(0);
  const roleSubmitInFlightRef = useRef(false);
  const rolePostRevealTimeoutRef = useRef<number | null>(null);

  const workSettingSubmitGenerationRef = useRef(0);
  const workSettingSubmitInFlightRef = useRef(false);
  const workSettingPostRevealTimeoutRef = useRef<number | null>(null);

  const sentimentSubmitGenerationRef = useRef(0);
  const sentimentSubmitInFlightRef = useRef(false);
  const sentimentPostRevealTimeoutRef = useRef<number | null>(null);

  const directionOpenSubmitGenerationRef = useRef(0);
  const directionOpenSubmitInFlightRef = useRef(false);
  const directionOpenPostRevealTimeoutRef = useRef<number | null>(null);

  const directionRolesSubmitGenerationRef = useRef(0);
  const directionRolesSubmitInFlightRef = useRef(false);
  const directionRolesPostRevealTimeoutRef = useRef<number | null>(null);

  const directionExploringSubmitGenerationRef = useRef(0);
  const directionExploringSubmitInFlightRef = useRef(false);
  const directionExploringPostRevealTimeoutRef = useRef<number | null>(null);

  const directionAppliedRolesSubmitGenerationRef = useRef(0);
  const directionAppliedRolesSubmitInFlightRef = useRef(false);
  const directionAppliedRolesPostRevealTimeoutRef = useRef<number | null>(null);

  const directionJobMatchesSubmitGenerationRef = useRef(0);
  const directionJobMatchesSubmitInFlightRef = useRef(false);
  const directionJobMatchesPostRevealTimeoutRef = useRef<number | null>(null);

  const directionWorkSetupSubmitGenerationRef = useRef(0);
  const directionWorkSetupSubmitInFlightRef = useRef(false);
  const directionWorkSetupPostRevealTimeoutRef = useRef<number | null>(null);

  const whereAtMoveSubmitGenerationRef = useRef(0);
  const whereAtMoveSubmitInFlightRef = useRef(false);
  const whereAtMovePostRevealTimeoutRef = useRef<number | null>(null);

  const whereAtResumeSubmitGenerationRef = useRef(0);
  const whereAtResumeSubmitInFlightRef = useRef(false);
  const whereAtResumePostRevealTimeoutRef = useRef<number | null>(null);

  const drivingReasonsSubmitGenerationRef = useRef(0);
  const drivingReasonsSubmitInFlightRef = useRef(false);
  const drivingReasonsPostRevealTimeoutRef = useRef<number | null>(null);

  const drivingComfortSubmitGenerationRef = useRef(0);
  const drivingComfortSubmitInFlightRef = useRef(false);
  const drivingComfortPostRevealTimeoutRef = useRef<number | null>(null);

  const yourWantsSkillsSubmitGenerationRef = useRef(0);
  const yourWantsSkillsSubmitInFlightRef = useRef(false);
  const yourWantsSkillsPostRevealTimeoutRef = useRef<number | null>(null);

  const yourWantsNotWantsSubmitGenerationRef = useRef(0);
  const yourWantsNotWantsSubmitInFlightRef = useRef(false);
  const yourWantsNotWantsPostRevealTimeoutRef = useRef<number | null>(null);

  const videoResumeIntroSubmitGenerationRef = useRef(0);
  const videoResumeIntroSubmitInFlightRef = useRef(false);
  const videoResumeIntroPostRevealTimeoutRef = useRef<number | null>(null);

  const clearNameStepTimers = useCallback(() => {
    if (namePostRevealTimeoutRef.current != null) {
      clearTimeout(namePostRevealTimeoutRef.current);
      namePostRevealTimeoutRef.current = null;
    }
  }, []);

  const clearRoleStepTimers = useCallback(() => {
    if (rolePostRevealTimeoutRef.current != null) {
      clearTimeout(rolePostRevealTimeoutRef.current);
      rolePostRevealTimeoutRef.current = null;
    }
  }, []);

  const clearWorkSettingStepTimers = useCallback(() => {
    if (workSettingPostRevealTimeoutRef.current != null) {
      clearTimeout(workSettingPostRevealTimeoutRef.current);
      workSettingPostRevealTimeoutRef.current = null;
    }
  }, []);

  const clearSentimentStepTimers = useCallback(() => {
    if (sentimentPostRevealTimeoutRef.current != null) {
      clearTimeout(sentimentPostRevealTimeoutRef.current);
      sentimentPostRevealTimeoutRef.current = null;
    }
  }, []);

  const clearAllAboutYouInlineTimers = useCallback(() => {
    clearNameStepTimers();
    clearRoleStepTimers();
    clearWorkSettingStepTimers();
    clearSentimentStepTimers();
  }, [
    clearNameStepTimers,
    clearRoleStepTimers,
    clearSentimentStepTimers,
    clearWorkSettingStepTimers,
  ]);

  const clearDirectionOpenStepTimers = useCallback(() => {
    if (directionOpenPostRevealTimeoutRef.current != null) {
      clearTimeout(directionOpenPostRevealTimeoutRef.current);
      directionOpenPostRevealTimeoutRef.current = null;
    }
  }, []);

  const clearDirectionRolesStepTimers = useCallback(() => {
    if (directionRolesPostRevealTimeoutRef.current != null) {
      clearTimeout(directionRolesPostRevealTimeoutRef.current);
      directionRolesPostRevealTimeoutRef.current = null;
    }
  }, []);

  const clearDirectionExploringStepTimers = useCallback(() => {
    if (directionExploringPostRevealTimeoutRef.current != null) {
      clearTimeout(directionExploringPostRevealTimeoutRef.current);
      directionExploringPostRevealTimeoutRef.current = null;
    }
  }, []);

  const clearDirectionAppliedRolesStepTimers = useCallback(() => {
    if (directionAppliedRolesPostRevealTimeoutRef.current != null) {
      clearTimeout(directionAppliedRolesPostRevealTimeoutRef.current);
      directionAppliedRolesPostRevealTimeoutRef.current = null;
    }
  }, []);

  const clearDirectionJobMatchesStepTimers = useCallback(() => {
    if (directionJobMatchesPostRevealTimeoutRef.current != null) {
      clearTimeout(directionJobMatchesPostRevealTimeoutRef.current);
      directionJobMatchesPostRevealTimeoutRef.current = null;
    }
  }, []);

  const clearDirectionWorkSetupStepTimers = useCallback(() => {
    if (directionWorkSetupPostRevealTimeoutRef.current != null) {
      clearTimeout(directionWorkSetupPostRevealTimeoutRef.current);
      directionWorkSetupPostRevealTimeoutRef.current = null;
    }
  }, []);

  const clearWhereAtMoveStepTimers = useCallback(() => {
    if (whereAtMovePostRevealTimeoutRef.current != null) {
      clearTimeout(whereAtMovePostRevealTimeoutRef.current);
      whereAtMovePostRevealTimeoutRef.current = null;
    }
  }, []);

  const clearWhereAtResumeStepTimers = useCallback(() => {
    if (whereAtResumePostRevealTimeoutRef.current != null) {
      clearTimeout(whereAtResumePostRevealTimeoutRef.current);
      whereAtResumePostRevealTimeoutRef.current = null;
    }
  }, []);

  const clearDrivingReasonsStepTimers = useCallback(() => {
    if (drivingReasonsPostRevealTimeoutRef.current != null) {
      clearTimeout(drivingReasonsPostRevealTimeoutRef.current);
      drivingReasonsPostRevealTimeoutRef.current = null;
    }
  }, []);

  const clearDrivingComfortStepTimers = useCallback(() => {
    if (drivingComfortPostRevealTimeoutRef.current != null) {
      clearTimeout(drivingComfortPostRevealTimeoutRef.current);
      drivingComfortPostRevealTimeoutRef.current = null;
    }
  }, []);

  const clearYourWantsSkillsStepTimers = useCallback(() => {
    if (yourWantsSkillsPostRevealTimeoutRef.current != null) {
      clearTimeout(yourWantsSkillsPostRevealTimeoutRef.current);
      yourWantsSkillsPostRevealTimeoutRef.current = null;
    }
  }, []);

  const clearYourWantsNotWantsStepTimers = useCallback(() => {
    if (yourWantsNotWantsPostRevealTimeoutRef.current != null) {
      clearTimeout(yourWantsNotWantsPostRevealTimeoutRef.current);
      yourWantsNotWantsPostRevealTimeoutRef.current = null;
    }
  }, []);

  const clearVideoResumeIntroStepTimers = useCallback(() => {
    if (videoResumeIntroPostRevealTimeoutRef.current != null) {
      clearTimeout(videoResumeIntroPostRevealTimeoutRef.current);
      videoResumeIntroPostRevealTimeoutRef.current = null;
    }
  }, []);

  const clearAllLaterStepInlineTimers = useCallback(() => {
    clearWhereAtMoveStepTimers();
    clearWhereAtResumeStepTimers();
    clearDrivingReasonsStepTimers();
    clearDrivingComfortStepTimers();
    clearYourWantsSkillsStepTimers();
    clearYourWantsNotWantsStepTimers();
    clearVideoResumeIntroStepTimers();
  }, [
    clearWhereAtMoveStepTimers,
    clearWhereAtResumeStepTimers,
    clearDrivingReasonsStepTimers,
    clearDrivingComfortStepTimers,
    clearYourWantsSkillsStepTimers,
    clearYourWantsNotWantsStepTimers,
    clearVideoResumeIntroStepTimers,
  ]);

  const resetLaterStepInlineGenerationsAndPhases = useCallback(() => {
    whereAtMoveSubmitGenerationRef.current += 1;
    whereAtResumeSubmitGenerationRef.current += 1;
    drivingReasonsSubmitGenerationRef.current += 1;
    drivingComfortSubmitGenerationRef.current += 1;
    yourWantsSkillsSubmitGenerationRef.current += 1;
    yourWantsNotWantsSubmitGenerationRef.current += 1;
    videoResumeIntroSubmitGenerationRef.current += 1;
    whereAtMoveSubmitInFlightRef.current = false;
    whereAtResumeSubmitInFlightRef.current = false;
    drivingReasonsSubmitInFlightRef.current = false;
    drivingComfortSubmitInFlightRef.current = false;
    yourWantsSkillsSubmitInFlightRef.current = false;
    yourWantsNotWantsSubmitInFlightRef.current = false;
    videoResumeIntroSubmitInFlightRef.current = false;
    clearAllLaterStepInlineTimers();
    setWhereAtMovePhase("idle");
    setWhereAtResumePhase("idle");
    setDrivingReasonsPhase("idle");
    setDrivingComfortPhase("idle");
    setYourWantsSkillsPhase("idle");
    setYourWantsNotWantsPhase("idle");
    setVideoResumeIntroPhase("idle");
    setShowDelayedNavLoader(false);
  }, [clearAllLaterStepInlineTimers]);

  const clearAllDirectionInlineTimers = useCallback(() => {
    clearDirectionOpenStepTimers();
    clearDirectionRolesStepTimers();
    clearDirectionExploringStepTimers();
    clearDirectionAppliedRolesStepTimers();
    clearDirectionJobMatchesStepTimers();
    clearDirectionWorkSetupStepTimers();
  }, [
    clearDirectionOpenStepTimers,
    clearDirectionRolesStepTimers,
    clearDirectionExploringStepTimers,
    clearDirectionAppliedRolesStepTimers,
    clearDirectionJobMatchesStepTimers,
    clearDirectionWorkSetupStepTimers,
  ]);

  const resetDirectionInlineGenerationsAndPhases = useCallback(() => {
    directionOpenSubmitGenerationRef.current += 1;
    directionRolesSubmitGenerationRef.current += 1;
    directionExploringSubmitGenerationRef.current += 1;
    directionAppliedRolesSubmitGenerationRef.current += 1;
    directionJobMatchesSubmitGenerationRef.current += 1;
    directionWorkSetupSubmitGenerationRef.current += 1;
    directionOpenSubmitInFlightRef.current = false;
    directionRolesSubmitInFlightRef.current = false;
    directionExploringSubmitInFlightRef.current = false;
    directionAppliedRolesSubmitInFlightRef.current = false;
    directionJobMatchesSubmitInFlightRef.current = false;
    directionWorkSetupSubmitInFlightRef.current = false;
    clearAllDirectionInlineTimers();
    setDirectionOpenPhase("idle");
    setDirectionRolesPhase("idle");
    setDirectionExploringPhase("idle");
    setDirectionAppliedRolesPhase("idle");
    setDirectionJobMatchesPhase("idle");
    setDirectionWorkSetupPhase("idle");
    setAiLineDirectionAppliedRoles(null);
    setAiLineDirectionJobMatches(null);
    setShowDelayedNavLoader(false);
  }, [clearAllDirectionInlineTimers]);

  const ensureWorkspaceSessionId = useCallback(async (): Promise<string> => {
    if (workspaceSessionId) return workspaceSessionId;
    const init = await talentIntakeAPI.initWorkspaceSession();
    const nextId = init.workspace_session_id;
    if (typeof window !== "undefined") {
      sessionStorage.setItem(ONBOARDING_WORKSPACE_SESSION_STORAGE_KEY, nextId);
    }
    setWorkspaceSessionId(nextId);
    return nextId;
  }, [workspaceSessionId]);

  /** Logical intake_session_id only (sessionStorage); DB row created at completion. */
  const ensureClientIntakeSessionId = useCallback((): string => {
    let id = intakeSessionIdRef.current;
    if (id) return id;
    if (typeof window !== "undefined") {
      id = sessionStorage.getItem(ONBOARDING_INTAKE_SESSION_STORAGE_KEY);
    }
    if (!id) {
      id = crypto.randomUUID();
      if (typeof window !== "undefined") {
        sessionStorage.setItem(ONBOARDING_INTAKE_SESSION_STORAGE_KEY, id);
      }
    }
    intakeSessionIdRef.current = id;
    setIntakeSessionId(id);
    return id;
  }, []);

  const ensureMaxSession = useCallback(async (): Promise<string> => {
    const ensuredWorkspaceSessionId = await ensureWorkspaceSessionId();

    if (!intakeBootstrapPromiseRef.current) {
      intakeBootstrapPromiseRef.current = (async () => {
        ensureClientIntakeSessionId();
        await talentIntakeAPI.startPromptBarSession(ensuredWorkspaceSessionId);
      })().finally(() => {
        intakeBootstrapPromiseRef.current = null;
      });
    }
    await intakeBootstrapPromiseRef.current;
    return ensuredWorkspaceSessionId;
  }, [ensureClientIntakeSessionId, ensureWorkspaceSessionId]);

  const submitIntakeProgress = useCallback(
    async (args: {
      details?: Parameters<
        typeof talentIntakeAPI.receiveResponse
      >[0]["stage_details"];
      advance_after_save: boolean;
      input?: string;
    }): Promise<boolean> => {
      if (intakeSubmitInFlightRef.current) {
        setValidationError(
          "Still saving your last step — please wait a moment.",
        );
        return false;
      }
      intakeSubmitInFlightRef.current = true;
      try {
        const ensuredWorkspaceSessionId = await ensureMaxSession();
        const logicalIntakeId = ensureClientIntakeSessionId();
        const response = await talentIntakeAPI.submitPromptOperation({
          workspace_session_id: ensuredWorkspaceSessionId,
          intake_session_id: logicalIntakeId,
          intake_mode: "max",
          input_source: "prompt_bar",
          input: args.input,
          stage_details: args.details,
          advance_after_save: args.advance_after_save,
        });
        if (response.intake?.session?.session_id) {
          setIntakeSessionId(response.intake.session.session_id);
        }
        return true;
      } catch (err: unknown) {
        let message =
          "We could not save your progress right now. Please try again.";
        if (isAxiosError(err)) {
          const detail = (
            err.response?.data as { detail?: unknown } | undefined
          )?.detail;
          if (typeof detail === "string") {
            message = detail;
          } else if (Array.isArray(detail)) {
            message = detail
              .map((e) =>
                typeof e === "object" && e && "msg" in e
                  ? String((e as { msg?: string }).msg ?? e)
                  : JSON.stringify(e),
              )
              .join(" ");
          } else if (detail != null) {
            message = JSON.stringify(detail);
          } else if (err.message) {
            message = err.message;
          }
          if (process.env.NODE_ENV === "development") {
            console.error(
              "[intake] submit failed",
              err.response?.status,
              err.response?.data,
            );
          }
        } else if (err instanceof Error) {
          message = err.message;
        }
        setValidationError(message);
        return false;
      } finally {
        intakeSubmitInFlightRef.current = false;
      }
    },
    [ensureClientIntakeSessionId, ensureMaxSession],
  );

  const persistDirectionStage = useCallback(async (): Promise<boolean> => {
    return submitIntakeProgress({
      details: buildDirectionDetails({
        yearVision: directionYearVision,
        directionRoleIds: selectedDirectionRoleIds,
        exploringIds: selectedExploringIds,
        appliedRoleChips,
        workSetupIds: selectedDirectionWorkSetupIds,
        workSetupSummary: directionWorkSetupSummary,
      }),
      advance_after_save: true,
      input:
        directionWorkSetupSummary.trim() ||
        directionYearVision.trim() ||
        undefined,
    });
  }, [
    appliedRoleChips,
    directionWorkSetupSummary,
    directionYearVision,
    selectedDirectionRoleIds,
    selectedDirectionWorkSetupIds,
    selectedExploringIds,
    submitIntakeProgress,
  ]);

  const persistYourWantsStage = useCallback(async (): Promise<boolean> => {
    const ackDraft =
      draftInputLatestRef.current.trim() ||
      yourWantsNotWantsCapture?.ackDraft?.trim() ||
      "";
    const skillIds = yourWantsSkillsCapture?.ids ?? selectedYourWantsSkillIds;
    const notWantIds =
      yourWantsNotWantsCapture?.ids ?? selectedYourWantsNotWantIds;
    return submitIntakeProgress({
      details: buildYourWantsDetails({
        skillIds,
        notWantIds,
        ackDraft,
      }),
      advance_after_save: true,
      input: ackDraft || undefined,
    });
  }, [
    selectedYourWantsNotWantIds,
    selectedYourWantsSkillIds,
    submitIntakeProgress,
    yourWantsNotWantsCapture,
    yourWantsSkillsCapture,
  ]);

  const applyHtxPromptEvent = useCallback((event: PromptStreamEvent) => {
    latestHtxEventRef.current = event;
    const payload = event.component_payload;
    if (!payload || typeof payload !== "object") return;
    const labels = (payload as { labels?: unknown }).labels;
    if (
      Array.isArray(labels) &&
      labels.length > 0 &&
      labels.every((item) => typeof item === "string")
    ) {
      setJobMatchFooterLabels(labels as string[]);
    }
  }, []);

  useEffect(() => {
    if (!workspaceSessionId) return;
    const close = talentIntakeAPI.openPromptStream(workspaceSessionId, {
      onEvent: applyHtxPromptEvent,
      onError: () => {
        // Stream retries are browser-managed; submit path remains available.
      },
    });
    return () => {
      close();
    };
  }, [applyHtxPromptEvent, workspaceSessionId]);

  const scheduleAboutYouPostRevealNavigation = useCallback(
    (
      gen: number,
      generationRef: MutableRefObject<number>,
      inFlightRef: MutableRefObject<boolean>,
      timeoutRef: MutableRefObject<number | null>,
      setPhase: Dispatch<SetStateAction<AboutYouInlinePhase>>,
      navigate: () => void | Promise<void>,
    ) => {
      timeoutRef.current = window.setTimeout(() => {
        timeoutRef.current = null;
        void (async () => {
          let loaderTimer: number | undefined;
          try {
            const navWork = (async () => {
              await navigate();
            })();
            loaderTimer = window.setTimeout(() => {
              if (gen === generationRef.current) {
                setShowDelayedNavLoader(true);
              }
            }, ONBOARDING_NAV_LOADER_THRESHOLD_MS);
            await navWork;
          } finally {
            if (loaderTimer !== undefined) {
              clearTimeout(loaderTimer);
            }
            if (gen === generationRef.current) {
              setShowDelayedNavLoader(false);
              setPhase("idle");
              inFlightRef.current = false;
            }
          }
        })();
      }, ONBOARDING_NAME_POST_REVEAL_HOLD_MS);
    },
    [],
  );

  const goToAskName = useCallback(async () => {
    nameSubmitGenerationRef.current += 1;
    roleSubmitGenerationRef.current += 1;
    workSettingSubmitGenerationRef.current += 1;
    sentimentSubmitGenerationRef.current += 1;
    nameSubmitInFlightRef.current = false;
    roleSubmitInFlightRef.current = false;
    workSettingSubmitInFlightRef.current = false;
    sentimentSubmitInFlightRef.current = false;
    setIsAwaitingMock(false);
    clearAllAboutYouInlineTimers();
    setNamePhase("idle");
    setRolePhase("idle");
    setWorkSettingPhase("idle");
    setSentimentPhase("idle");
    setShowDelayedNavLoader(false);
    setValidationError(null);
    try {
      await ensureMaxSession();
    } catch (err: unknown) {
      if (isAxiosError(err)) {
        const detail = (err.response?.data as { detail?: unknown } | undefined)
          ?.detail;
        if (typeof detail === "string" && detail.trim()) {
          setValidationError(detail);
        } else if (err.message) {
          setValidationError(err.message);
        } else {
          setValidationError(
            "Could not start onboarding right now. Please try again.",
          );
        }
      } else if (err instanceof Error && err.message) {
        setValidationError(err.message);
      } else {
        setValidationError(
          "Could not start onboarding right now. Please try again.",
        );
      }
      return;
    }
    setView("ask_name");
    setDraftInput("");
  }, [clearAllAboutYouInlineTimers, ensureMaxSession]);

  const goBackFromAskName = useCallback(() => {
    nameSubmitGenerationRef.current += 1;
    roleSubmitGenerationRef.current += 1;
    workSettingSubmitGenerationRef.current += 1;
    sentimentSubmitGenerationRef.current += 1;
    nameSubmitInFlightRef.current = false;
    roleSubmitInFlightRef.current = false;
    workSettingSubmitInFlightRef.current = false;
    sentimentSubmitInFlightRef.current = false;
    setIsAwaitingMock(false);
    clearAllAboutYouInlineTimers();
    setNamePhase("idle");
    setRolePhase("idle");
    setWorkSettingPhase("idle");
    setSentimentPhase("idle");
    setShowDelayedNavLoader(false);
    setAiLineForName(null);
    setView("welcome");
    setDraftInput("");
    setValidationError(null);
  }, [clearAllAboutYouInlineTimers]);

  const goBackFromNameAck = useCallback(() => {
    nameSubmitGenerationRef.current += 1;
    nameSubmitInFlightRef.current = false;
    setIsAwaitingMock(false);
    clearNameStepTimers();
    setNamePhase("idle");
    setShowDelayedNavLoader(false);
    setView("ask_name");
    setDraftInput(displayName);
    setAiLineForName(null);
    setValidationError(null);
  }, [clearNameStepTimers, displayName]);

  const goBackFromAskRole = useCallback(() => {
    nameSubmitGenerationRef.current += 1;
    roleSubmitGenerationRef.current += 1;
    workSettingSubmitGenerationRef.current += 1;
    sentimentSubmitGenerationRef.current += 1;
    nameSubmitInFlightRef.current = false;
    roleSubmitInFlightRef.current = false;
    workSettingSubmitInFlightRef.current = false;
    sentimentSubmitInFlightRef.current = false;
    setIsAwaitingMock(false);
    clearAllAboutYouInlineTimers();
    setNamePhase("idle");
    setRolePhase("idle");
    setWorkSettingPhase("idle");
    setSentimentPhase("idle");
    setShowDelayedNavLoader(false);
    setAiLineForName(null);
    setAiLineForRole(null);
    setView("ask_name");
    setDraftInput(displayName);
    setValidationError(null);
  }, [clearAllAboutYouInlineTimers, displayName]);

  const goBackFromRoleAck = useCallback(() => {
    roleSubmitGenerationRef.current += 1;
    roleSubmitInFlightRef.current = false;
    clearRoleStepTimers();
    setRolePhase("idle");
    setShowDelayedNavLoader(false);
    setView("ask_role");
    setDraftInput(currentRole);
    setAiLineForRole(null);
    setValidationError(null);
  }, [clearRoleStepTimers, currentRole]);

  const goBackFromWorkSetting = useCallback(() => {
    workSettingSubmitGenerationRef.current += 1;
    workSettingSubmitInFlightRef.current = false;
    clearWorkSettingStepTimers();
    setWorkSettingPhase("idle");
    setShowDelayedNavLoader(false);
    setView("ask_role");
    setDraftInput(currentRole);
    setSelectedWorkSettingIds([]);
    setAiLineForRole(null);
    setValidationError(null);
  }, [clearWorkSettingStepTimers, currentRole]);

  const goBackFromWorkSettingAck = useCallback(() => {
    workSettingSubmitGenerationRef.current += 1;
    workSettingSubmitInFlightRef.current = false;
    clearWorkSettingStepTimers();
    setWorkSettingPhase("idle");
    setShowDelayedNavLoader(false);
    setView("work_setting");
    setAiLineWorkSetting(null);
    setDraftInput("");
    setValidationError(null);
  }, [clearWorkSettingStepTimers]);

  const goBackFromSentiment = useCallback(() => {
    sentimentSubmitGenerationRef.current += 1;
    sentimentSubmitInFlightRef.current = false;
    clearSentimentStepTimers();
    setSentimentPhase("idle");
    setShowDelayedNavLoader(false);
    setView("work_setting");
    setDraftInput("");
    setValidationError(null);
  }, [clearSentimentStepTimers]);

  const goBackFromSentimentAck = useCallback(() => {
    sentimentSubmitGenerationRef.current += 1;
    sentimentSubmitInFlightRef.current = false;
    clearSentimentStepTimers();
    setSentimentPhase("idle");
    setShowDelayedNavLoader(false);
    setView("sentiment");
    setDraftInput(sentimentSummary);
    setAiLineSentiment(null);
    setValidationError(null);
  }, [clearSentimentStepTimers, sentimentSummary]);

  const goBackDirectionOpen = useCallback(() => {
    sentimentSubmitGenerationRef.current += 1;
    sentimentSubmitInFlightRef.current = false;
    clearSentimentStepTimers();
    setSentimentPhase("idle");
    resetDirectionInlineGenerationsAndPhases();
    setAiDirectionFirst(null);
    setAiDirectionRoles(null);
    setAiDirectionExploring(null);
    setAiDirectionWorkSetup(null);
    setView("sentiment");
    setDraftInput("");
    setDirectionYearVision("");
    setValidationError(null);
  }, [clearSentimentStepTimers, resetDirectionInlineGenerationsAndPhases]);

  const goBackDirectionFirstAck = useCallback(() => {
    directionOpenSubmitGenerationRef.current += 1;
    directionOpenSubmitInFlightRef.current = false;
    clearDirectionOpenStepTimers();
    setDirectionOpenPhase("idle");
    setShowDelayedNavLoader(false);
    setView("direction_open_question");
    setDraftInput(directionYearVision);
    setAiDirectionFirst(null);
    setValidationError(null);
  }, [directionYearVision, clearDirectionOpenStepTimers]);

  const goBackDirectionRoleSuggestions = useCallback(() => {
    directionRolesSubmitGenerationRef.current += 1;
    directionRolesSubmitInFlightRef.current = false;
    clearDirectionRolesStepTimers();
    setDirectionRolesPhase("idle");
    setShowDelayedNavLoader(false);
    setView("direction_open_question");
    setDraftInput(directionYearVision);
    setSelectedDirectionRoleIds([]);
    setValidationError(null);
  }, [directionYearVision, clearDirectionRolesStepTimers]);

  const goBackDirectionRoleAck = useCallback(() => {
    directionRolesSubmitGenerationRef.current += 1;
    directionRolesSubmitInFlightRef.current = false;
    clearDirectionRolesStepTimers();
    setDirectionRolesPhase("idle");
    setShowDelayedNavLoader(false);
    setView("direction_role_suggestions");
    setAiDirectionRoles(null);
    if (directionRoleCapture) {
      setSelectedDirectionRoleIds(directionRoleCapture.ids);
      setDraftInput(
        composeMultiSelectInlineDraft(
          directionRoleCapture.ids,
          DIRECTION_ROLE_OPTIONS,
          directionRoleCapture.freeText,
        ),
      );
    }
    setValidationError(null);
  }, [directionRoleCapture, clearDirectionRolesStepTimers]);

  const goBackDirectionExploring = useCallback(() => {
    directionExploringSubmitGenerationRef.current += 1;
    directionExploringSubmitInFlightRef.current = false;
    clearDirectionExploringStepTimers();
    setDirectionExploringPhase("idle");
    setShowDelayedNavLoader(false);
    setView("direction_role_suggestions");
    setAiDirectionRoles(null);
    if (directionRoleCapture) {
      setSelectedDirectionRoleIds(directionRoleCapture.ids);
      setDraftInput(
        composeMultiSelectInlineDraft(
          directionRoleCapture.ids,
          DIRECTION_ROLE_OPTIONS,
          directionRoleCapture.freeText,
        ),
      );
    } else {
      setSelectedDirectionRoleIds([]);
      setDraftInput("");
    }
    setSelectedExploringIds([]);
    setValidationError(null);
  }, [directionRoleCapture, clearDirectionExploringStepTimers]);

  const goBackDirectionExploringAck = useCallback(() => {
    directionExploringSubmitGenerationRef.current += 1;
    directionExploringSubmitInFlightRef.current = false;
    clearDirectionExploringStepTimers();
    setDirectionExploringPhase("idle");
    setShowDelayedNavLoader(false);
    setView("direction_exploring");
    setAiDirectionExploring(null);
    if (exploringCapture) {
      setSelectedExploringIds(exploringCapture.ids);
      setDraftInput(
        composeMultiSelectInlineDraft(
          exploringCapture.ids,
          DIRECTION_EXPLORING_OPTIONS,
          exploringCapture.freeText,
        ),
      );
    }
    setValidationError(null);
  }, [exploringCapture, clearDirectionExploringStepTimers]);

  const goBackDirectionJobMatches = useCallback(() => {
    directionJobMatchesSubmitGenerationRef.current += 1;
    directionJobMatchesSubmitInFlightRef.current = false;
    clearDirectionJobMatchesStepTimers();
    setDirectionJobMatchesPhase("idle");
    setShowDelayedNavLoader(false);
    setView("direction_applied_roles");
    setAiLineDirectionJobMatches(null);
    setValidationError(null);
    if (appliedRolesCapture) {
      setAppliedRoleChips(appliedRolesCapture.chips);
      setDraftInput(
        composeChipsInlineDraft(
          appliedRolesCapture.chips,
          appliedRolesCapture.draft,
        ),
      );
    } else {
      setAppliedRoleChips([]);
      setDraftInput("");
    }
  }, [appliedRolesCapture, clearDirectionJobMatchesStepTimers]);

  const goBackDirectionAppliedRoles = useCallback(() => {
    directionAppliedRolesSubmitGenerationRef.current += 1;
    directionAppliedRolesSubmitInFlightRef.current = false;
    clearDirectionAppliedRolesStepTimers();
    setDirectionAppliedRolesPhase("idle");
    setShowDelayedNavLoader(false);
    setView("direction_exploring");
    setAiDirectionExploring(null);
    setAiLineDirectionAppliedRoles(null);
    if (exploringCapture) {
      setSelectedExploringIds(exploringCapture.ids);
      setDraftInput(
        composeMultiSelectInlineDraft(
          exploringCapture.ids,
          DIRECTION_EXPLORING_OPTIONS,
          exploringCapture.freeText,
        ),
      );
    } else {
      setSelectedExploringIds([]);
      setDraftInput("");
    }
    setAppliedRoleChips([]);
    setValidationError(null);
  }, [exploringCapture, clearDirectionAppliedRolesStepTimers]);

  const goBackDirectionWorkSetup = useCallback(() => {
    directionWorkSetupSubmitGenerationRef.current += 1;
    directionWorkSetupSubmitInFlightRef.current = false;
    clearDirectionWorkSetupStepTimers();
    setDirectionWorkSetupPhase("idle");
    setShowDelayedNavLoader(false);
    setView("direction_job_matches");
    setAiLineDirectionJobMatches(null);
    setDraftInput("");
    setSelectedDirectionWorkSetupIds([]);
    setValidationError(null);
  }, [clearDirectionWorkSetupStepTimers]);

  const goBackDirectionWorkSetupAck = useCallback(() => {
    directionWorkSetupSubmitGenerationRef.current += 1;
    directionWorkSetupSubmitInFlightRef.current = false;
    clearDirectionWorkSetupStepTimers();
    setDirectionWorkSetupPhase("idle");
    setShowDelayedNavLoader(false);
    setView("direction_work_setup");
    setAiDirectionWorkSetup(null);
    setDraftInput("");
    setValidationError(null);
  }, [clearDirectionWorkSetupStepTimers]);

  const goBackWhereAtMove = useCallback(() => {
    resetLaterStepInlineGenerationsAndPhases();
    directionWorkSetupSubmitGenerationRef.current += 1;
    directionWorkSetupSubmitInFlightRef.current = false;
    clearDirectionWorkSetupStepTimers();
    setDirectionWorkSetupPhase("idle");
    setShowDelayedNavLoader(false);
    setView("direction_work_setup");
    setAiDirectionWorkSetup(null);
    setDraftInput(directionWorkSetupSummary);
    setWhereMoveSelectedId(null);
    setWhereResumeSelectedId(null);
    setAiWhereMoveAck(null);
    setAiWhereResumeAck(null);
    setWhereAtMoveCapture(null);
    setWhereAtResumeCapture(null);
    setValidationError(null);
  }, [
    clearDirectionWorkSetupStepTimers,
    directionWorkSetupSummary,
    resetLaterStepInlineGenerationsAndPhases,
  ]);

  const goBackWhereAtMoveAck = useCallback(() => {
    whereAtMoveSubmitGenerationRef.current += 1;
    whereAtMoveSubmitInFlightRef.current = false;
    clearWhereAtMoveStepTimers();
    setWhereAtMovePhase("idle");
    setShowDelayedNavLoader(false);
    setView("where_at_move");
    setAiWhereMoveAck(null);
    setValidationError(null);
    if (whereAtMoveCapture) {
      setWhereMoveSelectedId(whereAtMoveCapture.selectedId);
      setDraftInput(
        composeSingleSelectInlineDraft(
          whereAtMoveCapture.selectedId,
          WHERE_MOVE_OPTIONS,
          whereAtMoveCapture.phaseFree,
        ),
      );
    } else {
      setDraftInput("");
    }
  }, [whereAtMoveCapture, clearWhereAtMoveStepTimers]);

  const goBackWhereAtResume = useCallback(() => {
    whereAtResumeSubmitGenerationRef.current += 1;
    whereAtResumeSubmitInFlightRef.current = false;
    clearWhereAtResumeStepTimers();
    setWhereAtResumePhase("idle");
    setShowDelayedNavLoader(false);
    setView("where_at_move");
    setAiWhereMoveAck(null);
    setAiWhereResumeAck(null);
    setWhereResumeSelectedId(null);
    setValidationError(null);
    if (whereAtMoveCapture) {
      setWhereMoveSelectedId(whereAtMoveCapture.selectedId);
      setDraftInput(
        composeSingleSelectInlineDraft(
          whereAtMoveCapture.selectedId,
          WHERE_MOVE_OPTIONS,
          whereAtMoveCapture.phaseFree,
        ),
      );
    } else {
      setDraftInput("");
    }
  }, [whereAtMoveCapture, clearWhereAtResumeStepTimers]);

  const goBackWhereAtResumeAck = useCallback(() => {
    whereAtResumeSubmitGenerationRef.current += 1;
    whereAtResumeSubmitInFlightRef.current = false;
    clearWhereAtResumeStepTimers();
    setWhereAtResumePhase("idle");
    setShowDelayedNavLoader(false);
    setView("where_at_resume");
    setAiWhereResumeAck(null);
    setValidationError(null);
    if (whereAtResumeCapture) {
      setWhereResumeSelectedId(whereAtResumeCapture.selectedId);
      setDraftInput(
        composeSingleSelectInlineDraft(
          whereAtResumeCapture.selectedId,
          WHERE_RESUME_OPTIONS,
          whereAtResumeCapture.phaseFree,
        ),
      );
    } else {
      setDraftInput("");
    }
  }, [whereAtResumeCapture, clearWhereAtResumeStepTimers]);

  const goBackDrivingChangeReasons = useCallback(() => {
    resetLaterStepInlineGenerationsAndPhases();
    setView("where_at_resume");
    setAiWhereResumeAck(null);
    setDraftInput(
      whereAtResumeCapture
        ? composeSingleSelectInlineDraft(
            whereAtResumeCapture.selectedId,
            WHERE_RESUME_OPTIONS,
            whereAtResumeCapture.phaseFree,
          )
        : "",
    );
    setSelectedDrivingReasonIds([]);
    setAiDrivingChangeReasonsAck(null);
    setDrivingReasonsCapture(null);
    setSelectedDrivingComfortId(null);
    setAiDrivingChangeComfortAck(null);
    setDrivingComfortCapture(null);
    setValidationError(null);
    if (whereAtResumeCapture) {
      setWhereResumeSelectedId(whereAtResumeCapture.selectedId);
    }
  }, [whereAtResumeCapture, resetLaterStepInlineGenerationsAndPhases]);

  const goBackDrivingChangeReasonsAck = useCallback(() => {
    drivingReasonsSubmitGenerationRef.current += 1;
    drivingReasonsSubmitInFlightRef.current = false;
    clearDrivingReasonsStepTimers();
    setDrivingReasonsPhase("idle");
    setShowDelayedNavLoader(false);
    setView("driving_change_reasons");
    setAiDrivingChangeReasonsAck(null);
    setValidationError(null);
    if (drivingReasonsCapture) {
      setSelectedDrivingReasonIds([...drivingReasonsCapture.ids]);
      setDraftInput(
        composeMultiSelectInlineDraft(
          drivingReasonsCapture.ids,
          DRIVING_CHANGE_REASON_OPTIONS,
          drivingReasonsCapture.phaseFree,
        ),
      );
    } else {
      setDraftInput("");
    }
  }, [drivingReasonsCapture, clearDrivingReasonsStepTimers]);

  const goBackDrivingChangeComfort = useCallback(() => {
    drivingComfortSubmitGenerationRef.current += 1;
    drivingComfortSubmitInFlightRef.current = false;
    clearDrivingComfortStepTimers();
    setDrivingComfortPhase("idle");
    setShowDelayedNavLoader(false);
    setView("driving_change_reasons");
    setAiDrivingChangeReasonsAck(null);
    setValidationError(null);
    if (drivingReasonsCapture) {
      setSelectedDrivingReasonIds([...drivingReasonsCapture.ids]);
      setDraftInput(
        composeMultiSelectInlineDraft(
          drivingReasonsCapture.ids,
          DRIVING_CHANGE_REASON_OPTIONS,
          drivingReasonsCapture.phaseFree,
        ),
      );
    } else {
      setSelectedDrivingReasonIds([]);
      setDraftInput("");
    }
  }, [drivingReasonsCapture, clearDrivingComfortStepTimers]);

  const goBackDrivingChangeComfortAck = useCallback(() => {
    drivingComfortSubmitGenerationRef.current += 1;
    drivingComfortSubmitInFlightRef.current = false;
    clearDrivingComfortStepTimers();
    setDrivingComfortPhase("idle");
    setShowDelayedNavLoader(false);
    setView("driving_change_comfort");
    setAiDrivingChangeComfortAck(null);
    setValidationError(null);
    if (drivingComfortCapture) {
      setSelectedDrivingComfortId(drivingComfortCapture.selectedId);
      setDraftInput(
        composeSingleSelectInlineDraft(
          drivingComfortCapture.selectedId,
          DRIVING_CHANGE_COMFORT_OPTIONS,
          drivingComfortCapture.phaseFree,
        ),
      );
    } else {
      setDraftInput("");
    }
  }, [drivingComfortCapture, clearDrivingComfortStepTimers]);

  const goBackYourWantsSkills = useCallback(() => {
    resetLaterStepInlineGenerationsAndPhases();
    setView("driving_change_comfort");
    setSelectedYourWantsSkillIds([]);
    setAiYourWantsSkillsAck(null);
    setYourWantsSkillsCapture(null);
    setSelectedYourWantsNotWantIds([]);
    setAiYourWantsNotWantsAck(null);
    setYourWantsNotWantsCapture(null);
    setVideoResumeSelectedId(null);
    setAiVideoResumeIntroAck(null);
    setVideoResumeIntroCapture(null);
    setDraftInput(
      drivingComfortCapture
        ? composeSingleSelectInlineDraft(
            drivingComfortCapture.selectedId,
            DRIVING_CHANGE_COMFORT_OPTIONS,
            drivingComfortCapture.phaseFree,
          )
        : "",
    );
    setValidationError(null);
    if (drivingComfortCapture) {
      setSelectedDrivingComfortId(drivingComfortCapture.selectedId);
    }
  }, [drivingComfortCapture, resetLaterStepInlineGenerationsAndPhases]);

  const goBackYourWantsSkillsAck = useCallback(() => {
    yourWantsSkillsSubmitGenerationRef.current += 1;
    yourWantsSkillsSubmitInFlightRef.current = false;
    clearYourWantsSkillsStepTimers();
    setYourWantsSkillsPhase("idle");
    setShowDelayedNavLoader(false);
    setView("your_wants_skills");
    setAiYourWantsSkillsAck(null);
    setValidationError(null);
    if (yourWantsSkillsCapture) {
      setSelectedYourWantsSkillIds([...yourWantsSkillsCapture.ids]);
      setDraftInput(
        composeMultiSelectInlineDraft(
          yourWantsSkillsCapture.ids,
          YOUR_WANTS_SKILL_OPTIONS,
          yourWantsSkillsCapture.phaseFree,
        ),
      );
    } else {
      setDraftInput("");
    }
  }, [yourWantsSkillsCapture, clearYourWantsSkillsStepTimers]);

  const goBackYourWantsNotWants = useCallback(() => {
    yourWantsSkillsSubmitGenerationRef.current += 1;
    yourWantsSkillsSubmitInFlightRef.current = false;
    clearYourWantsSkillsStepTimers();
    setYourWantsSkillsPhase("idle");
    yourWantsNotWantsSubmitGenerationRef.current += 1;
    yourWantsNotWantsSubmitInFlightRef.current = false;
    clearYourWantsNotWantsStepTimers();
    setYourWantsNotWantsPhase("idle");
    setShowDelayedNavLoader(false);
    setView("your_wants_skills");
    setAiYourWantsSkillsAck(null);
    setValidationError(null);
    if (yourWantsSkillsCapture) {
      setSelectedYourWantsSkillIds([...yourWantsSkillsCapture.ids]);
      setDraftInput(
        composeMultiSelectInlineDraft(
          yourWantsSkillsCapture.ids,
          YOUR_WANTS_SKILL_OPTIONS,
          yourWantsSkillsCapture.phaseFree,
        ),
      );
    } else {
      setSelectedYourWantsSkillIds([]);
      setDraftInput("");
    }
    setSelectedYourWantsNotWantIds([]);
    setAiYourWantsNotWantsAck(null);
    setYourWantsNotWantsCapture(null);
  }, [
    yourWantsSkillsCapture,
    clearYourWantsSkillsStepTimers,
    clearYourWantsNotWantsStepTimers,
  ]);

  const goBackYourWantsNotWantsAck = useCallback(() => {
    yourWantsNotWantsSubmitGenerationRef.current += 1;
    yourWantsNotWantsSubmitInFlightRef.current = false;
    clearYourWantsNotWantsStepTimers();
    setYourWantsNotWantsPhase("idle");
    setShowDelayedNavLoader(false);
    setView("your_wants_not_wants");
    setAiYourWantsNotWantsAck(null);
    setValidationError(null);
    if (yourWantsNotWantsCapture) {
      const ids = [...yourWantsNotWantsCapture.ids];
      setSelectedYourWantsNotWantIds(ids);
      setDraftInput(
        composeYourWantsNotWantsSummary(
          ids,
          YOUR_WANTS_NOT_WANT_OPTIONS,
          yourWantsNotWantsCapture.phaseFree,
        ),
      );
    } else {
      setDraftInput("");
    }
  }, [yourWantsNotWantsCapture, clearYourWantsNotWantsStepTimers]);

  const goBackVideoResumeIntro = useCallback(() => {
    yourWantsNotWantsSubmitGenerationRef.current += 1;
    yourWantsNotWantsSubmitInFlightRef.current = false;
    clearYourWantsNotWantsStepTimers();
    setYourWantsNotWantsPhase("idle");
    videoResumeIntroSubmitGenerationRef.current += 1;
    videoResumeIntroSubmitInFlightRef.current = false;
    clearVideoResumeIntroStepTimers();
    setVideoResumeIntroPhase("idle");
    setShowDelayedNavLoader(false);
    setView("your_wants_not_wants");
    setVideoResumeSelectedId(null);
    setAiVideoResumeIntroAck(null);
    setVideoResumeIntroCapture(null);
    setValidationError(null);
    if (yourWantsNotWantsCapture) {
      const ids = [...yourWantsNotWantsCapture.ids];
      setSelectedYourWantsNotWantIds(ids);
      setDraftInput(
        composeYourWantsNotWantsSummary(
          ids,
          YOUR_WANTS_NOT_WANT_OPTIONS,
          yourWantsNotWantsCapture.phaseFree,
        ),
      );
    } else {
      setSelectedYourWantsNotWantIds([]);
      setDraftInput("");
    }
  }, [
    yourWantsNotWantsCapture,
    clearYourWantsNotWantsStepTimers,
    clearVideoResumeIntroStepTimers,
  ]);

  const goBackVideoResumeIntroAck = useCallback(() => {
    videoResumeIntroSubmitGenerationRef.current += 1;
    videoResumeIntroSubmitInFlightRef.current = false;
    clearVideoResumeIntroStepTimers();
    setVideoResumeIntroPhase("idle");
    setShowDelayedNavLoader(false);
    setView("video_resume_intro");
    setAiVideoResumeIntroAck(null);
    setValidationError(null);
    if (videoResumeIntroCapture) {
      setVideoResumeSelectedId(videoResumeIntroCapture.selectedId);
      setDraftInput(
        composeSingleSelectInlineDraft(
          videoResumeIntroCapture.selectedId,
          VIDEO_RESUME_INTRO_OPTIONS,
          videoResumeIntroCapture.phaseFree,
        ),
      );
    } else {
      setDraftInput("");
    }
  }, [videoResumeIntroCapture, clearVideoResumeIntroStepTimers]);

  const toggleDrivingReason = useCallback(
    (id: string) => {
      if (drivingReasonsPhase !== "idle") return;
      setValidationError(null);
      setSelectedDrivingReasonIds((prev) => {
        const next = prev.includes(id)
          ? prev.filter((x) => x !== id)
          : [...prev, id];
        setDraftInput((draft) => {
          const manual = extractManualFromMultiSelectInlineDraft(
            draft,
            prev,
            DRIVING_CHANGE_REASON_OPTIONS,
          );
          return composeMultiSelectInlineDraft(
            next,
            DRIVING_CHANGE_REASON_OPTIONS,
            manual,
          );
        });
        return next;
      });
    },
    [drivingReasonsPhase],
  );

  const selectDrivingComfort = useCallback(
    (id: string) => {
      if (drivingComfortPhase !== "idle") return;
      setValidationError(null);
      const prev = selectedDrivingComfortIdCommittedRef.current;
      setSelectedDrivingComfortId(id);
      setDraftInput((draft) => {
        const manual = extractManualFromSingleSelectInlineDraft(
          draft,
          prev,
          DRIVING_CHANGE_COMFORT_OPTIONS,
        );
        return composeSingleSelectInlineDraft(
          id,
          DRIVING_CHANGE_COMFORT_OPTIONS,
          manual,
        );
      });
    },
    [drivingComfortPhase],
  );

  const toggleYourWantsSkill = useCallback(
    (id: string) => {
      if (yourWantsSkillsPhase !== "idle") return;
      setValidationError(null);
      setSelectedYourWantsSkillIds((prev) => {
        const next = prev.includes(id)
          ? prev.filter((x) => x !== id)
          : [...prev, id];
        setDraftInput((draft) => {
          const manual = extractManualFromMultiSelectInlineDraft(
            draft,
            prev,
            YOUR_WANTS_SKILL_OPTIONS,
          );
          return composeMultiSelectInlineDraft(
            next,
            YOUR_WANTS_SKILL_OPTIONS,
            manual,
          );
        });
        return next;
      });
    },
    [yourWantsSkillsPhase],
  );

  const toggleYourWantsNotWant = useCallback(
    (id: string) => {
      if (yourWantsNotWantsPhase !== "idle") return;
      setValidationError(null);
      setSelectedYourWantsNotWantIds((prev) => {
        const next = prev.includes(id)
          ? prev.filter((x) => x !== id)
          : [...prev, id];
        setDraftInput((draft) => {
          const manual = extractManualFromMultiSelectInlineDraft(
            draft,
            prev,
            YOUR_WANTS_NOT_WANT_OPTIONS,
          );
          return composeMultiSelectInlineDraft(
            next,
            YOUR_WANTS_NOT_WANT_OPTIONS,
            manual,
          );
        });
        return next;
      });
    },
    [yourWantsNotWantsPhase],
  );

  const selectWhereMove = useCallback(
    (id: string) => {
      if (whereAtMovePhase !== "idle") return;
      setValidationError(null);
      setWhereMoveSelectedId((prev) => {
        setDraftInput((draft) => {
          const manual = extractManualFromSingleSelectInlineDraft(
            draft,
            prev,
            WHERE_MOVE_OPTIONS,
          );
          return composeSingleSelectInlineDraft(id, WHERE_MOVE_OPTIONS, manual);
        });
        return id;
      });
    },
    [whereAtMovePhase],
  );

  const selectWhereResume = useCallback(
    (id: string) => {
      if (whereAtResumePhase !== "idle") return;
      setValidationError(null);
      const prev = whereResumeSelectedIdCommittedRef.current;
      setWhereResumeSelectedId(id);
      setDraftInput((draft) => {
        const manual = extractManualFromSingleSelectInlineDraft(
          draft,
          prev,
          WHERE_RESUME_OPTIONS,
        );
        return composeSingleSelectInlineDraft(id, WHERE_RESUME_OPTIONS, manual);
      });
    },
    [whereAtResumePhase],
  );

  const selectVideoResumeIntro = useCallback(
    (id: string) => {
      if (videoResumeIntroPhase !== "idle") return;
      setValidationError(null);
      setVideoResumeSelectedId((prev) => {
        setDraftInput((draft) => {
          const manual = extractManualFromSingleSelectInlineDraft(
            draft,
            prev,
            VIDEO_RESUME_INTRO_OPTIONS,
          );
          return composeSingleSelectInlineDraft(
            id,
            VIDEO_RESUME_INTRO_OPTIONS,
            manual,
          );
        });
        return id;
      });
    },
    [videoResumeIntroPhase],
  );

  const toggleWorkSetting = useCallback(
    (id: string) => {
      if (workSettingPhase !== "idle") return;
      setValidationError(null);
      setSelectedWorkSettingIds((prev) => {
        const next = prev.includes(id)
          ? prev.filter((x) => x !== id)
          : [...prev, id];
        setDraftInput((draft) => {
          const manual = extractManualFromMultiSelectInlineDraft(
            draft,
            prev,
            WORK_SETTING_OPTIONS,
          );
          return composeMultiSelectInlineDraft(
            next,
            WORK_SETTING_OPTIONS,
            manual,
          );
        });
        return next;
      });
    },
    [workSettingPhase],
  );

  const toggleSentiment = useCallback(
    (id: string) => {
      if (sentimentPhase !== "idle") return;
      setValidationError(null);
      const prev = selectedSentimentIdsCommittedRef.current;
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id];
      setSelectedSentimentIds(next);
      setDraftInput((draft) => {
        const manual = extractManualFromMultiSelectInlineDraft(
          draft,
          prev,
          ROLE_SENTIMENT_OPTIONS,
        );
        return composeMultiSelectInlineDraft(
          next,
          ROLE_SENTIMENT_OPTIONS,
          manual,
        );
      });
    },
    [sentimentPhase],
  );

  const toggleDirectionRole = useCallback(
    (id: string) => {
      if (directionRolesPhase !== "idle") return;
      setValidationError(null);
      setSelectedDirectionRoleIds((prev) => {
        const next = prev.includes(id)
          ? prev.filter((x) => x !== id)
          : [...prev, id];
        setDraftInput((draft) => {
          const manual = extractManualFromMultiSelectInlineDraft(
            draft,
            prev,
            DIRECTION_ROLE_OPTIONS,
          );
          return composeMultiSelectInlineDraft(
            next,
            DIRECTION_ROLE_OPTIONS,
            manual,
          );
        });
        return next;
      });
    },
    [directionRolesPhase],
  );

  const toggleDirectionExploring = useCallback(
    (id: string) => {
      if (directionExploringPhase !== "idle") return;
      setValidationError(null);
      setSelectedExploringIds((prev) => {
        const next = prev.includes(id)
          ? prev.filter((x) => x !== id)
          : [...prev, id];
        setDraftInput((draft) => {
          const manual = extractManualFromMultiSelectInlineDraft(
            draft,
            prev,
            DIRECTION_EXPLORING_OPTIONS,
          );
          return composeMultiSelectInlineDraft(
            next,
            DIRECTION_EXPLORING_OPTIONS,
            manual,
          );
        });
        return next;
      });
    },
    [directionExploringPhase],
  );

  const addAppliedRoleChip = useCallback(
    (title: string) => {
      if (directionAppliedRolesPhase !== "idle") return;
      const t = title.trim();
      if (!t) return;
      setValidationError(null);
      setAppliedRoleChips((prev) => {
        if (prev.some((x) => x.toLowerCase() === t.toLowerCase())) return prev;
        const next = [...prev, t];
        setDraftInput((draft) => {
          const manual = extractManualFromChipsInlineDraft(draft, prev);
          return composeChipsInlineDraft(next, manual);
        });
        return next;
      });
    },
    [directionAppliedRolesPhase],
  );

  const removeAppliedRoleChip = useCallback(
    (title: string) => {
      if (directionAppliedRolesPhase !== "idle") return;
      setValidationError(null);
      setAppliedRoleChips((prev) => {
        const next = prev.filter((x) => x !== title);
        setDraftInput((draft) => {
          const manual = extractManualFromChipsInlineDraft(draft, prev);
          return composeChipsInlineDraft(next, manual);
        });
        return next;
      });
    },
    [directionAppliedRolesPhase],
  );

  const removeJobMatchFooterLabel = useCallback(
    (label: string) => {
      if (directionJobMatchesPhase !== "idle") return;
      setValidationError(null);
      setJobMatchFooterLabels((prev) => {
        const next = prev.filter((x) => x !== label);
        setDraftInput((draft) => {
          const manual = extractManualFromChipsInlineDraft(draft, prev);
          return composeChipsInlineDraft(next, manual);
        });
        return next;
      });
    },
    [directionJobMatchesPhase],
  );

  const toggleDirectionWorkSetup = useCallback(
    (id: string) => {
      if (directionWorkSetupPhase !== "idle") return;
      setValidationError(null);
      setSelectedDirectionWorkSetupIds((prev) => {
        const next = prev.includes(id)
          ? prev.filter((x) => x !== id)
          : [...prev, id];
        setDraftInput((draft) => {
          const manual = extractManualFromMultiSelectInlineDraft(
            draft,
            prev,
            DIRECTION_WORK_SETUP_OPTIONS,
          );
          return composeMultiSelectInlineDraft(
            next,
            DIRECTION_WORK_SETUP_OPTIONS,
            manual,
          );
        });
        return next;
      });
    },
    [directionWorkSetupPhase],
  );

  const submitName = useCallback(async () => {
    if (nameSubmitInFlightRef.current) return;
    const result = validateDisplayName(draftInput);
    if (!result.ok) {
      setValidationError(result.message);
      return;
    }
    setValidationError(null);
    setDisplayName(result.value);
    setDraftInput(result.value);
    nameSubmitInFlightRef.current = true;
    const gen = (nameSubmitGenerationRef.current += 1);
    clearNameStepTimers();
    setShowDelayedNavLoader(false);
    setNamePhase("awaiting_prompt_reveal");
    setIsAwaitingMock(true);
    try {
      const line = await Promise.all([
        mockDelay(ONBOARDING_NAME_INLINE_FEEDBACK_DELAY_MS),
        fetchMockNameAcknowledgment(result.value),
      ]).then(([, l]) => l);

      if (gen !== nameSubmitGenerationRef.current) {
        nameSubmitInFlightRef.current = false;
        setIsAwaitingMock(false);
        return;
      }

      setAiLineForName(line);
      setNamePhase("post_reveal_hold");
      setIsAwaitingMock(false);

      namePostRevealTimeoutRef.current = window.setTimeout(() => {
        namePostRevealTimeoutRef.current = null;
        void (async () => {
          let loaderTimer: number | undefined;
          try {
            const navWork = (async () => {
              await Promise.resolve();
            })();
            loaderTimer = window.setTimeout(() => {
              if (gen === nameSubmitGenerationRef.current) {
                setShowDelayedNavLoader(true);
              }
            }, ONBOARDING_NAV_LOADER_THRESHOLD_MS);
            await navWork;
          } finally {
            if (loaderTimer !== undefined) {
              clearTimeout(loaderTimer);
            }
            if (gen === nameSubmitGenerationRef.current) {
              setShowDelayedNavLoader(false);
              setAiLineForName(null);
              setDraftInput("");
              setView("ask_role");
              setNamePhase("idle");
              nameSubmitInFlightRef.current = false;
            }
          }
        })();
      }, ONBOARDING_NAME_POST_REVEAL_HOLD_MS);
    } catch {
      if (gen === nameSubmitGenerationRef.current) {
        setNamePhase("idle");
        setIsAwaitingMock(false);
        nameSubmitInFlightRef.current = false;
      }
    }
  }, [clearNameStepTimers, draftInput]);

  const continueFromNameAck = useCallback(async () => {
    setValidationError(null);
    setDraftInput(displayName);
    setIsAwaitingMock(true);
    setView("generating_to_role");
    try {
      const [, , saved] = await Promise.all([
        mockDelay(ONBOARDING_PROMPT_ONLY_BEAT_MS),
        fetchMockTransitionToRole(),
        submitIntakeProgress({
          details: buildOpeningDetails(displayName.trim()),
          advance_after_save: true,
          input: displayName.trim(),
        }),
      ]);
      if (!saved) {
        setView("name_ack");
        return;
      }
      setDraftInput("");
      setView("ask_role");
    } finally {
      setIsAwaitingMock(false);
    }
  }, [displayName, submitIntakeProgress]);

  const submitRole = useCallback(async () => {
    if (roleSubmitInFlightRef.current) return;
    const result = validateCurrentRole(draftInput);
    if (!result.ok) {
      setValidationError(result.message);
      return;
    }
    setValidationError(null);
    setCurrentRole(result.value);
    setDraftInput(result.value);
    roleSubmitInFlightRef.current = true;
    const gen = (roleSubmitGenerationRef.current += 1);
    clearRoleStepTimers();
    setShowDelayedNavLoader(false);
    setRolePhase("awaiting_prompt_reveal");
    setIsAwaitingMock(true);
    try {
      const line = await Promise.all([
        mockDelay(ONBOARDING_NAME_INLINE_FEEDBACK_DELAY_MS),
        fetchMockRoleAcknowledgment(result.value),
      ]).then(([, l]) => l);

      if (gen !== roleSubmitGenerationRef.current) {
        roleSubmitInFlightRef.current = false;
        setIsAwaitingMock(false);
        return;
      }

      setAiLineForRole(line);
      setRolePhase("post_reveal_hold");
      setIsAwaitingMock(false);

      scheduleAboutYouPostRevealNavigation(
        gen,
        roleSubmitGenerationRef,
        roleSubmitInFlightRef,
        rolePostRevealTimeoutRef,
        setRolePhase,
        () => {
          setAiLineForRole(null);
          setDraftInput("");
          setSelectedWorkSettingIds([]);
          setView("work_setting");
        },
      );
    } catch {
      if (gen === roleSubmitGenerationRef.current) {
        setRolePhase("idle");
        setIsAwaitingMock(false);
        roleSubmitInFlightRef.current = false;
      }
    }
  }, [clearRoleStepTimers, draftInput, scheduleAboutYouPostRevealNavigation]);

  const continueFromRoleAck = useCallback(() => {
    setDraftInput("");
    setSelectedWorkSettingIds([]);
    setValidationError(null);
    setView("work_setting");
  }, []);

  const submitWorkSetting = useCallback(async () => {
    if (workSettingSubmitInFlightRef.current) return;
    const manual = extractManualFromMultiSelectInlineDraft(
      draftInput,
      selectedWorkSettingIds,
      WORK_SETTING_OPTIONS,
    );
    const v = validateWorkSettingInput(selectedWorkSettingIds, manual);
    if (!v.ok) {
      setValidationError(v.message);
      return;
    }
    const summary = buildCardSelectionSummary(
      selectedWorkSettingIds,
      WORK_SETTING_OPTIONS,
      manual,
    );
    setWorkSettingSummary(summary);
    setDraftInput(summary);
    setValidationError(null);
    workSettingSubmitInFlightRef.current = true;
    const gen = (workSettingSubmitGenerationRef.current += 1);
    clearWorkSettingStepTimers();
    setShowDelayedNavLoader(false);
    setWorkSettingPhase("awaiting_prompt_reveal");
    setIsAwaitingMock(true);
    try {
      const line = await Promise.all([
        mockDelay(ONBOARDING_NAME_INLINE_FEEDBACK_DELAY_MS),
        fetchMockWorkSettingAcknowledgment(selectedWorkSettingIds),
      ]).then(([, l]) => l);

      if (gen !== workSettingSubmitGenerationRef.current) {
        workSettingSubmitInFlightRef.current = false;
        setIsAwaitingMock(false);
        return;
      }

      setAiLineWorkSetting(line);
      setWorkSettingPhase("post_reveal_hold");
      setIsAwaitingMock(false);

      scheduleAboutYouPostRevealNavigation(
        gen,
        workSettingSubmitGenerationRef,
        workSettingSubmitInFlightRef,
        workSettingPostRevealTimeoutRef,
        setWorkSettingPhase,
        () => {
          setAiLineWorkSetting(null);
          setDraftInput("");
          setSelectedSentimentIds([]);
          setView("sentiment");
        },
      );
    } catch {
      if (gen === workSettingSubmitGenerationRef.current) {
        setWorkSettingPhase("idle");
        setIsAwaitingMock(false);
        workSettingSubmitInFlightRef.current = false;
      }
    }
  }, [
    clearWorkSettingStepTimers,
    draftInput,
    scheduleAboutYouPostRevealNavigation,
    selectedWorkSettingIds,
  ]);

  const continueFromWorkSettingAck = useCallback(() => {
    setSelectedSentimentIds([]);
    setDraftInput("");
    setAiLineSentiment(null);
    setValidationError(null);
    setView("sentiment");
  }, []);

  const advanceFromSentimentToDirection = useCallback(async () => {
    const saved = await submitIntakeProgress({
      details: buildAboutYouDetails({
        displayName,
        currentRole,
        workSettingIds: selectedWorkSettingIds,
        sentimentIds: selectedSentimentIds,
        sentimentSummary,
      }),
      advance_after_save: true,
      input: sentimentSummary,
    });
    if (!saved) return;
    setValidationError(null);
    resetDirectionInlineGenerationsAndPhases();
    setAiDirectionFirst(null);
    setAiDirectionRoles(null);
    setAiDirectionExploring(null);
    setAiDirectionWorkSetup(null);
    /** Show Step 2 copy + empty prompt immediately; avoid `generating_to_direction` (blank main + prompt bound to sentimentSummary). */
    setDraftInput("");
    setView("direction_open_question");
    await fetchMockEnterDirection();
  }, [
    currentRole,
    displayName,
    resetDirectionInlineGenerationsAndPhases,
    selectedSentimentIds,
    selectedWorkSettingIds,
    sentimentSummary,
    submitIntakeProgress,
  ]);

  const submitSentiment = useCallback(async () => {
    if (sentimentSubmitInFlightRef.current) return;
    const manual = extractManualFromMultiSelectInlineDraft(
      draftInput,
      selectedSentimentIds,
      ROLE_SENTIMENT_OPTIONS,
    );
    const v = validateSentimentInput(selectedSentimentIds, manual);
    if (!v.ok) {
      setValidationError(v.message);
      return;
    }
    const summary = buildCardSelectionSummary(
      selectedSentimentIds,
      ROLE_SENTIMENT_OPTIONS,
      manual,
    );
    setSentimentSummary(summary);
    setDraftInput(summary);
    setValidationError(null);
    sentimentSubmitInFlightRef.current = true;
    const gen = (sentimentSubmitGenerationRef.current += 1);
    clearSentimentStepTimers();
    setShowDelayedNavLoader(false);
    setSentimentPhase("awaiting_prompt_reveal");
    setIsAwaitingMock(true);
    try {
      const line = await Promise.all([
        mockDelay(ONBOARDING_NAME_INLINE_FEEDBACK_DELAY_MS),
        fetchMockSentimentAcknowledgment(),
      ]).then(([, l]) => l);

      if (gen !== sentimentSubmitGenerationRef.current) {
        sentimentSubmitInFlightRef.current = false;
        setIsAwaitingMock(false);
        return;
      }

      setAiLineSentiment(line);
      setSentimentPhase("post_reveal_hold");
      setIsAwaitingMock(false);

      scheduleAboutYouPostRevealNavigation(
        gen,
        sentimentSubmitGenerationRef,
        sentimentSubmitInFlightRef,
        sentimentPostRevealTimeoutRef,
        setSentimentPhase,
        async () => {
          setAiLineSentiment(null);
          setDraftInput("");
          await advanceFromSentimentToDirection();
        },
      );
    } catch {
      if (gen === sentimentSubmitGenerationRef.current) {
        setSentimentPhase("idle");
        setIsAwaitingMock(false);
        sentimentSubmitInFlightRef.current = false;
      }
    }
  }, [
    advanceFromSentimentToDirection,
    clearSentimentStepTimers,
    draftInput,
    scheduleAboutYouPostRevealNavigation,
    selectedSentimentIds,
  ]);

  const continueFromSentimentAck = useCallback(async () => {
    await advanceFromSentimentToDirection();
  }, [advanceFromSentimentToDirection]);

  const submitDirectionOpen = useCallback(async () => {
    if (directionOpenSubmitInFlightRef.current) return;
    const r = validateDirectionYearVision(draftInput);
    if (!r.ok) {
      setValidationError(r.message);
      return;
    }
    setValidationError(null);
    setDirectionYearVision(r.value);
    setDraftInput(r.value);
    directionOpenSubmitInFlightRef.current = true;
    const gen = (directionOpenSubmitGenerationRef.current += 1);
    clearDirectionOpenStepTimers();
    setShowDelayedNavLoader(false);
    setDirectionOpenPhase("awaiting_prompt_reveal");
    setIsAwaitingMock(true);
    try {
      const line = await Promise.all([
        mockDelay(ONBOARDING_NAME_INLINE_FEEDBACK_DELAY_MS),
        fetchMockDirectionFirstAck(),
      ]).then(([, l]) => l);

      if (gen !== directionOpenSubmitGenerationRef.current) {
        directionOpenSubmitInFlightRef.current = false;
        setIsAwaitingMock(false);
        return;
      }

      setAiDirectionFirst(line);
      setDirectionOpenPhase("post_reveal_hold");
      setIsAwaitingMock(false);

      scheduleAboutYouPostRevealNavigation(
        gen,
        directionOpenSubmitGenerationRef,
        directionOpenSubmitInFlightRef,
        directionOpenPostRevealTimeoutRef,
        setDirectionOpenPhase,
        async () => {
          setAiDirectionFirst(null);
          setDraftInput("");
          setSelectedDirectionRoleIds([]);
          setView("direction_role_suggestions");
          await fetchMockEnterDirection();
        },
      );
    } catch {
      if (gen === directionOpenSubmitGenerationRef.current) {
        setDirectionOpenPhase("idle");
        setIsAwaitingMock(false);
        directionOpenSubmitInFlightRef.current = false;
      }
    }
  }, [
    clearDirectionOpenStepTimers,
    draftInput,
    scheduleAboutYouPostRevealNavigation,
  ]);

  const continueFromDirectionFirstAck = useCallback(async () => {
    setValidationError(null);
    setDraftInput("");
    setSelectedDirectionRoleIds([]);
    setView("direction_role_suggestions");
    await fetchMockEnterDirection();
  }, []);

  const skipDirectionRoles = useCallback(async () => {
    directionRolesSubmitGenerationRef.current += 1;
    directionRolesSubmitInFlightRef.current = false;
    clearDirectionRolesStepTimers();
    setDirectionRolesPhase("idle");
    setShowDelayedNavLoader(false);
    setValidationError(null);
    setDirectionRoleCapture(null);
    setSelectedDirectionRoleIds([]);
    setDirectionRoleSummary("");
    setDraftInput("");
    setSelectedExploringIds([]);
    setView("direction_exploring");
    await fetchMockEnterDirection();
  }, [clearDirectionRolesStepTimers]);

  const submitDirectionRoles = useCallback(async () => {
    if (directionRolesSubmitInFlightRef.current) return;
    const manual = extractManualFromMultiSelectInlineDraft(
      draftInput,
      selectedDirectionRoleIds,
      DIRECTION_ROLE_OPTIONS,
    );
    const v = validateDirectionRolesInput(selectedDirectionRoleIds, manual);
    if (!v.ok) {
      setValidationError(v.message);
      return;
    }
    const summary = buildDirectionRoleSummary(
      selectedDirectionRoleIds,
      DIRECTION_ROLE_OPTIONS,
      manual,
    );
    setDirectionRoleCapture({
      ids: [...selectedDirectionRoleIds],
      freeText: manual,
    });
    setDirectionRoleSummary(summary);
    setDraftInput(summary);
    setValidationError(null);
    directionRolesSubmitInFlightRef.current = true;
    const gen = (directionRolesSubmitGenerationRef.current += 1);
    clearDirectionRolesStepTimers();
    setShowDelayedNavLoader(false);
    setDirectionRolesPhase("awaiting_prompt_reveal");
    setIsAwaitingMock(true);
    try {
      const line = await Promise.all([
        mockDelay(ONBOARDING_NAME_INLINE_FEEDBACK_DELAY_MS),
        fetchMockDirectionRolesAck(),
      ]).then(([, l]) => l);

      if (gen !== directionRolesSubmitGenerationRef.current) {
        directionRolesSubmitInFlightRef.current = false;
        setIsAwaitingMock(false);
        return;
      }

      setAiDirectionRoles(line);
      setDirectionRolesPhase("post_reveal_hold");
      setIsAwaitingMock(false);

      scheduleAboutYouPostRevealNavigation(
        gen,
        directionRolesSubmitGenerationRef,
        directionRolesSubmitInFlightRef,
        directionRolesPostRevealTimeoutRef,
        setDirectionRolesPhase,
        async () => {
          setAiDirectionRoles(null);
          setDraftInput("");
          setSelectedExploringIds([]);
          setView("direction_exploring");
          await fetchMockEnterDirection();
        },
      );
    } catch {
      if (gen === directionRolesSubmitGenerationRef.current) {
        setDirectionRolesPhase("idle");
        setIsAwaitingMock(false);
        directionRolesSubmitInFlightRef.current = false;
      }
    }
  }, [
    clearDirectionRolesStepTimers,
    draftInput,
    scheduleAboutYouPostRevealNavigation,
    selectedDirectionRoleIds,
  ]);

  const continueFromDirectionRoleAck = useCallback(async () => {
    setValidationError(null);
    setDraftInput("");
    setSelectedExploringIds([]);
    setView("direction_exploring");
    await fetchMockEnterDirection();
  }, []);

  const submitDirectionExploring = useCallback(async () => {
    if (directionExploringSubmitInFlightRef.current) return;
    const manual = extractManualFromMultiSelectInlineDraft(
      draftInput,
      selectedExploringIds,
      DIRECTION_EXPLORING_OPTIONS,
    );
    const v = validateDirectionExploringInput(selectedExploringIds, manual);
    if (!v.ok) {
      setValidationError(v.message);
      return;
    }
    const summary = buildCardSelectionSummary(
      selectedExploringIds,
      DIRECTION_EXPLORING_OPTIONS,
      manual,
    );
    setExploringCapture({
      ids: [...selectedExploringIds],
      freeText: manual,
    });
    setExploringSummary(summary);
    setDraftInput(summary);
    setValidationError(null);
    directionExploringSubmitInFlightRef.current = true;
    const gen = (directionExploringSubmitGenerationRef.current += 1);
    clearDirectionExploringStepTimers();
    setShowDelayedNavLoader(false);
    setDirectionExploringPhase("awaiting_prompt_reveal");
    setIsAwaitingMock(true);
    try {
      const line = await Promise.all([
        mockDelay(ONBOARDING_NAME_INLINE_FEEDBACK_DELAY_MS),
        fetchMockDirectionExploringAck(),
      ]).then(([, l]) => l);

      if (gen !== directionExploringSubmitGenerationRef.current) {
        directionExploringSubmitInFlightRef.current = false;
        setIsAwaitingMock(false);
        return;
      }

      setAiDirectionExploring(line);
      setDirectionExploringPhase("post_reveal_hold");
      setIsAwaitingMock(false);

      scheduleAboutYouPostRevealNavigation(
        gen,
        directionExploringSubmitGenerationRef,
        directionExploringSubmitInFlightRef,
        directionExploringPostRevealTimeoutRef,
        setDirectionExploringPhase,
        () => {
          setAiDirectionExploring(null);
          setDraftInput("");
          setAppliedRoleChips([]);
          setView("direction_applied_roles");
        },
      );
    } catch {
      if (gen === directionExploringSubmitGenerationRef.current) {
        setDirectionExploringPhase("idle");
        setIsAwaitingMock(false);
        directionExploringSubmitInFlightRef.current = false;
      }
    }
  }, [
    clearDirectionExploringStepTimers,
    draftInput,
    scheduleAboutYouPostRevealNavigation,
    selectedExploringIds,
  ]);

  const continueFromDirectionExploringAck = useCallback(() => {
    setValidationError(null);
    setDraftInput("");
    setAppliedRoleChips([]);
    setView("direction_applied_roles");
  }, []);

  const submitDirectionAppliedRoles = useCallback(async () => {
    if (directionAppliedRolesSubmitInFlightRef.current) return;
    const draftTrim = extractManualFromChipsInlineDraft(
      draftInput,
      appliedRoleChips,
    );
    const v = validateDirectionAppliedRolesInput(appliedRoleChips, draftTrim);
    if (!v.ok) {
      setValidationError(v.message);
      return;
    }
    const chipsSnapshot = [...appliedRoleChips];
    const summaryForPrompt = composeChipsInlineDraft(chipsSnapshot, draftTrim);
    setAppliedRolesCapture({
      chips: chipsSnapshot,
      draft: draftTrim,
    });
    setDraftInput(summaryForPrompt);
    setValidationError(null);
    directionAppliedRolesSubmitInFlightRef.current = true;
    const gen = (directionAppliedRolesSubmitGenerationRef.current += 1);
    clearDirectionAppliedRolesStepTimers();
    setShowDelayedNavLoader(false);
    setDirectionAppliedRolesPhase("awaiting_prompt_reveal");
    setIsAwaitingMock(true);
    try {
      await mockDelay(ONBOARDING_NAME_INLINE_FEEDBACK_DELAY_MS);

      if (gen !== directionAppliedRolesSubmitGenerationRef.current) {
        directionAppliedRolesSubmitInFlightRef.current = false;
        setIsAwaitingMock(false);
        return;
      }

      /** No AI bubble on this screen — chips + textarea carry the answer (Figma parity). */
      setDirectionAppliedRolesPhase("post_reveal_hold");
      setIsAwaitingMock(false);

      scheduleAboutYouPostRevealNavigation(
        gen,
        directionAppliedRolesSubmitGenerationRef,
        directionAppliedRolesSubmitInFlightRef,
        directionAppliedRolesPostRevealTimeoutRef,
        setDirectionAppliedRolesPhase,
        async () => {
          setAiLineDirectionAppliedRoles(null);
          setDraftInput("");
          let footerLabels: string[];
          if (chipsSnapshot.length > 0) {
            footerLabels = [...chipsSnapshot];
          } else if (draftTrim.length > 0) {
            footerLabels = [draftTrim];
          } else {
            const fallback = directionJobMatchPillLabel(
              selectedDirectionRoleIds,
              DIRECTION_ROLE_OPTIONS,
              directionRoleSummary,
              directionYearVision,
            );
            footerLabels = fallback ? [fallback] : [];
          }
          setJobMatchFooterLabels(footerLabels);
          setView("direction_job_matches");
          await fetchMockDirectionJobMatchesTransition();
        },
      );
    } catch {
      if (gen === directionAppliedRolesSubmitGenerationRef.current) {
        setDirectionAppliedRolesPhase("idle");
        setIsAwaitingMock(false);
        directionAppliedRolesSubmitInFlightRef.current = false;
      }
    }
  }, [
    appliedRoleChips,
    clearDirectionAppliedRolesStepTimers,
    draftInput,
    directionRoleSummary,
    directionYearVision,
    scheduleAboutYouPostRevealNavigation,
    selectedDirectionRoleIds,
  ]);

  const submitDirectionJobMatches = useCallback(async () => {
    if (directionJobMatchesSubmitInFlightRef.current) return;
    setValidationError(null);
    directionJobMatchesSubmitInFlightRef.current = true;
    const gen = (directionJobMatchesSubmitGenerationRef.current += 1);
    clearDirectionJobMatchesStepTimers();
    setShowDelayedNavLoader(false);
    setDirectionJobMatchesPhase("awaiting_prompt_reveal");
    setIsAwaitingMock(true);
    try {
      await mockDelay(ONBOARDING_NAME_INLINE_FEEDBACK_DELAY_MS);

      if (gen !== directionJobMatchesSubmitGenerationRef.current) {
        directionJobMatchesSubmitInFlightRef.current = false;
        setIsAwaitingMock(false);
        return;
      }

      /** No AI bubble on this screen — job strip + tags + empty field only. */
      setDirectionJobMatchesPhase("post_reveal_hold");
      setIsAwaitingMock(false);

      scheduleAboutYouPostRevealNavigation(
        gen,
        directionJobMatchesSubmitGenerationRef,
        directionJobMatchesSubmitInFlightRef,
        directionJobMatchesPostRevealTimeoutRef,
        setDirectionJobMatchesPhase,
        async () => {
          setAiLineDirectionJobMatches(null);
          setDraftInput("");
          setJobMatchFooterLabels([]);
          setSelectedDirectionWorkSetupIds([]);
          setView("direction_work_setup");
          await fetchMockEnterDirection();
        },
      );
    } catch {
      if (gen === directionJobMatchesSubmitGenerationRef.current) {
        setDirectionJobMatchesPhase("idle");
        setIsAwaitingMock(false);
        directionJobMatchesSubmitInFlightRef.current = false;
      }
    }
  }, [
    clearDirectionJobMatchesStepTimers,
    scheduleAboutYouPostRevealNavigation,
  ]);

  const skipDirectionWorkSetup = useCallback(async () => {
    const saved = await persistDirectionStage();
    if (!saved) return;
    resetLaterStepInlineGenerationsAndPhases();
    directionWorkSetupSubmitGenerationRef.current += 1;
    directionWorkSetupSubmitInFlightRef.current = false;
    clearDirectionWorkSetupStepTimers();
    setDirectionWorkSetupPhase("idle");
    setShowDelayedNavLoader(false);
    setValidationError(null);
    setWhereMoveSelectedId(null);
    setWhereResumeSelectedId(null);
    setWhereAtMoveCapture(null);
    setWhereAtResumeCapture(null);
    setAiWhereMoveAck(null);
    setAiWhereResumeAck(null);
    setDraftInput("");
    setView("where_at_move");
  }, [
    clearDirectionWorkSetupStepTimers,
    persistDirectionStage,
    resetLaterStepInlineGenerationsAndPhases,
  ]);

  const submitDirectionWorkSetup = useCallback(async () => {
    if (directionWorkSetupSubmitInFlightRef.current) return;
    const manual = extractManualFromMultiSelectInlineDraft(
      draftInput,
      selectedDirectionWorkSetupIds,
      DIRECTION_WORK_SETUP_OPTIONS,
    );
    const v = validateDirectionWorkSetupInput(
      selectedDirectionWorkSetupIds,
      manual,
    );
    if (!v.ok) {
      setValidationError(v.message);
      return;
    }
    const summary = buildCardSelectionSummary(
      selectedDirectionWorkSetupIds,
      DIRECTION_WORK_SETUP_OPTIONS,
      manual,
    );
    setDirectionWorkSetupSummary(summary);
    setDraftInput(summary);
    setValidationError(null);
    directionWorkSetupSubmitInFlightRef.current = true;
    const gen = (directionWorkSetupSubmitGenerationRef.current += 1);
    clearDirectionWorkSetupStepTimers();
    setShowDelayedNavLoader(false);
    setDirectionWorkSetupPhase("awaiting_prompt_reveal");
    setIsAwaitingMock(true);
    try {
      const line = await Promise.all([
        mockDelay(ONBOARDING_NAME_INLINE_FEEDBACK_DELAY_MS),
        fetchMockDirectionWorkSetupAck(),
      ]).then(([, l]) => l);

      if (gen !== directionWorkSetupSubmitGenerationRef.current) {
        directionWorkSetupSubmitInFlightRef.current = false;
        setIsAwaitingMock(false);
        return;
      }

      setAiDirectionWorkSetup(line);
      setDirectionWorkSetupPhase("post_reveal_hold");
      setIsAwaitingMock(false);

      scheduleAboutYouPostRevealNavigation(
        gen,
        directionWorkSetupSubmitGenerationRef,
        directionWorkSetupSubmitInFlightRef,
        directionWorkSetupPostRevealTimeoutRef,
        setDirectionWorkSetupPhase,
        async () => {
          const ok = await persistDirectionStage();
          if (!ok) return;
          resetLaterStepInlineGenerationsAndPhases();
          setAiDirectionWorkSetup(null);
          setDraftInput("");
          setWhereMoveSelectedId(null);
          setWhereResumeSelectedId(null);
          setWhereAtMoveCapture(null);
          setWhereAtResumeCapture(null);
          setAiWhereMoveAck(null);
          setAiWhereResumeAck(null);
          setValidationError(null);
          setView("where_at_move");
        },
      );
    } catch {
      if (gen === directionWorkSetupSubmitGenerationRef.current) {
        setDirectionWorkSetupPhase("idle");
        setIsAwaitingMock(false);
        directionWorkSetupSubmitInFlightRef.current = false;
      }
    }
  }, [
    clearDirectionWorkSetupStepTimers,
    draftInput,
    persistDirectionStage,
    resetLaterStepInlineGenerationsAndPhases,
    scheduleAboutYouPostRevealNavigation,
    selectedDirectionWorkSetupIds,
  ]);

  const continueFromDirectionWorkSetupAck = useCallback(async () => {
    const saved = await persistDirectionStage();
    if (!saved) return;
    resetLaterStepInlineGenerationsAndPhases();
    setWhereMoveSelectedId(null);
    setWhereResumeSelectedId(null);
    setWhereAtMoveCapture(null);
    setWhereAtResumeCapture(null);
    setAiWhereMoveAck(null);
    setAiWhereResumeAck(null);
    setDraftInput("");
    setValidationError(null);
    setView("where_at_move");
  }, [persistDirectionStage, resetLaterStepInlineGenerationsAndPhases]);

  const submitWhereMove = useCallback(async () => {
    if (whereAtMoveSubmitInFlightRef.current) return;
    const phaseFree = extractManualFromSingleSelectInlineDraft(
      draftInput,
      whereMoveSelectedId,
      WHERE_MOVE_OPTIONS,
    );
    const v = validateWhereAtPick(whereMoveSelectedId, phaseFree);
    if (!v.ok) {
      setValidationError(v.message);
      return;
    }
    setValidationError(null);
    const initialAck = composeWhereAtPrompt(
      WHERE_MOVE_OPTIONS,
      whereMoveSelectedId,
      phaseFree,
    );
    setWhereAtMoveCapture({
      selectedId: whereMoveSelectedId,
      phaseFree,
      ackDraft: initialAck,
    });
    setDraftInput(initialAck);
    whereAtMoveSubmitInFlightRef.current = true;
    const gen = (whereAtMoveSubmitGenerationRef.current += 1);
    clearWhereAtMoveStepTimers();
    setShowDelayedNavLoader(false);
    setWhereAtMovePhase("awaiting_prompt_reveal");
    setIsAwaitingMock(true);
    try {
      const line = await Promise.all([
        mockDelay(ONBOARDING_NAME_INLINE_FEEDBACK_DELAY_MS),
        fetchMockWhereMoveAck(),
      ]).then(([, l]) => l);

      if (gen !== whereAtMoveSubmitGenerationRef.current) {
        whereAtMoveSubmitInFlightRef.current = false;
        setIsAwaitingMock(false);
        return;
      }

      setAiWhereMoveAck(line);
      setWhereAtMovePhase("post_reveal_hold");
      setIsAwaitingMock(false);

      scheduleAboutYouPostRevealNavigation(
        gen,
        whereAtMoveSubmitGenerationRef,
        whereAtMoveSubmitInFlightRef,
        whereAtMovePostRevealTimeoutRef,
        setWhereAtMovePhase,
        async () => {
          setAiWhereMoveAck(null);
          setDraftInput("");
          setWhereResumeSelectedId(null);
          /** Avoid blank main: transition view clears `aiWhereMoveAck`, so move UI does not render. */
          setView("where_at_resume");
          await fetchMockEnterDirection();
        },
      );
    } catch {
      if (gen === whereAtMoveSubmitGenerationRef.current) {
        setWhereAtMovePhase("idle");
        setIsAwaitingMock(false);
        whereAtMoveSubmitInFlightRef.current = false;
      }
    }
  }, [
    clearWhereAtMoveStepTimers,
    draftInput,
    scheduleAboutYouPostRevealNavigation,
    whereMoveSelectedId,
  ]);

  const submitWhereMoveAck = useCallback(async () => {
    setWhereAtMoveCapture((prev) =>
      prev ? { ...prev, ackDraft: draftInput.trim() } : prev,
    );
    setValidationError(null);
    setAiWhereMoveAck(null);
    setWhereResumeSelectedId(null);
    setDraftInput("");
    setView("where_at_resume");
    await fetchMockEnterDirection();
  }, [draftInput]);

  const submitWhereResume = useCallback(async () => {
    if (whereAtResumeSubmitInFlightRef.current) return;
    const phaseFree = extractManualFromSingleSelectInlineDraft(
      draftInput,
      whereResumeSelectedId,
      WHERE_RESUME_OPTIONS,
    );
    const v = validateWhereAtPick(whereResumeSelectedId, phaseFree);
    if (!v.ok) {
      setValidationError(v.message);
      return;
    }
    setValidationError(null);
    const initialAck = composeWhereAtPrompt(
      WHERE_RESUME_OPTIONS,
      whereResumeSelectedId,
      phaseFree,
    );
    setWhereAtResumeCapture({
      selectedId: whereResumeSelectedId,
      phaseFree,
      ackDraft: initialAck,
    });
    setDraftInput(initialAck);
    whereAtResumeSubmitInFlightRef.current = true;
    const gen = (whereAtResumeSubmitGenerationRef.current += 1);
    clearWhereAtResumeStepTimers();
    setShowDelayedNavLoader(false);
    setWhereAtResumePhase("awaiting_prompt_reveal");
    setIsAwaitingMock(true);
    try {
      const line = await Promise.all([
        mockDelay(ONBOARDING_NAME_INLINE_FEEDBACK_DELAY_MS),
        fetchMockWhereResumeAck(),
      ]).then(([, l]) => l);

      if (gen !== whereAtResumeSubmitGenerationRef.current) {
        whereAtResumeSubmitInFlightRef.current = false;
        setIsAwaitingMock(false);
        return;
      }

      setAiWhereResumeAck(line);
      setWhereAtResumePhase("post_reveal_hold");
      setIsAwaitingMock(false);

      scheduleAboutYouPostRevealNavigation(
        gen,
        whereAtResumeSubmitGenerationRef,
        whereAtResumeSubmitInFlightRef,
        whereAtResumePostRevealTimeoutRef,
        setWhereAtResumePhase,
        () => {
          setAiWhereResumeAck(null);
          setDraftInput("");
          setSelectedDrivingReasonIds([]);
          setAiDrivingChangeReasonsAck(null);
          setDrivingReasonsCapture(null);
          setSelectedDrivingComfortId(null);
          setAiDrivingChangeComfortAck(null);
          setDrivingComfortCapture(null);
          setValidationError(null);
          setView("driving_change_reasons");
        },
      );
    } catch {
      if (gen === whereAtResumeSubmitGenerationRef.current) {
        setWhereAtResumePhase("idle");
        setIsAwaitingMock(false);
        whereAtResumeSubmitInFlightRef.current = false;
      }
    }
  }, [
    clearWhereAtResumeStepTimers,
    draftInput,
    scheduleAboutYouPostRevealNavigation,
    whereResumeSelectedId,
  ]);

  const submitWhereResumeAck = useCallback(async () => {
    const ackDraft = draftInput.trim();
    setWhereAtResumeCapture((prev) => (prev ? { ...prev, ackDraft } : prev));
    const saved = await submitIntakeProgress({
      details: buildWhereAtDetails({
        moveId: whereMoveSelectedId,
        resumeId: whereResumeSelectedId,
        ackDraft,
      }),
      advance_after_save: true,
      input: ackDraft,
    });
    if (!saved) return;
    setValidationError(null);
    setSelectedDrivingReasonIds([]);
    setAiDrivingChangeReasonsAck(null);
    setDrivingReasonsCapture(null);
    setSelectedDrivingComfortId(null);
    setAiDrivingChangeComfortAck(null);
    setDrivingComfortCapture(null);
    setDraftInput("");
    setView("driving_change_reasons");
  }, [
    draftInput,
    submitIntakeProgress,
    whereMoveSelectedId,
    whereResumeSelectedId,
  ]);

  const submitDrivingChangeReasons = useCallback(async () => {
    if (drivingReasonsSubmitInFlightRef.current) return;
    const phaseFree = extractManualFromMultiSelectInlineDraft(
      draftInput,
      selectedDrivingReasonIds,
      DRIVING_CHANGE_REASON_OPTIONS,
    );
    const v = validateWorkSettingInput(selectedDrivingReasonIds, phaseFree);
    if (!v.ok) {
      setValidationError(v.message);
      return;
    }
    setValidationError(null);
    const initialAck = composeDrivingReasonsAck(
      selectedDrivingReasonIds,
      DRIVING_CHANGE_REASON_OPTIONS,
      phaseFree,
    );
    setDrivingReasonsCapture({
      ids: [...selectedDrivingReasonIds],
      phaseFree,
      ackDraft: initialAck,
    });
    setDraftInput(initialAck);
    drivingReasonsSubmitInFlightRef.current = true;
    const gen = (drivingReasonsSubmitGenerationRef.current += 1);
    clearDrivingReasonsStepTimers();
    setShowDelayedNavLoader(false);
    setDrivingReasonsPhase("awaiting_prompt_reveal");
    setIsAwaitingMock(true);
    try {
      const line = await Promise.all([
        mockDelay(ONBOARDING_NAME_INLINE_FEEDBACK_DELAY_MS),
        fetchMockDrivingChangeReasonsAck(),
      ]).then(([, l]) => l);

      if (gen !== drivingReasonsSubmitGenerationRef.current) {
        drivingReasonsSubmitInFlightRef.current = false;
        setIsAwaitingMock(false);
        return;
      }

      setAiDrivingChangeReasonsAck(line);
      setDrivingReasonsPhase("post_reveal_hold");
      setIsAwaitingMock(false);

      scheduleAboutYouPostRevealNavigation(
        gen,
        drivingReasonsSubmitGenerationRef,
        drivingReasonsSubmitInFlightRef,
        drivingReasonsPostRevealTimeoutRef,
        setDrivingReasonsPhase,
        async () => {
          setAiDrivingChangeReasonsAck(null);
          setDraftInput("");
          setSelectedDrivingComfortId(null);
          setView("driving_change_comfort");
          await fetchMockEnterDirection();
        },
      );
    } catch {
      if (gen === drivingReasonsSubmitGenerationRef.current) {
        setDrivingReasonsPhase("idle");
        setIsAwaitingMock(false);
        drivingReasonsSubmitInFlightRef.current = false;
      }
    }
  }, [
    clearDrivingReasonsStepTimers,
    draftInput,
    scheduleAboutYouPostRevealNavigation,
    selectedDrivingReasonIds,
  ]);

  const submitDrivingChangeReasonsAck = useCallback(async () => {
    setDrivingReasonsCapture((prev) =>
      prev ? { ...prev, ackDraft: draftInput.trim() } : prev,
    );
    setValidationError(null);
    setAiDrivingChangeReasonsAck(null);
    setSelectedDrivingComfortId(null);
    setDraftInput("");
    setView("driving_change_comfort");
    await fetchMockEnterDirection();
  }, [draftInput]);

  const submitDrivingChangeComfort = useCallback(async () => {
    if (drivingComfortSubmitInFlightRef.current) return;
    const phaseFree = extractManualFromSingleSelectInlineDraft(
      draftInput,
      selectedDrivingComfortId,
      DRIVING_CHANGE_COMFORT_OPTIONS,
    );
    const v = validateWhereAtPick(selectedDrivingComfortId, phaseFree);
    if (!v.ok) {
      setValidationError(v.message);
      return;
    }
    setValidationError(null);
    const initialAck = composeWhereAtPrompt(
      DRIVING_CHANGE_COMFORT_OPTIONS,
      selectedDrivingComfortId,
      phaseFree,
    );
    setDrivingComfortCapture({
      selectedId: selectedDrivingComfortId,
      phaseFree,
      ackDraft: initialAck,
    });
    setDraftInput(initialAck);
    drivingComfortSubmitInFlightRef.current = true;
    const gen = (drivingComfortSubmitGenerationRef.current += 1);
    clearDrivingComfortStepTimers();
    setShowDelayedNavLoader(false);
    setDrivingComfortPhase("awaiting_prompt_reveal");
    setIsAwaitingMock(true);
    try {
      const line = await Promise.all([
        mockDelay(ONBOARDING_NAME_INLINE_FEEDBACK_DELAY_MS),
        fetchMockDrivingChangeComfortAck(),
      ]).then(([, l]) => l);

      if (gen !== drivingComfortSubmitGenerationRef.current) {
        drivingComfortSubmitInFlightRef.current = false;
        setIsAwaitingMock(false);
        return;
      }

      setAiDrivingChangeComfortAck(line);
      setDrivingComfortPhase("post_reveal_hold");
      setIsAwaitingMock(false);

      scheduleAboutYouPostRevealNavigation(
        gen,
        drivingComfortSubmitGenerationRef,
        drivingComfortSubmitInFlightRef,
        drivingComfortPostRevealTimeoutRef,
        setDrivingComfortPhase,
        () => {
          setAiDrivingChangeComfortAck(null);
          setDraftInput("");
          setSelectedYourWantsSkillIds([]);
          setAiYourWantsSkillsAck(null);
          setYourWantsSkillsCapture(null);
          setSelectedYourWantsNotWantIds([]);
          setAiYourWantsNotWantsAck(null);
          setYourWantsNotWantsCapture(null);
          setValidationError(null);
          setView("your_wants_skills");
        },
      );
    } catch {
      if (gen === drivingComfortSubmitGenerationRef.current) {
        setDrivingComfortPhase("idle");
        setIsAwaitingMock(false);
        drivingComfortSubmitInFlightRef.current = false;
      }
    }
  }, [
    clearDrivingComfortStepTimers,
    draftInput,
    scheduleAboutYouPostRevealNavigation,
    selectedDrivingComfortId,
  ]);

  const submitDrivingChangeComfortAck = useCallback(async () => {
    const ackDraft = draftInput.trim();
    setDrivingComfortCapture((prev) => (prev ? { ...prev, ackDraft } : prev));
    const saved = await submitIntakeProgress({
      details: buildDrivingChangeDetails({
        reasonIds: drivingReasonsCapture?.ids ?? [...selectedDrivingReasonIds],
        comfortId:
          drivingComfortCapture?.selectedId ?? selectedDrivingComfortId,
        ackDraft,
      }),
      advance_after_save: true,
      input: ackDraft,
    });
    if (!saved) return;
    setValidationError(null);
    setSelectedYourWantsSkillIds([]);
    setAiYourWantsSkillsAck(null);
    setYourWantsSkillsCapture(null);
    setSelectedYourWantsNotWantIds([]);
    setAiYourWantsNotWantsAck(null);
    setYourWantsNotWantsCapture(null);
    setDraftInput("");
    setView("your_wants_skills");
  }, [
    draftInput,
    drivingComfortCapture,
    drivingReasonsCapture,
    selectedDrivingComfortId,
    selectedDrivingReasonIds,
    submitIntakeProgress,
  ]);

  const submitYourWantsSkills = useCallback(async () => {
    if (yourWantsSkillsSubmitInFlightRef.current) return;
    const phaseFree = extractManualFromMultiSelectInlineDraft(
      draftInput,
      selectedYourWantsSkillIds,
      YOUR_WANTS_SKILL_OPTIONS,
    );
    const v = validateWorkSettingInput(selectedYourWantsSkillIds, phaseFree);
    if (!v.ok) {
      setValidationError(v.message);
      return;
    }
    setValidationError(null);
    const initialAck = composeYourWantsSkillsSummary(
      selectedYourWantsSkillIds,
      YOUR_WANTS_SKILL_OPTIONS,
      phaseFree,
    );
    const idsSnapshot = [...selectedYourWantsSkillIds];
    setYourWantsSkillsCapture({
      ids: idsSnapshot,
      phaseFree,
      ackDraft: initialAck,
    });
    setDraftInput(initialAck);
    yourWantsSkillsSubmitInFlightRef.current = true;
    const gen = (yourWantsSkillsSubmitGenerationRef.current += 1);
    clearYourWantsSkillsStepTimers();
    setShowDelayedNavLoader(false);
    setYourWantsSkillsPhase("awaiting_prompt_reveal");
    setIsAwaitingMock(true);
    try {
      await Promise.all([
        mockDelay(ONBOARDING_NAME_INLINE_FEEDBACK_DELAY_MS),
        fetchMockYourWantsSkillsTransition(),
      ]);
      const insight = composeYourWantsSkillsInsight(idsSnapshot);

      if (gen !== yourWantsSkillsSubmitGenerationRef.current) {
        yourWantsSkillsSubmitInFlightRef.current = false;
        setIsAwaitingMock(false);
        return;
      }

      setAiYourWantsSkillsAck(insight);
      setYourWantsSkillsPhase("post_reveal_hold");
      setIsAwaitingMock(false);

      scheduleAboutYouPostRevealNavigation(
        gen,
        yourWantsSkillsSubmitGenerationRef,
        yourWantsSkillsSubmitInFlightRef,
        yourWantsSkillsPostRevealTimeoutRef,
        setYourWantsSkillsPhase,
        async () => {
          setAiYourWantsSkillsAck(null);
          setDraftInput("");
          setSelectedYourWantsNotWantIds([]);
          setView("your_wants_not_wants");
          await fetchMockYourWantsNotWantsTransition();
        },
      );
    } catch {
      if (gen === yourWantsSkillsSubmitGenerationRef.current) {
        setYourWantsSkillsPhase("idle");
        setIsAwaitingMock(false);
        yourWantsSkillsSubmitInFlightRef.current = false;
      }
    }
  }, [
    clearYourWantsSkillsStepTimers,
    draftInput,
    scheduleAboutYouPostRevealNavigation,
    selectedYourWantsSkillIds,
  ]);

  const submitYourWantsSkillsAck = useCallback(async () => {
    setYourWantsSkillsCapture((prev) =>
      prev ? { ...prev, ackDraft: draftInput.trim() } : prev,
    );
    setValidationError(null);
    setAiYourWantsSkillsAck(null);
    setSelectedYourWantsNotWantIds([]);
    setDraftInput("");
    setView("your_wants_not_wants");
    await fetchMockYourWantsNotWantsTransition();
  }, [draftInput]);

  const submitYourWantsNotWants = useCallback(async () => {
    if (yourWantsNotWantsSubmitInFlightRef.current) return;
    const phaseFree = extractManualFromMultiSelectInlineDraft(
      draftInput,
      selectedYourWantsNotWantIds,
      YOUR_WANTS_NOT_WANT_OPTIONS,
    );
    const v = validateWorkSettingInput(selectedYourWantsNotWantIds, phaseFree);
    if (!v.ok) {
      setValidationError(v.message);
      return;
    }
    setValidationError(null);
    const initialAck = composeYourWantsNotWantsSummary(
      selectedYourWantsNotWantIds,
      YOUR_WANTS_NOT_WANT_OPTIONS,
      phaseFree,
    );
    setYourWantsNotWantsCapture({
      ids: [...selectedYourWantsNotWantIds],
      phaseFree,
      ackDraft: initialAck,
    });
    setDraftInput(initialAck);
    yourWantsNotWantsSubmitInFlightRef.current = true;
    const gen = (yourWantsNotWantsSubmitGenerationRef.current += 1);
    clearYourWantsNotWantsStepTimers();
    setShowDelayedNavLoader(false);
    setYourWantsNotWantsPhase("awaiting_prompt_reveal");
    setIsAwaitingMock(true);
    try {
      const line = await Promise.all([
        mockDelay(ONBOARDING_NAME_INLINE_FEEDBACK_DELAY_MS),
        fetchMockYourWantsNotWantsAck(),
      ]).then(([, l]) => l);

      if (gen !== yourWantsNotWantsSubmitGenerationRef.current) {
        yourWantsNotWantsSubmitInFlightRef.current = false;
        setIsAwaitingMock(false);
        return;
      }

      setAiYourWantsNotWantsAck(line);
      setYourWantsNotWantsPhase("post_reveal_hold");
      setIsAwaitingMock(false);

      scheduleAboutYouPostRevealNavigation(
        gen,
        yourWantsNotWantsSubmitGenerationRef,
        yourWantsNotWantsSubmitInFlightRef,
        yourWantsNotWantsPostRevealTimeoutRef,
        setYourWantsNotWantsPhase,
        async () => {
          const ok = await persistYourWantsStage();
          if (!ok) return;
          setAiYourWantsNotWantsAck(null);
          setDraftInput("");
          setVideoResumeSelectedId(null);
          setAiVideoResumeIntroAck(null);
          setVideoResumeIntroCapture(null);
          setValidationError(null);
          setView("video_resume_intro");
        },
      );
    } catch {
      if (gen === yourWantsNotWantsSubmitGenerationRef.current) {
        setYourWantsNotWantsPhase("idle");
        setIsAwaitingMock(false);
        yourWantsNotWantsSubmitInFlightRef.current = false;
      }
    }
  }, [
    clearYourWantsNotWantsStepTimers,
    draftInput,
    persistYourWantsStage,
    scheduleAboutYouPostRevealNavigation,
    selectedYourWantsNotWantIds,
  ]);

  const submitYourWantsNotWantsAck = useCallback(async () => {
    setYourWantsNotWantsCapture((prev) =>
      prev ? { ...prev, ackDraft: draftInput.trim() } : prev,
    );
    const saved = await persistYourWantsStage();
    if (!saved) return;
    setValidationError(null);
    setVideoResumeSelectedId(null);
    setAiVideoResumeIntroAck(null);
    setVideoResumeIntroCapture(null);
    setDraftInput("");
    setView("video_resume_intro");
  }, [draftInput, persistYourWantsStage]);

  const submitVideoResumeIntro = useCallback(async () => {
    if (videoResumeIntroSubmitInFlightRef.current) return;
    const phaseFree = extractManualFromSingleSelectInlineDraft(
      draftInput,
      videoResumeSelectedId,
      VIDEO_RESUME_INTRO_OPTIONS,
    );
    const v = validateWhereAtPick(videoResumeSelectedId, phaseFree);
    if (!v.ok) {
      setValidationError(v.message);
      return;
    }
    setValidationError(null);
    const initialAck = composeWhereAtPrompt(
      VIDEO_RESUME_INTRO_OPTIONS,
      videoResumeSelectedId,
      phaseFree,
    );
    const selectedIdSnapshot = videoResumeSelectedId;
    setVideoResumeIntroCapture({
      selectedId: selectedIdSnapshot,
      phaseFree,
      ackDraft: initialAck,
    });
    setDraftInput(initialAck);
    videoResumeIntroSubmitInFlightRef.current = true;
    const gen = (videoResumeIntroSubmitGenerationRef.current += 1);
    clearVideoResumeIntroStepTimers();
    setShowDelayedNavLoader(false);
    setVideoResumeIntroPhase("awaiting_prompt_reveal");
    setIsAwaitingMock(true);
    try {
      await Promise.all([
        mockDelay(ONBOARDING_NAME_INLINE_FEEDBACK_DELAY_MS),
        fetchMockVideoResumeIntroTransition(),
      ]);
      const line =
        selectedIdSnapshot === "show-matches"
          ? ONBOARDING_MESSAGES.videoResume.introAckShowMatches()
          : ONBOARDING_MESSAGES.videoResume.introAckTellMore();

      if (gen !== videoResumeIntroSubmitGenerationRef.current) {
        videoResumeIntroSubmitInFlightRef.current = false;
        setIsAwaitingMock(false);
        return;
      }

      setAiVideoResumeIntroAck(line);
      setVideoResumeIntroPhase("post_reveal_hold");
      setIsAwaitingMock(false);

      scheduleAboutYouPostRevealNavigation(
        gen,
        videoResumeIntroSubmitGenerationRef,
        videoResumeIntroSubmitInFlightRef,
        videoResumeIntroPostRevealTimeoutRef,
        setVideoResumeIntroPhase,
        () => {
          setDraftInput(initialAck);
          setView("video_resume_intro_ack");
        },
      );
    } catch {
      if (gen === videoResumeIntroSubmitGenerationRef.current) {
        setVideoResumeIntroPhase("idle");
        setIsAwaitingMock(false);
        videoResumeIntroSubmitInFlightRef.current = false;
      }
    }
  }, [
    clearVideoResumeIntroStepTimers,
    draftInput,
    scheduleAboutYouPostRevealNavigation,
    videoResumeSelectedId,
  ]);

  const submitVideoResumeIntroAck = useCallback(async () => {
    if (videoResumeAckApiInFlightRef.current) return;
    videoResumeAckApiInFlightRef.current = true;
    try {
      setVideoResumeIntroCapture((prev) =>
        prev ? { ...prev, ackDraft: draftInput.trim() } : prev,
      );

      const ensuredWorkspaceSessionId = await ensureWorkspaceSessionId();
      if (!ensuredWorkspaceSessionId) {
        setValidationError(
          "Could not finalize onboarding. Please refresh and try again.",
        );
        return;
      }

      const logicalIntakeSessionId = ensureClientIntakeSessionId();

      const outcome =
        videoResumeSelectedId === "show-matches" ? "skipped" : "accepted";

      try {
        const completed = await talentIntakeAPI.completeFromWorkspace({
          workspace_session_id: ensuredWorkspaceSessionId,
          intake_session_id: logicalIntakeSessionId,
          outcome,
        });
        setIntakeSessionId(completed.session_id);
      } catch (err: unknown) {
        let message =
          "We could not finalize onboarding right now. Please try again.";
        if (isAxiosError(err)) {
          const detail = (
            err.response?.data as { detail?: unknown } | undefined
          )?.detail;
          if (typeof detail === "string") {
            message = detail;
          } else if (Array.isArray(detail)) {
            message = detail
              .map((e) =>
                typeof e === "object" && e && "msg" in e
                  ? String((e as { msg?: string }).msg ?? e)
                  : JSON.stringify(e),
              )
              .join(" ");
          } else if (detail != null) {
            message = JSON.stringify(detail);
          } else if (err.message) {
            message = err.message;
          }
          if (process.env.NODE_ENV === "development") {
            console.error(
              "[intake] finalize failed",
              err.response?.status,
              err.response?.data,
            );
          }
        } else if (err instanceof Error) {
          message = err.message;
        }
        setValidationError(message);
        return;
      }

      dispatch(markOnboardingComplete());
      setValidationError(null);

      if (videoResumeSelectedId === "show-matches") {
        router.push("/matches");
      }
    } finally {
      videoResumeAckApiInFlightRef.current = false;
    }
  }, [
    dispatch,
    draftInput,
    ensureClientIntakeSessionId,
    ensureWorkspaceSessionId,
    router,
    videoResumeSelectedId,
  ]);

  const snapshot: OnboardingFlowSnapshot = {
    view,
    displayName,
    currentRole,
    draftInput,
    selectedWorkSettingIds,
    selectedSentimentIds,
    workSettingSummary,
    aiLineForName,
    aiLineForRole,
    aiLineWorkSetting,
    aiLineSentiment,
    sentimentSummary,
    directionYearVision,
    aiDirectionFirst,
    selectedDirectionRoleIds,
    directionRoleSummary,
    aiDirectionRoles,
    selectedExploringIds,
    exploringSummary,
    aiDirectionExploring,
    appliedRoleChips,
    jobMatchFooterLabels,
    aiDirectionWorkSetup,
    selectedDirectionWorkSetupIds,
    directionWorkSetupSummary,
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
    isAwaitingMock,
    validationError,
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
  };

  return {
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
    goBackDirectionJobMatches,
    goBackDirectionAppliedRoles,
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
  };
}
