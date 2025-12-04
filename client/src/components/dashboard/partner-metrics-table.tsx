import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TrendingUp, TrendingDown } from "lucide-react";
import { logisticsPartners, type PartnerMetrics } from "@shared/schema";

interface PartnerMetricsTableProps {
  data: PartnerMetrics[] | undefined;
  isLoading: boolean;
}

function TableSkeleton() {
  return (
    <div className="space-y-2">
      {[...Array(5)].map((_, i) => (
        <Skeleton key={i} className="h-12 w-full" />
      ))}
    </div>
  );
}

export function PartnerMetricsTable({ data, isLoading }: PartnerMetricsTableProps) {
  const getPartnerColor = (partnerId: string) => {
    const partner = logisticsPartners.find((p) => p.id === partnerId);
    return partner?.color || "hsl(var(--muted))";
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Partner Analytics</CardTitle>
        </CardHeader>
        <CardContent>
          <TableSkeleton />
        </CardContent>
      </Card>
    );
  }

  const avgSuccessRate = data ? data.reduce((acc, p) => acc + p.successRate, 0) / data.length : 0;

  return (
    <Card data-testid="table-partner-metrics">
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-4">
        <CardTitle className="text-lg font-semibold">Partner Analytics</CardTitle>
        <div className="text-sm text-muted-foreground">
          {data?.length || 0} active partners
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="font-semibold">Partner</TableHead>
                <TableHead className="font-semibold text-right">Shipments</TableHead>
                <TableHead className="font-semibold text-right">On Time</TableHead>
                <TableHead className="font-semibold text-right">Late</TableHead>
                <TableHead className="font-semibold text-right">Failed</TableHead>
                <TableHead className="font-semibold text-right">Success Rate</TableHead>
                <TableHead className="font-semibold text-right">Avg Days</TableHead>
                <TableHead className="font-semibold text-right">Avg Cost</TableHead>
                <TableHead className="font-semibold text-right">Total Cost</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.map((partner) => {
                const isAboveAvg = partner.successRate >= avgSuccessRate;
                return (
                  <TableRow key={partner.partnerId} className="hover-elevate" data-testid={`row-partner-${partner.partnerId}`}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: getPartnerColor(partner.partnerId) }}
                        />
                        <span className="font-medium">{partner.partnerName}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      {partner.totalShipments.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right font-mono text-emerald-600 dark:text-emerald-400">
                      {partner.deliveredOnTime.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right font-mono text-amber-600 dark:text-amber-400">
                      {partner.deliveredLate.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right font-mono text-red-600 dark:text-red-400">
                      {partner.failed.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <span className="font-mono font-medium">
                          {partner.successRate.toFixed(1)}%
                        </span>
                        {isAboveAvg ? (
                          <TrendingUp className="h-4 w-4 text-emerald-500" />
                        ) : (
                          <TrendingDown className="h-4 w-4 text-red-500" />
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      {partner.avgDeliveryDays.toFixed(1)}
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      ${partner.avgCostPerShipment.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right font-mono font-medium">
                      ${partner.totalCost.toLocaleString()}
                    </TableCell>
                  </TableRow>
                );
              })}
              {(!data || data.length === 0) && (
                <TableRow>
                  <TableCell colSpan={9} className="h-24 text-center text-muted-foreground">
                    No partner data available
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
