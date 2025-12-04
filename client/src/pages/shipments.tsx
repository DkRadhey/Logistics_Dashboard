import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { subDays, format, startOfDay, endOfDay } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ChevronLeft, ChevronRight, Eye, Search, Package } from "lucide-react";
import { PartnerSelect } from "@/components/dashboard/partner-select";
import { DateRangePicker } from "@/components/dashboard/date-range-picker";
import { logisticsPartners, shipmentStatuses, type DateRange, type Shipment, type ShipmentStatus } from "@shared/schema";
import { parseISO } from "date-fns";

const statusConfig: Record<ShipmentStatus, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  pending: { label: "Pending", variant: "secondary" },
  in_transit: { label: "In Transit", variant: "default" },
  out_for_delivery: { label: "Out for Delivery", variant: "default" },
  delivered: { label: "Delivered", variant: "outline" },
  failed: { label: "Failed", variant: "destructive" },
  returned: { label: "Returned", variant: "secondary" },
};

export default function Shipments() {
  const [selectedPartners, setSelectedPartners] = useState<string[]>(
    logisticsPartners.map((p) => p.id)
  );
  const [dateRange, setDateRange] = useState<DateRange>({
    from: startOfDay(subDays(new Date(), 30)),
    to: endOfDay(new Date()),
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const pageSize = 20;

  const queryParams = useMemo(() => {
    const params = new URLSearchParams();
    if (selectedPartners.length > 0 && selectedPartners.length < logisticsPartners.length) {
      params.set("partners", selectedPartners.join(","));
    }
    params.set("startDate", format(dateRange.from, "yyyy-MM-dd"));
    params.set("endDate", format(dateRange.to, "yyyy-MM-dd"));
    params.set("page", currentPage.toString());
    params.set("pageSize", pageSize.toString());
    if (searchQuery) params.set("search", searchQuery);
    if (statusFilter !== "all") params.set("status", statusFilter);
    return params.toString();
  }, [selectedPartners, dateRange, currentPage, searchQuery, statusFilter]);

  const { data, isLoading } = useQuery<{
    shipments: Shipment[];
    total: number;
  }>({
    queryKey: ["/api/shipments?" + queryParams],
  });

  const totalPages = Math.ceil((data?.total || 0) / pageSize);
  const startIndex = (currentPage - 1) * pageSize + 1;
  const endIndex = Math.min(currentPage * pageSize, data?.total || 0);

  const getPartnerName = (partnerId: string) => {
    const partner = logisticsPartners.find((p) => p.id === partnerId);
    return partner?.name || partnerId;
  };

  const getPartnerColor = (partnerId: string) => {
    const partner = logisticsPartners.find((p) => p.id === partnerId);
    return partner?.color || "hsl(var(--muted))";
  };

  return (
    <div className="flex flex-col gap-6 p-6" data-testid="page-shipments">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight" data-testid="text-page-title">
            Shipments
          </h1>
          <p className="text-sm text-muted-foreground">
            View and manage all shipments across logistics partners
          </p>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 items-center gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search by order ID or customer..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="pl-9"
                  data-testid="input-search"
                />
              </div>
              <Select
                value={statusFilter}
                onValueChange={(value) => {
                  setStatusFilter(value);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger className="w-[180px]" data-testid="select-status">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  {shipmentStatuses.map((status) => (
                    <SelectItem key={status} value={status}>
                      {statusConfig[status].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-3">
              <PartnerSelect
                selectedPartners={selectedPartners}
                onSelectionChange={(partners) => {
                  setSelectedPartners(partners);
                  setCurrentPage(1);
                }}
              />
              <DateRangePicker
                dateRange={dateRange}
                onDateRangeChange={(range) => {
                  setDateRange(range);
                  setCurrentPage(1);
                }}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              {[...Array(10)].map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : (
            <>
              <div className="rounded-lg border">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="font-semibold">Order ID</TableHead>
                      <TableHead className="font-semibold">Customer</TableHead>
                      <TableHead className="font-semibold">Partner</TableHead>
                      <TableHead className="font-semibold">Origin</TableHead>
                      <TableHead className="font-semibold">Destination</TableHead>
                      <TableHead className="font-semibold">Status</TableHead>
                      <TableHead className="font-semibold text-right">Weight</TableHead>
                      <TableHead className="font-semibold text-right">Cost</TableHead>
                      <TableHead className="font-semibold">Created</TableHead>
                      <TableHead className="font-semibold">Est. Delivery</TableHead>
                      <TableHead className="w-12"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data?.shipments.map((shipment) => {
                      const status = statusConfig[shipment.status];
                      return (
                        <TableRow key={shipment.id} className="hover-elevate" data-testid={`row-shipment-${shipment.id}`}>
                          <TableCell className="font-mono text-sm">{shipment.orderId}</TableCell>
                          <TableCell>{shipment.customerName}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div
                                className="h-2.5 w-2.5 rounded-full"
                                style={{ backgroundColor: getPartnerColor(shipment.partnerId) }}
                              />
                              <span className="text-sm">{getPartnerName(shipment.partnerId)}</span>
                            </div>
                          </TableCell>
                          <TableCell className="max-w-[120px] truncate text-sm" title={shipment.origin}>
                            {shipment.origin}
                          </TableCell>
                          <TableCell className="max-w-[120px] truncate text-sm" title={shipment.destination}>
                            {shipment.destination}
                          </TableCell>
                          <TableCell>
                            <Badge variant={status.variant} className="text-xs">
                              {status.label}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right font-mono text-sm">
                            {shipment.weight.toFixed(1)} lbs
                          </TableCell>
                          <TableCell className="text-right font-mono text-sm">
                            ${shipment.cost.toFixed(2)}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {format(parseISO(shipment.createdAt), "MMM d, yyyy")}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {format(parseISO(shipment.estimatedDelivery), "MMM d, yyyy")}
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              data-testid={`button-view-${shipment.id}`}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                    {(!data?.shipments || data.shipments.length === 0) && (
                      <TableRow>
                        <TableCell colSpan={11} className="h-32">
                          <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
                            <Package className="h-10 w-10" />
                            <span>No shipments found</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <div className="text-sm text-muted-foreground">
                  {data?.total ? (
                    <>Showing {startIndex}-{endIndex} of {data.total.toLocaleString()} shipments</>
                  ) : (
                    "No results"
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage <= 1}
                    data-testid="button-prev-page"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <span className="px-2 text-sm text-muted-foreground">
                    Page {currentPage} of {totalPages || 1}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage >= totalPages}
                    data-testid="button-next-page"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
