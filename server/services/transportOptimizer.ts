import { fuelService, type TransportCostParams } from './fuelService';

export interface MarketOption {
  marketId: string;
  marketName: string;
  location: string;
  distanceKm: number;
  productPrice: number;
  transportCost: number;
  totalCost: number;
  estimatedTravelTime?: number; // minutes
}

export interface ShoppingOptimization {
  bestValue: MarketOption;
  closestOption: MarketOption;
  allOptions: MarketOption[];
  recommendations: string[];
  savingsAnalysis: {
    maxSavings: number;
    worthTripThreshold: number;
    breakEvenDistance: number;
  };
}

export interface MultiMarketRoute {
  markets: MarketOption[];
  totalDistance: number;
  totalTransportCost: number;
  totalProductCost: number;
  totalCost: number;
  estimatedTimeMinutes: number;
  savings: number;
  route: string[];
}

class TransportOptimizer {
  
  // Calculate optimal shopping decision for a single product
  optimizeProductShopping(
    product: string,
    userLocation: { lat?: number; lng?: number; name?: string },
    marketOptions: Array<{
      marketId: string;
      marketName: string;
      location: string;
      distanceKm: number;
      price: number;
    }>,
    transportParams?: Partial<TransportCostParams>
  ): ShoppingOptimization {
    
    const weatherConditions = transportParams?.weatherConditions || 'normal';
    const vehicleType = transportParams?.vehicleType || 'taxi';
    
    // Calculate total cost for each market option
    const optionsWithCosts: MarketOption[] = marketOptions.map(market => {
      const transportCost = fuelService.calculateTransportCost({
        distanceKm: market.distanceKm,
        weatherConditions,
        vehicleType
      });
      
      // Estimate travel time (average 25 km/h in Ghana cities, slower in traffic/rain)
      let avgSpeed = 25;
      if (weatherConditions === 'rainy') avgSpeed = 15;
      if (market.distanceKm < 5) avgSpeed = 20; // City traffic
      
      return {
        marketId: market.marketId,
        marketName: market.marketName,
        location: market.location,
        distanceKm: market.distanceKm,
        productPrice: market.price,
        transportCost: transportCost.estimatedCost * 2, // Round trip
        totalCost: market.price + (transportCost.estimatedCost * 2),
        estimatedTravelTime: Math.round((market.distanceKm / avgSpeed) * 60 * 2) // Round trip
      };
    });
    
    // Sort by total cost (best value) and distance (closest)
    const sortedByValue = [...optionsWithCosts].sort((a, b) => a.totalCost - b.totalCost);
    const sortedByDistance = [...optionsWithCosts].sort((a, b) => a.distanceKm - b.distanceKm);
    
    const bestValue = sortedByValue[0];
    const closestOption = sortedByDistance[0];
    
    // Calculate savings analysis
    const maxSavings = sortedByValue[sortedByValue.length - 1].totalCost - bestValue.totalCost;
    const worthTripThreshold = 2.0; // GHS - minimum savings to justify longer trip
    const breakEvenDistance = this.calculateBreakEvenDistance(weatherConditions, vehicleType);
    
    // Generate recommendations
    const recommendations = this.generateRecommendations(
      bestValue,
      closestOption,
      optionsWithCosts,
      product,
      maxSavings,
      worthTripThreshold
    );
    
    return {
      bestValue,
      closestOption,
      allOptions: sortedByValue,
      recommendations,
      savingsAnalysis: {
        maxSavings,
        worthTripThreshold,
        breakEvenDistance
      }
    };
  }
  
  // Optimize multi-market shopping trips
  planMultiMarketTrip(
    shoppingList: Array<{
      product: string;
      marketOptions: Array<{
        marketId: string;
        marketName: string;
        location: string;
        distanceKm: number;
        price: number;
      }>;
    }>,
    transportParams?: Partial<TransportCostParams>
  ): MultiMarketRoute {
    
    // Simple greedy algorithm - in production you'd use more sophisticated routing
    const selectedMarkets: Map<string, MarketOption> = new Map();
    let totalProductCost = 0;
    
    // For each product, find the market with best price that's not too far from others
    shoppingList.forEach(item => {
      const optimization = this.optimizeProductShopping(
        item.product,
        {}, // User location not specified
        item.marketOptions,
        transportParams
      );
      
      // Select best value option (could be enhanced with clustering logic)
      const selected = optimization.bestValue;
      selectedMarkets.set(selected.marketId, selected);
      totalProductCost += selected.productPrice;
    });
    
    // Calculate route optimization (simplified)
    const uniqueMarkets = Array.from(selectedMarkets.values());
    const totalDistance = this.calculateRouteDistance(uniqueMarkets);
    
    const transportCost = fuelService.calculateTransportCost({
      distanceKm: totalDistance,
      weatherConditions: transportParams?.weatherConditions || 'normal',
      vehicleType: transportParams?.vehicleType || 'taxi'
    });
    
    // Calculate time estimates
    const avgSpeed = transportParams?.weatherConditions === 'rainy' ? 15 : 25;
    const estimatedTimeMinutes = Math.round((totalDistance / avgSpeed) * 60) + (uniqueMarkets.length * 15); // 15 min per market
    
    // Calculate savings vs shopping at closest markets only
    const closestMarketCosts = shoppingList.reduce((total, item) => {
      const closest = item.marketOptions.sort((a, b) => a.distanceKm - b.distanceKm)[0];
      return total + closest.price;
    }, 0);
    
    const savings = (closestMarketCosts + (transportCost.estimatedCost * uniqueMarkets.length)) - 
                   (totalProductCost + transportCost.estimatedCost);
    
    return {
      markets: uniqueMarkets,
      totalDistance,
      totalTransportCost: transportCost.estimatedCost,
      totalProductCost,
      totalCost: totalProductCost + transportCost.estimatedCost,
      estimatedTimeMinutes,
      savings: Math.max(0, savings),
      route: uniqueMarkets.map(m => m.marketName)
    };
  }
  
  private calculateBreakEvenDistance(weatherConditions: string, vehicleType: string): number {
    // Calculate distance where transport cost = typical savings
    const avgSavingsPerTrip = 3.0; // GHS
    const costPerKm = fuelService.calculateTransportCost({
      distanceKm: 1,
      weatherConditions: weatherConditions as any,
      vehicleType: vehicleType as any
    }).fuelCostPerKm * 2; // Round trip
    
    return Math.round((avgSavingsPerTrip / costPerKm) * 10) / 10;
  }
  
  private calculateRouteDistance(markets: MarketOption[]): number {
    // Simplified distance calculation - in production use actual routing API
    if (markets.length === 1) return markets[0].distanceKm * 2; // Round trip
    
    // Estimate TSP-like route (very simplified)
    const avgDistance = markets.reduce((sum, m) => sum + m.distanceKm, 0) / markets.length;
    return avgDistance * 1.3 + (markets.length - 1) * 2; // Connection between markets
  }
  
  private generateRecommendations(
    bestValue: MarketOption,
    closestOption: MarketOption,
    allOptions: MarketOption[],
    product: string,
    maxSavings: number,
    threshold: number
  ): string[] {
    
    const recommendations: string[] = [];
    const savings = closestOption.totalCost - bestValue.totalCost;
    
    if (bestValue.marketId === closestOption.marketId) {
      recommendations.push(`🎯 Perfect! ${closestOption.marketName} offers the best price and is closest to you`);
    } else if (savings >= threshold) {
      recommendations.push(
        `💰 Save ₵${savings.toFixed(2)} by traveling ${(bestValue.distanceKm - closestOption.distanceKm).toFixed(1)}km further to ${bestValue.marketName}`
      );
      recommendations.push(
        `⏱️ Extra ${bestValue.estimatedTravelTime! - closestOption.estimatedTravelTime!} minutes could save you ₵${savings.toFixed(2)}`
      );
    } else {
      recommendations.push(
        `🏪 Shop at ${closestOption.marketName} - only ₵${savings.toFixed(2)} more but saves significant travel time`
      );
    }
    
    // Weather-specific recommendations
    if (maxSavings > 5.0) {
      recommendations.push(`🌟 Consider buying in bulk - savings of up to ₵${maxSavings.toFixed(2)} available`);
    }
    
    // Price range insights
    const priceRange = allOptions[allOptions.length - 1].productPrice - allOptions[0].productPrice;
    if (priceRange > 2.0) {
      recommendations.push(`📊 ${product} prices vary by ₵${priceRange.toFixed(2)} across markets - location matters!`);
    }
    
    return recommendations;
  }
  
  // Quick utility for weather-adjusted transport cost estimates
  getQuickTransportEstimate(distanceKm: number, weatherConditions?: string): number {
    return fuelService.calculateTransportCost({
      distanceKm,
      weatherConditions: (weatherConditions as any) || 'normal',
      vehicleType: 'taxi'
    }).estimatedCost * 2; // Round trip
  }
}

export const transportOptimizer = new TransportOptimizer();