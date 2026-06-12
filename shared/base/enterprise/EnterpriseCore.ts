// Enterprise Core - B2B2C platform for financial institutions and enterprise partners
export interface EnterpriseConfig {
  // API Management
  enableApiAccess: boolean;
  apiTiers: ('basic' | 'premium' | 'enterprise')[];
  apiRateLimits: Record<string, { requests: number; window: number }>;
  enableWebhooks: boolean;
  
  // Data Access
  enableAggregatedInsights: boolean;
  enableRealTimeData: boolean;
  enableHistoricalData: boolean;
  dataRetentionDays: number;
  
  // Credit & Risk
  enableCreditInsights: boolean;
  enableRiskScoring: boolean;
  enablePortfolioAnalytics: boolean;
  enableFraudDetection: boolean;
  
  // Market Intelligence
  enableMarketData: boolean;
  enablePriceAnalytics: boolean;
  enableSupplyChainInsights: boolean;
  enableDemandForecasting: boolean;
  
  // Customer Analytics
  enableCustomerSegmentation: boolean;
  enableBehaviorAnalysis: boolean;
  enableLifetimeValue: boolean;
  enableChurnPrediction: boolean;
  
  // Merchant Analytics
  enableMerchantInsights: boolean;
  enablePerformanceMetrics: boolean;
  enableGrowthAnalytics: boolean;
  enableCompetitiveIntel: boolean;
  
  // White-label Features
  enableWhiteLabeling: boolean;
  enableCustomBranding: boolean;
  enableCustomDomains: boolean;
  enableCustomWorkflows: boolean;
  
  // Compliance & Security
  enableAuditLogs: boolean;
  enableDataGovernance: boolean;
  enablePrivacyControls: boolean;
  requirePIIEncryption: boolean;
  
  // Ghana-specific Features
  enableGhanaBankingIntegration: boolean;
  enableBankOfGhanaCompliance: boolean;
  enableMobileMoneyInsights: boolean;
  enableRegionalAnalytics: boolean;
}

export interface ApiKey {
  id: string;
  enterpriseId: string;
  name: string;
  key: string; // Hashed in real implementation
  tier: 'basic' | 'premium' | 'enterprise';
  permissions: string[];
  rateLimits: {
    requests: number;
    window: number; // seconds
    current: number;
    resetAt: Date;
  };
  usage: {
    totalRequests: number;
    currentPeriodRequests: number;
    lastUsed: Date;
  };
  isActive: boolean;
  expiresAt?: Date;
  createdAt: Date;
}

export interface EnterpriseClient {
  id: string;
  name: string;
  type: 'bank' | 'fintech' | 'mfi' | 'insurance' | 'telco' | 'government' | 'research';
  contactInfo: {
    primaryContact: string;
    email: string;
    phone: string;
    address: string;
  };
  
  // Contract Details
  contract: {
    tier: 'basic' | 'premium' | 'enterprise';
    startDate: Date;
    endDate: Date;
    monthlyFee: number;
    dataAccessLevel: 'basic' | 'advanced' | 'full';
    apiQuota: number;
  };
  
  // Configuration
  config: EnterpriseConfig;
  customization: {
    branding?: {
      logo: string;
      colors: Record<string, string>;
      domain?: string;
    };
    workflows?: string[];
    integrations?: string[];
  };
  
  // Status
  status: 'active' | 'suspended' | 'pending' | 'expired';
  lastActive: Date;
  createdAt: Date;
}

export interface CreditInsight {
  userId: string;
  merchantId?: string;
  score: number;
  riskLevel: 'low' | 'medium' | 'high' | 'very_high';
  factors: {
    paymentHistory: number;
    transactionVolume: number;
    socialEngagement: number;
    marketActivity: number;
    networkTrust: number;
    financialStability: number;
  };
  
  // Predictions
  predictions: {
    defaultProbability: number;
    creditLimit: number;
    nextPaymentDate: Date;
    lifetimeValue: number;
  };
  
  // Context
  context: {
    location: string;
    primaryIncome: string;
    marketActivity: 'high' | 'medium' | 'low';
    seasonalPatterns: Record<string, number>;
  };
  
  // Metadata
  confidenceLevel: number;
  dataPoints: number;
  lastUpdated: Date;
  nextUpdate: Date;
}

export interface MarketInsight {
  region: string;
  category: string;
  
  // Price Intelligence
  priceData: {
    current: number;
    trend: 'increasing' | 'decreasing' | 'stable';
    volatility: number;
    seasonalIndex: number;
    marketPrediction: {
      nextWeek: number;
      nextMonth: number;
      confidence: number;
    };
  };
  
  // Supply & Demand
  supplyDemand: {
    supplyLevel: 'high' | 'medium' | 'low';
    demandLevel: 'high' | 'medium' | 'low';
    imbalanceScore: number; // -100 to 100
    nextShortageRisk: number;
  };
  
  // Market Dynamics
  dynamics: {
    competitionLevel: number;
    marketSize: number;
    growthRate: number;
    seasonalityStrength: number;
    priceElasticity: number;
  };
  
  // Participant Data
  participants: {
    totalSellers: number;
    activeBuyers: number;
    transactionVolume: number;
    averageOrderValue: number;
    topSellerShare: number;
  };
  
  generatedAt: Date;
}

export interface CustomerSegment {
  id: string;
  name: string;
  description: string;
  
  // Demographics
  demographics: {
    ageRange: [number, number];
    location: string[];
    incomeLevel: 'low' | 'medium' | 'high';
    gender?: 'male' | 'female' | 'mixed';
    occupation?: string[];
  };
  
  // Behavior
  behavior: {
    transactionFrequency: 'high' | 'medium' | 'low';
    averageOrderValue: number;
    preferredCategories: string[];
    paymentMethods: string[];
    channelPreference: string[];
  };
  
  // Financial Profile
  financial: {
    creditScore: number;
    riskLevel: 'low' | 'medium' | 'high';
    lifetimeValue: number;
    churnProbability: number;
    growthPotential: number;
  };
  
  // Size & Value
  metrics: {
    totalUsers: number;
    activeUsers: number;
    monthlyRevenue: number;
    retentionRate: number;
    conversionRate: number;
  };
  
  lastUpdated: Date;
}

export interface EnterpriseAnalytics {
  // Overall Metrics
  overview: {
    totalUsers: number;
    activeUsers: number;
    totalMerchants: number;
    activeMerchants: number;
    transactionVolume: number;
    revenueGenerated: number;
  };
  
  // Growth Metrics
  growth: {
    userGrowth: number;
    merchantGrowth: number;
    transactionGrowth: number;
    revenueGrowth: number;
  };
  
  // Market Health
  marketHealth: {
    liquidityIndex: number;
    diversityIndex: number;
    competitionIndex: number;
    innovationIndex: number;
  };
  
  // Risk Metrics
  risk: {
    defaultRate: number;
    fraudRate: number;
    averageCreditScore: number;
    riskDistribution: Record<string, number>;
  };
  
  period: { start: Date; end: Date };
  generatedAt: Date;
}

export interface EnterpriseState {
  clients: Map<string, EnterpriseClient>;
  apiKeys: Map<string, ApiKey>;
  creditInsights: Map<string, CreditInsight>;
  marketInsights: Map<string, MarketInsight>;
  customerSegments: CustomerSegment[];
  analytics: Map<string, EnterpriseAnalytics>; // clientId -> analytics
  
  // API Usage Tracking
  apiUsage: Map<string, {
    requests: number;
    lastReset: Date;
    errors: number;
  }>;
  
  // Webhook Management
  webhooks: Map<string, {
    url: string;
    events: string[];
    secret: string;
    isActive: boolean;
  }>;
}

export class EnterpriseCore {
  private config: EnterpriseConfig;
  private state: EnterpriseState = {
    clients: new Map(),
    apiKeys: new Map(),
    creditInsights: new Map(),
    marketInsights: new Map(),
    customerSegments: [],
    analytics: new Map(),
    apiUsage: new Map(),
    webhooks: new Map()
  };

  constructor(config: EnterpriseConfig) {
    this.config = config;
  }

  // Client Management
  async createEnterpriseClient(clientData: {
    name: string;
    type: EnterpriseClient['type'];
    contactInfo: EnterpriseClient['contactInfo'];
    contractTier: 'basic' | 'premium' | 'enterprise';
    contractDuration: number; // months
  }): Promise<{ success: boolean; clientId?: string; errors: string[] }> {
    const errors: string[] = [];

    // Validation
    if (!clientData.name || clientData.name.trim().length < 2) {
      errors.push('Client name is required');
    }

    if (!clientData.contactInfo.email || !this.isValidEmail(clientData.contactInfo.email)) {
      errors.push('Valid email is required');
    }

    if (errors.length > 0) {
      return { success: false, errors };
    }

    const client: EnterpriseClient = {
      id: this.generateClientId(),
      name: clientData.name,
      type: clientData.type,
      contactInfo: clientData.contactInfo,
      contract: {
        tier: clientData.contractTier,
        startDate: new Date(),
        endDate: new Date(Date.now() + clientData.contractDuration * 30 * 24 * 60 * 60 * 1000),
        monthlyFee: this.getMonthlyFee(clientData.contractTier),
        dataAccessLevel: this.getDataAccessLevel(clientData.contractTier),
        apiQuota: this.getApiQuota(clientData.contractTier)
      },
      config: this.getDefaultConfig(clientData.contractTier),
      customization: {},
      status: 'pending',
      lastActive: new Date(),
      createdAt: new Date()
    };

    this.state.clients.set(client.id, client);
    
    // Create initial API key
    const apiKeyResult = await this.createApiKey(client.id, 'Primary API Key', client.contract.tier);
    
    return { 
      success: true, 
      clientId: client.id, 
      errors: apiKeyResult.success ? [] : apiKeyResult.errors 
    };
  }

  async createApiKey(enterpriseId: string, name: string, tier: 'basic' | 'premium' | 'enterprise'): Promise<{ success: boolean; apiKey?: ApiKey; errors: string[] }> {
    const errors: string[] = [];
    
    if (!this.config.enableApiAccess) {
      errors.push('API access not enabled');
      return { success: false, errors };
    }

    const client = this.state.clients.get(enterpriseId);
    if (!client) {
      errors.push('Enterprise client not found');
      return { success: false, errors };
    }

    const apiKey: ApiKey = {
      id: this.generateApiKeyId(),
      enterpriseId,
      name,
      key: this.generateSecureKey(),
      tier,
      permissions: this.getPermissionsForTier(tier),
      rateLimits: {
        requests: this.config.apiRateLimits[tier]?.requests || 1000,
        window: this.config.apiRateLimits[tier]?.window || 3600,
        current: 0,
        resetAt: new Date(Date.now() + (this.config.apiRateLimits[tier]?.window || 3600) * 1000)
      },
      usage: {
        totalRequests: 0,
        currentPeriodRequests: 0,
        lastUsed: new Date()
      },
      isActive: true,
      createdAt: new Date()
    };

    this.state.apiKeys.set(apiKey.id, apiKey);
    this.state.apiUsage.set(apiKey.id, {
      requests: 0,
      lastReset: new Date(),
      errors: 0
    });

    return { success: true, apiKey, errors: [] };
  }

  // Credit Intelligence API
  async getCreditInsights(enterpriseId: string, filters?: {
    userIds?: string[];
    riskLevel?: string;
    location?: string;
    minScore?: number;
    maxScore?: number;
    limit?: number;
  }): Promise<{ success: boolean; insights?: CreditInsight[]; errors: string[] }> {
    const errors: string[] = [];
    
    if (!this.config.enableCreditInsights) {
      errors.push('Credit insights not enabled');
      return { success: false, errors };
    }

    const client = this.state.clients.get(enterpriseId);
    if (!client || client.status !== 'active') {
      errors.push('Invalid or inactive client');
      return { success: false, errors };
    }

    if (client.contract.dataAccessLevel === 'basic') {
      errors.push('Credit insights require advanced data access');
      return { success: false, errors };
    }

    let insights = Array.from(this.state.creditInsights.values());

    // Apply filters
    if (filters) {
      if (filters.userIds) {
        insights = insights.filter(insight => filters.userIds!.includes(insight.userId));
      }
      
      if (filters.riskLevel) {
        insights = insights.filter(insight => insight.riskLevel === filters.riskLevel);
      }
      
      if (filters.location) {
        insights = insights.filter(insight => 
          insight.context.location.toLowerCase().includes(filters.location!.toLowerCase())
        );
      }
      
      if (filters.minScore) {
        insights = insights.filter(insight => insight.score >= filters.minScore!);
      }
      
      if (filters.maxScore) {
        insights = insights.filter(insight => insight.score <= filters.maxScore!);
      }
      
      if (filters.limit) {
        insights = insights.slice(0, filters.limit);
      }
    }

    return { success: true, insights, errors: [] };
  }

  // Market Intelligence API
  async getMarketInsights(enterpriseId: string, filters?: {
    regions?: string[];
    categories?: string[];
    includeForecasts?: boolean;
  }): Promise<{ success: boolean; insights?: MarketInsight[]; errors: string[] }> {
    const errors: string[] = [];
    
    if (!this.config.enableMarketData) {
      errors.push('Market insights not enabled');
      return { success: false, errors };
    }

    const client = this.state.clients.get(enterpriseId);
    if (!client || client.status !== 'active') {
      errors.push('Invalid or inactive client');
      return { success: false, errors };
    }

    let insights = Array.from(this.state.marketInsights.values());

    // Apply filters
    if (filters) {
      if (filters.regions) {
        insights = insights.filter(insight => 
          filters.regions!.some(region => 
            insight.region.toLowerCase().includes(region.toLowerCase())
          )
        );
      }
      
      if (filters.categories) {
        insights = insights.filter(insight => 
          filters.categories!.includes(insight.category)
        );
      }
    }

    return { success: true, insights, errors: [] };
  }

  // Customer Segmentation API
  async getCustomerSegments(enterpriseId: string, options?: {
    includeMetrics?: boolean;
    minSegmentSize?: number;
  }): Promise<{ success: boolean; segments?: CustomerSegment[]; errors: string[] }> {
    const errors: string[] = [];
    
    if (!this.config.enableCustomerSegmentation) {
      errors.push('Customer segmentation not enabled');
      return { success: false, errors };
    }

    const client = this.state.clients.get(enterpriseId);
    if (!client || client.status !== 'active') {
      errors.push('Invalid or inactive client');
      return { success: false, errors };
    }

    let segments = [...this.state.customerSegments];

    // Apply filters
    if (options?.minSegmentSize && options.minSegmentSize > 0) {
      segments = segments.filter(segment => 
        segment.metrics.totalUsers >= options.minSegmentSize!
      );
    }

    return { success: true, segments, errors: [] };
  }

  // Analytics API
  async getAnalytics(enterpriseId: string, period: { start: Date; end: Date }): Promise<{ success: boolean; analytics?: EnterpriseAnalytics; errors: string[] }> {
    const errors: string[] = [];
    
    const client = this.state.clients.get(enterpriseId);
    if (!client || client.status !== 'active') {
      errors.push('Invalid or inactive client');
      return { success: false, errors };
    }

    // Generate analytics for the requested period
    const analytics = await this.generateAnalytics(enterpriseId, period);
    
    return { success: true, analytics, errors: [] };
  }

  // API Rate Limiting
  async checkRateLimit(apiKeyId: string): Promise<{ allowed: boolean; remaining: number; resetAt: Date }> {
    const apiKey = this.state.apiKeys.get(apiKeyId);
    if (!apiKey) {
      return { allowed: false, remaining: 0, resetAt: new Date() };
    }

    const now = new Date();
    
    // Reset if window has passed
    if (now >= apiKey.rateLimits.resetAt) {
      apiKey.rateLimits.current = 0;
      apiKey.rateLimits.resetAt = new Date(now.getTime() + apiKey.rateLimits.window * 1000);
    }

    const allowed = apiKey.rateLimits.current < apiKey.rateLimits.requests;
    
    if (allowed) {
      apiKey.rateLimits.current++;
      apiKey.usage.currentPeriodRequests++;
      apiKey.usage.lastUsed = now;
    }

    return {
      allowed,
      remaining: Math.max(0, apiKey.rateLimits.requests - apiKey.rateLimits.current),
      resetAt: apiKey.rateLimits.resetAt
    };
  }

  // Webhook Management
  async registerWebhook(enterpriseId: string, webhookData: {
    url: string;
    events: string[];
    secret?: string;
  }): Promise<{ success: boolean; webhookId?: string; errors: string[] }> {
    const errors: string[] = [];
    
    if (!this.config.enableWebhooks) {
      errors.push('Webhooks not enabled');
      return { success: false, errors };
    }

    const client = this.state.clients.get(enterpriseId);
    if (!client || client.status !== 'active') {
      errors.push('Invalid or inactive client');
      return { success: false, errors };
    }

    if (!this.isValidUrl(webhookData.url)) {
      errors.push('Invalid webhook URL');
      return { success: false, errors };
    }

    const webhookId = this.generateWebhookId();
    this.state.webhooks.set(webhookId, {
      url: webhookData.url,
      events: webhookData.events,
      secret: webhookData.secret || this.generateWebhookSecret(),
      isActive: true
    });

    return { success: true, webhookId, errors: [] };
  }

  // Analytics Generation
  private async generateAnalytics(enterpriseId: string, period: { start: Date; end: Date }): Promise<EnterpriseAnalytics> {
    // In real implementation, this would query the database for actual metrics
    const analytics: EnterpriseAnalytics = {
      overview: {
        totalUsers: 15000,
        activeUsers: 8500,
        totalMerchants: 2300,
        activeMerchants: 1800,
        transactionVolume: 2500000,
        revenueGenerated: 125000
      },
      growth: {
        userGrowth: 0.15,
        merchantGrowth: 0.22,
        transactionGrowth: 0.35,
        revenueGrowth: 0.28
      },
      marketHealth: {
        liquidityIndex: 0.85,
        diversityIndex: 0.72,
        competitionIndex: 0.68,
        innovationIndex: 0.91
      },
      risk: {
        defaultRate: 0.03,
        fraudRate: 0.001,
        averageCreditScore: 720,
        riskDistribution: {
          'low': 0.45,
          'medium': 0.35,
          'high': 0.15,
          'very_high': 0.05
        }
      },
      period,
      generatedAt: new Date()
    };

    this.state.analytics.set(enterpriseId, analytics);
    return analytics;
  }

  // Helper methods
  private isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  private isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  private getMonthlyFee(tier: 'basic' | 'premium' | 'enterprise'): number {
    const fees = { basic: 500, premium: 2000, enterprise: 5000 };
    return fees[tier];
  }

  private getDataAccessLevel(tier: 'basic' | 'premium' | 'enterprise'): 'basic' | 'advanced' | 'full' {
    const levels = { basic: 'basic', premium: 'advanced', enterprise: 'full' };
    return levels[tier] as any;
  }

  private getApiQuota(tier: 'basic' | 'premium' | 'enterprise'): number {
    const quotas = { basic: 10000, premium: 100000, enterprise: 1000000 };
    return quotas[tier];
  }

  private getDefaultConfig(tier: 'basic' | 'premium' | 'enterprise'): EnterpriseConfig {
    const baseConfig: EnterpriseConfig = {
      enableApiAccess: true,
      apiTiers: [tier],
      apiRateLimits: {
        basic: { requests: 1000, window: 3600 },
        premium: { requests: 10000, window: 3600 },
        enterprise: { requests: 100000, window: 3600 }
      },
      enableWebhooks: tier !== 'basic',
      enableAggregatedInsights: true,
      enableRealTimeData: tier === 'enterprise',
      enableHistoricalData: tier !== 'basic',
      dataRetentionDays: tier === 'basic' ? 30 : tier === 'premium' ? 180 : 365,
      enableCreditInsights: tier !== 'basic',
      enableRiskScoring: tier !== 'basic',
      enablePortfolioAnalytics: tier === 'enterprise',
      enableFraudDetection: tier === 'enterprise',
      enableMarketData: true,
      enablePriceAnalytics: true,
      enableSupplyChainInsights: tier !== 'basic',
      enableDemandForecasting: tier === 'enterprise',
      enableCustomerSegmentation: tier !== 'basic',
      enableBehaviorAnalysis: tier !== 'basic',
      enableLifetimeValue: tier !== 'basic',
      enableChurnPrediction: tier === 'enterprise',
      enableMerchantInsights: true,
      enablePerformanceMetrics: true,
      enableGrowthAnalytics: tier !== 'basic',
      enableCompetitiveIntel: tier === 'enterprise',
      enableWhiteLabeling: tier === 'enterprise',
      enableCustomBranding: tier === 'enterprise',
      enableCustomDomains: tier === 'enterprise',
      enableCustomWorkflows: tier === 'enterprise',
      enableAuditLogs: true,
      enableDataGovernance: tier !== 'basic',
      enablePrivacyControls: true,
      requirePIIEncryption: true,
      enableGhanaBankingIntegration: tier !== 'basic',
      enableBankOfGhanaCompliance: true,
      enableMobileMoneyInsights: true,
      enableRegionalAnalytics: tier !== 'basic'
    };

    return baseConfig;
  }

  private getPermissionsForTier(tier: 'basic' | 'premium' | 'enterprise'): string[] {
    const basePermissions = ['read:market_data', 'read:merchant_insights'];
    
    if (tier === 'premium' || tier === 'enterprise') {
      basePermissions.push('read:credit_insights', 'read:customer_segments', 'read:analytics');
    }
    
    if (tier === 'enterprise') {
      basePermissions.push('read:risk_data', 'read:fraud_detection', 'write:webhooks');
    }
    
    return basePermissions;
  }

  // ID and Key Generators
  private generateClientId(): string {
    return 'ent_' + Date.now().toString(36) + Math.random().toString(36).substring(2);
  }

  private generateApiKeyId(): string {
    return 'ak_' + Date.now().toString(36) + Math.random().toString(36).substring(2);
  }

  private generateSecureKey(): string {
    return 'ek_' + Array.from(crypto.getRandomValues(new Uint8Array(32)))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  }

  private generateWebhookId(): string {
    return 'wh_' + Date.now().toString(36) + Math.random().toString(36).substring(2);
  }

  private generateWebhookSecret(): string {
    return Array.from(crypto.getRandomValues(new Uint8Array(32)))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  }

  // Getters
  getClient(clientId: string): EnterpriseClient | undefined {
    return this.state.clients.get(clientId);
  }

  getApiKey(keyId: string): ApiKey | undefined {
    return this.state.apiKeys.get(keyId);
  }

  getClients(): EnterpriseClient[] {
    return Array.from(this.state.clients.values());
  }

  getState(): EnterpriseState {
    return {
      ...this.state,
      clients: new Map(this.state.clients),
      apiKeys: new Map(this.state.apiKeys),
      creditInsights: new Map(this.state.creditInsights),
      marketInsights: new Map(this.state.marketInsights),
      analytics: new Map(this.state.analytics),
      apiUsage: new Map(this.state.apiUsage),
      webhooks: new Map(this.state.webhooks)
    };
  }
}

// Preset configurations for different enterprise tiers
export const EnterpriseConfigs = {
  basic: {
    enableApiAccess: true,
    apiTiers: ['basic'],
    apiRateLimits: { basic: { requests: 1000, window: 3600 } },
    enableWebhooks: false,
    enableAggregatedInsights: true,
    enableRealTimeData: false,
    enableHistoricalData: false,
    dataRetentionDays: 30,
    enableCreditInsights: false,
    enableRiskScoring: false,
    enablePortfolioAnalytics: false,
    enableFraudDetection: false,
    enableMarketData: true,
    enablePriceAnalytics: true,
    enableSupplyChainInsights: false,
    enableDemandForecasting: false,
    enableCustomerSegmentation: false,
    enableBehaviorAnalysis: false,
    enableLifetimeValue: false,
    enableChurnPrediction: false,
    enableMerchantInsights: true,
    enablePerformanceMetrics: true,
    enableGrowthAnalytics: false,
    enableCompetitiveIntel: false,
    enableWhiteLabeling: false,
    enableCustomBranding: false,
    enableCustomDomains: false,
    enableCustomWorkflows: false,
    enableAuditLogs: true,
    enableDataGovernance: false,
    enablePrivacyControls: true,
    requirePIIEncryption: true,
    enableGhanaBankingIntegration: false,
    enableBankOfGhanaCompliance: true,
    enableMobileMoneyInsights: true,
    enableRegionalAnalytics: false
  },

  premium: {
    enableApiAccess: true,
    apiTiers: ['basic', 'premium'],
    apiRateLimits: {
      basic: { requests: 1000, window: 3600 },
      premium: { requests: 10000, window: 3600 }
    },
    enableWebhooks: true,
    enableAggregatedInsights: true,
    enableRealTimeData: false,
    enableHistoricalData: true,
    dataRetentionDays: 180,
    enableCreditInsights: true,
    enableRiskScoring: true,
    enablePortfolioAnalytics: false,
    enableFraudDetection: false,
    enableMarketData: true,
    enablePriceAnalytics: true,
    enableSupplyChainInsights: true,
    enableDemandForecasting: false,
    enableCustomerSegmentation: true,
    enableBehaviorAnalysis: true,
    enableLifetimeValue: true,
    enableChurnPrediction: false,
    enableMerchantInsights: true,
    enablePerformanceMetrics: true,
    enableGrowthAnalytics: true,
    enableCompetitiveIntel: false,
    enableWhiteLabeling: false,
    enableCustomBranding: false,
    enableCustomDomains: false,
    enableCustomWorkflows: false,
    enableAuditLogs: true,
    enableDataGovernance: true,
    enablePrivacyControls: true,
    requirePIIEncryption: true,
    enableGhanaBankingIntegration: true,
    enableBankOfGhanaCompliance: true,
    enableMobileMoneyInsights: true,
    enableRegionalAnalytics: true
  },

  enterprise: {
    enableApiAccess: true,
    apiTiers: ['basic', 'premium', 'enterprise'],
    apiRateLimits: {
      basic: { requests: 1000, window: 3600 },
      premium: { requests: 10000, window: 3600 },
      enterprise: { requests: 100000, window: 3600 }
    },
    enableWebhooks: true,
    enableAggregatedInsights: true,
    enableRealTimeData: true,
    enableHistoricalData: true,
    dataRetentionDays: 365,
    enableCreditInsights: true,
    enableRiskScoring: true,
    enablePortfolioAnalytics: true,
    enableFraudDetection: true,
    enableMarketData: true,
    enablePriceAnalytics: true,
    enableSupplyChainInsights: true,
    enableDemandForecasting: true,
    enableCustomerSegmentation: true,
    enableBehaviorAnalysis: true,
    enableLifetimeValue: true,
    enableChurnPrediction: true,
    enableMerchantInsights: true,
    enablePerformanceMetrics: true,
    enableGrowthAnalytics: true,
    enableCompetitiveIntel: true,
    enableWhiteLabeling: true,
    enableCustomBranding: true,
    enableCustomDomains: true,
    enableCustomWorkflows: true,
    enableAuditLogs: true,
    enableDataGovernance: true,
    enablePrivacyControls: true,
    requirePIIEncryption: true,
    enableGhanaBankingIntegration: true,
    enableBankOfGhanaCompliance: true,
    enableMobileMoneyInsights: true,
    enableRegionalAnalytics: true
  }
} satisfies Record<string, EnterpriseConfig>;