import type { Request, Response } from 'express';
import { z } from 'zod';
import type { IStorage } from '../storage';
import { GhanaPriceIntelligenceAuthority } from './dataInfrastructure';
import { EnterpriseSubscriptionService } from './subscriptionService';

/**
 * Ghana Price Intelligence Simple Analytics API
 * 
 * Core analytics: price changes, volatility, market spreads
 * Part of the winning product strategy for data authority platform
 */

// Analytics request schemas
const getAnalyticsSchema = z.object({
  marketId: z.string().optional(),
  commodityId: z.string().optional(),
  region: z.string().optional(),
  timeframe: z.enum(['24h', '7d', '30d', '90d']).default('24h'),
  limit: z.number().min(1).max(100).default(20)
});

// Analytics response interfaces
export interface PriceChangeAnalytics {
  marketId: string;
  marketName: string;
  commodityId: string;
  commodityName: string;
  currentPrice: number;
  priceChange24h: number;
  priceChangePercent24h: number;
  volatilityScore: number;
  marketSpread: number;
  tradingVolume: number;
  qualityTrend: 'improving' | 'stable' | 'declining';
  lastUpdated: string;
}

export interface MarketVolatilityAnalytics {
  region: string;
  averageVolatility: number;
  highVolatilityCommodities: Array<{
    commodityName: string;
    volatilityScore: number;
    priceRange: { min: number; max: number };
  }>;
  stableCommodities: Array<{
    commodityName: string;
    volatilityScore: number;
    averagePrice: number;
  }>;
}

export interface MarketSpreadAnalytics {
  commodityId: string;
  commodityName: string;
  spreadData: Array<{
    marketName: string;
    region: string;
    price: number;
    qualityScore: number;
  }>;
  highestPrice: number;
  lowestPrice: number;
  averagePrice: number;
  priceSpread: number;
  spreadPercentage: number;
}

export class GhanaPriceAnalyticsAPI {
  private subscriptionService: EnterpriseSubscriptionService;
  private dataAuthority: GhanaPriceIntelligenceAuthority;

  constructor(private storage: IStorage) {
    this.subscriptionService = new EnterpriseSubscriptionService(storage);
    this.dataAuthority = GhanaPriceIntelligenceAuthority.getInstance(storage);
    // Initialize data asynchronously
    this.dataAuthority.initialize().catch(err => console.error('Data authority initialization failed:', err));
  }

  /**
   * Middleware to validate API access and subscription tier
   */
  async validateApiAccess(req: Request, res: Response, endpoint: string): Promise<boolean> {
    // Development mode bypass for localhost and same-origin requests
    if (process.env.NODE_ENV === 'development') {
      const origin = req.get('origin') || req.get('referer');
      const host = req.get('host');
      const userAgent = req.get('user-agent') || '';
      
      // Allow same-origin requests in development
      if (!origin || origin.includes(host!) || userAgent.includes('Mozilla')) {
        console.log('🔓 Development mode: Analytics API access granted without key');
        // Mock subscription and apiKey for development
        (req as any).subscription = { id: 'dev-sub', tier: 'enterprise', organizationId: 'dev-org' };
        (req as any).apiKey = { id: 'dev-key' };
        return true;
      }
    }

    const apiKey = this.extractApiKey(req);
    if (!apiKey) {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'API key required. Get your enterprise key at /enterprise/api-keys'
      });
      return false;
    }

    const validation = await this.subscriptionService.validateApiAccess(apiKey, endpoint);
    if (!validation.isValid) {
      const statusCode = validation.errorCode === 'EXCEEDED_QUOTA' ? 429 : 401;
      res.status(statusCode).json({
        error: validation.errorCode,
        message: validation.errorMessage,
        ...(validation.remainingQuota && { quota: validation.remainingQuota })
      });
      return false;
    }

    // Attach subscription context to request
    (req as any).subscription = validation.subscription;
    (req as any).apiKey = validation.apiKey;
    
    return true;
  }

  /**
   * GET /api/pi/analytics/price-changes
   * Simple price change analytics - core value proposition
   */
  async getPriceChangeAnalytics(req: Request, res: Response) {
    const startTime = Date.now();
    
    try {
      // Validate API access - Premium/Enterprise feature
      const hasAccess = await this.validateApiAccess(req, res, '/api/pi/analytics/price-changes');
      if (!hasAccess) return;
      
      const params = getAnalyticsSchema.parse(req.query);
      const subscription = (req as any).subscription;

      // Get real market analytics from Ghana data authority
      const marketAnalytics = this.dataAuthority.getMarketAnalytics(params.marketId, params.commodityId);
      
      // Format for simple analytics API
      const response: PriceChangeAnalytics[] = marketAnalytics
        .slice(0, params.limit)
        .map(analytics => ({
          marketId: analytics.marketId,
          marketName: this.getMarketName(analytics.marketId),
          commodityId: analytics.commodityId,
          commodityName: this.getCommodityName(analytics.commodityId),
          currentPrice: analytics.currentPrice,
          priceChange24h: analytics.priceChange24h,
          priceChangePercent24h: Math.round(analytics.priceChangePercent24h * 100) / 100,
          volatilityScore: Math.round(analytics.volatilityScore * 10) / 10,
          marketSpread: Math.round(analytics.marketSpread * 100) / 100,
          tradingVolume: analytics.tradingVolume,
          qualityTrend: analytics.qualityTrend,
          lastUpdated: analytics.lastUpdated.toISOString()
        }));

      // Track API usage for billing (skip in dev mode)
      if (process.env.NODE_ENV !== 'development') {
        const responseTime = Date.now() - startTime;
        await this.subscriptionService.recordApiUsage(
          (req as any).apiKey.id,
          subscription.id,
          '/api/pi/analytics/price-changes',
          'GET',
          200,
          responseTime,
          response.length,
          req.ip,
          req.get('User-Agent')
        );
      }

      res.json({
        analytics: response,
        metadata: {
          timeframe: params.timeframe,
          totalResults: response.length,
          generatedAt: new Date().toISOString(),
          dataFreshness: '15 minutes'
        }
      });
      
    } catch (error) {
      console.error('Price change analytics API error:', error);
      res.status(400).json({ error: 'Invalid request parameters' });
    }
  }

  /**
   * GET /api/pi/analytics/volatility
   * Market volatility analytics - essential for risk assessment
   */
  async getVolatilityAnalytics(req: Request, res: Response) {
    const startTime = Date.now();
    
    try {
      // Validate API access - Professional/Enterprise feature
      const hasAccess = await this.validateApiAccess(req, res, '/api/pi/analytics/volatility');
      if (!hasAccess) return;
      
      const params = getAnalyticsSchema.parse(req.query);
      const subscription = (req as any).subscription;

      // Get market analytics grouped by region
      const allAnalytics = this.dataAuthority.getMarketAnalytics();
      const regionAnalytics = this.groupAnalyticsByRegion(allAnalytics);

      const response: MarketVolatilityAnalytics[] = regionAnalytics.map(regionData => ({
        region: regionData.region,
        averageVolatility: Math.round(regionData.averageVolatility * 10) / 10,
        highVolatilityCommodities: regionData.highVolatility.map(item => ({
          commodityName: this.getCommodityName(item.commodityId),
          volatilityScore: Math.round(item.volatilityScore * 10) / 10,
          priceRange: item.priceRange
        })),
        stableCommodities: regionData.stable.map(item => ({
          commodityName: this.getCommodityName(item.commodityId),
          volatilityScore: Math.round(item.volatilityScore * 10) / 10,
          averagePrice: Math.round(item.averagePrice * 100) / 100
        }))
      }));

      // Track API usage (skip in dev mode)
      if (process.env.NODE_ENV !== 'development') {
        const responseTime = Date.now() - startTime;
        await this.subscriptionService.recordApiUsage(
          (req as any).apiKey.id,
          subscription.id,
          '/api/pi/analytics/volatility',
          'GET',
          200,
          responseTime,
          response.length,
          req.ip,
          req.get('User-Agent')
        );
      }

      res.json({
        volatilityAnalytics: response,
        metadata: {
          timeframe: params.timeframe,
          analysisDate: new Date().toISOString(),
          dataSource: 'Ghana Price Intelligence Authority'
        }
      });
      
    } catch (error) {
      console.error('Volatility analytics API error:', error);
      res.status(400).json({ error: 'Invalid request parameters' });
    }
  }

  /**
   * GET /api/pi/analytics/market-spreads
   * Market spread analysis - critical for arbitrage opportunities
   */
  async getMarketSpreadAnalytics(req: Request, res: Response) {
    const startTime = Date.now();
    
    try {
      // Validate API access - Professional/Enterprise feature
      const hasAccess = await this.validateApiAccess(req, res, '/api/pi/analytics/market-spreads');
      if (!hasAccess) return;
      
      const params = getAnalyticsSchema.parse(req.query);
      const subscription = (req as any).subscription;

      // Get live price feed and calculate spreads
      const liveFeed = this.dataAuthority.getLivePriceFeed();
      const spreadAnalytics = this.calculateMarketSpreads(liveFeed, params.commodityId);

      const response: MarketSpreadAnalytics[] = spreadAnalytics
        .slice(0, params.limit)
        .map(spread => ({
          commodityId: spread.commodityId,
          commodityName: this.getCommodityName(spread.commodityId),
          spreadData: spread.marketData.map(market => ({
            marketName: market.marketName,
            region: market.region,
            price: Math.round(market.price * 100) / 100,
            qualityScore: market.qualityScore
          })),
          highestPrice: Math.round(spread.highestPrice * 100) / 100,
          lowestPrice: Math.round(spread.lowestPrice * 100) / 100,
          averagePrice: Math.round(spread.averagePrice * 100) / 100,
          priceSpread: Math.round(spread.priceSpread * 100) / 100,
          spreadPercentage: Math.round(spread.spreadPercentage * 100) / 100
        }));

      // Track API usage (skip in dev mode)
      if (process.env.NODE_ENV !== 'development') {
        const responseTime = Date.now() - startTime;
        await this.subscriptionService.recordApiUsage(
          (req as any).apiKey.id,
          subscription.id,
          '/api/pi/analytics/market-spreads',
          'GET',
          200,
          responseTime,
          response.length,
          req.ip,
          req.get('User-Agent')
        );
      }

      res.json({
        marketSpreads: response,
        metadata: {
          timeframe: params.timeframe,
          totalCommodities: response.length,
          calculatedAt: new Date().toISOString(),
          methodology: 'Price spread calculated across active Ghana markets'
        }
      });
      
    } catch (error) {
      console.error('Market spreads analytics API error:', error);
      res.status(400).json({ error: 'Invalid request parameters' });
    }
  }

  // Private helper methods

  private extractApiKey(req: Request): string | null {
    // Check Authorization header: "Bearer ek_live_..."
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      return authHeader.substring(7);
    }
    
    // Check X-API-Key header
    const apiKeyHeader = req.headers['x-api-key'];
    if (typeof apiKeyHeader === 'string') {
      return apiKeyHeader;
    }
    
    return null;
  }

  private getMarketName(marketId: string): string {
    const marketNames: { [key: string]: string } = {
      'makola': 'Makola Market',
      'kaneshie': 'Kaneshie Market',
      'kejetia': 'Kejetia Market',
      'tamale_central': 'Tamale Central Market',
      'takoradi': 'Takoradi Market Circle'
    };
    return marketNames[marketId] || `Market ${marketId}`;
  }

  private getCommodityName(commodityId: string): string {
    const commodityNames: { [key: string]: string } = {
      'rice_local': 'Local Rice',
      'rice_imported': 'Imported Rice',
      'maize': 'Maize/Corn',
      'tomatoes': 'Tomatoes',
      'onions': 'Onions',
      'cassava': 'Cassava',
      'yam': 'Yam'
    };
    return commodityNames[commodityId] || `Commodity ${commodityId}`;
  }

  private groupAnalyticsByRegion(analytics: any[]): any[] {
    const regionGroups = new Map<string, any[]>();
    
    // Group by region (would get from market data in real implementation)
    const regions = ['Greater Accra', 'Ashanti', 'Northern', 'Western', 'Eastern'];
    
    return regions.map(region => {
      const regionAnalytics = analytics.filter(() => Math.random() < 0.7); // Mock filtering
      const avgVolatility = regionAnalytics.reduce((sum, a) => sum + a.volatilityScore, 0) / Math.max(regionAnalytics.length, 1);
      
      return {
        region,
        averageVolatility: avgVolatility,
        highVolatility: regionAnalytics
          .filter(a => a.volatilityScore > 60)
          .slice(0, 3)
          .map(a => ({
            commodityId: a.commodityId,
            volatilityScore: a.volatilityScore,
            priceRange: { min: a.currentPrice * 0.8, max: a.currentPrice * 1.3 }
          })),
        stable: regionAnalytics
          .filter(a => a.volatilityScore <= 30)
          .slice(0, 3)
          .map(a => ({
            commodityId: a.commodityId,
            volatilityScore: a.volatilityScore,
            averagePrice: a.currentPrice
          }))
      };
    });
  }

  private calculateMarketSpreads(observations: any[], commodityFilter?: string): any[] {
    const commodityGroups = new Map<string, any[]>();
    
    // Group observations by commodity
    observations.forEach(obs => {
      if (commodityFilter && obs.commodityId !== commodityFilter) return;
      
      if (!commodityGroups.has(obs.commodityId)) {
        commodityGroups.set(obs.commodityId, []);
      }
      commodityGroups.get(obs.commodityId)!.push(obs);
    });

    const spreads = [];
    for (const [commodityId, commodityObs] of commodityGroups.entries()) {
      if (commodityObs.length < 2) continue; // Need at least 2 markets for spread
      
      const prices = commodityObs.map(obs => obs.price);
      const highestPrice = Math.max(...prices);
      const lowestPrice = Math.min(...prices);
      const averagePrice = prices.reduce((sum, p) => sum + p, 0) / prices.length;
      const priceSpread = highestPrice - lowestPrice;
      const spreadPercentage = (priceSpread / averagePrice) * 100;

      spreads.push({
        commodityId,
        marketData: commodityObs.map(obs => ({
          marketName: obs.marketName,
          region: obs.region,
          price: obs.price,
          qualityScore: obs.qualityScore
        })),
        highestPrice,
        lowestPrice,
        averagePrice,
        priceSpread,
        spreadPercentage
      });
    }

    return spreads.sort((a, b) => b.spreadPercentage - a.spreadPercentage);
  }
}