// Supply Chain Intelligence - Track products from farm to market
// Monitors availability, disruptions, and logistics across Ghana

interface SupplyChainIntelligence {
  getSupplyStatus(product: string): Promise<SupplyStatus>;
  trackShipment(product: string, route: string): Promise<ShipmentTracking>;
  getHarvestPredictions(region: string): Promise<HarvestPrediction[]>;
  getStorageConditions(location: string): Promise<StorageInfo>;
  getTransportDisruptions(): Promise<TransportDisruption[]>;
  getWarehouseAvailability(product: string): Promise<WarehouseStatus[]>;
}

interface SupplyStatus {
  product: string;
  availability: 'abundant' | 'normal' | 'limited' | 'critical';
  stockLevel: number;
  qualityRating: number;
  sourceRegions: string[];
  lastRestockDate: string;
  nextRestockExpected: string;
  supplyRisk: number;
}

interface ShipmentTracking {
  shipmentId: string;
  product: string;
  origin: string;
  destination: string;
  status: 'in_transit' | 'delayed' | 'arrived' | 'lost';
  estimatedArrival: string;
  qualityCondition: string;
  transportMethod: string;
}

interface HarvestPrediction {
  crop: string;
  region: string;
  harvestDate: string;
  expectedYield: number;
  qualityForecast: string;
  weatherRisk: number;
  priceImpact: string;
}

interface StorageInfo {
  location: string;
  capacity: number;
  currentStock: number;
  temperature: number;
  humidity: number;
  pestControl: boolean;
  qualityMaintenance: string;
}

interface TransportDisruption {
  route: string;
  disruptionType: 'road_closure' | 'fuel_shortage' | 'weather' | 'security';
  severity: 'low' | 'medium' | 'high';
  estimatedDuration: string;
  alternativeRoutes: string[];
  priceImpact: number;
}

interface WarehouseStatus {
  warehouse: string;
  location: string;
  product: string;
  stockLevel: number;
  reservedStock: number;
  qualityGrade: string;
  pricePerUnit: number;
}

class GhanaSupplyChainIntelligence implements SupplyChainIntelligence {
  
  async getSupplyStatus(product: string): Promise<SupplyStatus> {
    const supplyData = {
      'rice': {
        product: 'rice',
        availability: 'normal' as const,
        stockLevel: 75,
        qualityRating: 8.5,
        sourceRegions: ['Northern Region', 'Upper East', 'Volta'],
        lastRestockDate: '2025-09-01',
        nextRestockExpected: '2025-09-15',
        supplyRisk: 0.15
      },
      'gari': {
        product: 'gari',
        availability: 'abundant' as const,
        stockLevel: 95,
        qualityRating: 9.0,
        sourceRegions: ['Eastern Region', 'Volta', 'Central'],
        lastRestockDate: '2025-09-03',
        nextRestockExpected: '2025-09-10',
        supplyRisk: 0.05
      }
    };

    return supplyData[product as keyof typeof supplyData] || supplyData['rice'];
  }

  async trackShipment(product: string, route: string): Promise<ShipmentTracking> {
    return {
      shipmentId: 'SH-' + Date.now(),
      product,
      origin: 'Tamale',
      destination: 'Kumasi',
      status: 'in_transit',
      estimatedArrival: '2025-09-05T10:00:00Z',
      qualityCondition: 'Good',
      transportMethod: 'Road transport'
    };
  }

  async getHarvestPredictions(region: string): Promise<HarvestPrediction[]> {
    const predictions = {
      'Northern Region': [
        {
          crop: 'rice',
          region: 'Northern Region',
          harvestDate: '2025-12-15',
          expectedYield: 85, // percentage of normal
          qualityForecast: 'Good quality expected',
          weatherRisk: 0.20,
          priceImpact: 'Prices may drop 15% after harvest'
        },
        {
          crop: 'maize',
          region: 'Northern Region',
          harvestDate: '2025-11-30',
          expectedYield: 90,
          qualityForecast: 'Excellent quality',
          weatherRisk: 0.10,
          priceImpact: 'Stable prices expected'
        }
      ]
    };

    return predictions[region as keyof typeof predictions] || predictions['Northern Region'];
  }

  async getStorageConditions(location: string): Promise<StorageInfo> {
    return {
      location,
      capacity: 10000, // in kg
      currentStock: 7500,
      temperature: 28, // Celsius
      humidity: 45, // percentage
      pestControl: true,
      qualityMaintenance: 'Good - regular fumigation and monitoring'
    };
  }

  async getTransportDisruptions(): Promise<TransportDisruption[]> {
    return [
      {
        route: 'Tamale - Kumasi',
        disruptionType: 'road_closure',
        severity: 'medium',
        estimatedDuration: '3 days',
        alternativeRoutes: ['Tamale - Techiman - Kumasi'],
        priceImpact: 15
      },
      {
        route: 'Accra - Volta Region',
        disruptionType: 'fuel_shortage',
        severity: 'low',
        estimatedDuration: '1 day',
        alternativeRoutes: ['Ho - Hohoe - Accra'],
        priceImpact: 5
      }
    ];
  }

  async getWarehouseAvailability(product: string): Promise<WarehouseStatus[]> {
    return [
      {
        warehouse: 'Kumasi Central Warehouse',
        location: 'Kumasi',
        product,
        stockLevel: 5000,
        reservedStock: 1200,
        qualityGrade: 'Grade A',
        pricePerUnit: 9.50
      },
      {
        warehouse: 'Tema Port Warehouse',
        location: 'Tema',
        product,
        stockLevel: 8000,
        reservedStock: 2000,
        qualityGrade: 'Grade A+',
        pricePerUnit: 11.00
      }
    ];
  }
}

export const supplyChainIntelligence = new GhanaSupplyChainIntelligence();
export type { SupplyChainIntelligence, SupplyStatus, TransportDisruption };