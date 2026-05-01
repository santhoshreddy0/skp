import { BOTTOM_BAR_LABELS } from "./constants";
import type { ExpandedCardBottomBarProps } from "./types";

export function ExpandedCardBottomBar({
  postedTime,
  onSave,
  onApply,
  paddingClass = "pl-12 pr-9 pt-6 pb-9",
  size = "lg",
}: ExpandedCardBottomBarProps) {
  const btnBase = "rounded-full font-medium transition-colors";
  const btnSize =
    size === "lg"
      ? "px-8 py-3 h-11 w-37.5 text-sm"
      : "px-5 py-2 h-9 w-[120px] text-xs";

  return (
    <div
      className={`${paddingClass} flex items-end justify-between shrink-0 w-full`}
    >
      <p
        className={`text-[#878787] font-medium ${size === "lg" ? "text-xs" : "text-xs"}`}
      >
        {postedTime}
      </p>

      <div className="flex gap-3">
        <button
          onClick={onSave}
          className={`${btnBase} ${btnSize} bg-[#F4F4F4] text-[#001a32] hover:brightness-95`}
          style={{ borderRadius: "var(--button-radius, 9999px)" }}
        >
          {BOTTOM_BAR_LABELS.SAVE}
        </button>
        <button
          onClick={onApply}
          className={`${btnBase} ${btnSize} bg-[#001A32] text-white hover:bg-[#001a32]/90`}
          style={{ borderRadius: "var(--button-radius, 9999px)" }}
        >
          {BOTTOM_BAR_LABELS.APPLY}
        </button>
      </div>
    </div>
  );
}
