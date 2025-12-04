import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { subDays, format, startOfDay, endOfDay } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  FileText, 
  Download, 
  TrendingUp, 
  TrendingDown,
  Package,
  DollarSign,
  Clock,
  CheckCircle
} from "lucide-react";
import { PartnerSelect } from "@/components/dashboard/partner-select";
import { DateRangePicker } from "@/components/dashboard/date-range-picker";
import { PartnerMetricsTable } from "@/components/dashboard/partner-metrics-table";
import { DeliveryTrendsChart } from "@/components/dashboard/delivery-trends-chart";
import { PartnerPerformanceChart } from "@/components/dashboard/partner-performance-chart";
import { StatusDistributionChart } from "@/components/dashboard/status-distribution-chart";
import { CostAnalysisChart } from "@/components/dashboard/cost-analysis-chart";
import { 
  logisticsPartners, 
  type DateRange, 
  type DashboardKPIs, 
  type DailyMetrics, 
  type PartnerMetrics,
  type PartnerComparison,
  type StatusDistribution
} from "@shared/schema";

interface ReportSummaryCardProps {
  title: string;
  value: string;
  change: number;
  icon: React.ReactNode;
  iconBgClass: string;
}

function ReportSummaryCard({ title, value, change, icon, iconBgClass }: ReportSummaryCardProps) {
  const isPositive = change >= 0;
  return (
    <div className="flex items-center gap-4 rounded-lg border p-4">
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${iconBgClass}`}>
        {icon}
      </div>
      <div className="flex-1">
        <p className="text-sm text-muted-foreground">{title}</p>
        <p className="text-xl font-bold font-mono">{value}</p>
      </div>
      <div className={`flex items-center gap-1 text-xs font-medium ${
        isPositive ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"
      }`}>
        {isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
        {Math.abs(change).toFixed(1)}%
      </div>
    </div>
  );
}

export default function Reports() {
  const [selectedPartners, setSelectedPartners] = useState<string[]>(
    logisticsPartners.map((p) => p.id)
  );
  const [dateRange, setDateRange] = useState<DateRange>({
    from: startOfDay(subDays(new Date(), 30)),
    to: endOfDay(new Date()),
  });

  const queryParams = useMemo(() => {
    const params = new URLSearchParams();
    if (selectedPartners.length > 0 && selectedPartners.length < logisticsPartners.length) {
      params.set("partners", selectedPartners.join(","));
    }
    params.set("startDate", format(dateRange.from, "yyyy-MM-dd"));
    params.set("endDate", format(dateRange.to, "yyyy-MM-dd"));
    return params.toString();
  }, [selectedPartners, dateRange]);

  const { data: kpis, isLoading: kpisLoading } = useQuery<DashboardKPIs>({
    queryKey: ["/api/dashboard/kpis?" + queryParams],
  });

  const { data: partnerMetrics, isLoading: partnerMetricsLoading } = useQuery<PartnerMetrics[]>({
    queryKey: ["/api/reports/partner-metrics?" + queryParams],
  });

  const { data: dailyMetrics, isLoading: dailyLoading } = useQuery<DailyMetrics[]>({
    queryKey: ["/api/dashboard/daily-metrics?" + queryParams],
  });

  const { data: partnerComparison, isLoading: partnerCompLoading } = useQuery<PartnerComparison[]>({
    queryKey: ["/api/dashboard/partner-comparison?" + queryParams],
  });

  const { data: statusDistribution, isLoading: statusLoading } = useQuery<StatusDistribution[]>({
    queryKey: ["/api/dashboard/status-distribution?" + queryParams],
  });

  const handleExportCSV = async () => {
    try {
      const response = await fetch(`/api/export/csv?${queryParams}`);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `logistics-report-${format(new Date(), "yyyy-MM-dd")}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Export failed:", error);
    }
  };

  const handleExportPDF = async () => {
    try {
      const response = await fetch(`/api/export/pdf?${queryParams}`);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `logistics-report-${format(new Date(), "yyyy-MM-dd")}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Export failed:", error);
    }
  };

  return (
    <div className="flex flex-col gap-6 p-6" data-testid="page-reports">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight" data-testid="text-page-title">
            Analytics Reports
          </h1>
          <p className="text-sm text-muted-foreground">
            Generate detailed reports and analyze logistics performance
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <PartnerSelect
            selectedPartners={selectedPartners}
            onSelectionChange={setSelectedPartners}
          />
          <DateRangePicker
            dateRange={dateRange}
            onDateRangeChange={setDateRange}
          />
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 pb-4">
          <div>
            <CardTitle className="text-lg font-semibold">Report Summary</CardTitle>
            <CardDescription>
              {format(dateRange.from, "MMM d, yyyy")} - {format(dateRange.to, "MMM d, yyyy")}
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleExportCSV} className="gap-2" data-testid="button-export-csv">
              <FileText className="h-4 w-4" />
              Export CSV
            </Button>
            <Button onClick={handleExportPDF} className="gap-2" data-testid="button-export-pdf">
              <Download className="h-4 w-4" />
              Export PDF
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {kpisLoading ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
          ) : kpis ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              <ReportSummaryCard
                title="Total Shipments"
                value={kpis.totalShipments.toLocaleString()}
                change={kpis.shipmentsChange}
                icon={<Package className="h-5 w-5 text-blue-600 dark:text-blue-400" />}
                iconBgClass="bg-blue-100 dark:bg-blue-900/30"
              />
              <ReportSummaryCard
                title="Avg Delivery Time"
                value={`${kpis.avgDeliveryTime.toFixed(1)} days`}
                change={-kpis.deliveryTimeChange}
                icon={<Clock className="h-5 w-5 text-purple-600 dark:text-purple-400" />}
                iconBgClass="bg-purple-100 dark:bg-purple-900/30"
              />
              <ReportSummaryCard
                title="Success Rate"
                value={`${kpis.deliverySuccessRate.toFixed(1)}%`}
                change={kpis.successRateChange}
                icon={<CheckCircle className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />}
                iconBgClass="bg-emerald-100 dark:bg-emerald-900/30"
              />
              <ReportSummaryCard
                title="Total Cost"
                value={`$${kpis.totalCost.toLocaleString()}`}
                change={kpis.costChange}
                icon={<DollarSign className="h-5 w-5 text-amber-600 dark:text-amber-400" />}
                iconBgClass="bg-amber-100 dark:bg-amber-900/30"
              />
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="partners" data-testid="tab-partners">Partner Analysis</TabsTrigger>
          <TabsTrigger value="trends" data-testid="tab-trends">Trends</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <StatusDistributionChart data={statusDistribution} isLoading={statusLoading} />
            <CostAnalysisChart data={dailyMetrics} isLoading={dailyLoading} />
          </div>
          <PartnerMetricsTable data={partnerMetrics} isLoading={partnerMetricsLoading} />
        </TabsContent>

        <TabsContent value="partners" className="space-y-6">
          <PartnerPerformanceChart data={partnerComparison} isLoading={partnerCompLoading} />
          <PartnerMetricsTable data={partnerMetrics} isLoading={partnerMetricsLoading} />
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          <DeliveryTrendsChart data={dailyMetrics} isLoading={dailyLoading} />
          <CostAnalysisChart data={dailyMetrics} isLoading={dailyLoading} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
