// Intelligence Core - Fatima AI and all intelligent systems for Empawa
export interface IntelligenceConfig {
  // Fatima AI Configuration
  aiPersonality: 'helpful_assistant' | 'market_expert' | 'financial_advisor' | 'cultural_guide';
  supportedLanguages: ('en' | 'tw' | 'ha' | 'ga' | 'ee')[];
  enableVoiceInteraction: boolean;
  enableCulturalContext: boolean;
  
  // Price Intelligence
  enablePriceMonitoring: boolean;
  enablePriceAlerts: boolean;
  enablePriceComparison: boolean;
  priceDataSources: ('seller_listings' | 'market_surveys' | 'user_reports' | 'voice_calls')[];
  
  // Market Intelligence
  enableMarketAnalytics: boolean;
  enableTrendPrediction: boolean;
  enableSeasonalForecasting: boolean;
  enableSupplyChainIntel: boolean;
  
  // Credit Intelligence
  enableCreditScoring: boolean;
  enableRiskAssessment: boolean;
  enableLoanPrediction: boolean;
  scoringFactors: string[];
  
  // User Behavior Intelligence
  enableBehaviorTracking: boolean;
  enablePersonalization: boolean;
  enableRecommendations: boolean;
  enableFraudDetection: boolean;
  
  // Communication Intelligence
  enableSmartMessaging: boolean;
  enableSentimentAnalysis: boolean;
  enableAutoResponses: boolean;
  enableTranslation: boolean;
  
  // Business Intelligence
  enableSalesForecasting: boolean;
  enableInventoryOptimization: boolean;
  enableCustomerSegmentation: boolean;
  enablePerformanceAnalytics: boolean;
}

export interface PriceIntelligence {
  product: string;
  location: string;
  currentPrice: number;
  priceHistory: { date: Date; price: number }[];
  marketAverage: number;
  priceVariance: number;
  trend: 'increasing' | 'decreasing' | 'stable';
  confidence: number; // 0-100
  sources: string[];
  lastUpdated: Date;
}

export interface MarketInsight {
  market: string;
  region: string;
  topProducts: { product: string; volume: number; price: number }[];
  priceRanges: Record<string, { min: number; max: number; avg: number }>;
  seasonalTrends: Record<string, number>;
  supplyIndicators: {
    abundance: string[];
    scarcity: string[];
    stable: string[];
  };
  weatherImpact: {
    currentWeather: string;
    expectedImpact: 'positive' | 'negative' | 'neutral';
    affectedProducts: string[];
  };
  generatedAt: Date;
}

export interface CreditScore {
  userId: string;
  score: number; // 0-1000
  factors: {
    paymentHistory: number;
    creditUtilization: number;
    socialEngagement: number;
    marketActivity: number;
    trustSignals: number;
  };
  riskLevel: 'low' | 'medium' | 'high' | 'very_high';
  recommendations: string[];
  nextReviewDate: Date;
  lastUpdated: Date;
}

export interface UserRecommendation {
  type: 'product' | 'seller' | 'market' | 'action';
  title: string;
  description: string;
  confidence: number;
  reasoning: string[];
  data: any;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  expiresAt?: Date;
}

export interface FatimaResponse {
  message: string;
  language: string;
  confidence: number;
  context: {
    userLocation?: string;
    userHistory?: string[];
    marketConditions?: any;
  };
  recommendations?: UserRecommendation[];
  actionItems?: {
    action: string;
    params: any;
  }[];
  followUpQuestions?: string[];
}

export class IntelligenceCore {
  private config: IntelligenceConfig;
  private priceData: Map<string, PriceIntelligence> = new Map();
  private marketInsights: Map<string, MarketInsight> = new Map();
  private userScores: Map<string, CreditScore> = new Map();
  private userRecommendations: Map<string, UserRecommendation[]> = new Map();

  constructor(config: IntelligenceConfig) {
    this.config = config;
  }

  // Fatima AI - Main conversational interface
  async askFatima(query: string, context: {
    userId: string;
    language?: string;
    location?: string;
    userType?: 'buyer' | 'seller' | 'ambassador';
    sessionHistory?: string[];
  }): Promise<FatimaResponse> {
    const language = context.language || 'en';
    
    // Analyze query intent
    const intent = await this.analyzeIntent(query, context);
    
    // Generate response based on intent and configuration
    let response: FatimaResponse;
    
    switch (intent.category) {
      case 'price_inquiry':
        response = await this.handlePriceInquiry(query, context, intent);
        break;
      case 'market_guidance':
        response = await this.handleMarketGuidance(query, context, intent);
        break;
      case 'financial_advice':
        response = await this.handleFinancialAdvice(query, context, intent);
        break;
      case 'product_discovery':
        response = await this.handleProductDiscovery(query, context, intent);
        break;
      case 'business_advice':
        response = await this.handleBusinessAdvice(query, context, intent);
        break;
      default:
        response = await this.handleGeneralInquiry(query, context, intent);
    }

    // Add cultural context if enabled
    if (this.config.enableCulturalContext) {
      response = this.addCulturalContext(response, context);
    }

    // Translate if needed
    if (language !== 'en' && this.config.enableTranslation) {
      response.message = await this.translateMessage(response.message, language);
      response.language = language;
    }

    return response;
  }

  // Price Intelligence System
  async updatePriceIntelligence(data: {
    product: string;
    location: string;
    price: number;
    source: string;
    timestamp?: Date;
  }): Promise<void> {
    if (!this.config.enablePriceMonitoring) return;

    const key = `${data.product}_${data.location}`;
    const existing = this.priceData.get(key);
    const timestamp = data.timestamp || new Date();

    if (existing) {
      // Update existing price data
      existing.priceHistory.push({ date: timestamp, price: data.price });
      existing.currentPrice = data.price;
      existing.trend = this.calculatePriceTrend(existing.priceHistory);
      existing.lastUpdated = timestamp;
      
      // Keep only last 30 days of history
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      existing.priceHistory = existing.priceHistory.filter(p => p.date >= thirtyDaysAgo);
    } else {
      // Create new price intelligence entry
      const priceIntel: PriceIntelligence = {
        product: data.product,
        location: data.location,
        currentPrice: data.price,
        priceHistory: [{ date: timestamp, price: data.price }],
        marketAverage: data.price, // Will be updated with more data
        priceVariance: 0,
        trend: 'stable',
        confidence: 50,
        sources: [data.source],
        lastUpdated: timestamp
      };
      this.priceData.set(key, priceIntel);
    }

    // Trigger price alerts if enabled
    if (this.config.enablePriceAlerts) {
      await this.checkPriceAlerts(data.product, data.location, data.price);
    }
  }

  async getPriceIntelligence(product: string, location?: string): Promise<PriceIntelligence[]> {
    const results: PriceIntelligence[] = [];
    
    for (const [key, intel] of Array.from(this.priceData.entries())) {
      if (intel.product.toLowerCase().includes(product.toLowerCase())) {
        if (!location || intel.location.toLowerCase().includes(location.toLowerCase())) {
          results.push(intel);
        }
      }
    }

    return results.sort((a, b) => b.confidence - a.confidence);
  }

  // Market Intelligence
  async generateMarketInsight(market: string, region: string): Promise<MarketInsight> {
    if (!this.config.enableMarketAnalytics) {
      throw new Error('Market analytics not enabled');
    }

    // Aggregate market data
    const marketProducts: Record<string, { volume: number; prices: number[] }> = {};
    
    for (const [key, intel] of Array.from(this.priceData.entries())) {
      if (intel.location.toLowerCase().includes(market.toLowerCase())) {
        if (!marketProducts[intel.product]) {
          marketProducts[intel.product] = { volume: 0, prices: [] };
        }
        marketProducts[intel.product].volume += 1;
        marketProducts[intel.product].prices.push(intel.currentPrice);
      }
    }

    // Calculate top products and price ranges
    const topProducts = Object.entries(marketProducts)
      .map(([product, data]) => ({
        product,
        volume: data.volume,
        price: data.prices.reduce((sum, p) => sum + p, 0) / data.prices.length
      }))
      .sort((a, b) => b.volume - a.volume)
      .slice(0, 10);

    const priceRanges: Record<string, { min: number; max: number; avg: number }> = {};
    for (const [product, data] of Object.entries(marketProducts)) {
      const prices = data.prices;
      priceRanges[product] = {
        min: Math.min(...prices),
        max: Math.max(...prices),
        avg: prices.reduce((sum, p) => sum + p, 0) / prices.length
      };
    }

    const insight: MarketInsight = {
      market,
      region,
      topProducts,
      priceRanges,
      seasonalTrends: await this.calculateSeasonalTrends(market),
      supplyIndicators: await this.analyzeSupplyIndicators(market),
      weatherImpact: await this.analyzeWeatherImpact(region),
      generatedAt: new Date()
    };

    this.marketInsights.set(`${market}_${region}`, insight);
    return insight;
  }

  // Credit Scoring System
  async updateCreditScore(userId: string, activities: {
    paymentMade?: { amount: number; onTime: boolean };
    socialEngagement?: { likes: number; shares: number; comments: number };
    marketActivity?: { ordersPlaced: number; ordersCompleted: number };
    trustSignals?: { verificationCompleted: boolean; reviewsReceived: number };
  }): Promise<CreditScore> {
    if (!this.config.enableCreditScoring) {
      throw new Error('Credit scoring not enabled');
    }

    const existing = this.userScores.get(userId);
    const factors = existing?.factors || {
      paymentHistory: 500,
      creditUtilization: 500,
      socialEngagement: 500,
      marketActivity: 500,
      trustSignals: 500
    };

    // Update factors based on activities
    if (activities.paymentMade) {
      factors.paymentHistory += activities.paymentMade.onTime ? 10 : -20;
      factors.paymentHistory = Math.max(300, Math.min(850, factors.paymentHistory));
    }

    if (activities.socialEngagement) {
      const engagement = activities.socialEngagement;
      const engagementScore = (engagement.likes * 1) + (engagement.shares * 2) + (engagement.comments * 1.5);
      factors.socialEngagement += engagementScore * 0.1;
      factors.socialEngagement = Math.max(300, Math.min(850, factors.socialEngagement));
    }

    if (activities.marketActivity) {
      const completionRate = activities.marketActivity.ordersCompleted / 
        Math.max(1, activities.marketActivity.ordersPlaced);
      factors.marketActivity += (completionRate - 0.8) * 50; // Bonus for >80% completion rate
      factors.marketActivity = Math.max(300, Math.min(850, factors.marketActivity));
    }

    if (activities.trustSignals) {
      if (activities.trustSignals.verificationCompleted) {
        factors.trustSignals += 50;
      }
      factors.trustSignals += activities.trustSignals.reviewsReceived * 2;
      factors.trustSignals = Math.max(300, Math.min(850, factors.trustSignals));
    }

    // Calculate overall score (weighted average)
    const weights = {
      paymentHistory: 0.35,
      creditUtilization: 0.15,
      socialEngagement: 0.15,
      marketActivity: 0.20,
      trustSignals: 0.15
    };

    const overallScore = Object.entries(factors).reduce((sum, [factor, score]) => {
      return sum + (score * weights[factor as keyof typeof weights]);
    }, 0);

    // Determine risk level
    let riskLevel: CreditScore['riskLevel'];
    if (overallScore >= 750) riskLevel = 'low';
    else if (overallScore >= 650) riskLevel = 'medium';
    else if (overallScore >= 550) riskLevel = 'high';
    else riskLevel = 'very_high';

    const creditScore: CreditScore = {
      userId,
      score: Math.round(overallScore),
      factors,
      riskLevel,
      recommendations: this.generateCreditRecommendations(factors, riskLevel),
      nextReviewDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      lastUpdated: new Date()
    };

    this.userScores.set(userId, creditScore);
    return creditScore;
  }

  // User Recommendations System
  async generateRecommendations(userId: string, context: {
    userType: 'buyer' | 'seller' | 'ambassador';
    location?: string;
    recentActivity?: any[];
    preferences?: any;
  }): Promise<UserRecommendation[]> {
    if (!this.config.enableRecommendations) return [];

    const recommendations: UserRecommendation[] = [];
    const userScore = this.userScores.get(userId);

    // Price-based recommendations
    if (context.userType === 'buyer' && context.location) {
      const priceRecommendations = await this.generatePriceRecommendations(userId, context.location);
      recommendations.push(...priceRecommendations);
    }

    // Credit improvement recommendations
    if (userScore && userScore.riskLevel !== 'low') {
      const creditRecommendations = this.generateCreditImprovementRecommendations(userScore);
      recommendations.push(...creditRecommendations);
    }

    // Business growth recommendations for sellers
    if (context.userType === 'seller') {
      const businessRecommendations = await this.generateBusinessRecommendations(userId, context);
      recommendations.push(...businessRecommendations);
    }

    // Sort by priority and confidence
    recommendations.sort((a, b) => {
      const priorityWeight = { urgent: 4, high: 3, medium: 2, low: 1 };
      const priorityDiff = priorityWeight[b.priority] - priorityWeight[a.priority];
      if (priorityDiff !== 0) return priorityDiff;
      return b.confidence - a.confidence;
    });

    // Store recommendations
    this.userRecommendations.set(userId, recommendations.slice(0, 10)); // Keep top 10
    return recommendations;
  }

  // Private helper methods
  private async analyzeIntent(query: string, context: any): Promise<{ category: string; confidence: number; params: any }> {
    const lowerQuery = query.toLowerCase();
    
    // Price inquiry patterns
    if (lowerQuery.includes('price') || lowerQuery.includes('cost') || lowerQuery.includes('how much')) {
      return { category: 'price_inquiry', confidence: 0.9, params: { query } };
    }
    
    // Market guidance patterns
    if (lowerQuery.includes('market') || lowerQuery.includes('where to buy') || lowerQuery.includes('best place')) {
      return { category: 'market_guidance', confidence: 0.8, params: { query } };
    }
    
    // Financial advice patterns
    if (lowerQuery.includes('credit') || lowerQuery.includes('loan') || lowerQuery.includes('save money')) {
      return { category: 'financial_advice', confidence: 0.8, params: { query } };
    }
    
    return { category: 'general', confidence: 0.5, params: { query } };
  }

  private async handlePriceInquiry(query: string, context: any, intent: any): Promise<FatimaResponse> {
    // Extract product from query (simplified)
    const productMatch = query.match(/price of ([a-zA-Z\s]+)/i);
    const product = productMatch ? productMatch[1].trim() : 'product';
    
    const priceData = await this.getPriceIntelligence(product, context.location);
    
    if (priceData.length === 0) {
      return {
        message: `I don't have current price information for ${product} in your area. Would you like me to help you find sellers or check other locations?`,
        language: 'en',
        confidence: 0.7,
        context: context,
        followUpQuestions: [
          `Show me sellers of ${product}`,
          'Check prices in nearby areas',
          'Set up price alerts'
        ]
      };
    }

    const best = priceData[0];
    return {
      message: `The current price of ${product} at ${best.location} is GH₵${best.currentPrice.toFixed(2)}. The market average is GH₵${best.marketAverage.toFixed(2)}. Prices are ${best.trend} this week.`,
      language: 'en',
      confidence: best.confidence / 100,
      context: { ...context, priceData: best },
      recommendations: [
        {
          type: 'action',
          title: 'Set Price Alert',
          description: `Get notified when ${product} price drops`,
          confidence: 0.8,
          reasoning: ['Price monitoring can help you save money'],
          data: { product, location: context.location },
          priority: 'medium'
        }
      ]
    };
  }

  private async handleMarketGuidance(query: string, context: any, intent: any): Promise<FatimaResponse> {
    return {
      message: "I can help you find the best markets and sellers in your area. What are you looking to buy?",
      language: 'en',
      confidence: 0.8,
      context: context
    };
  }

  private async handleFinancialAdvice(query: string, context: any, intent: any): Promise<FatimaResponse> {
    const userScore = this.userScores.get(context.userId);
    
    return {
      message: userScore 
        ? `Based on your current credit score of ${userScore.score}, I recommend focusing on ${userScore.recommendations[0] || 'building payment history'}.`
        : "I can help you build a strong financial profile on Empawa. Start by completing your profile and making timely payments.",
      language: 'en',
      confidence: 0.8,
      context: context
    };
  }

  private async handleProductDiscovery(query: string, context: any, intent: any): Promise<FatimaResponse> {
    return {
      message: "I can help you discover great products and trusted sellers. What are you interested in?",
      language: 'en',
      confidence: 0.8,
      context: context
    };
  }

  private async handleBusinessAdvice(query: string, context: any, intent: any): Promise<FatimaResponse> {
    return {
      message: "As a seller, I can help you optimize your business. Would you like advice on pricing, inventory, or customer engagement?",
      language: 'en',
      confidence: 0.8,
      context: context
    };
  }

  private async handleGeneralInquiry(query: string, context: any, intent: any): Promise<FatimaResponse> {
    return {
      message: "I'm Fatima, your Empawa assistant. I can help with prices, markets, financial advice, and business guidance. How can I assist you today?",
      language: 'en',
      confidence: 0.6,
      context: context
    };
  }

  private calculatePriceTrend(history: { date: Date; price: number }[]): 'increasing' | 'decreasing' | 'stable' {
    if (history.length < 2) return 'stable';
    
    const recent = history.slice(-7); // Last 7 data points
    const firstPrice = recent[0].price;
    const lastPrice = recent[recent.length - 1].price;
    const change = (lastPrice - firstPrice) / firstPrice;
    
    if (change > 0.05) return 'increasing';
    if (change < -0.05) return 'decreasing';
    return 'stable';
  }

  private async checkPriceAlerts(product: string, location: string, price: number): Promise<void> {
    // In real implementation, this would check user price alert subscriptions
    // and send notifications when price thresholds are met
  }

  private async calculateSeasonalTrends(market: string): Promise<Record<string, number>> {
    // In real implementation, analyze historical data for seasonal patterns
    return {};
  }

  private async analyzeSupplyIndicators(market: string): Promise<MarketInsight['supplyIndicators']> {
    return {
      abundance: ['tomatoes', 'onions'],
      scarcity: ['rice'],
      stable: ['yam', 'plantain']
    };
  }

  private async analyzeWeatherImpact(region: string): Promise<MarketInsight['weatherImpact']> {
    return {
      currentWeather: 'sunny',
      expectedImpact: 'neutral',
      affectedProducts: []
    };
  }

  private generateCreditRecommendations(factors: CreditScore['factors'], riskLevel: CreditScore['riskLevel']): string[] {
    const recommendations: string[] = [];
    
    if (factors.paymentHistory < 600) {
      recommendations.push('Make payments on time to improve payment history');
    }
    
    if (factors.socialEngagement < 500) {
      recommendations.push('Engage more with the community to build trust');
    }
    
    if (factors.marketActivity < 500) {
      recommendations.push('Complete more orders to show market reliability');
    }
    
    return recommendations;
  }

  private async generatePriceRecommendations(userId: string, location: string): Promise<UserRecommendation[]> {
    return [];
  }

  private generateCreditImprovementRecommendations(score: CreditScore): UserRecommendation[] {
    return score.recommendations.map(rec => ({
      type: 'action' as const,
      title: 'Improve Credit Score',
      description: rec,
      confidence: 0.8,
      reasoning: ['Higher credit scores unlock better terms'],
      data: { creditScore: score.score },
      priority: 'medium' as const
    }));
  }

  private async generateBusinessRecommendations(userId: string, context: any): Promise<UserRecommendation[]> {
    return [];
  }

  private addCulturalContext(response: FatimaResponse, context: any): FatimaResponse {
    // Add Ghana-specific cultural context and local references
    return response;
  }

  private async translateMessage(message: string, language: string): Promise<string> {
    // In real implementation, translate message to target language
    return message;
  }

  // Getters
  getCreditScore(userId: string): CreditScore | undefined {
    return this.userScores.get(userId);
  }

  getMarketInsight(market: string, region: string): MarketInsight | undefined {
    return this.marketInsights.get(`${market}_${region}`);
  }

  getUserRecommendations(userId: string): UserRecommendation[] {
    return this.userRecommendations.get(userId) || [];
  }
}

// Preset configurations for different Empawa intelligence needs
export const IntelligenceConfigs = {
  buyer: {
    aiPersonality: 'helpful_assistant' as const,
    supportedLanguages: ['en', 'tw'],
    enableVoiceInteraction: true,
    enableCulturalContext: true,
    enablePriceMonitoring: true,
    enablePriceAlerts: true,
    enablePriceComparison: true,
    priceDataSources: ['seller_listings', 'user_reports'],
    enableMarketAnalytics: true,
    enableTrendPrediction: false,
    enableSeasonalForecasting: true,
    enableSupplyChainIntel: false,
    enableCreditScoring: true,
    enableRiskAssessment: false,
    enableLoanPrediction: false,
    scoringFactors: ['paymentHistory', 'socialEngagement', 'marketActivity'],
    enableBehaviorTracking: true,
    enablePersonalization: true,
    enableRecommendations: true,
    enableFraudDetection: false,
    enableSmartMessaging: true,
    enableSentimentAnalysis: false,
    enableAutoResponses: false,
    enableTranslation: true,
    enableSalesForecasting: false,
    enableInventoryOptimization: false,
    enableCustomerSegmentation: false,
    enablePerformanceAnalytics: false
  },

  seller: {
    aiPersonality: 'market_expert' as const,
    supportedLanguages: ['en', 'tw'],
    enableVoiceInteraction: true,
    enableCulturalContext: true,
    enablePriceMonitoring: true,
    enablePriceAlerts: false,
    enablePriceComparison: true,
    priceDataSources: ['market_surveys', 'user_reports'],
    enableMarketAnalytics: true,
    enableTrendPrediction: true,
    enableSeasonalForecasting: true,
    enableSupplyChainIntel: true,
    enableCreditScoring: true,
    enableRiskAssessment: true,
    enableLoanPrediction: false,
    scoringFactors: ['paymentHistory', 'marketActivity', 'trustSignals'],
    enableBehaviorTracking: false,
    enablePersonalization: true,
    enableRecommendations: true,
    enableFraudDetection: true,
    enableSmartMessaging: true,
    enableSentimentAnalysis: true,
    enableAutoResponses: true,
    enableTranslation: true,
    enableSalesForecasting: true,
    enableInventoryOptimization: true,
    enableCustomerSegmentation: true,
    enablePerformanceAnalytics: true
  },

  enterprise: {
    aiPersonality: 'financial_advisor' as const,
    supportedLanguages: ['en'],
    enableVoiceInteraction: false,
    enableCulturalContext: false,
    enablePriceMonitoring: true,
    enablePriceAlerts: true,
    enablePriceComparison: true,
    priceDataSources: ['seller_listings', 'market_surveys', 'user_reports', 'voice_calls'],
    enableMarketAnalytics: true,
    enableTrendPrediction: true,
    enableSeasonalForecasting: true,
    enableSupplyChainIntel: true,
    enableCreditScoring: true,
    enableRiskAssessment: true,
    enableLoanPrediction: true,
    scoringFactors: ['paymentHistory', 'creditUtilization', 'marketActivity', 'trustSignals'],
    enableBehaviorTracking: true,
    enablePersonalization: false,
    enableRecommendations: false,
    enableFraudDetection: true,
    enableSmartMessaging: false,
    enableSentimentAnalysis: true,
    enableAutoResponses: false,
    enableTranslation: false,
    enableSalesForecasting: true,
    enableInventoryOptimization: true,
    enableCustomerSegmentation: true,
    enablePerformanceAnalytics: true
  }
} satisfies Record<string, IntelligenceConfig>;