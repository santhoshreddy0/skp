import DashboardCard from "./DashboardCard";
export default function Dashboard() {
  return (
    <div className="grid gap-4 laptop:grid-cols-2">
      <DashboardCard title="Today" value="42" subtitle="Events" />
      <DashboardCard title="Errors" value="0" subtitle="Last 24h" />
    </div>
  );
}
