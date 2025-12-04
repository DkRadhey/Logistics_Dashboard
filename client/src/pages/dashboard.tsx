import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { subDays, format, startOfDay, endOfDay } from "date-fns";
import { KPICards } from "@/components/dashboard/kpi-cards";
import { PartnerSelect } from "@/components/dashboard/partner-select";
import { DateRangePicker } from "@/components/dashboard/date-range-picker";
import { ExportButtons } from "@/components/dashboard/export-buttons";
import { DeliveryTrendsChart } from "@/components/dashboard/delivery-trends-chart";
import { PartnerPerformanceChart } from "@/components/dashboard/partner-performance-chart";
import { StatusDistributionChart } from "@/components/dashboard/status-distribution-chart";
import { CostAnalysisChart } from "@/components/dashboard/cost-analysis-chart";
import { ShipmentsTable } from "@/components/dashboard/shipments-table";
import { logisticsPartners, type DateRange, type DashboardKPIs, type DailyMetrics, type PartnerComparison, type StatusDistribution, type Shipment } from "@shared/schema";

export default function Dashboard() {
  const [selectedPartners, setSelectedPartners] = useState<string[]>(
    logisticsPartners.map((p) => p.id)
  );
  const [dateRange, setDateRange] = useState<DateRange>({
    from: startOfDay(subDays(new Date(), 30)),
    to: endOfDay(new Date()),
  });
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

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

  const { data: dailyMetrics, isLoading: dailyLoading } = useQuery<DailyMetrics[]>({
    queryKey: ["/api/dashboard/daily-metrics?" + queryParams],
  });

  const { data: partnerComparison, isLoading: partnerCompLoading } = useQuery<PartnerComparison[]>({
    queryKey: ["/api/dashboard/partner-comparison?" + queryParams],
  });

  const { data: statusDistribution, isLoading: statusLoading } = useQuery<StatusDistribution[]>({
    queryKey: ["/api/dashboard/status-distribution?" + queryParams],
  });

  const { data: shipmentsData, isLoading: shipmentsLoading } = useQuery<{
    shipments: Shipment[];
    total: number;
  }>({
    queryKey: [`/api/shipments?${queryParams}&page=${currentPage}&pageSize=${pageSize}`],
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
    <div className="flex flex-col gap-8 p-6" data-testid="page-dashboard">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight" data-testid="text-page-title">
            Logistics Dashboard
          </h1>
          <p className="text-sm text-muted-foreground">
            Monitor your ecommerce shipping performance in real-time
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
          <ExportButtons
            onExportCSV={handleExportCSV}
            onExportPDF={handleExportPDF}
          />
        </div>
      </div>

      <KPICards data={kpis} isLoading={kpisLoading} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <DeliveryTrendsChart data={dailyMetrics} isLoading={dailyLoading} />
        <PartnerPerformanceChart data={partnerComparison} isLoading={partnerCompLoading} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <StatusDistributionChart data={statusDistribution} isLoading={statusLoading} />
        <CostAnalysisChart data={dailyMetrics} isLoading={dailyLoading} />
      </div>

      <ShipmentsTable
        data={shipmentsData?.shipments}
        isLoading={shipmentsLoading}
        totalCount={shipmentsData?.total || 0}
        currentPage={currentPage}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
      />
    </div>
  );
}
