import {
  CURRENT_ROLE,
  DISPLAY_NAME,
  DIRECTION_YEAR_VISION_MIN,
  SELECTION_OPTIONAL_TEXT_MIN,
} from "../constants/validation";
import { ONBOARDING_MESSAGES } from "../constants/messages";

export type ValidationResult =
  | { ok: true; value: string }
  | { ok: false; message: string };

function validateMultiSelectOrMinFreeText(
  selectedIds: string[],
  freeText: string,
  emptyMessage: string,
): ValidationResult {
  const text = freeText.trim();
  if (selectedIds.length === 0 && text.length < SELECTION_OPTIONAL_TEXT_MIN) {
    return { ok: false, message: emptyMessage };
  }
  return { ok: true, value: text };
}

export function validateDisplayName(raw: string): ValidationResult {
  const value = raw.trim();
  if (value.length < DISPLAY_NAME.minLength) {
    return { ok: false, message: ONBOARDING_MESSAGES.validation.nameRequired };
  }
  if (value.length > DISPLAY_NAME.maxLength) {
    return { ok: false, message: ONBOARDING_MESSAGES.validation.nameTooLong };
  }
  return { ok: true, value };
}

export function validateCurrentRole(raw: string): ValidationResult {
  const value = raw.trim();
  if (value.length < CURRENT_ROLE.minLength) {
    return {
      ok: false,
      message:
        value.length === 0
          ? ONBOARDING_MESSAGES.validation.roleRequired
          : ONBOARDING_MESSAGES.validation.roleTooShort,
    };
  }
  if (value.length > CURRENT_ROLE.maxLength) {
    return { ok: false, message: ONBOARDING_MESSAGES.validation.roleTooLong };
  }
  return { ok: true, value };
}

export function validateWorkSettingInput(
  selectedIds: string[],
  freeText: string,
): ValidationResult {
  return validateMultiSelectOrMinFreeText(
    selectedIds,
    freeText,
    ONBOARDING_MESSAGES.validation.workSettingRequired,
  );
}

export function validateSentimentInput(
  selectedIds: string[],
  freeText: string,
): ValidationResult {
  return validateMultiSelectOrMinFreeText(
    selectedIds,
    freeText,
    ONBOARDING_MESSAGES.validation.sentimentRequired,
  );
}

export function validateDirectionYearVision(raw: string): ValidationResult {
  const value = raw.trim();
  if (value.length < DIRECTION_YEAR_VISION_MIN) {
    return {
      ok: false,
      message: ONBOARDING_MESSAGES.validation.directionYearVisionRequired,
    };
  }
  return { ok: true, value };
}

export function validateDirectionRolesInput(
  selectedIds: string[],
  freeText: string,
): ValidationResult {
  return validateMultiSelectOrMinFreeText(
    selectedIds,
    freeText,
    ONBOARDING_MESSAGES.validation.directionRolesRequired,
  );
}

export function validateDirectionExploringInput(
  selectedIds: string[],
  freeText: string,
): ValidationResult {
  return validateMultiSelectOrMinFreeText(
    selectedIds,
    freeText,
    ONBOARDING_MESSAGES.validation.directionExploringRequired,
  );
}

export function validateDirectionWorkSetupInput(
  selectedIds: string[],
  freeText: string,
): ValidationResult {
  return validateMultiSelectOrMinFreeText(
    selectedIds,
    freeText,
    ONBOARDING_MESSAGES.validation.directionWorkSetupRequired,
  );
}

export function validateDirectionAppliedRolesInput(
  chips: string[],
  freeText: string,
): ValidationResult {
  return validateMultiSelectOrMinFreeText(
    chips,
    freeText,
    ONBOARDING_MESSAGES.validation.directionAppliedRolesRequired,
  );
}

export function validateWhereAtPick(
  selectedId: string | null,
  freeText: string,
): ValidationResult {
  const text = freeText.trim();
  if (!selectedId && text.length < SELECTION_OPTIONAL_TEXT_MIN) {
    return {
      ok: false,
      message: ONBOARDING_MESSAGES.validation.whereAtPickRequired,
    };
  }
  return { ok: true, value: text };
}
