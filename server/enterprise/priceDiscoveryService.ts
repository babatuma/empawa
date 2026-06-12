/**
 * REGIONAL PRICE DISCOVERY SERVICE FOR AGRICULTURAL COOPERATIVES
 * Strategic Focus: Enable cooperative leaders to discover profitable market opportunities for their members
 * Jobs-to-be-Done:
 * - Cooperative Leaders: Find highest-paying markets for member products (maize, cassava, plantain)
 * - Members: Get actionable price signals for where and when to sell their produce
 * - Transport Coordinators: Optimize logistics routes based on price arbitrage opportunities
 */

import { enterpriseAuditLogger } from './auditLogger';

export interface RegionalPricePoint {
  productName: string;
  productCategory: 'grains' | 'tubers' | 'fruits' | 'vegetables' | 'livestock';
  currentPrice: number;
  currency: 'GHS';
  priceUnit: 'per_kg' | 'per_bag' | 'per_piece' | 'per_crate';
  
  // Location Data
  region: string;
  marketName: string;
  marketType: 'wholesale' | 'retail' | 'farmgate' | 'export';
  gpsCoordinates?: {
    lat: number;
    lng: number;
  };
  
  // Price Intelligence
  priceChange24h: number; // Percentage change
  priceChange7d: number;
  priceChange30d: number;
  volatilityScore: number; // 0-100, higher = more volatile
  
  // Market Conditions
  demandLevel: 'low' | 'moderate' | 'high' | 'urgent';
  supplyLevel: 'oversupply' | 'balanced' | 'shortage' | 'critical_shortage';
  qualityRequirements: string[];
  seasonalityFactor: number; // -1 to 1, negative = off-season premium
  
  // Trading Intelligence
  averageTransactionSize: number; // Typical purchase quantities
  paymentTerms: 'cash' | 'credit_7d' | 'credit_14d' | 'credit_30d';
  transportDistance: number; // km from cooperative base
  transportCost: number; // GHS per kg
  
  // Data Reliability
  lastUpdated: string;
  dataConfidence: 'low' | 'medium' | 'high';
  sourcesCount: number;
  verifiedSellers: number;
}

export interface ArbitrageOpportunity {
  id: string;
  productName: string;
  productCategory: string;
  
  // Opportunity Details
  buyMarket: {
    region: string;
    marketName: string;
    price: number;
    unit: string;
  };
  sellMarket: {
    region: string;
    marketName: string;
    price: number;
    unit: string;
  };
  
  // Profit Analysis
  priceDifferential: number; // GHS per unit
  marginPercent: number;
  transportCost: number;
  netProfit: number; // After transport costs
  profitPerKm: number;
  
  // Logistics
  distance: number; // km
  estimatedTravelTime: number; // minutes
  recommendedQuantity: number; // optimal transaction size
  totalProfitPotential: number; // net profit * recommended quantity
  
  // Risk Assessment
  riskScore: number; // 0-100, higher = riskier
  riskFactors: string[];
  
  // Timing
  opportunityWindow: number; // hours until prices likely change
  bestTradingDay: string; // Day of week with highest margins
  seasonalReliability: 'high' | 'medium' | 'low';
  
  createdAt: string;
  validUntil: string;
}

export interface CooperativePriceAlert {
  id: string;
  cooperativeId: string;
  productName: string;
  
  // Alert Configuration
  alertType: 'price_threshold' | 'arbitrage_opportunity' | 'market_shortage' | 'seasonal_peak';
  targetPrice?: number;
  minimumMargin?: number;
  maximumDistance?: number;
  
  // Alert Details
  triggeredAt: string;
  currentPrice: number;
  targetMarket: string;
  recommendedAction: string;
  urgencyLevel: 'low' | 'medium' | 'high' | 'urgent';
  
  // Member Communication
  notificationSent: boolean;
  membersNotified: number;
  estimatedImpact: string; // e.g., "+15% revenue for maize farmers"
}

export interface CooperativeProfile {
  id: string;
  name: string;
  region: string;
  baseLocation: {
    lat: number;
    lng: number;
  };
  
  // Member Information
  totalMembers: number;
  activeFarmers: number;
  
  // Product Focus
  primaryProducts: string[];
  seasonalProducts: string[];
  averageProductionVolume: Record<string, number>; // product -> kg per season
  
  // Trading Preferences
  maxTransportDistance: number; // km
  preferredMarketTypes: ('wholesale' | 'retail' | 'export')[];
  minimumMarginRequired: number; // percentage
  riskTolerance: 'conservative' | 'moderate' | 'aggressive';
  
  // Logistics Capabilities
  hasTransport: boolean;
  transportCapacity?: number; // kg per trip
  canCoordinatePickup: boolean;
  
  createdAt: string;
  updatedAt: string;
}

/**
 * Regional Price Discovery Service for Agricultural Cooperatives
 * Focused on finding profitable market opportunities for members
 */
export class PriceDiscoveryService {
  private static instance: PriceDiscoveryService;
  private regionalPrices: Map<string, RegionalPricePoint[]> = new Map();
  private arbitrageOpportunities: Map<string, ArbitrageOpportunity[]> = new Map();
  private cooperativeProfiles: Map<string, CooperativeProfile> = new Map();
  private priceAlerts: Map<string, CooperativePriceAlert[]> = new Map();

  public static getInstance(): PriceDiscoveryService {
    if (!PriceDiscoveryService.instance) {
      PriceDiscoveryService.instance = new PriceDiscoveryService();
      PriceDiscoveryService.instance.initializeSampleData();
    }
    return PriceDiscoveryService.instance;
  }

  /**
   * Initialize sample data representing Ghana's major agricultural markets
   */
  private initializeSampleData(): void {
    // Initialize sample cooperative profiles
    this.initializeCooperativeProfiles();
    
    // Initialize regional price data
    this.initializeRegionalPrices();
    
    // Generate arbitrage opportunities
    this.generateArbitrageOpportunities();
    
    console.log('🌾 Agricultural Cooperative Price Discovery System initialized');
    console.log('📍 Regional price tracking across Ghana\'s major markets');
    console.log('💰 Arbitrage opportunities identified for cooperative members');
  }

  /**
   * Initialize sample cooperative profiles
   */
  private initializeCooperativeProfiles(): void {
    const cooperatives: CooperativeProfile[] = [
      {
        id: 'ashanti-grains-coop',
        name: 'Ashanti Region Grains Cooperative',
        region: 'ashanti',
        baseLocation: { lat: 6.6885, lng: -1.6244 }, // Kumasi area
        totalMembers: 450,
        activeFarmers: 380,
        primaryProducts: ['maize', 'rice', 'sorghum'],
        seasonalProducts: ['cowpea', 'groundnut'],
        averageProductionVolume: {
          'maize': 125000, // kg per season
          'rice': 75000,
          'sorghum': 45000
        },
        maxTransportDistance: 150, // km
        preferredMarketTypes: ['wholesale', 'export'],
        minimumMarginRequired: 12, // 12% minimum margin
        riskTolerance: 'moderate',
        hasTransport: true,
        transportCapacity: 2500, // kg per trip
        canCoordinatePickup: true,
        createdAt: '2024-01-15T00:00:00Z',
        updatedAt: new Date().toISOString()
      },
      {
        id: 'northern-food-coop',
        name: 'Northern Region Food Security Cooperative',
        region: 'northern',
        baseLocation: { lat: 9.4034, lng: -0.8424 }, // Tamale area
        totalMembers: 680,
        activeFarmers: 520,
        primaryProducts: ['millet', 'sorghum', 'maize', 'yam'],
        seasonalProducts: ['groundnut', 'cowpea', 'rice'],
        averageProductionVolume: {
          'millet': 95000,
          'sorghum': 110000,
          'maize': 180000,
          'yam': 150000
        },
        maxTransportDistance: 200,
        preferredMarketTypes: ['wholesale', 'retail'],
        minimumMarginRequired: 15,
        riskTolerance: 'conservative',
        hasTransport: false,
        canCoordinatePickup: true,
        createdAt: '2023-08-20T00:00:00Z',
        updatedAt: new Date().toISOString()
      },
      {
        id: 'volta-cassava-coop',
        name: 'Volta Cassava Producers Cooperative',
        region: 'volta',
        baseLocation: { lat: 6.1248, lng: 0.0790 }, // Ho area
        totalMembers: 320,
        activeFarmers: 290,
        primaryProducts: ['cassava', 'plantain', 'cocoyam'],
        seasonalProducts: ['maize', 'pepper'],
        averageProductionVolume: {
          'cassava': 240000,
          'plantain': 85000,
          'cocoyam': 35000
        },
        maxTransportDistance: 120,
        preferredMarketTypes: ['wholesale', 'retail'],
        minimumMarginRequired: 10,
        riskTolerance: 'moderate',
        hasTransport: true,
        transportCapacity: 3000,
        canCoordinatePickup: true,
        createdAt: '2024-03-10T00:00:00Z',
        updatedAt: new Date().toISOString()
      }
    ];

    cooperatives.forEach(coop => {
      this.cooperativeProfiles.set(coop.id, coop);
      // Initialize empty arrays for prices and opportunities
      this.regionalPrices.set(coop.id, []);
      this.arbitrageOpportunities.set(coop.id, []);
      this.priceAlerts.set(coop.id, []);
    });
  }

  /**
   * Initialize realistic regional price data across Ghana's markets
   */
  private initializeRegionalPrices(): void {
    const samplePrices: RegionalPricePoint[] = [
      // Maize prices across regions
      {
        productName: 'maize',
        productCategory: 'grains',
        currentPrice: 2.80,
        currency: 'GHS',
        priceUnit: 'per_kg',
        region: 'greater-accra',
        marketName: 'Agbogbloshie Market',
        marketType: 'wholesale',
        gpsCoordinates: { lat: 5.5471, lng: -0.2188 },
        priceChange24h: -1.2,
        priceChange7d: 3.8,
        priceChange30d: 12.5,
        volatilityScore: 35,
        demandLevel: 'high',
        supplyLevel: 'balanced',
        qualityRequirements: ['Grade A', 'moisture <14%', 'pest-free'],
        seasonalityFactor: 0.15, // slight in-season premium
        averageTransactionSize: 1500, // kg
        paymentTerms: 'cash',
        transportDistance: 85,
        transportCost: 0.12,
        lastUpdated: new Date().toISOString(),
        dataConfidence: 'high',
        sourcesCount: 8,
        verifiedSellers: 12
      },
      {
        productName: 'maize',
        productCategory: 'grains',
        currentPrice: 2.45,
        currency: 'GHS',
        priceUnit: 'per_kg',
        region: 'ashanti',
        marketName: 'Kumasi Central Market',
        marketType: 'wholesale',
        gpsCoordinates: { lat: 6.6885, lng: -1.6244 },
        priceChange24h: 0.8,
        priceChange7d: 2.1,
        priceChange30d: 8.9,
        volatilityScore: 28,
        demandLevel: 'moderate',
        supplyLevel: 'oversupply',
        qualityRequirements: ['Grade A/B mixed', 'moisture <15%'],
        seasonalityFactor: 0.0, // neutral
        averageTransactionSize: 2000,
        paymentTerms: 'cash',
        transportDistance: 0, // local market
        transportCost: 0.0,
        lastUpdated: new Date().toISOString(),
        dataConfidence: 'high',
        sourcesCount: 15,
        verifiedSellers: 22
      },
      {
        productName: 'maize',
        productCategory: 'grains',
        currentPrice: 2.15,
        currency: 'GHS',
        priceUnit: 'per_kg',
        region: 'northern',
        marketName: 'Tamale Market',
        marketType: 'farmgate',
        gpsCoordinates: { lat: 9.4034, lng: -0.8424 },
        priceChange24h: -0.5,
        priceChange7d: 1.2,
        priceChange30d: 5.3,
        volatilityScore: 22,
        demandLevel: 'low',
        supplyLevel: 'oversupply',
        qualityRequirements: ['Grade B acceptable', 'basic quality'],
        seasonalityFactor: -0.2, // harvest season, lower prices
        averageTransactionSize: 3000,
        paymentTerms: 'cash',
        transportDistance: 0,
        transportCost: 0.0,
        lastUpdated: new Date().toISOString(),
        dataConfidence: 'medium',
        sourcesCount: 6,
        verifiedSellers: 9
      },
      
      // Cassava prices
      {
        productName: 'cassava',
        productCategory: 'tubers',
        currentPrice: 1.85,
        currency: 'GHS',
        priceUnit: 'per_kg',
        region: 'greater-accra',
        marketName: 'Kaneshie Market',
        marketType: 'retail',
        gpsCoordinates: { lat: 5.5679, lng: -0.2307 },
        priceChange24h: 2.1,
        priceChange7d: 5.8,
        priceChange30d: 15.2,
        volatilityScore: 42,
        demandLevel: 'urgent',
        supplyLevel: 'shortage',
        qualityRequirements: ['Fresh', 'minimal processing', 'clean'],
        seasonalityFactor: 0.25, // high demand season
        averageTransactionSize: 800,
        paymentTerms: 'cash',
        transportDistance: 95,
        transportCost: 0.18,
        lastUpdated: new Date().toISOString(),
        dataConfidence: 'high',
        sourcesCount: 12,
        verifiedSellers: 18
      },
      {
        productName: 'cassava',
        productCategory: 'tubers',
        currentPrice: 1.35,
        currency: 'GHS',
        priceUnit: 'per_kg',
        region: 'volta',
        marketName: 'Ho Central Market',
        marketType: 'farmgate',
        gpsCoordinates: { lat: 6.1248, lng: 0.0790 },
        priceChange24h: -1.8,
        priceChange7d: -2.1,
        priceChange30d: 3.2,
        volatilityScore: 31,
        demandLevel: 'moderate',
        supplyLevel: 'balanced',
        qualityRequirements: ['Grade A', 'fresh harvest'],
        seasonalityFactor: -0.15, // harvest season
        averageTransactionSize: 2200,
        paymentTerms: 'cash',
        transportDistance: 0,
        transportCost: 0.0,
        lastUpdated: new Date().toISOString(),
        dataConfidence: 'high',
        sourcesCount: 10,
        verifiedSellers: 15
      },
      
      // Rice prices
      {
        productName: 'rice',
        productCategory: 'grains',
        currentPrice: 4.20,
        currency: 'GHS',
        priceUnit: 'per_kg',
        region: 'greater-accra',
        marketName: 'Makola Market',
        marketType: 'retail',
        gpsCoordinates: { lat: 5.5500, lng: -0.2050 },
        priceChange24h: 1.5,
        priceChange7d: 4.2,
        priceChange30d: 18.8,
        volatilityScore: 48,
        demandLevel: 'high',
        supplyLevel: 'shortage',
        qualityRequirements: ['Local variety preferred', 'Grade A', 'polished'],
        seasonalityFactor: 0.3, // import substitution premium
        averageTransactionSize: 500,
        paymentTerms: 'cash',
        transportDistance: 120,
        transportCost: 0.15,
        lastUpdated: new Date().toISOString(),
        dataConfidence: 'high',
        sourcesCount: 7,
        verifiedSellers: 11
      }
    ];

    // Distribute prices to relevant cooperatives based on their focus products
    this.cooperativeProfiles.forEach((coop, coopId) => {
      const relevantPrices = samplePrices.filter(price => 
        coop.primaryProducts.includes(price.productName) || 
        coop.seasonalProducts.includes(price.productName)
      );
      this.regionalPrices.set(coopId, relevantPrices);
    });
  }

  /**
   * Generate realistic arbitrage opportunities
   */
  private generateArbitrageOpportunities(): void {
    this.cooperativeProfiles.forEach((coop, coopId) => {
      const opportunities: ArbitrageOpportunity[] = [
        {
          id: `arb_${coopId}_maize_001`,
          productName: 'maize',
          productCategory: 'grains',
          buyMarket: {
            region: coop.region,
            marketName: `${coop.region} Farmgate`,
            price: 2.15,
            unit: 'per_kg'
          },
          sellMarket: {
            region: 'greater-accra',
            marketName: 'Agbogbloshie Wholesale',
            price: 2.80,
            unit: 'per_kg'
          },
          priceDifferential: 0.65,
          marginPercent: 30.2,
          transportCost: 0.12,
          netProfit: 0.53,
          profitPerKm: 0.006,
          distance: 85,
          estimatedTravelTime: 180, // 3 hours
          recommendedQuantity: 2000, // kg
          totalProfitPotential: 1060, // GHS
          riskScore: 25,
          riskFactors: ['fuel price volatility', 'seasonal demand'],
          opportunityWindow: 48, // hours
          bestTradingDay: 'Tuesday',
          seasonalReliability: 'high',
          createdAt: new Date().toISOString(),
          validUntil: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString()
        }
      ];

      this.arbitrageOpportunities.set(coopId, opportunities);
    });
  }

  /**
   * Get regional price comparison for a specific product
   */
  async getRegionalPriceComparison(
    cooperativeId: string,
    productName: string,
    userId: string,
    organizationId: string
  ): Promise<{
    product: string;
    baseRegion: string;
    prices: RegionalPricePoint[];
    bestOpportunities: {
      highestPrice: RegionalPricePoint;
      bestMargin: RegionalPricePoint;
      nearestHighPrice: RegionalPricePoint;
    };
    marketInsights: {
      priceRange: { min: number; max: number; spread: number };
      averagePrice: number;
      volatilityLevel: string;
      recommendedAction: string;
    };
  }> {
    const coop = this.cooperativeProfiles.get(cooperativeId);
    if (!coop) {
      throw new Error('Cooperative not found');
    }

    // Get all regional prices for this product (simulate cross-region data)
    const allPrices = Array.from(this.regionalPrices.values())
      .flat()
      .filter(price => price.productName === productName);

    if (allPrices.length === 0) {
      throw new Error('No price data available for this product');
    }

    // Calculate insights
    const prices = allPrices.map(p => p.currentPrice);
    const priceRange = {
      min: Math.min(...prices),
      max: Math.max(...prices),
      spread: Math.max(...prices) - Math.min(...prices)
    };

    const averagePrice = prices.reduce((sum, price) => sum + price, 0) / prices.length;
    const volatilityLevel = averagePrice > 0 
      ? (priceRange.spread / averagePrice) > 0.3 ? 'high' : 'moderate'
      : 'low';

    // Find best opportunities
    const sortedByPrice = [...allPrices].sort((a, b) => b.currentPrice - a.currentPrice);
    const highestPrice = sortedByPrice[0];
    
    // Best margin considers transport costs
    const bestMargin = [...allPrices]
      .map(price => ({
        ...price,
        netMargin: price.currentPrice - (price.transportCost || 0)
      }))
      .sort((a, b) => b.netMargin - a.netMargin)[0];

    // Nearest high price within transport range
    const nearestHighPrice = sortedByPrice
      .filter(price => price.transportDistance <= coop.maxTransportDistance)
      .sort((a, b) => a.transportDistance - b.transportDistance)[0] || sortedByPrice[0];

    let recommendedAction = 'Monitor prices';
    if (priceRange.spread > averagePrice * 0.2) {
      recommendedAction = 'Strong arbitrage opportunity - consider immediate action';
    } else if (highestPrice.currentPrice > averagePrice * 1.1) {
      recommendedAction = 'Moderate opportunity - plan logistics';
    }

    // Audit log the price discovery query
    await enterpriseAuditLogger.logDataAccess({
      organizationId,
      userId,
      dataType: 'price_discovery_analysis',
      query: JSON.stringify({ 
        cooperativeId, 
        productName, 
        regionsAnalyzed: allPrices.map(p => p.region).filter((r, i, arr) => arr.indexOf(r) === i).length
      }),
      resultCount: allPrices.length,
      ipAddress: 'server',
      complianceRequired: true,
      details: {
        cooperativeName: coop.name,
        productCategory: allPrices[0]?.productCategory,
        priceSpread: priceRange.spread,
        bestMarginOpportunity: bestMargin?.currentPrice || 0
      }
    });

    return {
      product: productName,
      baseRegion: coop.region,
      prices: allPrices,
      bestOpportunities: {
        highestPrice,
        bestMargin,
        nearestHighPrice
      },
      marketInsights: {
        priceRange,
        averagePrice,
        volatilityLevel,
        recommendedAction
      }
    };
  }

  /**
   * Get arbitrage opportunities for a cooperative
   */
  async getArbitrageOpportunities(
    cooperativeId: string,
    userId: string,
    organizationId: string,
    filters?: {
      product?: string;
      minimumMargin?: number;
      maxDistance?: number;
      riskTolerance?: 'low' | 'medium' | 'high';
    }
  ): Promise<ArbitrageOpportunity[]> {
    const coop = this.cooperativeProfiles.get(cooperativeId);
    if (!coop) {
      throw new Error('Cooperative not found');
    }

    let opportunities = this.arbitrageOpportunities.get(cooperativeId) || [];

    // Apply filters
    if (filters) {
      if (filters.product) {
        opportunities = opportunities.filter(opp => 
          opp.productName.toLowerCase().includes(filters.product!.toLowerCase())
        );
      }
      
      if (filters.minimumMargin) {
        opportunities = opportunities.filter(opp => 
          opp.marginPercent >= filters.minimumMargin!
        );
      }
      
      if (filters.maxDistance) {
        opportunities = opportunities.filter(opp => 
          opp.distance <= filters.maxDistance!
        );
      }
      
      if (filters.riskTolerance) {
        const maxRisk = filters.riskTolerance === 'low' ? 30 : 
                        filters.riskTolerance === 'medium' ? 60 : 100;
        opportunities = opportunities.filter(opp => opp.riskScore <= maxRisk);
      }
    }

    // Sort by total profit potential
    opportunities.sort((a, b) => b.totalProfitPotential - a.totalProfitPotential);

    // Audit log the arbitrage query
    await enterpriseAuditLogger.logDataAccess({
      organizationId,
      userId,
      dataType: 'arbitrage_opportunities',
      query: JSON.stringify(filters || {}),
      resultCount: opportunities.length,
      ipAddress: 'server',
      complianceRequired: true,
      details: {
        cooperativeName: coop.name,
        totalMembers: coop.totalMembers,
        opportunitiesFound: opportunities.length,
        avgProfitPotential: opportunities.length > 0 
          ? opportunities.reduce((sum, opp) => sum + opp.totalProfitPotential, 0) / opportunities.length 
          : 0
      }
    });

    return opportunities;
  }

  /**
   * Get cooperative profile
   */
  async getCooperativeProfile(cooperativeId: string): Promise<CooperativeProfile | null> {
    return this.cooperativeProfiles.get(cooperativeId) || null;
  }

  /**
   * Get all available cooperatives (for admin/system queries)
   */
  async getAvailableCooperatives(): Promise<CooperativeProfile[]> {
    return Array.from(this.cooperativeProfiles.values());
  }

  /**
   * Create price alert for cooperative
   */
  async createPriceAlert(
    cooperativeId: string,
    productName: string,
    alertConfig: {
      alertType: CooperativePriceAlert['alertType'];
      targetPrice?: number;
      minimumMargin?: number;
      maximumDistance?: number;
    },
    userId: string,
    organizationId: string
  ): Promise<CooperativePriceAlert> {
    const alertId = `alert_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
    
    const alert: CooperativePriceAlert = {
      id: alertId,
      cooperativeId,
      productName,
      ...alertConfig,
      triggeredAt: new Date().toISOString(),
      currentPrice: 0, // Will be filled when triggered
      targetMarket: 'TBD',
      recommendedAction: 'Monitor price movements',
      urgencyLevel: 'medium',
      notificationSent: false,
      membersNotified: 0,
      estimatedImpact: 'To be calculated when triggered'
    };

    const existingAlerts = this.priceAlerts.get(cooperativeId) || [];
    existingAlerts.push(alert);
    this.priceAlerts.set(cooperativeId, existingAlerts);

    // Audit log alert creation
    await enterpriseAuditLogger.logDataAccess({
      organizationId,
      userId,
      dataType: 'price_alert_created',
      query: JSON.stringify({ cooperativeId, productName, alertType: alertConfig.alertType }),
      resultCount: 1,
      ipAddress: 'server',
      complianceRequired: false,
      details: {
        alertId,
        alertType: alertConfig.alertType,
        productName,
        targetPrice: alertConfig.targetPrice
      }
    });

    return alert;
  }

  /**
   * Get active alerts for cooperative
   */
  async getActiveAlerts(cooperativeId: string): Promise<CooperativePriceAlert[]> {
    return this.priceAlerts.get(cooperativeId) || [];
  }
}

// Export singleton instance
export const priceDiscoveryService = PriceDiscoveryService.getInstance();