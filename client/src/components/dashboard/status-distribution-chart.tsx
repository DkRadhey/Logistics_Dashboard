import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";
import type { StatusDistribution } from "@shared/schema";

interface StatusDistributionChartProps {
  data: StatusDistribution[] | undefined;
  isLoading: boolean;
}

const statusColors: Record<string, string> = {
  delivered: "hsl(162, 73%, 35%)",
  in_transit: "hsl(217, 91%, 45%)",
  out_for_delivery: "hsl(27, 87%, 45%)",
  pending: "hsl(45, 93%, 47%)",
  failed: "hsl(0, 84%, 42%)",
  returned: "hsl(280, 65%, 45%)",
};

const statusLabels: Record<string, string> = {
  delivered: "Delivered",
  in_transit: "In Transit",
  out_for_delivery: "Out for Delivery",
  pending: "Pending",
  failed: "Failed",
  returned: "Returned",
};

export function StatusDistributionChart({ data, isLoading }: StatusDistributionChartProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
        </CardHeader>
        <CardContent>
          <Skeleton className="mx-auto h-64 w-64 rounded-full" />
        </CardContent>
      </Card>
    );
  }

  const chartData = data?.map((item) => ({
    ...item,
    name: statusLabels[item.status] || item.status,
    color: statusColors[item.status] || "hsl(var(--muted))",
  })) || [];

  return (
    <Card data-testid="chart-status-distribution">
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <CardTitle className="text-lg font-semibold">Status Distribution</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
                dataKey="count"
                nameKey="name"
                label={({ name, percentage }) => `${percentage.toFixed(0)}%`}
                labelLine={false}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--popover))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                }}
                formatter={(value: number, name: string) => [
                  `${value.toLocaleString()} shipments`,
                  name,
                ]}
              />
              <Legend
                layout="vertical"
                align="right"
                verticalAlign="middle"
                iconType="circle"
                iconSize={10}
                wrapperStyle={{ paddingLeft: "20px" }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
