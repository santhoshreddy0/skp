import { SCREENING_HUB_DEFAULT_PREFLIGHT } from "../constants/screening-hub.constants";
import type {
  ScreeningInstructionIconKind,
  ScreeningInstructionTip,
  ScreeningModePreflightPayload,
} from "../types/screening-hub.types";

const ICON_KINDS: readonly ScreeningInstructionIconKind[] = [
  "pulse",
  "timer",
  "repeat",
  "shield",
  "user",
] as const;

function isIconKind(v: unknown): v is ScreeningInstructionIconKind {
  return typeof v === "string" && (ICON_KINDS as readonly string[]).includes(v);
}

export function mergeScreeningPreflightPayload(
  incoming: ScreeningModePreflightPayload,
): ScreeningModePreflightPayload {
  const base = SCREENING_HUB_DEFAULT_PREFLIGHT;
  const fallbackRow = base.instructions[0];
  if (!fallbackRow) {
    return incoming;
  }

  const instructions: ScreeningInstructionTip[] =
    incoming.instructions.length > 0
      ? incoming.instructions.map((row, i) => {
          const byId = base.instructions.find((b) => b.id === row.id);
          const slot = byId ?? base.instructions[i] ?? fallbackRow;
          const slotIcon: ScreeningInstructionIconKind | undefined = slot.icon;
          const rowIcon = row.icon;
          let icon: ScreeningInstructionIconKind;
          if (isIconKind(rowIcon)) {
            icon = rowIcon;
          } else if (isIconKind(slotIcon)) {
            icon = slotIcon;
          } else {
            icon =
              ICON_KINDS[i % ICON_KINDS.length] ??
              ("pulse" satisfies ScreeningInstructionIconKind);
          }
          return {
            ...slot,
            ...row,
            icon,
          };
        })
      : [...base.instructions];

  const sessionPreviewTopicTags =
    incoming.sessionPreviewTopicTags &&
    incoming.sessionPreviewTopicTags.length > 0
      ? [...incoming.sessionPreviewTopicTags]
      : [...base.sessionPreviewTopicTags];

  const sessionPreviewHeroImageUrl =
    incoming.sessionPreviewHeroImageUrl !== undefined
      ? incoming.sessionPreviewHeroImageUrl
      : base.sessionPreviewHeroImageUrl;

  return {
    ...base,
    ...incoming,
    devices: incoming.devices.length > 0 ? incoming.devices : [...base.devices],
    instructions,
    sessionPreviewHeroImageUrl,
    sessionPreviewTopicTags,
  };
}
