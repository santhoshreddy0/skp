import { Icon } from "@components/ui/Icon";
import type { ExpandedCardSidebarItemProps } from "./types";

const MATCH_GRADIENT = "linear-gradient(180deg, #8C72FF 0%, #4E3AA6 100%)";

const labelStyle: React.CSSProperties = {
  fontFamily: 'var(--Typography-fontFamily-body, "Be Vietnam Pro")',
  fontSize: "var(--Typography-fontSize-sm, 11px)",
  fontWeight: "var(--Typography-fontWeight-medium, 500)",
  lineHeight: "140%",
  letterSpacing: "0.44px",
};

const valueStyle: React.CSSProperties = {
  fontFamily: 'var(--Typography-fontFamily-body, "Be Vietnam Pro")',
  fontSize: "var(--Typography-fontSize-base, 12px)",
  fontWeight: "var(--Typography-fontWeight-semibold, 600)",
  lineHeight: "140%",
  letterSpacing: "-0.24px",
};

const matchedValueStyle: React.CSSProperties = {
  ...valueStyle,
  background: MATCH_GRADIENT,
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
};

const subValueStyle: React.CSSProperties = {
  fontFamily: 'var(--Typography-fontFamily-body, "Be Vietnam Pro")',
  fontSize: "var(--Typography-fontSize-sm, 11px)",
  fontWeight: "var(--Typography-fontWeight-medium, 500)",
  lineHeight: "140%",
  letterSpacing: "0.44px",
};

const matchedSubValueStyle: React.CSSProperties = {
  ...subValueStyle,
  background: MATCH_GRADIENT,
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
};

export function ExpandedCardSidebarItem({
  icon,
  label,
  value,
  subValue,
  customIcon,
  isMatched,
}: ExpandedCardSidebarItemProps) {
  return (
    <div className="flex items-start gap-1.5 w-full">
      <span className="shrink-0 mt-px text-[#001A32]">
        {customIcon ??
          (icon ? (
            <Icon
              name={icon}
              width={18}
              height={18}
              className="text-[#001A32]"
            />
          ) : null)}
      </span>

      <div className="flex flex-col gap-1 min-w-0">
        <p className="text-[#6E6E6E] uppercase" style={labelStyle}>
          {label}
        </p>
        {value && (
          <p style={isMatched ? matchedValueStyle : valueStyle}>{value}</p>
        )}
        {subValue && (
          <p style={isMatched ? matchedSubValueStyle : subValueStyle}>
            {subValue}
          </p>
        )}
      </div>
    </div>
  );
}
