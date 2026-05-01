import { QUALIFICATION_GROUP_LABELS } from "./constants";
import type { QualificationsSectionProps } from "./types";

type QualItem = { text: string; matched: boolean };

interface Group {
  label: string;
  items: QualItem[];
}

export function QualificationsSection({
  requirements,
  education,
  certifications,
  licenses = [],
  size = "lg",
}: QualificationsSectionProps) {
  const groups: Group[] = [
    { label: QUALIFICATION_GROUP_LABELS.REQUIREMENTS, items: requirements },
    { label: QUALIFICATION_GROUP_LABELS.EDUCATION, items: education },
    {
      label: QUALIFICATION_GROUP_LABELS.LICENSES_CERTIFICATIONS,
      items: [...certifications, ...licenses],
    },
  ].filter((g) => g.items.length > 0);

  if (groups.length === 0) return null;

  const allItems = groups.flatMap((g) => g.items);
  const totalMatched = allItems.filter((i) => i.matched).length;
  const totalCount = allItems.length;

  const headingClass =
    size === "lg"
      ? "text-lg font-bold text-[#001a32]"
      : "text-sm font-bold text-[#001a32]";

  const groupLabelClass =
    size === "lg"
      ? "text-[12px] font-medium text-[#6e6e6e] mb-2"
      : "text-[11px] font-medium text-[#6e6e6e] mb-1.5";

  const itemClass =
    size === "lg" ? "text-[14px] leading-tight" : "text-[12px] leading-tight";

  return (
    <section className="w-full">
      {/* Heading row */}
      <div className="flex gap-2 items-center mb-4">
        <h3 className={headingClass}>Qualifications</h3>
        <span
          className={
            size === "lg" ? "text-sm text-[#8c72ff]" : "text-xs text-[#8c72ff]"
          }
        >
          ({totalMatched}/{totalCount})
        </span>
      </div>

      {/* Sub-groups */}
      <div className="flex flex-col gap-4">
        {groups.map((group) => (
          <div key={group.label}>
            <p className={groupLabelClass}>{group.label}</p>
            <ul className="flex flex-col gap-1.5">
              {group.items.map((item, i) => (
                <li key={i} className={`flex items-start gap-1.5 ${itemClass}`}>
                  <span
                    className={
                      item.matched
                        ? "text-[#001a32] font-semibold shrink-0 mt-px"
                        : "text-[#cbcbcb] shrink-0 mt-px"
                    }
                  >
                    {item.matched ? "✓" : "•"}
                  </span>
                  <span
                    className={
                      item.matched
                        ? "text-[#001a32] font-normal"
                        : "text-[#cbcbcb] font-normal"
                    }
                  >
                    {item.text}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
