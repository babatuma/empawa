// Barrel export for all services
export { fuelService } from './fuelService';
export { transportOptimizer } from './transportOptimizer';
export { weatherService } from './weatherService';
export { fatimaAI } from './fatimaAI';

export type { FuelPrices, TransportCostParams, TransportCostResult } from './fuelService';
export type { MarketOption, ShoppingOptimization, MultiMarketRoute } from './transportOptimizer';
export type { MarketWeatherIntelligence } from './weatherService';