import type { IntakeStageDetails } from "@app/lib/api/endpoints/talentIntake";

export function buildOpeningDetails(displayName: string): IntakeStageDetails {
  return {
    step: "name",
    value: displayName,
    summary: displayName,
  };
}

export function buildAboutYouDetails(params: {
  displayName?: string;
  currentRole: string;
  workSettingIds: string[];
  sentimentIds: string[];
  sentimentSummary: string;
}): IntakeStageDetails {
  const extra: Record<string, unknown> = {
    current_role: params.currentRole,
    work_setting_ids: params.workSettingIds,
    sentiment_ids: params.sentimentIds,
  };
  const dn = params.displayName?.trim();
  if (dn) {
    extra.display_name = dn;
  }
  return {
    step: "about_you",
    value: params.currentRole,
    selected_ids: [...params.workSettingIds, ...params.sentimentIds],
    summary: params.sentimentSummary,
    extra,
  };
}

export function buildDirectionDetails(params: {
  yearVision: string;
  directionRoleIds: string[];
  exploringIds: string[];
  appliedRoleChips: string[];
  workSetupIds: string[];
  workSetupSummary: string;
}): IntakeStageDetails {
  return {
    step: "direction",
    value: params.yearVision,
    selected_ids: [
      ...params.directionRoleIds,
      ...params.exploringIds,
      ...params.workSetupIds,
    ],
    summary: params.workSetupSummary || params.yearVision,
    extra: {
      direction_role_ids: params.directionRoleIds,
      exploring_ids: params.exploringIds,
      applied_role_chips: params.appliedRoleChips,
      work_setup_ids: params.workSetupIds,
    },
  };
}

export function buildWhereAtDetails(params: {
  moveId: string | null;
  resumeId: string | null;
  ackDraft: string;
}): IntakeStageDetails {
  return {
    step: "where_at",
    value: params.ackDraft,
    selected_ids: [params.moveId, params.resumeId].filter(Boolean) as string[],
    summary: params.ackDraft,
  };
}

export function buildDrivingChangeDetails(params: {
  reasonIds: string[];
  comfortId: string | null;
  ackDraft: string;
}): IntakeStageDetails {
  return {
    step: "driving_change",
    value: params.ackDraft,
    selected_ids: [
      ...params.reasonIds,
      ...(params.comfortId ? [params.comfortId] : []),
    ],
    summary: params.ackDraft,
    extra: {
      reasonIds: params.reasonIds,
      comfortId: params.comfortId,
    },
  };
}

export function buildYourWantsDetails(params: {
  skillIds: string[];
  notWantIds: string[];
  ackDraft: string;
}): IntakeStageDetails {
  return {
    step: "your_wants",
    value: params.ackDraft,
    selected_ids: [...params.skillIds, ...params.notWantIds],
    summary: params.ackDraft,
    extra: {
      skillIds: params.skillIds,
      notWantIds: params.notWantIds,
    },
  };
}

export function buildLiteConsentDetails(params: {
  displayName: string;
  currentRole: string;
  selectedNotWantIds: string[];
  reviewText: string;
}): IntakeStageDetails {
  return {
    step: "consent",
    value: params.reviewText,
    selected_ids: params.selectedNotWantIds,
    summary: params.reviewText,
    extra: {
      display_name: params.displayName,
      current_role: params.currentRole,
    },
  };
}
