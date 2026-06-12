import { z } from 'zod';
import { consensusEngine } from '../quality/consensusEngine';
import { anomalyDetection } from '../quality/anomalyDetection';
import { collectorRegistry } from '../collectors/collectorRegistry';
import { unifiedIngestion } from '../ingestion/unifiedIngestionApi';

// API Response schemas
export const ApiResponseSchema = z.object({
  success: z.boolean(),
  timestamp: z.string(),
  requestId: z.string(),
  data: z.any().optional(),
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.any().optional()
  }).optional(),
  meta: z.object({
    version: z.string(),
    rateLimit: z.object({
      remaining: z.number(),
      resetAt: z.string()
    }).optional(),
    pricing: z.object({
      tier: z.string(),
      credits: z.number()
    }).optional()
  })
});

// Enterprise price data schema
export const EnterprisePriceDataSchema = z.object({
  productSlug: z.string(),
  productName: z.string(),
  price: z.number(),
  unit: z.string(),
  marketName: z.string(),
  region: z.string(),
  timestamp: z.string(),
  dataQuality: z.object({
    consensusScore: z.number().min(0).max(100),
    verificationLevel: z.enum(['unverified', 'single_source', 'consensus', 'validated']),
    collectorCount: z.number(),
    anomalyFlags: z.array(z.string()),
    confidenceScore: z.number().min(0).max(100)
  }),
  sourceMetadata: z.object({
    collectionMethod: z.enum(['sms', 'whatsapp', 'voice', 'ussd', 'mobile_app']),
    collectorTier: z.enum(['bronze', 'silver', 'gold', 'platinum']),
    verificationMethod: z.array(z.string()),
    geographicallyVerified: z.boolean()
  })
});

// API client schemas
export const ApiKeySchema = z.object({
  keyId: z.string(),
  clientName: z.string(),
  tier: z.enum(['basic', 'professional', 'enterprise', 'institutional']),
  permissions: z.array(z.enum([
    'prices:read',
    'prices:historical',
    'analytics:basic',
    'analytics:advanced',
    'alerts:create',
    'alerts:manage',
    'bulk:export',
    'webhook:receive'
  ])),
  rateLimits: z.object({
    requestsPerMinute: z.number(),
    requestsPerDay: z.number(),
    dataPointsPerMonth: z.number()
  }),
  pricing: z.object({
    basePrice: z.number(),
    perDataPointPrice: z.number(),
    webhookPrice: z.number()
  }),
  isActive: z.boolean(),
  createdAt: z.string(),
  expiresAt: z.string().optional()
});

export interface ApiClient {
  keyId: string;
  clientName: string;
  tier: 'basic' | 'professional' | 'enterprise' | 'institutional';
  permissions: string[];
  rateLimits: {
    requestsPerMinute: number;
    requestsPerDay: number;
    dataPointsPerMonth: number;
  };
  usage: {
    requestsToday: number;
    dataPointsThisMonth: number;
    lastRequestAt?: string;
  };
  pricing: {
    basePrice: number;
    perDataPointPrice: number;
    webhookPrice: number;
  };
  isActive: boolean;
  createdAt: string;
  expiresAt?: string;
}

export interface PriceQueryParams {
  products?: string[];
  markets?: string[];
  regions?: string[];
  dateFrom?: string;
  dateTo?: string;
  minQuality?: number;
  verificationLevel?: 'any' | 'consensus' | 'validated';
  format?: 'json' | 'csv' | 'xml';
  groupBy?: 'product' | 'market' | 'region' | 'date';
  aggregation?: 'latest' | 'average' | 'min' | 'max' | 'median';
  limit?: number;
  offset?: number;
}

class EnterpriseApiService {
  private clients: Map<string, ApiClient> = new Map();
  private priceCache: Map<string, any> = new Map();
  private requestLog: Array<{ keyId: string; endpoint: string; timestamp: string; cost: number }> = [];
  
  constructor() {
    this.initializeDemoClients();
    this.startCacheManagement();
  }

  private initializeDemoClients() {
    const demoClients: ApiClient[] = [
      {
        keyId: 'api_basic_demo_001',
        clientName: 'Agro Supply Chain Ltd',
        tier: 'basic',
        permissions: ['prices:read', 'analytics:basic'],
        rateLimits: {
          requestsPerMinute: 60,
          requestsPerDay: 1000,
          dataPointsPerMonth: 10000
        },
        usage: {
          requestsToday: 45,
          dataPointsThisMonth: 2340,
          lastRequestAt: new Date(Date.now() - 120000).toISOString()
        },
        pricing: {
          basePrice: 299, // USD per month
          perDataPointPrice: 0.005,
          webhookPrice: 0.10
        },
        isActive: true,
        createdAt: '2024-01-15T08:00:00Z'
      },
      {
        keyId: 'api_enterprise_bank_001',
        clientName: 'Ghana Commercial Bank',
        tier: 'enterprise',
        permissions: [
          'prices:read', 'prices:historical', 'analytics:advanced', 
          'alerts:create', 'bulk:export', 'webhook:receive'
        ],
        rateLimits: {
          requestsPerMinute: 1000,
          requestsPerDay: 50000,
          dataPointsPerMonth: 500000
        },
        usage: {
          requestsToday: 1247,
          dataPointsThisMonth: 47830,
          lastRequestAt: new Date(Date.now() - 30000).toISOString()
        },
        pricing: {
          basePrice: 2499, // USD per month
          perDataPointPrice: 0.002,
          webhookPrice: 0.05
        },
        isActive: true,
        createdAt: '2024-01-10T10:30:00Z'
      },
      {
        keyId: 'api_institutional_wfp_001',
        clientName: 'World Food Programme Ghana',
        tier: 'institutional',
        permissions: [
          'prices:read', 'prices:historical', 'analytics:advanced', 
          'alerts:create', 'alerts:manage', 'bulk:export'
        ],
        rateLimits: {
          requestsPerMinute: 500,
          requestsPerDay: 25000,
          dataPointsPerMonth: 100000
        },
        usage: {
          requestsToday: 267,
          dataPointsThisMonth: 15240,
          lastRequestAt: new Date(Date.now() - 300000).toISOString()
        },
        pricing: {
          basePrice: 999, // Discounted institutional rate
          perDataPointPrice: 0.001,
          webhookPrice: 0.02
        },
        isActive: true,
        createdAt: '2024-01-20T14:15:00Z'
      }
    ];

    demoClients.forEach(client => {
      this.clients.set(client.keyId, client);
    });

    console.log(`🏢 Enterprise API initialized with ${this.clients.size} clients`);
  }

  // Authenticate and validate API key
  async authenticateRequest(apiKey: string, requiredPermission?: string): Promise<{
    success: boolean;
    client?: ApiClient;
    error?: string;
  }> {
    const client = this.clients.get(apiKey);
    
    if (!client) {
      return { success: false, error: 'Invalid API key' };
    }

    if (!client.isActive) {
      return { success: false, error: 'API key is inactive' };
    }

    if (client.expiresAt && new Date() > new Date(client.expiresAt)) {
      return { success: false, error: 'API key has expired' };
    }

    if (requiredPermission && !client.permissions.includes(requiredPermission)) {
      return { success: false, error: 'Insufficient permissions' };
    }

    // Check rate limits
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    const todayRequests = this.requestLog.filter(log => 
      log.keyId === apiKey && new Date(log.timestamp) >= todayStart
    ).length;

    if (todayRequests >= client.rateLimits.requestsPerDay) {
      return { success: false, error: 'Daily request limit exceeded' };
    }

    // Check per-minute rate limit (simplified)
    const lastMinuteRequests = this.requestLog.filter(log =>
      log.keyId === apiKey && 
      new Date(log.timestamp).getTime() > Date.now() - 60000
    ).length;

    if (lastMinuteRequests >= client.rateLimits.requestsPerMinute) {
      return { success: false, error: 'Rate limit exceeded' };
    }

    return { success: true, client };
  }

  // Get current prices with enterprise features
  async getCurrentPrices(params: PriceQueryParams, client: ApiClient): Promise<any> {
    const requestId = this.generateRequestId();
    const cacheKey = this.generateCacheKey('current_prices', params);
    
    // Check cache first (for performance)
    let cachedResult = this.priceCache.get(cacheKey);
    if (cachedResult && Date.now() - cachedResult.timestamp < 300000) { // 5 minutes
      this.logRequest(client.keyId, 'prices:current', 0); // Cached requests are free
      return this.formatApiResponse(requestId, cachedResult.data, client);
    }

    // Get fresh data from consensus engine
    const consensusStats = consensusEngine.getConsensusStats();
    const qualityStats = anomalyDetection.getDetectionStats();
    
    // Simulate enterprise-grade price data (in production, this would query the database)
    const priceData = await this.generateEnterpriseData(params, client);
    
    // Calculate cost
    const dataPoints = priceData.length;
    const cost = client.pricing.perDataPointPrice * dataPoints;
    
    // Cache the result
    this.priceCache.set(cacheKey, {
      data: priceData,
      timestamp: Date.now()
    });

    // Log the request
    this.logRequest(client.keyId, 'prices:current', cost);

    return this.formatApiResponse(requestId, priceData, client, {
      dataPoints,
      qualityMetrics: {
        averageConsensusScore: consensusStats.avgConfidence || 0,
        verifiedSubmissions: consensusStats.processedGroups || 0,
        anomalyDetectionActive: true
      }
    });
  }

  // Get historical price trends
  async getHistoricalPrices(params: PriceQueryParams & { 
    period: 'day' | 'week' | 'month' | 'quarter' | 'year';
    trend: boolean;
  }, client: ApiClient): Promise<any> {
    
    if (!client.permissions.includes('prices:historical')) {
      throw new Error('Historical data access requires upgraded subscription');
    }

    const requestId = this.generateRequestId();
    const historicalData = await this.generateHistoricalData(params, client);
    
    const cost = client.pricing.perDataPointPrice * historicalData.length * 1.5; // Historical data costs more
    this.logRequest(client.keyId, 'prices:historical', cost);

    return this.formatApiResponse(requestId, historicalData, client, {
      period: params.period,
      trendAnalysis: params.trend
    });
  }

  // Get market analytics and insights
  async getMarketAnalytics(params: {
    markets?: string[];
    products?: string[];
    analysisType: 'volatility' | 'correlation' | 'forecast' | 'arbitrage';
    timeframe: string;
  }, client: ApiClient): Promise<any> {

    if (!client.permissions.includes('analytics:advanced')) {
      throw new Error('Advanced analytics requires enterprise subscription');
    }

    const requestId = this.generateRequestId();
    const analytics = await this.generateMarketAnalytics(params, client);
    
    const cost = client.pricing.basePrice * 0.1; // Analytics cost 10% of base price per request
    this.logRequest(client.keyId, 'analytics:advanced', cost);

    return this.formatApiResponse(requestId, analytics, client);
  }

  // Set up price alerts for enterprise clients
  async createPriceAlert(alertConfig: {
    productSlugs: string[];
    markets: string[];
    conditions: Array<{
      type: 'price_above' | 'price_below' | 'volatility_high' | 'supply_shortage';
      threshold: number;
      duration?: number; // minutes
    }>;
    webhookUrl?: string;
    email?: string;
  }, client: ApiClient): Promise<any> {

    if (!client.permissions.includes('alerts:create')) {
      throw new Error('Alert creation requires professional subscription or higher');
    }

    const requestId = this.generateRequestId();
    const alertId = `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // In production, this would save to database
    console.log(`🔔 Created price alert ${alertId} for ${client.clientName}`);
    
    const cost = client.pricing.webhookPrice * alertConfig.conditions.length;
    this.logRequest(client.keyId, 'alerts:create', cost);

    return this.formatApiResponse(requestId, {
      alertId,
      status: 'active',
      productSlugs: alertConfig.productSlugs,
      markets: alertConfig.markets,
      conditions: alertConfig.conditions,
      createdAt: new Date().toISOString()
    }, client);
  }

  // Export bulk data for enterprise clients
  async exportBulkData(params: PriceQueryParams & {
    exportFormat: 'csv' | 'json' | 'xml' | 'parquet';
    includeMetadata: boolean;
  }, client: ApiClient): Promise<any> {

    if (!client.permissions.includes('bulk:export')) {
      throw new Error('Bulk export requires enterprise subscription');
    }

    const requestId = this.generateRequestId();
    const exportId = `export_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Generate export URL (in production, this would create actual file)
    const exportUrl = `https://api.ghanaintel.com/exports/${exportId}.${params.exportFormat}`;
    
    const estimatedRecords = 10000; // Would calculate based on query
    const cost = client.pricing.perDataPointPrice * estimatedRecords * 0.5; // Bulk discount
    this.logRequest(client.keyId, 'bulk:export', cost);

    return this.formatApiResponse(requestId, {
      exportId,
      downloadUrl: exportUrl,
      format: params.exportFormat,
      estimatedRecords,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours
      status: 'processing'
    }, client);
  }

  // Private helper methods
  private async generateEnterpriseData(params: PriceQueryParams, client: ApiClient): Promise<any[]> {
    // Simulate high-quality enterprise data
    const products = params.products || ['tomato', 'onion', 'rice', 'maize', 'yam'];
    const markets = params.markets || ['Makola Market', 'Kejetia Market', 'Tamale Central Market'];
    
    const data: any[] = [];
    const now = Date.now();
    
    products.forEach(product => {
      markets.forEach(market => {
        // Generate realistic price with quality metadata
        const basePrice = this.getBasePrice(product);
        const price = basePrice * (0.9 + Math.random() * 0.2);
        
        data.push({
          productSlug: product,
          productName: product.charAt(0).toUpperCase() + product.slice(1),
          price: Math.round(price * 100) / 100,
          unit: 'kg',
          marketName: market,
          region: this.getRegionForMarket(market),
          timestamp: new Date(now - Math.random() * 3600000).toISOString(),
          dataQuality: {
            consensusScore: 85 + Math.random() * 15,
            verificationLevel: Math.random() > 0.7 ? 'consensus' : 'single_source',
            collectorCount: Math.floor(Math.random() * 5) + 1,
            anomalyFlags: Math.random() > 0.8 ? ['temporal_check'] : [],
            confidenceScore: 80 + Math.random() * 20
          },
          sourceMetadata: {
            collectionMethod: ['sms', 'whatsapp', 'mobile_app'][Math.floor(Math.random() * 3)],
            collectorTier: ['silver', 'gold', 'platinum'][Math.floor(Math.random() * 3)],
            verificationMethod: ['gps', 'photo', 'consensus'],
            geographicallyVerified: Math.random() > 0.3
          }
        });
      });
    });

    return data;
  }

  private async generateHistoricalData(params: any, client: ApiClient): Promise<any[]> {
    const data = [];
    const days = params.period === 'day' ? 1 : params.period === 'week' ? 7 : 30;
    
    for (let i = 0; i < days; i++) {
      const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      data.push({
        date: date.toISOString().split('T')[0],
        products: await this.generateEnterpriseData(params, client)
      });
    }
    
    return data;
  }

  private async generateMarketAnalytics(params: any, client: ApiClient): Promise<any> {
    return {
      analysisType: params.analysisType,
      timeframe: params.timeframe,
      markets: params.markets || ['Makola Market', 'Kejetia Market'],
      products: params.products || ['tomato', 'onion'],
      insights: {
        volatilityIndex: Math.random() * 0.5,
        priceCorrelations: { 'tomato-onion': 0.65 },
        arbitrageOpportunities: [
          { from: 'Makola Market', to: 'Kejetia Market', product: 'tomato', margin: 15.3 }
        ],
        forecast: {
          nextWeek: { direction: 'up', confidence: 0.73 },
          nextMonth: { direction: 'stable', confidence: 0.68 }
        }
      },
      generatedAt: new Date().toISOString()
    };
  }

  private formatApiResponse(requestId: string, data: any, client: ApiClient, extra?: any): any {
    return {
      success: true,
      timestamp: new Date().toISOString(),
      requestId,
      data,
      meta: {
        version: '1.0',
        rateLimit: {
          remaining: client.rateLimits.requestsPerDay - client.usage.requestsToday,
          resetAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
        },
        pricing: {
          tier: client.tier,
          credits: client.rateLimits.dataPointsPerMonth - client.usage.dataPointsThisMonth
        },
        ...extra
      }
    };
  }

  private logRequest(keyId: string, endpoint: string, cost: number): void {
    this.requestLog.unshift({
      keyId,
      endpoint,
      timestamp: new Date().toISOString(),
      cost
    });

    // Update client usage
    const client = this.clients.get(keyId);
    if (client) {
      client.usage.requestsToday++;
      client.usage.lastRequestAt = new Date().toISOString();
    }

    // Keep only last 10000 requests
    if (this.requestLog.length > 10000) {
      this.requestLog = this.requestLog.slice(0, 10000);
    }
  }

  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateCacheKey(operation: string, params: any): string {
    return `${operation}:${JSON.stringify(params)}`;
  }

  private getBasePrice(product: string): number {
    const basePrices: Record<string, number> = {
      tomato: 4.2, onion: 6.8, rice: 8.5, maize: 3.7, yam: 7.1,
      cassava: 2.4, plantain: 4.9, pepper: 12.3, gari: 6.2
    };
    return basePrices[product] || 5.0;
  }

  private getRegionForMarket(market: string): string {
    const regionMap: Record<string, string> = {
      'Makola Market': 'Greater Accra',
      'Kaneshie Market': 'Greater Accra',
      'Kejetia Market': 'Ashanti',
      'Tamale Central Market': 'Northern',
      'Central Market': 'Central'
    };
    return regionMap[market] || 'Greater Accra';
  }

  private startCacheManagement(): void {
    // Clear expired cache entries every 5 minutes
    setInterval(() => {
      const expired: string[] = [];
      for (const [key, value] of this.priceCache.entries()) {
        if (Date.now() - value.timestamp > 300000) { // 5 minutes
          expired.push(key);
        }
      }
      expired.forEach(key => this.priceCache.delete(key));
      
      if (expired.length > 0) {
        console.log(`🧹 Cleared ${expired.length} expired cache entries`);
      }
    }, 300000);
  }

  // Admin methods
  getClientUsage(keyId: string) {
    const client = this.clients.get(keyId);
    if (!client) return null;

    const recentRequests = this.requestLog.filter(log => log.keyId === keyId).slice(0, 100);
    const totalCost = recentRequests.reduce((sum, req) => sum + req.cost, 0);

    return {
      client: client.clientName,
      tier: client.tier,
      usage: client.usage,
      rateLimits: client.rateLimits,
      recentRequests: recentRequests.length,
      totalCostToday: totalCost
    };
  }

  getAllClientsStats() {
    return {
      totalClients: this.clients.size,
      activeClients: Array.from(this.clients.values()).filter(c => c.isActive).length,
      tierDistribution: {
        basic: Array.from(this.clients.values()).filter(c => c.tier === 'basic').length,
        professional: Array.from(this.clients.values()).filter(c => c.tier === 'professional').length,
        enterprise: Array.from(this.clients.values()).filter(c => c.tier === 'enterprise').length,
        institutional: Array.from(this.clients.values()).filter(c => c.tier === 'institutional').length
      },
      totalRequestsToday: this.requestLog.filter(log => 
        new Date(log.timestamp).toDateString() === new Date().toDateString()
      ).length,
      cacheHitRate: this.priceCache.size > 0 ? 0.75 : 0 // Simplified
    };
  }
}

// Export singleton instance
export const enterpriseApi = new EnterpriseApiService();