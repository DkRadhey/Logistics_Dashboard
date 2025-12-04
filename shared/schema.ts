import { z } from "zod";

// Logistics Partners
export const logisticsPartners = [
  { id: "fedex", name: "FedEx", color: "hsl(270, 70%, 55%)" },
  { id: "ups", name: "UPS", color: "hsl(35, 90%, 45%)" },
  { id: "dhl", name: "DHL", color: "hsl(45, 100%, 50%)" },
  { id: "usps", name: "USPS", color: "hsl(220, 80%, 50%)" },
  { id: "amazon", name: "Amazon Logistics", color: "hsl(30, 90%, 50%)" },
  { id: "ontrac", name: "OnTrac", color: "hsl(200, 70%, 45%)" },
  { id: "lasership", name: "LaserShip", color: "hsl(0, 70%, 50%)" },
] as const;

export type LogisticsPartnerId = typeof logisticsPartners[number]["id"];

// Shipment Status
export const shipmentStatuses = ["pending", "in_transit", "out_for_delivery", "delivered", "failed", "returned"] as const;
export type ShipmentStatus = typeof shipmentStatuses[number];

// Shipment Schema
export const shipmentSchema = z.object({
  id: z.string(),
  orderId: z.string(),
  partnerId: z.string(),
  status: z.enum(shipmentStatuses),
  origin: z.string(),
  destination: z.string(),
  createdAt: z.string(),
  estimatedDelivery: z.string(),
  actualDelivery: z.string().nullable(),
  cost: z.number(),
  weight: z.number(),
  customerName: z.string(),
});

export type Shipment = z.infer<typeof shipmentSchema>;
export type InsertShipment = Omit<Shipment, "id">;

// Partner Performance Metrics
export const partnerMetricsSchema = z.object({
  partnerId: z.string(),
  partnerName: z.string(),
  totalShipments: z.number(),
  deliveredOnTime: z.number(),
  deliveredLate: z.number(),
  failed: z.number(),
  avgDeliveryDays: z.number(),
  totalCost: z.number(),
  avgCostPerShipment: z.number(),
  successRate: z.number(),
});

export type PartnerMetrics = z.infer<typeof partnerMetricsSchema>;

// Daily Metrics for Charts
export const dailyMetricsSchema = z.object({
  date: z.string(),
  totalShipments: z.number(),
  delivered: z.number(),
  failed: z.number(),
  inTransit: z.number(),
  avgDeliveryTime: z.number(),
  totalCost: z.number(),
});

export type DailyMetrics = z.infer<typeof dailyMetricsSchema>;

// Dashboard KPIs
export const dashboardKPIsSchema = z.object({
  totalShipments: z.number(),
  pendingShipments: z.number(),
  deliveredShipments: z.number(),
  failedShipments: z.number(),
  avgDeliveryTime: z.number(),
  deliverySuccessRate: z.number(),
  totalCost: z.number(),
  avgCostPerDelivery: z.number(),
  // Trend percentages (compared to previous period)
  shipmentsChange: z.number(),
  deliveryTimeChange: z.number(),
  successRateChange: z.number(),
  costChange: z.number(),
});

export type DashboardKPIs = z.infer<typeof dashboardKPIsSchema>;

// Status Distribution for Pie Chart
export const statusDistributionSchema = z.object({
  status: z.string(),
  count: z.number(),
  percentage: z.number(),
});

export type StatusDistribution = z.infer<typeof statusDistributionSchema>;

// Partner Comparison for Bar Chart
export const partnerComparisonSchema = z.object({
  partnerId: z.string(),
  partnerName: z.string(),
  successRate: z.number(),
  avgDeliveryDays: z.number(),
  avgCost: z.number(),
  totalShipments: z.number(),
});

export type PartnerComparison = z.infer<typeof partnerComparisonSchema>;

// Date Range Type
export type DateRange = {
  from: Date;
  to: Date;
};

// API Filter Params
export const filterParamsSchema = z.object({
  partners: z.array(z.string()).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  status: z.enum(shipmentStatuses).optional(),
});

export type FilterParams = z.infer<typeof filterParamsSchema>;

// Analytics Report
export const analyticsReportSchema = z.object({
  generatedAt: z.string(),
  dateRange: z.object({
    from: z.string(),
    to: z.string(),
  }),
  selectedPartners: z.array(z.string()),
  kpis: dashboardKPIsSchema,
  partnerMetrics: z.array(partnerMetricsSchema),
  dailyTrends: z.array(dailyMetricsSchema),
  statusDistribution: z.array(statusDistributionSchema),
});

export type AnalyticsReport = z.infer<typeof analyticsReportSchema>;
