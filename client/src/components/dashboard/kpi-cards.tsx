import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Package,
  Clock,
  CheckCircle,
  XCircle,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Timer,
} from "lucide-react";
import type { DashboardKPIs } from "@shared/schema";

interface KPICardProps {
  title: string;
  value: string;
  change: number;
  changeLabel: string;
  icon: React.ReactNode;
  iconBgClass: string;
  testId: string;
}

function KPICard({ title, value, change, changeLabel, icon, iconBgClass, testId }: KPICardProps) {
  const isPositive = change >= 0;
  const TrendIcon = isPositive ? TrendingUp : TrendingDown;
  
  return (
    <Card className="relative overflow-visible" data-testid={testId}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
              {title}
            </span>
            <span className="font-mono text-3xl font-bold tracking-tight">
              {value}
            </span>
            <div className="mt-2 flex items-center gap-1.5">
              <div
                className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                  isPositive
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                    : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                }`}
              >
                <TrendIcon className="h-3 w-3" />
                <span>{Math.abs(change).toFixed(1)}%</span>
              </div>
              <span className="text-xs text-muted-foreground">{changeLabel}</span>
            </div>
          </div>
          <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg ${iconBgClass}`}>
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function KPICardSkeleton() {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-9 w-32" />
            <Skeleton className="mt-2 h-5 w-28" />
          </div>
          <Skeleton className="h-12 w-12 rounded-lg" />
        </div>
      </CardContent>
    </Card>
  );
}

interface KPICardsProps {
  data: DashboardKPIs | undefined;
  isLoading: boolean;
}

export function KPICards({ data, isLoading }: KPICardsProps) {
  if (isLoading || !data) {
    return (
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <KPICardSkeleton key={i} />
        ))}
      </div>
    );
  }

  const kpiData = [
    {
      title: "Total Shipments",
      value: data.totalShipments.toLocaleString(),
      change: data.shipmentsChange,
      changeLabel: "vs last period",
      icon: <Package className="h-6 w-6 text-blue-600 dark:text-blue-400" />,
      iconBgClass: "bg-blue-100 dark:bg-blue-900/30",
      testId: "kpi-total-shipments",
    },
    {
      title: "Avg Delivery Time",
      value: `${data.avgDeliveryTime.toFixed(1)} days`,
      change: -data.deliveryTimeChange,
      changeLabel: "faster",
      icon: <Timer className="h-6 w-6 text-purple-600 dark:text-purple-400" />,
      iconBgClass: "bg-purple-100 dark:bg-purple-900/30",
      testId: "kpi-avg-delivery-time",
    },
    {
      title: "Success Rate",
      value: `${data.deliverySuccessRate.toFixed(1)}%`,
      change: data.successRateChange,
      changeLabel: "vs last period",
      icon: <CheckCircle className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />,
      iconBgClass: "bg-emerald-100 dark:bg-emerald-900/30",
      testId: "kpi-success-rate",
    },
    {
      title: "Total Cost",
      value: `$${data.totalCost.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`,
      change: data.costChange,
      changeLabel: "vs last period",
      icon: <DollarSign className="h-6 w-6 text-amber-600 dark:text-amber-400" />,
      iconBgClass: "bg-amber-100 dark:bg-amber-900/30",
      testId: "kpi-total-cost",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
      {kpiData.map((kpi) => (
        <KPICard key={kpi.testId} {...kpi} />
      ))}
    </div>
  );
}
