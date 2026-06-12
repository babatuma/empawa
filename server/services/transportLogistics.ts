// Transport & Logistics Intelligence - Route optimization and cost tracking
// Real-time transport data for delivery pricing and route planning

interface TransportIntelligence {
  getRouteOptimization(origin: string, destination: string): Promise<RouteOptimization>;
  getTransportCosts(route: string, cargoType: string): Promise<TransportCost>;
  getDeliveryOptions(location: string): Promise<DeliveryOption[]>;
  getTrafficConditions(route: string): Promise<TrafficInfo>;
  getFuelPriceImpact(route: string): Promise<FuelImpact>;
  getCourierAvailability(area: string): Promise<CourierInfo[]>;
}

interface RouteOptimization {
  origin: string;
  destination: string;
  bestRoute: Route;
  alternativeRoutes: Route[];
  estimatedTime: number;
  estimatedCost: number;
  trafficFactor: number;
}

interface Route {
  routeId: string;
  path: string[];
  distance: number;
  estimatedTime: number;
  cost: number;
  reliability: number;
  roadConditions: string;
  securityLevel: string;
}

interface TransportCost {
  route: string;
  cargoType: string;
  baseCost: number;
  fuelSurcharge: number;
  distanceCost: number;
  totalCost: number;
  priceBreakdown: CostBreakdown[];
  costPerKg: number;
}

interface CostBreakdown {
  component: string;
  amount: number;
  percentage: number;
  description: string;
}

interface DeliveryOption {
  provider: string;
  type: 'motorbike' | 'tricycle' | 'pickup' | 'van' | 'truck';
  capacity: string;
  cost: number;
  timeframe: string;
  reliability: number;
  coverageArea: string[];
}

interface TrafficInfo {
  route: string;
  currentCondition: 'light' | 'moderate' | 'heavy' | 'severe';
  averageSpeed: number;
  delayMinutes: number;
  incidents: TrafficIncident[];
  recommendation: string;
}

interface TrafficIncident {
  type: 'accident' | 'construction' | 'weather' | 'market_day';
  location: string;
  severity: string;
  estimatedClearTime: string;
}

interface FuelImpact {
  route: string;
  currentFuelPrice: number;
  fuelConsumption: number;
  fuelCost: number;
  priceImpact: number;
  recommendation: string;
}

interface CourierInfo {
  courierId: string;
  name: string;
  type: 'individual' | 'company';
  rating: number;
  availability: 'available' | 'busy' | 'offline';
  location: string;
  vehicleType: string;
  estimatedArrival: string;
}

class GhanaTransportIntelligence implements TransportIntelligence {
  
  async getRouteOptimization(origin: string, destination: string): Promise<RouteOptimization> {
    const routes: Route[] = [
      {
        routeId: 'route_1',
        path: [origin, 'Nsawam', 'Koforidua', destination],
        distance: 85,
        estimatedTime: 120, // minutes
        cost: 25,
        reliability: 0.9,
        roadConditions: 'Good',
        securityLevel: 'High'
      },
      {
        routeId: 'route_2',
        path: [origin, 'Tema', 'Akosombo', destination],
        distance: 95,
        estimatedTime: 140,
        cost: 30,
        reliability: 0.8,
        roadConditions: 'Fair',
        securityLevel: 'Medium'
      }
    ];

    const bestRoute = routes.reduce((best, current) => 
      (current.cost / current.estimatedTime) < (best.cost / best.estimatedTime) ? current : best
    );

    return {
      origin,
      destination,
      bestRoute,
      alternativeRoutes: routes.filter(r => r.routeId !== bestRoute.routeId),
      estimatedTime: bestRoute.estimatedTime,
      estimatedCost: bestRoute.cost,
      trafficFactor: 1.2
    };
  }

  async getTransportCosts(route: string, cargoType: string): Promise<TransportCost> {
    const baseCosts = {
      'Accra-Kumasi': 35,
      'Kumasi-Tamale': 45,
      'Accra-Tamale': 65
    };

    const baseCost = baseCosts[route as keyof typeof baseCosts] || 25;
    const fuelSurcharge = baseCost * 0.15;
    const distanceCost = baseCost * 0.8;
    const totalCost = baseCost + fuelSurcharge;

    return {
      route,
      cargoType,
      baseCost,
      fuelSurcharge,
      distanceCost,
      totalCost,
      priceBreakdown: [
        { component: 'Base transport', amount: baseCost, percentage: 70, description: 'Basic transport service' },
        { component: 'Fuel surcharge', amount: fuelSurcharge, percentage: 15, description: 'Current fuel price adjustment' },
        { component: 'Insurance', amount: 3, percentage: 8, description: 'Cargo insurance coverage' },
        { component: 'Handling', amount: 2.5, percentage: 7, description: 'Loading and unloading' }
      ],
      costPerKg: totalCost / 50 // Assuming 50kg average
    };
  }

  async getDeliveryOptions(location: string): Promise<DeliveryOption[]> {
    return [
      {
        provider: 'Glovo Ghana',
        type: 'motorbike',
        capacity: '10kg max',
        cost: 15,
        timeframe: '30-45 minutes',
        reliability: 0.85,
        coverageArea: ['Accra', 'Tema', 'Kumasi']
      },
      {
        provider: 'Uber Eats',
        type: 'motorbike',
        capacity: '8kg max',
        cost: 12,
        timeframe: '25-40 minutes',
        reliability: 0.90,
        coverageArea: ['Accra', 'East Legon', 'Airport City']
      },
      {
        provider: 'Local Tricycle',
        type: 'tricycle',
        capacity: '50kg max',
        cost: 8,
        timeframe: '45-60 minutes',
        reliability: 0.75,
        coverageArea: ['Within 10km radius']
      }
    ];
  }

  async getTrafficConditions(route: string): Promise<TrafficInfo> {
    return {
      route,
      currentCondition: 'moderate',
      averageSpeed: 45, // km/h
      delayMinutes: 15,
      incidents: [
        {
          type: 'market_day',
          location: 'Kejetia Market area',
          severity: 'Medium',
          estimatedClearTime: '18:00'
        }
      ],
      recommendation: 'Allow extra 15 minutes for market day traffic'
    };
  }

  async getFuelPriceImpact(route: string): Promise<FuelImpact> {
    return {
      route,
      currentFuelPrice: 15.2, // GH₵ per liter
      fuelConsumption: 12, // liters for route
      fuelCost: 182.4, // GH₵
      priceImpact: 15, // percentage increase
      recommendation: 'Fuel costs have increased 15% - expect higher transport fees'
    };
  }

  async getCourierAvailability(area: string): Promise<CourierInfo[]> {
    return [
      {
        courierId: 'courier_001',
        name: 'Kwame Delivery',
        type: 'individual',
        rating: 4.7,
        availability: 'available',
        location: 'Circle, Accra',
        vehicleType: 'Motorbike',
        estimatedArrival: '15 minutes'
      },
      {
        courierId: 'courier_002',
        name: 'Speedway Logistics',
        type: 'company',
        rating: 4.9,
        availability: 'busy',
        location: 'Tema',
        vehicleType: 'Van',
        estimatedArrival: '45 minutes'
      }
    ];
  }

  // Ghana-specific transport intelligence
  async getGhanaTransportPatterns(): Promise<any> {
    return {
      peakHours: ['06:00-09:00', '17:00-20:00'],
      marketDays: {
        'Kejetia': ['Tuesday', 'Thursday', 'Saturday'],
        'Makola': ['Wednesday', 'Friday', 'Saturday']
      },
      seasonalFactors: {
        'rainy_season': 'Transport costs increase 20% due to road conditions',
        'harmattan': 'Visibility issues may cause delays',
        'harvest_season': 'Higher demand for transport, prices up 15%'
      }
    };
  }
}

export const transportIntelligence = new GhanaTransportIntelligence();
export type { TransportIntelligence, RouteOptimization, DeliveryOption };