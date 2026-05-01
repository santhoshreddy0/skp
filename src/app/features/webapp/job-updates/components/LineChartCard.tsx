/**
 * Line Chart Card Component - Modular with form factoring
 *
 * Responsive line chart that adapts to viewport size
 */

import { cn } from "@lib/utils";

interface LineChartCardProps {
  title: string;
  data: Array<{ month: string; value: number }>;
  className?: string;
}

export function LineChartCard({ title, data, className }: LineChartCardProps) {
  const maxValue = Math.max(...data.map((d) => d.value), 60);
  const chartHeight = 73.5;
  const chartWidth = 271.4;

  // Calculate points for polyline
  const points = data
    .map((item, index) => {
      const x = (index / (data.length - 1)) * chartWidth;
      const y = chartHeight - (item.value / maxValue) * chartHeight;
      return `${x},${y}`;
    })
    .join(" ");

  // Calculate circle positions
  const circles = data.map((item, index) => {
    const x = (index / (data.length - 1)) * chartWidth;
    const y = chartHeight - (item.value / maxValue) * chartHeight;
    return { x, y };
  });

  return (
    <div
      className={cn(
        "bg-white flex flex-col items-start p-3 laptop:p-4 desktop:p-[16px] relative rounded-[15px] shadow-[1px_1px_8px_2px_rgba(191,191,191,0.4)] shrink-0",
        "w-[300px] laptop:w-[340px] desktop:w-[364px] h-auto laptop:h-[120px] desktop:h-[136px] 2k:h-[187px] min-h-[100px]",
        className,
      )}
    >
      <div className="flex flex-[1_0_0] flex-col items-start justify-between min-h-px min-w-px relative shrink-0 w-full">
        <div className="flex flex-col font-medium justify-center leading-[0] relative shrink-0 text-[#001a32] whitespace-nowrap text-sm laptop:text-base desktop:text-[16px] 2k:text-[20px]">
          <p
            className="leading-[normal]"
            style={{ fontFamily: "var(--font-lexend), sans-serif" }}
          >
            <span className="2k:hidden">{title} (%)</span>
            <span className="hidden 2k:inline">{title}</span>
          </p>
        </div>
        <div className="relative shrink-0 w-[316px] h-[89px] 2k:h-[102px] overflow-visible">
          {/* Month labels */}
          <div className="absolute h-[7.75%] w-[88.2%] top-[87.76%] right-[-0.01%] bottom-[4.49%] left-[11.81%] flex items-start py-0 px-[9px] box-border gap-5">
            {data.map((item) => (
              <p
                key={item.month}
                className="h-[15px] flex-1 relative leading-[14px] inline-block shrink-0 text-[#4b5563] text-[12px] text-center font-normal"
              >
                {item.month}
              </p>
            ))}
          </div>
          {/* Chart area */}
          <div className="absolute h-[82.58%] w-[99.81%] top-[0%] right-[0.12%] bottom-[17.42%] left-[0.07%] flex items-center gap-4 text-right">
            {/* Y-axis labels */}
            <div className="self-stretch w-[28px] flex flex-col items-start justify-between gap-[14px]">
              {[60, 40, 20, 0].map((label) => (
                <p
                  key={label}
                  className="w-[28px] h-[15px] relative inline-block shrink-0 text-[#4b5563] text-[12px] font-normal leading-[normal]"
                >
                  {label}%
                </p>
              ))}
            </div>
            {/* Line chart SVG */}
            <div className="self-stretch flex-1 relative max-w-full overflow-hidden max-h-full">
              <svg
                className="w-full h-full"
                viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                preserveAspectRatio="none"
                style={{ overflow: "visible" }}
              >
                <rect
                  x="0"
                  y="0"
                  width={chartWidth}
                  height={chartHeight}
                  fill="transparent"
                  stroke="#e5e7eb"
                  strokeWidth="1"
                />
                <polyline
                  points={points}
                  fill="none"
                  stroke="#6366f1"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {circles.map((circle, index) => (
                  <circle
                    key={index}
                    cx={circle.x}
                    cy={circle.y}
                    r="3"
                    fill="#6366f1"
                  />
                ))}
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
