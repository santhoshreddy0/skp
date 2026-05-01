import { SECTION_HEADINGS } from "./constants";
import type { CompensationSectionProps } from "./types";

export function CompensationSection({
  compensation,
  size = "lg",
}: CompensationSectionProps) {
  const headingClass =
    size === "lg"
      ? "text-lg font-bold text-[#001a32] mb-4"
      : "text-sm font-bold text-[#001a32] mb-4";

  const textClass =
    size === "lg"
      ? "text-[14px] text-[#001a32] font-normal leading-tight"
      : "text-[12px] text-[#001a32] font-normal leading-tight";

  return (
    <section className="w-full">
      <h3 className={headingClass}>{SECTION_HEADINGS.COMPENSATION}</h3>
      <p className={textClass}>{compensation}</p>
    </section>
  );
}
