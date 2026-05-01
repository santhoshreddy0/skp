// TODO: Implement this component later when responsive job updates are implemented

// /**
//  * Statistics Section - Micro Layout
//  *
//  * Step 3: Component Internal Layout (Micro)
//  *
//  * Micro Layout Principles:
//  * - Flexible sizing (no fixed widths)
//  * - Relative units (rem) for spacing
//  * - Flexbox for 1D horizontal layout
//  * - Responsive gap spacing (mobile to desktop)
//  * - Container-adaptive (works in any container width)
//  * - Horizontal scrolling on mobile/tablet, full display on desktop
//  */

// import * as React from "react";
// import { StatisticsCard } from "@app/features/webapp/job-updates/components/StatisticsCard";
// import { BarChartCard } from "@app/features/webapp/job-updates/components/BarChartCard";
// import { LineChartCard } from "@app/features/webapp/job-updates/components/LineChartCard";
// import type { JobUpdatesMetricsResponse } from "@app/features/webapp/job-updates/types";

// interface StatisticsSectionMicroProps {
//   metrics?: JobUpdatesMetricsResponse | null;
//   isLoading?: boolean;
// }

// export function StatisticsSectionMicro({
//   metrics,
//   isLoading,
// }: StatisticsSectionMicroProps) {
//   // Default data for design
//   const defaultBarData = [61, 40, 61, 46, 87];
//   const defaultLineData = [
//     { month: "Jan", value: 8 },
//     { month: "Feb", value: 20 },
//     { month: "Mar", value: 18 },
//     { month: "Apr", value: 38 },
//     { month: "May", value: 15 },
//     { month: "Jun", value: 60 },
//   ];

//   return (
//     <div
//       className="flex items-center overflow-x-auto min-w-0 w-full [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
//       style={{
//         overflowY: "visible",
//         // Fluid gap: scales from 12px (mobile) to 32px (desktop)
//         gap: 'clamp(0.75rem, 2vw, 2rem)',
//       }}
//     >
//       {/* Micro Layout: Cards use flexible sizing, no fixed widths */}
//       {/* Cards will shrink to fit container on mobile, expand on desktop */}
//       <StatisticsCard
//         title="Interview Acceptance"
//         value={isLoading ? "—" : metrics?.interview_acceptance?.acceptance_rate?.toFixed(0) || "70"}
//         unit="%"
//         trend={{ value: "3.5%", direction: "up" }}
//       />

//       <BarChartCard
//         title="Applications per Role Type"
//         data={defaultBarData}
//         labels={["Role 1", "Role 2", "Role 3", "Role 4", "Role 5"]}
//       />

//       <StatisticsCard
//         title="Interview Success"
//         value={isLoading ? "—" : metrics?.interview_success?.success_rate?.toFixed(0) || "100"}
//         unit="%"
//         trend={{ value: "12.5%", direction: "up" }}
//       />

//       <StatisticsCard
//         title="Response Rate"
//         value={isLoading ? "—" : metrics?.response_rate?.response_rate?.toFixed(0) || "76"}
//         unit="%"
//         trend={{ value: "3.5%", direction: "up" }}
//       />

//       <LineChartCard
//         title="Response Rate Trend"
//         data={defaultLineData}
//       />

//       <StatisticsCard
//         title="Interview Acceptance"
//         value={isLoading ? "—" : metrics?.interview_acceptance?.acceptance_rate?.toFixed(0) || "80"}
//         unit="%"
//         trend={{ value: "3.5%", direction: "up" }}
//       />
//     </div>
//   );
// }
