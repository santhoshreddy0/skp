/**
 * Todo: Mock onboarding “AI” and delays. Replace with real API calls in Phase 2.
 */

import { ONBOARDING_MESSAGES } from "../constants/messages";

const MOCK_NAME_ACK_MS = 1400;
const MOCK_TRANSITION_MS = 1200;
const MOCK_ROLE_ACK_MS = 1400;
const MOCK_WORK_SETTING_MS = 1400;
const MOCK_SENTIMENT_MS = 1400;
const MOCK_DIRECTION_MS = 1200;

export function mockDelay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export function getMockNameAcknowledgment(displayName: string): string {
  return `${displayName} — love that. Let's do this.`;
}

export async function fetchMockNameAcknowledgment(
  displayName: string,
): Promise<string> {
  await mockDelay(MOCK_NAME_ACK_MS);
  return getMockNameAcknowledgment(displayName);
}

export async function fetchMockTransitionToRole(): Promise<void> {
  await mockDelay(MOCK_TRANSITION_MS);
}

export async function fetchMockRoleAcknowledgment(
  role: string,
): Promise<string> {
  await mockDelay(MOCK_ROLE_ACK_MS);
  return ONBOARDING_MESSAGES.roleAck(role);
}

export async function fetchMockWorkSettingAcknowledgment(
  selectedIds: string[],
): Promise<string> {
  await mockDelay(MOCK_WORK_SETTING_MS);
  return ONBOARDING_MESSAGES.workSettingAck(selectedIds);
}

export async function fetchMockSentimentAcknowledgment(): Promise<string> {
  await mockDelay(MOCK_SENTIMENT_MS);
  return ONBOARDING_MESSAGES.sentimentAck();
}

export async function fetchMockEnterDirection(): Promise<void> {
  await mockDelay(MOCK_DIRECTION_MS);
}

export async function fetchMockDirectionFirstAck(): Promise<string> {
  await mockDelay(MOCK_DIRECTION_MS);
  return ONBOARDING_MESSAGES.direction.firstAck();
}

export async function fetchMockDirectionRolesAck(): Promise<string> {
  await mockDelay(MOCK_DIRECTION_MS);
  return ONBOARDING_MESSAGES.direction.roleSuggestions.rolesAck();
}

export async function fetchMockDirectionExploringAck(): Promise<string> {
  await mockDelay(MOCK_DIRECTION_MS);
  return ONBOARDING_MESSAGES.direction.exploring.exploringAck();
}

export async function fetchMockDirectionJobMatchesTransition(): Promise<void> {
  await mockDelay(MOCK_DIRECTION_MS);
}

export async function fetchMockDirectionWorkSetupAck(): Promise<string> {
  await mockDelay(MOCK_DIRECTION_MS);
  return ONBOARDING_MESSAGES.direction.workSetup.workSetupAck();
}

export async function fetchMockWhereMoveAck(): Promise<string> {
  await mockDelay(MOCK_DIRECTION_MS);
  return ONBOARDING_MESSAGES.whereAt.move.moveAck();
}

export async function fetchMockWhereResumeAck(): Promise<string> {
  await mockDelay(MOCK_DIRECTION_MS);
  return ONBOARDING_MESSAGES.whereAt.resume.resumeAck();
}

export async function fetchMockDrivingChangeReasonsAck(): Promise<string> {
  await mockDelay(MOCK_DIRECTION_MS);
  return ONBOARDING_MESSAGES.drivingChange.reasons.reasonsAck();
}

export async function fetchMockDrivingChangeComfortAck(): Promise<string> {
  await mockDelay(MOCK_DIRECTION_MS);
  return ONBOARDING_MESSAGES.drivingChange.comfort.comfortAck();
}

export async function fetchMockYourWantsSkillsTransition(): Promise<void> {
  await mockDelay(MOCK_DIRECTION_MS);
}

export async function fetchMockYourWantsNotWantsTransition(): Promise<void> {
  await mockDelay(MOCK_DIRECTION_MS);
}

export async function fetchMockYourWantsNotWantsAck(): Promise<string> {
  await mockDelay(MOCK_DIRECTION_MS);
  return ONBOARDING_MESSAGES.yourWants.notWants.notWantsAck();
}

export async function fetchMockVideoResumeIntroTransition(): Promise<void> {
  await mockDelay(MOCK_DIRECTION_MS);
}
