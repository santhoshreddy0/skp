/**
 * Statistics Card Component - Modular with form factoring
 *
 * Checks viewport size first, then falls back to laptop/desktop defaults
 * Uses Tailwind breakpoints for responsive behavior
 */

import { cn } from "@lib/utils";
import { Icon } from "@components/ui/Icon";

interface StatisticsCardProps {
  title: string;
  value: string | number;
  unit?: string;
  trend?: {
    value: string;
    direction: "up" | "down";
  };
  className?: string;
  onTrendClick?: () => void;
}

export function StatisticsCard({
  title,
  value,
  unit = "%",
  trend,
  className,
  onTrendClick,
}: StatisticsCardProps) {
  return (
    <div
      className={cn(
        "bg-white flex flex-col items-start p-3 laptop:p-4 desktop:p-[16px] relative rounded-[15px] shadow-[1px_1px_8px_2px_rgba(191,191,191,0.4)] shrink-0",
        "w-[240px] laptop:w-[260px] desktop:w-[277px] h-auto laptop:h-[120px] desktop:h-[136px] 2k:h-[187px] min-h-[100px]",
        className,
      )}
    >
      <div className="flex flex-[1_0_0] flex-col items-start justify-between min-h-px min-w-px relative shrink-0 w-full">
        <div className="flex flex-col font-medium justify-center leading-[0] relative shrink-0 text-[#001a32] whitespace-nowrap text-sm laptop:text-base desktop:text-[16px] 2k:text-[20px]">
          <p
            className="leading-[normal]"
            style={{ fontFamily: "var(--font-lexend), sans-serif" }}
          >
            {title}
          </p>
        </div>
        <div className="flex items-center justify-between relative shrink-0 w-full">
          <div className="flex flex-col justify-center leading-[0] not-italic relative shrink-0 text-[#001a32] text-[0px] whitespace-nowrap">
            <p className="leading-[normal]">
              <span
                className="text-[40px]"
                style={{
                  fontFamily: "var(--font-be-vietnam-pro), sans-serif",
                  fontWeight: 700,
                }}
              >
                {value}
              </span>
              {unit && (
                <span
                  className="text-[32px]"
                  style={{
                    fontFamily: "var(--font-be-vietnam-pro), sans-serif",
                    fontWeight: 700,
                  }}
                >
                  {unit}
                </span>
              )}
            </p>
          </div>
          {trend && (
            <div className="flex flex-col items-start pb-0 pt-[12px] px-0 relative shrink-0">
              <div
                className={cn(
                  "bg-[#ebf1e9] flex gap-[4px] items-center p-[8px] relative rounded-[4px] shrink-0",
                  onTrendClick && "cursor-pointer",
                )}
                onClick={onTrendClick}
              >
                <Icon
                  name={trend.direction === "up" ? "arrow-up" : "arrow-down"}
                  width={24}
                  height={24}
                  className="text-[#375828]"
                />
                <div className="flex flex-col font-normal justify-center leading-[0] relative shrink-0 text-[#375828] text-[20px] tracking-[-0.8px] whitespace-nowrap">
                  <p
                    className="leading-[1.2]"
                    style={{ fontFamily: "var(--font-lexend), sans-serif" }}
                  >
                    {trend.value}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
