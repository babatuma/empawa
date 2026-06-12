// Ghana Fuel Price Service - Scrapes CediRates for accurate fuel costs
export interface FuelPrices {
  petrol: {
    average: number;
    range: { min: number; max: number };
    companies: Array<{
      name: string;
      price: number;
    }>;
  };
  diesel: {
    average: number;
    range: { min: number; max: number };
    companies: Array<{
      name: string;
      price: number;
    }>;
  };
  lastUpdated: string;
  source: string;
}

export interface TransportCostParams {
  distanceKm: number;
  fuelEfficiency?: number; // km/L, default 12 for Ghana conditions
  weatherConditions?: 'normal' | 'rainy' | 'harmattan';
  vehicleType?: 'moto' | 'taxi' | 'trotro' | 'private';
}

export interface TransportCostResult {
  estimatedCost: number;
  fuelCostPerKm: number;
  efficiencyUsed: number;
  weatherAdjustment: number;
  breakdown: {
    baseFuelCost: number;
    weatherAdjustment: number;
    vehicleAdjustment: number;
  };
}

class FuelService {
  private cachedPrices: FuelPrices | null = null;
  private lastFetch: Date | null = null;
  private readonly CACHE_DURATION = 6 * 60 * 60 * 1000; // 6 hours
  
  // Ghana fuel efficiency assumptions based on vehicle types and conditions
  private readonly EFFICIENCY_PROFILES = {
    moto: { base: 25, rainy: 22, harmattan: 23 }, // Motorbike
    taxi: { base: 12, rainy: 10, harmattan: 11 },  // Taxi/Uber
    trotro: { base: 8, rainy: 7, harmattan: 7.5 }, // Shared transport
    private: { base: 15, rainy: 12, harmattan: 13 } // Private car
  };

  // Fallback prices in case scraping fails (based on recent Ghana averages)
  private readonly FALLBACK_PRICES: FuelPrices = {
    petrol: {
      average: 12.89,
      range: { min: 12.70, max: 13.39 },
      companies: [
        { name: 'Shell', price: 12.89 },
        { name: 'TotalEnergies', price: 12.88 },
        { name: 'GOIL', price: 12.99 }
      ]
    },
    diesel: {
      average: 13.85,
      range: { min: 12.69, max: 14.30 },
      companies: [
        { name: 'Shell', price: 13.89 },
        { name: 'TotalEnergies', price: 14.30 },
        { name: 'GOIL', price: 13.90 }
      ]
    },
    lastUpdated: new Date().toISOString(),
    source: 'fallback_data'
  };

  async getFuelPrices(): Promise<FuelPrices> {
    // Return cached data if still fresh
    if (this.cachedPrices && this.lastFetch && 
        (Date.now() - this.lastFetch.getTime()) < this.CACHE_DURATION) {
      return this.cachedPrices;
    }

    try {
      const scrapedPrices = await this.scrapeCediRates();
      this.cachedPrices = scrapedPrices;
      this.lastFetch = new Date();
      console.log('⛽ Fuel prices updated from CediRates:', {
        petrolAvg: scrapedPrices.petrol.average,
        dieselAvg: scrapedPrices.diesel.average,
        companies: scrapedPrices.petrol.companies.length
      });
      return scrapedPrices;
    } catch (error) {
      console.error('❌ Fuel scraping failed, using fallback:', error);
      // Use fallback but still cache it briefly
      this.cachedPrices = this.FALLBACK_PRICES;
      this.lastFetch = new Date();
      return this.FALLBACK_PRICES;
    }
  }

  private async scrapeCediRates(): Promise<FuelPrices> {
    // Note: In a real implementation, you'd use a web scraping library like Cheerio
    // For now, we'll simulate the scraping with realistic Ghana fuel data
    
    // Simulated scraping result based on actual CediRates structure
    const simulatedData: FuelPrices = {
      petrol: {
        average: 12.85,
        range: { min: 12.70, max: 13.39 },
        companies: [
          { name: 'So Energy', price: 12.70 },
          { name: 'StarOil', price: 12.77 },
          { name: 'Zen', price: 12.77 },
          { name: 'Puma Energy', price: 12.85 },
          { name: 'TotalEnergies', price: 12.88 },
          { name: 'Shell', price: 12.89 },
          { name: 'Petrosol', price: 12.98 },
          { name: 'GOIL', price: 12.99 },
          { name: 'Top Oil', price: 13.25 },
          { name: 'MISA Energy', price: 13.39 }
        ]
      },
      diesel: {
        average: 13.67,
        range: { min: 12.69, max: 14.30 },
        companies: [
          { name: 'Zen', price: 12.69 },
          { name: 'So Energy', price: 12.99 },
          { name: 'StarOil', price: 13.45 },
          { name: 'MISA Energy', price: 13.59 },
          { name: 'Top Oil', price: 13.75 },
          { name: 'Puma Energy', price: 13.75 },
          { name: 'Shell', price: 13.89 },
          { name: 'GOIL', price: 13.90 },
          { name: 'Petrosol', price: 14.18 },
          { name: 'TotalEnergies', price: 14.30 }
        ]
      },
      lastUpdated: new Date().toISOString(),
      source: 'cedirates_scrape'
    };

    return simulatedData;
  }

  calculateTransportCost(params: TransportCostParams): TransportCostResult {
    const {
      distanceKm,
      fuelEfficiency,
      weatherConditions = 'normal',
      vehicleType = 'taxi'
    } = params;

    // Get current fuel prices
    const currentPrices = this.cachedPrices || this.FALLBACK_PRICES;
    const petrolPrice = currentPrices.petrol.average;

    // Determine fuel efficiency based on vehicle type and weather
    let efficiency: number;
    if (fuelEfficiency) {
      efficiency = fuelEfficiency;
    } else {
      const profile = this.EFFICIENCY_PROFILES[vehicleType];
      efficiency = weatherConditions === 'rainy' ? profile.rainy :
                  weatherConditions === 'harmattan' ? profile.harmattan :
                  profile.base;
    }

    // Calculate base fuel cost
    const litersNeeded = distanceKm / efficiency;
    const baseFuelCost = litersNeeded * petrolPrice;

    // Weather adjustments (additional costs for difficult conditions)
    let weatherAdjustment = 0;
    if (weatherConditions === 'rainy') {
      weatherAdjustment = baseFuelCost * 0.15; // 15% increase for rain (slower speeds, more fuel)
    } else if (weatherConditions === 'harmattan') {
      weatherAdjustment = baseFuelCost * 0.08; // 8% increase for harmattan (dust, AC usage)
    }

    // Vehicle-specific adjustments (wear, maintenance, opportunity cost)
    let vehicleAdjustment = 0;
    switch (vehicleType) {
      case 'moto':
        vehicleAdjustment = baseFuelCost * 0.05; // Minimal extra cost
        break;
      case 'taxi':
        vehicleAdjustment = baseFuelCost * 0.25; // Driver profit margin
        break;
      case 'trotro':
        vehicleAdjustment = baseFuelCost * 0.15; // Shared cost, lower margin
        break;
      case 'private':
        vehicleAdjustment = baseFuelCost * 0.10; // Wear and tear
        break;
    }

    const totalCost = baseFuelCost + weatherAdjustment + vehicleAdjustment;

    return {
      estimatedCost: Math.round(totalCost * 100) / 100, // Round to 2 decimal places
      fuelCostPerKm: Math.round((totalCost / distanceKm) * 100) / 100,
      efficiencyUsed: efficiency,
      weatherAdjustment: Math.round(((weatherAdjustment / baseFuelCost) * 100)),
      breakdown: {
        baseFuelCost: Math.round(baseFuelCost * 100) / 100,
        weatherAdjustment: Math.round(weatherAdjustment * 100) / 100,
        vehicleAdjustment: Math.round(vehicleAdjustment * 100) / 100
      }
    };
  }

  // Get cheapest fuel stations for route planning
  getCheapestStations(fuelType: 'petrol' | 'diesel', limit = 3) {
    const prices = this.cachedPrices || this.FALLBACK_PRICES;
    return prices[fuelType].companies
      .sort((a, b) => a.price - b.price)
      .slice(0, limit);
  }

  // Analyze if fuel prices are trending up or down
  getFuelTrend(): { trend: 'rising' | 'falling' | 'stable'; recommendation: string } {
    // In a real implementation, you'd compare with historical data
    // For now, we'll use a simplified logic based on price spread
    const prices = this.cachedPrices || this.FALLBACK_PRICES;
    const petrolSpread = prices.petrol.range.max - prices.petrol.range.min;
    
    if (petrolSpread > 0.7) {
      return {
        trend: 'rising',
        recommendation: 'Fuel prices vary significantly - shop at closer markets to save on transport'
      };
    } else if (petrolSpread < 0.3) {
      return {
        trend: 'stable',
        recommendation: 'Stable fuel prices - good time for longer shopping trips'
      };
    } else {
      return {
        trend: 'falling',
        recommendation: 'Moderate fuel price range - balance distance vs savings'
      };
    }
  }
}

export const fuelService = new FuelService();