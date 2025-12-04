import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { format } from "date-fns";
import type { ShipmentStatus } from "@shared/schema";

function parseQueryParams(query: any) {
  const partners = query.partners ? (query.partners as string).split(",") : undefined;
  const startDate = query.startDate as string | undefined;
  const endDate = query.endDate as string | undefined;
  const status = query.status as ShipmentStatus | undefined;
  const search = query.search as string | undefined;
  const page = query.page ? parseInt(query.page as string, 10) : undefined;
  const pageSize = query.pageSize ? parseInt(query.pageSize as string, 10) : undefined;

  return { partners, startDate, endDate, status, search, page, pageSize };
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Dashboard KPIs
  app.get("/api/dashboard/kpis", async (req, res) => {
    try {
      const params = parseQueryParams(req.query);
      const kpis = await storage.getDashboardKPIs(params);
      res.json(kpis);
    } catch (error) {
      console.error("Error fetching KPIs:", error);
      res.status(500).json({ error: "Failed to fetch KPIs" });
    }
  });

  // Daily Metrics
  app.get("/api/dashboard/daily-metrics", async (req, res) => {
    try {
      const params = parseQueryParams(req.query);
      const metrics = await storage.getDailyMetrics(params);
      res.json(metrics);
    } catch (error) {
      console.error("Error fetching daily metrics:", error);
      res.status(500).json({ error: "Failed to fetch daily metrics" });
    }
  });

  // Partner Comparison
  app.get("/api/dashboard/partner-comparison", async (req, res) => {
    try {
      const params = parseQueryParams(req.query);
      const comparison = await storage.getPartnerComparison(params);
      res.json(comparison);
    } catch (error) {
      console.error("Error fetching partner comparison:", error);
      res.status(500).json({ error: "Failed to fetch partner comparison" });
    }
  });

  // Status Distribution
  app.get("/api/dashboard/status-distribution", async (req, res) => {
    try {
      const params = parseQueryParams(req.query);
      const distribution = await storage.getStatusDistribution(params);
      res.json(distribution);
    } catch (error) {
      console.error("Error fetching status distribution:", error);
      res.status(500).json({ error: "Failed to fetch status distribution" });
    }
  });

  // Shipments List
  app.get("/api/shipments", async (req, res) => {
    try {
      const params = parseQueryParams(req.query);
      const result = await storage.getShipments(params);
      res.json(result);
    } catch (error) {
      console.error("Error fetching shipments:", error);
      res.status(500).json({ error: "Failed to fetch shipments" });
    }
  });

  // Partner Metrics for Reports
  app.get("/api/reports/partner-metrics", async (req, res) => {
    try {
      const params = parseQueryParams(req.query);
      const metrics = await storage.getPartnerMetrics(params);
      res.json(metrics);
    } catch (error) {
      console.error("Error fetching partner metrics:", error);
      res.status(500).json({ error: "Failed to fetch partner metrics" });
    }
  });

  // Export CSV
  app.get("/api/export/csv", async (req, res) => {
    try {
      const params = parseQueryParams(req.query);
      const [kpis, partnerMetrics, shipments] = await Promise.all([
        storage.getDashboardKPIs(params),
        storage.getPartnerMetrics(params),
        storage.getShipments({ ...params, pageSize: 1000 }),
      ]);

      let csv = "LogiTrack Logistics Report\n";
      csv += `Generated: ${format(new Date(), "yyyy-MM-dd HH:mm:ss")}\n\n`;
      
      csv += "Summary\n";
      csv += "Metric,Value\n";
      csv += `Total Shipments,${kpis.totalShipments}\n`;
      csv += `Delivered Shipments,${kpis.deliveredShipments}\n`;
      csv += `Pending Shipments,${kpis.pendingShipments}\n`;
      csv += `Failed Shipments,${kpis.failedShipments}\n`;
      csv += `Success Rate,${kpis.deliverySuccessRate.toFixed(1)}%\n`;
      csv += `Avg Delivery Time,${kpis.avgDeliveryTime.toFixed(1)} days\n`;
      csv += `Total Cost,$${kpis.totalCost.toLocaleString()}\n`;
      csv += `Avg Cost Per Delivery,$${kpis.avgCostPerDelivery.toFixed(2)}\n\n`;

      csv += "Partner Performance\n";
      csv += "Partner,Total Shipments,On Time,Late,Failed,Success Rate,Avg Days,Avg Cost,Total Cost\n";
      for (const pm of partnerMetrics) {
        csv += `${pm.partnerName},${pm.totalShipments},${pm.deliveredOnTime},${pm.deliveredLate},${pm.failed},${pm.successRate.toFixed(1)}%,${pm.avgDeliveryDays.toFixed(1)},$${pm.avgCostPerShipment.toFixed(2)},$${pm.totalCost.toLocaleString()}\n`;
      }
      csv += "\n";

      csv += "Shipments Detail\n";
      csv += "Order ID,Customer,Partner,Origin,Destination,Status,Weight,Cost,Created,Est. Delivery\n";
      for (const s of shipments.shipments) {
        csv += `${s.orderId},"${s.customerName}",${s.partnerId},"${s.origin}","${s.destination}",${s.status},${s.weight},$${s.cost.toFixed(2)},${format(new Date(s.createdAt), "yyyy-MM-dd")},${format(new Date(s.estimatedDelivery), "yyyy-MM-dd")}\n`;
      }

      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", `attachment; filename=logistics-report-${format(new Date(), "yyyy-MM-dd")}.csv`);
      res.send(csv);
    } catch (error) {
      console.error("Error exporting CSV:", error);
      res.status(500).json({ error: "Failed to export CSV" });
    }
  });

  // Export PDF (returns a simple HTML that can be printed as PDF)
  app.get("/api/export/pdf", async (req, res) => {
    try {
      const params = parseQueryParams(req.query);
      const [kpis, partnerMetrics] = await Promise.all([
        storage.getDashboardKPIs(params),
        storage.getPartnerMetrics(params),
      ]);

      const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>LogiTrack Logistics Report</title>
  <style>
    body { font-family: 'Inter', system-ui, sans-serif; max-width: 800px; margin: 0 auto; padding: 40px; }
    h1 { color: #1a1a2e; border-bottom: 2px solid #2563eb; padding-bottom: 10px; }
    h2 { color: #374151; margin-top: 30px; }
    .summary { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; margin: 20px 0; }
    .metric { background: #f3f4f6; padding: 15px; border-radius: 8px; }
    .metric-label { font-size: 12px; color: #6b7280; text-transform: uppercase; }
    .metric-value { font-size: 24px; font-weight: bold; color: #111827; font-family: 'JetBrains Mono', monospace; }
    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    th, td { padding: 10px; text-align: left; border-bottom: 1px solid #e5e7eb; }
    th { background: #f9fafb; font-weight: 600; }
    .footer { margin-top: 40px; color: #6b7280; font-size: 12px; text-align: center; }
  </style>
</head>
<body>
  <h1>LogiTrack Logistics Report</h1>
  <p>Generated: ${format(new Date(), "MMMM d, yyyy 'at' h:mm a")}</p>
  
  <h2>Summary</h2>
  <div class="summary">
    <div class="metric">
      <div class="metric-label">Total Shipments</div>
      <div class="metric-value">${kpis.totalShipments.toLocaleString()}</div>
    </div>
    <div class="metric">
      <div class="metric-label">Success Rate</div>
      <div class="metric-value">${kpis.deliverySuccessRate.toFixed(1)}%</div>
    </div>
    <div class="metric">
      <div class="metric-label">Avg Delivery Time</div>
      <div class="metric-value">${kpis.avgDeliveryTime.toFixed(1)} days</div>
    </div>
    <div class="metric">
      <div class="metric-label">Total Cost</div>
      <div class="metric-value">$${kpis.totalCost.toLocaleString()}</div>
    </div>
  </div>

  <h2>Partner Performance</h2>
  <table>
    <thead>
      <tr>
        <th>Partner</th>
        <th>Shipments</th>
        <th>On Time</th>
        <th>Late</th>
        <th>Failed</th>
        <th>Success Rate</th>
        <th>Avg Cost</th>
      </tr>
    </thead>
    <tbody>
      ${partnerMetrics.map(pm => `
        <tr>
          <td>${pm.partnerName}</td>
          <td>${pm.totalShipments.toLocaleString()}</td>
          <td>${pm.deliveredOnTime.toLocaleString()}</td>
          <td>${pm.deliveredLate.toLocaleString()}</td>
          <td>${pm.failed.toLocaleString()}</td>
          <td>${pm.successRate.toFixed(1)}%</td>
          <td>$${pm.avgCostPerShipment.toFixed(2)}</td>
        </tr>
      `).join('')}
    </tbody>
  </table>

  <div class="footer">
    <p>LogiTrack - Ecommerce Logistics Dashboard</p>
    <p>This report was automatically generated. For questions, contact support.</p>
  </div>
</body>
</html>
      `;

      res.setHeader("Content-Type", "text/html");
      res.setHeader("Content-Disposition", `attachment; filename=logistics-report-${format(new Date(), "yyyy-MM-dd")}.html`);
      res.send(html);
    } catch (error) {
      console.error("Error exporting PDF:", error);
      res.status(500).json({ error: "Failed to export PDF" });
    }
  });

  return httpServer;
}
