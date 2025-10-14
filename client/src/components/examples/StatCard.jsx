import { StatCard } from "../StatCard";
import { DollarSign } from "lucide-react";

export default function StatCardExample() {
  return (
    <div className="p-4 max-w-xs">
      <StatCard
        title="Total Revenue"
        value="$48,250"
        icon={DollarSign}
        trend="up"
        trendValue="+12% from last month"
      />
    </div>
  );
}
