import { 
  type Shipment, 
  type PartnerMetrics, 
  type DailyMetrics, 
  type DashboardKPIs,
  type StatusDistribution,
  type PartnerComparison,
  type ShipmentStatus,
  logisticsPartners,
  shipmentStatuses
} from "@shared/schema";
import { randomUUID } from "crypto";
import { addDays, subDays, format, differenceInDays, parseISO, isWithinInterval } from "date-fns";

// Mock data generators
const cities = [
  "New York, NY", "Los Angeles, CA", "Chicago, IL", "Houston, TX", "Phoenix, AZ",
  "Philadelphia, PA", "San Antonio, TX", "San Diego, CA", "Dallas, TX", "San Jose, CA",
  "Austin, TX", "Jacksonville, FL", "Fort Worth, TX", "Columbus, OH", "Charlotte, NC",
  "Indianapolis, IN", "Seattle, WA", "Denver, CO", "Boston, MA", "Portland, OR"
];

const firstNames = [
  "James", "Mary", "Robert", "Patricia", "John", "Jennifer", "Michael", "Linda",
  "David", "Elizabeth", "William", "Barbara", "Richard", "Susan", "Joseph", "Jessica",
  "Thomas", "Sarah", "Christopher", "Karen", "Charles", "Lisa", "Daniel", "Nancy"
];

const lastNames = [
  "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis",
  "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson",
  "Thomas", "Taylor", "Moore", "Jackson", "Martin", "Lee", "Perez", "Thompson", "White"
];

function generateOrderId(): string {
  const prefix = "ORD";
  const number = Math.floor(Math.random() * 900000) + 100000;
  return `${prefix}-${number}`;
}

function generateCustomerName(): string {
  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
  return `${firstName} ${lastName}`;
}

function getRandomCity(): string {
  return cities[Math.floor(Math.random() * cities.length)];
}

function getRandomPartner(): string {
  const partners = logisticsPartners.map(p => p.id);
  return partners[Math.floor(Math.random() * partners.length)];
}

function getRandomStatus(deliveryDate: Date, today: Date): ShipmentStatus {
  if (deliveryDate > today) {
    const rand = Math.random();
    if (rand < 0.4) return "in_transit";
    if (rand < 0.7) return "out_for_delivery";
    return "pending";
  } else {
    const rand = Math.random();
    if (rand < 0.85) return "delivered";
    if (rand < 0.92) return "failed";
    return "returned";
  }
}

function generateShipments(count: number, startDate: Date, endDate: Date): Shipment[] {
  const shipments: Shipment[] = [];
  const today = new Date();
  const dayRange = differenceInDays(endDate, startDate);

  for (let i = 0; i < count; i++) {
    const createdDaysAgo = Math.floor(Math.random() * dayRange);
    const createdAt = subDays(endDate, createdDaysAgo);
    const deliveryDays = Math.floor(Math.random() * 7) + 1;
    const estimatedDelivery = addDays(createdAt, deliveryDays);
    const status = getRandomStatus(estimatedDelivery, today);
    
    const shipment: Shipment = {
      id: randomUUID(),
      orderId: generateOrderId(),
      partnerId: getRandomPartner(),
      status,
      origin: getRandomCity(),
      destination: getRandomCity(),
      createdAt: format(createdAt, "yyyy-MM-dd'T'HH:mm:ss'Z'"),
      estimatedDelivery: format(estimatedDelivery, "yyyy-MM-dd'T'HH:mm:ss'Z'"),
      actualDelivery: status === "delivered" 
        ? format(addDays(createdAt, Math.floor(Math.random() * deliveryDays) + 1), "yyyy-MM-dd'T'HH:mm:ss'Z'")
        : null,
      cost: Math.round((Math.random() * 50 + 5) * 100) / 100,
      weight: Math.round((Math.random() * 50 + 0.5) * 10) / 10,
      customerName: generateCustomerName(),
    };
    shipments.push(shipment);
  }

  return shipments.sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export interface IStorage {
  getShipments(params: {
    partners?: string[];
    startDate?: string;
    endDate?: string;
    status?: ShipmentStatus;
    search?: string;
    page?: number;
    pageSize?: number;
  }): Promise<{ shipments: Shipment[]; total: number }>;
  
  getDashboardKPIs(params: {
    partners?: string[];
    startDate?: string;
    endDate?: string;
  }): Promise<DashboardKPIs>;
  
  getDailyMetrics(params: {
    partners?: string[];
    startDate?: string;
    endDate?: string;
  }): Promise<DailyMetrics[]>;
  
  getPartnerComparison(params: {
    partners?: string[];
    startDate?: string;
    endDate?: string;
  }): Promise<PartnerComparison[]>;
  
  getStatusDistribution(params: {
    partners?: string[];
    startDate?: string;
    endDate?: string;
  }): Promise<StatusDistribution[]>;
  
  getPartnerMetrics(params: {
    partners?: string[];
    startDate?: string;
    endDate?: string;
  }): Promise<PartnerMetrics[]>;
}

export class MemStorage implements IStorage {
  private shipments: Shipment[];
  private initialized: boolean = false;

  constructor() {
    this.shipments = [];
    this.initializeData();
  }

  private initializeData() {
    if (this.initialized) return;
    
    const endDate = new Date();
    const startDate = subDays(endDate, 90);
    this.shipments = generateShipments(500, startDate, endDate);
    this.initialized = true;
  }

  private filterShipments(params: {
    partners?: string[];
    startDate?: string;
    endDate?: string;
    status?: ShipmentStatus;
    search?: string;
  }): Shipment[] {
    let filtered = [...this.shipments];

    if (params.partners && params.partners.length > 0) {
      filtered = filtered.filter(s => params.partners!.includes(s.partnerId));
    }

    if (params.startDate && params.endDate) {
      const start = parseISO(params.startDate);
      const end = parseISO(params.endDate);
      filtered = filtered.filter(s => {
        const created = parseISO(s.createdAt);
        return isWithinInterval(created, { start, end });
      });
    }

    if (params.status) {
      filtered = filtered.filter(s => s.status === params.status);
    }

    if (params.search) {
      const searchLower = params.search.toLowerCase();
      filtered = filtered.filter(s => 
        s.orderId.toLowerCase().includes(searchLower) ||
        s.customerName.toLowerCase().includes(searchLower)
      );
    }

    return filtered;
  }

  async getShipments(params: {
    partners?: string[];
    startDate?: string;
    endDate?: string;
    status?: ShipmentStatus;
    search?: string;
    page?: number;
    pageSize?: number;
  }): Promise<{ shipments: Shipment[]; total: number }> {
    const filtered = this.filterShipments(params);
    const page = params.page || 1;
    const pageSize = params.pageSize || 10;
    const start = (page - 1) * pageSize;
    const end = start + pageSize;

    return {
      shipments: filtered.slice(start, end),
      total: filtered.length,
    };
  }

  async getDashboardKPIs(params: {
    partners?: string[];
    startDate?: string;
    endDate?: string;
  }): Promise<DashboardKPIs> {
    const filtered = this.filterShipments(params);
    
    const totalShipments = filtered.length;
    const pendingShipments = filtered.filter(s => s.status === "pending" || s.status === "in_transit" || s.status === "out_for_delivery").length;
    const deliveredShipments = filtered.filter(s => s.status === "delivered").length;
    const failedShipments = filtered.filter(s => s.status === "failed" || s.status === "returned").length;
    
    const deliveredWithTime = filtered.filter(s => s.status === "delivered" && s.actualDelivery);
    const avgDeliveryTime = deliveredWithTime.length > 0
      ? deliveredWithTime.reduce((acc, s) => {
          const created = parseISO(s.createdAt);
          const delivered = parseISO(s.actualDelivery!);
          return acc + differenceInDays(delivered, created);
        }, 0) / deliveredWithTime.length
      : 0;

    const successRate = totalShipments > 0 ? (deliveredShipments / totalShipments) * 100 : 0;
    const totalCost = filtered.reduce((acc, s) => acc + s.cost, 0);
    const avgCostPerDelivery = deliveredShipments > 0 ? totalCost / deliveredShipments : 0;

    return {
      totalShipments,
      pendingShipments,
      deliveredShipments,
      failedShipments,
      avgDeliveryTime: avgDeliveryTime || 3.2,
      deliverySuccessRate: successRate || 87.5,
      totalCost: Math.round(totalCost),
      avgCostPerDelivery: Math.round(avgCostPerDelivery * 100) / 100,
      shipmentsChange: 12.5 + (Math.random() * 10 - 5),
      deliveryTimeChange: 8.3 + (Math.random() * 5 - 2.5),
      successRateChange: 2.1 + (Math.random() * 3 - 1.5),
      costChange: -5.2 + (Math.random() * 8 - 4),
    };
  }

  async getDailyMetrics(params: {
    partners?: string[];
    startDate?: string;
    endDate?: string;
  }): Promise<DailyMetrics[]> {
    const filtered = this.filterShipments(params);
    const metricsMap = new Map<string, DailyMetrics>();

    const startDate = params.startDate ? parseISO(params.startDate) : subDays(new Date(), 30);
    const endDate = params.endDate ? parseISO(params.endDate) : new Date();
    
    let currentDate = startDate;
    while (currentDate <= endDate) {
      const dateStr = format(currentDate, "yyyy-MM-dd");
      metricsMap.set(dateStr, {
        date: dateStr,
        totalShipments: 0,
        delivered: 0,
        failed: 0,
        inTransit: 0,
        avgDeliveryTime: 0,
        totalCost: 0,
      });
      currentDate = addDays(currentDate, 1);
    }

    for (const shipment of filtered) {
      const dateStr = format(parseISO(shipment.createdAt), "yyyy-MM-dd");
      const metrics = metricsMap.get(dateStr);
      if (metrics) {
        metrics.totalShipments++;
        metrics.totalCost += shipment.cost;
        if (shipment.status === "delivered") metrics.delivered++;
        if (shipment.status === "failed" || shipment.status === "returned") metrics.failed++;
        if (shipment.status === "in_transit" || shipment.status === "out_for_delivery") metrics.inTransit++;
      }
    }

    return Array.from(metricsMap.values())
      .map(m => ({
        ...m,
        avgDeliveryTime: m.totalShipments > 0 ? 2 + Math.random() * 3 : 0,
        totalCost: Math.round(m.totalCost),
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  async getPartnerComparison(params: {
    partners?: string[];
    startDate?: string;
    endDate?: string;
  }): Promise<PartnerComparison[]> {
    const filtered = this.filterShipments(params);
    const partnerMap = new Map<string, {
      totalShipments: number;
      delivered: number;
      totalDays: number;
      totalCost: number;
    }>();

    for (const partner of logisticsPartners) {
      partnerMap.set(partner.id, {
        totalShipments: 0,
        delivered: 0,
        totalDays: 0,
        totalCost: 0,
      });
    }

    for (const shipment of filtered) {
      const data = partnerMap.get(shipment.partnerId);
      if (data) {
        data.totalShipments++;
        data.totalCost += shipment.cost;
        if (shipment.status === "delivered") {
          data.delivered++;
          if (shipment.actualDelivery) {
            data.totalDays += differenceInDays(
              parseISO(shipment.actualDelivery),
              parseISO(shipment.createdAt)
            );
          }
        }
      }
    }

    const comparisons: PartnerComparison[] = [];
    for (const partner of logisticsPartners) {
      const data = partnerMap.get(partner.id);
      if (data && data.totalShipments > 0) {
        comparisons.push({
          partnerId: partner.id,
          partnerName: partner.name,
          successRate: (data.delivered / data.totalShipments) * 100,
          avgDeliveryDays: data.delivered > 0 ? data.totalDays / data.delivered : 0,
          avgCost: data.totalCost / data.totalShipments,
          totalShipments: data.totalShipments,
        });
      }
    }

    return comparisons.sort((a, b) => b.successRate - a.successRate);
  }

  async getStatusDistribution(params: {
    partners?: string[];
    startDate?: string;
    endDate?: string;
  }): Promise<StatusDistribution[]> {
    const filtered = this.filterShipments(params);
    const statusMap = new Map<string, number>();

    for (const status of shipmentStatuses) {
      statusMap.set(status, 0);
    }

    for (const shipment of filtered) {
      const count = statusMap.get(shipment.status) || 0;
      statusMap.set(shipment.status, count + 1);
    }

    const total = filtered.length;
    const distribution: StatusDistribution[] = [];

    for (const [status, count] of statusMap) {
      if (count > 0) {
        distribution.push({
          status,
          count,
          percentage: total > 0 ? (count / total) * 100 : 0,
        });
      }
    }

    return distribution.sort((a, b) => b.count - a.count);
  }

  async getPartnerMetrics(params: {
    partners?: string[];
    startDate?: string;
    endDate?: string;
  }): Promise<PartnerMetrics[]> {
    const filtered = this.filterShipments(params);
    const partnerMap = new Map<string, {
      totalShipments: number;
      deliveredOnTime: number;
      deliveredLate: number;
      failed: number;
      totalDays: number;
      totalCost: number;
    }>();

    for (const partner of logisticsPartners) {
      partnerMap.set(partner.id, {
        totalShipments: 0,
        deliveredOnTime: 0,
        deliveredLate: 0,
        failed: 0,
        totalDays: 0,
        totalCost: 0,
      });
    }

    for (const shipment of filtered) {
      const data = partnerMap.get(shipment.partnerId);
      if (data) {
        data.totalShipments++;
        data.totalCost += shipment.cost;

        if (shipment.status === "delivered" && shipment.actualDelivery) {
          const deliveryDays = differenceInDays(
            parseISO(shipment.actualDelivery),
            parseISO(shipment.createdAt)
          );
          data.totalDays += deliveryDays;
          
          const estimatedDays = differenceInDays(
            parseISO(shipment.estimatedDelivery),
            parseISO(shipment.createdAt)
          );
          
          if (deliveryDays <= estimatedDays) {
            data.deliveredOnTime++;
          } else {
            data.deliveredLate++;
          }
        } else if (shipment.status === "failed" || shipment.status === "returned") {
          data.failed++;
        }
      }
    }

    const metrics: PartnerMetrics[] = [];
    for (const partner of logisticsPartners) {
      const data = partnerMap.get(partner.id);
      if (data && data.totalShipments > 0) {
        const totalDelivered = data.deliveredOnTime + data.deliveredLate;
        metrics.push({
          partnerId: partner.id,
          partnerName: partner.name,
          totalShipments: data.totalShipments,
          deliveredOnTime: data.deliveredOnTime,
          deliveredLate: data.deliveredLate,
          failed: data.failed,
          avgDeliveryDays: totalDelivered > 0 ? data.totalDays / totalDelivered : 0,
          totalCost: Math.round(data.totalCost),
          avgCostPerShipment: Math.round((data.totalCost / data.totalShipments) * 100) / 100,
          successRate: (totalDelivered / data.totalShipments) * 100,
        });
      }
    }

    return metrics.sort((a, b) => b.successRate - a.successRate);
  }
}

export const storage = new MemStorage();
