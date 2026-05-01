/**
 * Statistics Section Component - Modular with form factoring
 *
 * Container for all statistics cards with proper responsive behavior
 */

import { StatisticsCard } from "./StatisticsCard";
import { BarChartCard } from "./BarChartCard";
import { LineChartCard } from "./LineChartCard";
import type { JobUpdatesMetricsResponse } from "../types";
import { useChatNotification } from "@context/ChatNotificationContext";

interface StatisticsSectionProps {
  metrics?: JobUpdatesMetricsResponse | null;
  isLoading?: boolean;
}

export function StatisticsSection({
  metrics,
  isLoading,
}: StatisticsSectionProps) {
  // Get notification trigger from context
  const { triggerNotification } = useChatNotification();

  // Default data for design
  const defaultBarData = [61, 40, 61, 46, 87];
  const defaultLineData = [
    { month: "Jan", value: 8 },
    { month: "Feb", value: 20 },
    { month: "Mar", value: 18 },
    { month: "Apr", value: 38 },
    { month: "May", value: 15 },
    { month: "Jun", value: 60 },
  ];

  return (
    <div className="flex gap-4 laptop:gap-6 desktop:gap-[32px] items-center overflow-x-auto overflow-y-visible min-w-0 shrink-0 w-full pl-0 laptop:pl-2 desktop:pl-4 pr-4 laptop:pr-6 desktop:pr-8 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] py-4">
      <StatisticsCard
        title="Interview Acceptance"
        value={
          isLoading
            ? "—"
            : metrics?.interview_acceptance?.acceptance_rate?.toFixed(0) || "70"
        }
        unit="%"
        trend={{ value: "3.5%", direction: "up" }}
      />

      <BarChartCard
        title="Applications per Role Type"
        data={defaultBarData}
        labels={["Role 1", "Role 2", "Role 3", "Role 4", "Role 5"]}
      />

      <StatisticsCard
        title="Interview Success"
        value={
          isLoading
            ? "—"
            : metrics?.interview_success?.success_rate?.toFixed(0) || "100"
        }
        unit="%"
        trend={{ value: "12.5%", direction: "up" }}
        onTrendClick={triggerNotification}
      />

      <StatisticsCard
        title="Response Rate"
        value={
          isLoading
            ? "—"
            : metrics?.response_rate?.response_rate?.toFixed(0) || "76"
        }
        unit="%"
        trend={{ value: "3.5%", direction: "up" }}
      />

      <LineChartCard title="Response Rate Trend" data={defaultLineData} />

      <StatisticsCard
        title="Interview Acceptance"
        value={
          isLoading
            ? "—"
            : metrics?.interview_acceptance?.acceptance_rate?.toFixed(0) || "80"
        }
        unit="%"
        trend={{ value: "3.5%", direction: "up" }}
      />
    </div>
  );
}
