import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { subDays, format, startOfDay, endOfDay } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { 
  TrendingUp, 
  TrendingDown,
  Truck,
  Package,
  Timer,
  DollarSign,
  CheckCircle,
  XCircle,
  Clock
} from "lucide-react";
import { DateRangePicker } from "@/components/dashboard/date-range-picker";
import { logisticsPartners, type DateRange, type PartnerMetrics } from "@shared/schema";

interface PartnerCardProps {
  metrics: PartnerMetrics;
  avgSuccessRate: number;
}

function PartnerCard({ metrics, avgSuccessRate }: PartnerCardProps) {
  const partner = logisticsPartners.find((p) => p.id === metrics.partnerId);
  const isAboveAvg = metrics.successRate >= avgSuccessRate;

  return (
    <Card className="overflow-visible" data-testid={`card-partner-${metrics.partnerId}`}>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-lg"
              style={{ backgroundColor: partner?.color + "20" }}
            >
              <Truck className="h-5 w-5" style={{ color: partner?.color }} />
            </div>
            <div>
              <CardTitle className="text-lg">{metrics.partnerName}</CardTitle>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant={isAboveAvg ? "default" : "secondary"} className="text-xs">
                  {isAboveAvg ? "Above Average" : "Below Average"}
                </Badge>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1.5 justify-end">
              <span className="text-2xl font-bold font-mono">{metrics.successRate.toFixed(1)}%</span>
              {isAboveAvg ? (
                <TrendingUp className="h-5 w-5 text-emerald-500" />
              ) : (
                <TrendingDown className="h-5 w-5 text-red-500" />
              )}
            </div>
            <span className="text-xs text-muted-foreground">Success Rate</span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Performance</span>
            <span className="font-medium">{metrics.successRate.toFixed(0)}%</span>
          </div>
          <Progress value={metrics.successRate} className="h-2" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
            <Package className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Total Shipments</p>
              <p className="font-mono font-semibold">{metrics.totalShipments.toLocaleString()}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
            <Timer className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Avg Delivery</p>
              <p className="font-mono font-semibold">{metrics.avgDeliveryDays.toFixed(1)} days</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
            <DollarSign className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Avg Cost</p>
              <p className="font-mono font-semibold">${metrics.avgCostPerShipment.toFixed(2)}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
            <DollarSign className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Total Cost</p>
              <p className="font-mono font-semibold">${metrics.totalCost.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="border-t pt-4">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div>
              <div className="flex items-center justify-center gap-1">
                <CheckCircle className="h-4 w-4 text-emerald-500" />
                <span className="font-mono font-semibold">{metrics.deliveredOnTime.toLocaleString()}</span>
              </div>
              <p className="text-xs text-muted-foreground">On Time</p>
            </div>
            <div>
              <div className="flex items-center justify-center gap-1">
                <Clock className="h-4 w-4 text-amber-500" />
                <span className="font-mono font-semibold">{metrics.deliveredLate.toLocaleString()}</span>
              </div>
              <p className="text-xs text-muted-foreground">Late</p>
            </div>
            <div>
              <div className="flex items-center justify-center gap-1">
                <XCircle className="h-4 w-4 text-red-500" />
                <span className="font-mono font-semibold">{metrics.failed.toLocaleString()}</span>
              </div>
              <p className="text-xs text-muted-foreground">Failed</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function PartnerCardSkeleton() {
  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-10 rounded-lg" />
            <div>
              <Skeleton className="h-5 w-32 mb-2" />
              <Skeleton className="h-4 w-20" />
            </div>
          </div>
          <Skeleton className="h-8 w-20" />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <Skeleton className="h-2 w-full" />
        <div className="grid grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-lg" />
          ))}
        </div>
        <Skeleton className="h-12 w-full" />
      </CardContent>
    </Card>
  );
}

export default function Partners() {
  const [dateRange, setDateRange] = useState<DateRange>({
    from: startOfDay(subDays(new Date(), 30)),
    to: endOfDay(new Date()),
  });

  const queryParams = useMemo(() => {
    const params = new URLSearchParams();
    params.set("startDate", format(dateRange.from, "yyyy-MM-dd"));
    params.set("endDate", format(dateRange.to, "yyyy-MM-dd"));
    return params.toString();
  }, [dateRange]);

  const { data: partnerMetrics, isLoading } = useQuery<PartnerMetrics[]>({
    queryKey: ["/api/reports/partner-metrics?" + queryParams],
  });

  const avgSuccessRate = partnerMetrics 
    ? partnerMetrics.reduce((acc, p) => acc + p.successRate, 0) / partnerMetrics.length 
    : 0;

  const sortedPartners = partnerMetrics
    ? [...partnerMetrics].sort((a, b) => b.successRate - a.successRate)
    : [];

  return (
    <div className="flex flex-col gap-6 p-6" data-testid="page-partners">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight" data-testid="text-page-title">
            Logistics Partners
          </h1>
          <p className="text-sm text-muted-foreground">
            Compare performance across all logistics partners
          </p>
        </div>
        <DateRangePicker
          dateRange={dateRange}
          onDateRangeChange={setDateRange}
        />
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between gap-4 rounded-lg bg-muted/50 p-4">
            <div>
              <p className="text-sm text-muted-foreground">Average Success Rate</p>
              <p className="text-3xl font-bold font-mono">
                {isLoading ? <Skeleton className="h-9 w-24 inline-block" /> : `${avgSuccessRate.toFixed(1)}%`}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Active Partners</p>
              <p className="text-3xl font-bold font-mono">
                {isLoading ? <Skeleton className="h-9 w-12 inline-block" /> : partnerMetrics?.length || 0}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Date Range</p>
              <p className="text-sm font-medium">
                {format(dateRange.from, "MMM d")} - {format(dateRange.to, "MMM d, yyyy")}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          [...Array(6)].map((_, i) => <PartnerCardSkeleton key={i} />)
        ) : (
          sortedPartners.map((metrics) => (
            <PartnerCard 
              key={metrics.partnerId} 
              metrics={metrics} 
              avgSuccessRate={avgSuccessRate}
            />
          ))
        )}
      </div>
    </div>
  );
}
