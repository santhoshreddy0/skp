/**
 * Bar Chart Card Component - Modular with form factoring
 *
 * Responsive bar chart that adapts to viewport size
 */

import { cn } from "@lib/utils";

interface BarChartCardProps {
  title: string;
  data: number[];
  labels: string[];
  className?: string;
}

export function BarChartCard({
  title,
  data,
  labels,
  className,
}: BarChartCardProps) {
  const maxValue = Math.max(...data, 1);
  const yAxisLabels = [60, 40, 20, 0];

  return (
    <div
      className={cn(
        "bg-white flex flex-col items-start relative rounded-[15px] shadow-[1px_1px_8px_2px_rgba(191,191,191,0.4)] shrink-0 overflow-visible",
        "w-[300px] laptop:w-[340px] desktop:w-[364px] h-auto laptop:h-[120px] desktop:h-[136px] 2k:h-[187px] min-h-[100px]",
        "p-3 laptop:p-4 desktop:pt-[16px] desktop:pr-[16px] desktop:pb-[16px] desktop:pl-[24px]",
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
        <div className="flex gap-[16px] items-end relative shrink-0 w-full h-[75px] 2k:h-[102px] pl-4">
          <div className="flex flex-col font-normal h-[100px] items-start gap-[14px] leading-[normal] not-italic relative shrink-0 text-[#4b5563] text-[12px] text-right w-[28px] whitespace-pre-wrap">
            {yAxisLabels.map((label) => (
              <p key={label} className="h-[15px] relative shrink-0 w-[28px]">
                {label}
              </p>
            ))}
          </div>
          <div className="flex-[1_0_0] h-full min-h-px min-w-px relative shrink-0">
            <div className="absolute content-stretch flex inset-0 items-end justify-center">
              {data.map((value, index) => {
                const heightPercent = (value / maxValue) * 100;
                const barHeight = Math.max(10, (heightPercent / 100) * 87);
                return (
                  <div
                    key={index}
                    className="content-stretch flex flex-[1_0_0] h-full items-end min-h-px min-w-px px-[12px] py-0 relative shrink-0"
                  >
                    <div
                      className="bg-[#6366f1] flex-[1_0_0] min-h-px min-w-px shrink-0"
                      style={{ height: `${barHeight}px` }}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
