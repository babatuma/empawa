import { IStorage } from './storage';

export interface SellerBehaviorPattern {
  sellerId: number;
  transactionPatterns: {
    avgTransactionValue: number;
    transactionFrequency: number;
    peakHours: string[];
    seasonalTrends: any[];
  };
  customerPatterns: {
    retentionRate: number;
    creditSalesPercentage: number;
    walkInPercentage: number;
    loyalCustomerCount: number;
  };
  inventoryPatterns: {
    turnoverRate: number;
    categoryDiversity: number;
    stockManagementScore: number;
    perishablePercentage: number;
  };
  techUsagePatterns: {
    featureAdoptionScore: number;
    analyticsUsage: number;
    mobileUsage: number;
    advancedFeatureUsage: number;
  };
  businessMetrics: {
    timeOnPlatform: number;
    growthRate: number;
    consistencyScore: number;
    formalityIndicators: number;
  };
}

export interface BusinessTypeClassification {
  sellerId: number;
  detectedType: string;
  confidence: number;
  reasoning: string[];
  businessCharacteristics: {
    scale: 'micro' | 'small' | 'medium';
    formality: 'informal' | 'semi-formal' | 'formal';
    complexity: 'simple' | 'moderate' | 'complex';
    techSavviness: 'traditional' | 'comfortable' | 'power';
    customerBase: 'local' | 'regional' | 'mixed';
  };
  recommendedFeatures: string[];
  optimalConfiguration: {
    posMode: 'simple' | 'standard' | 'advanced';
    inventoryLevel: 'basic' | 'intermediate' | 'comprehensive';
    analyticsDepth: 'essential' | 'detailed' | 'advanced';
    supportLevel: 'self-service' | 'guided' | 'full-support';
  };
  lastDetectionAt: string;
  accuracyScore: number;
}

// Business Type Detection Rules
const BUSINESS_TYPE_RULES = {
  market_vendor: {
    indicators: {
      avgTransactionValue: { min: 5, max: 50 },
      cashSalesPercentage: { min: 70 },
      simpleCategoryFocus: { max: 5 },
      lowTechUsage: { max: 40 },
      highWalkInRate: { min: 80 }
    },
    weight: 1.0
  },
  retail_shop: {
    indicators: {
      avgTransactionValue: { min: 20, max: 200 },
      inventoryTurnover: { min: 4 },
      categoryDiversity: { min: 8 },
      techUsage: { min: 50 },
      creditSalesRate: { min: 20, max: 60 }
    },
    weight: 1.0
  },
  restaurant: {
    indicators: {
      avgTransactionValue: { min: 15, max: 100 },
      peakHourConcentration: { min: 70 },
      lowInventoryTurnover: { max: 2 },
      mealTimePatterns: true,
      highWalkInRate: { min: 90 }
    },
    weight: 1.0
  },
  wholesale: {
    indicators: {
      avgTransactionValue: { min: 100 },
      lowTransactionFrequency: { max: 5 },
      bulkOrderIndicators: { min: 60 },
      businessCustomers: { min: 70 },
      highCreditSales: { min: 80 }
    },
    weight: 1.0
  },
  mini_supermarket: {
    indicators: {
      avgTransactionValue: { min: 30, max: 150 },
      categoryDiversity: { min: 15 },
      highInventoryTurnover: { min: 6 },
      balancedPaymentMethods: true,
      steadyTraffic: true
    },
    weight: 1.0
  }
};

export class IntelligentSellerDetectionService {
  constructor(private storage: IStorage) {}

  async analyzeSellerBehaviorPatterns(sellerId: number, periodDays: number = 30): Promise<SellerBehaviorPattern> {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - periodDays);

    // Get seller's order history (using actual available method)
    const orders = await this.storage.getOrdersBySeller(sellerId);
    
    // Filter orders by period 
    const periodOrders = orders.filter(order => {
      if (!order.createdAt) return false;
      const orderDate = new Date(order.createdAt);
      return orderDate >= startDate && orderDate <= endDate;
    });
    
    // Get seller's ledger entries for credit analysis
    const ledgerEntries = await this.storage.getLedgerEntries(sellerId);
    
    // Get seller's messaging data for tech usage analysis
    const messages = await this.storage.getUserMessages(sellerId);

    // Analyze transaction patterns using orders data
    const transactionPatterns = this.analyzeTransactionPatterns(periodOrders);
    
    // Analyze customer patterns using orders data
    const customerPatterns = this.analyzeCustomerPatterns(periodOrders, ledgerEntries);
    
    // Analyze inventory patterns using orders data (simplified)
    const inventoryPatterns = this.analyzeInventoryPatterns(periodOrders);
    
    // Analyze tech usage patterns using real message and feature data
    const techUsagePatterns = this.analyzeTechUsagePatterns(sellerId, messages, periodOrders);
    
    // Analyze business metrics using real seller and order data
    const businessMetrics = this.analyzeBusinessMetrics(sellerId, periodOrders, ledgerEntries);

    return {
      sellerId,
      transactionPatterns,
      customerPatterns,
      inventoryPatterns,
      techUsagePatterns,
      businessMetrics
    };
  }

  private analyzeTransactionPatterns(orders: any[]): SellerBehaviorPattern['transactionPatterns'] {
    if (orders.length === 0) {
      return {
        avgTransactionValue: 0,
        transactionFrequency: 0,
        peakHours: [],
        seasonalTrends: []
      };
    }

    const totalValue = orders.reduce((sum, order) => sum + (order.total || order.totalAmount || 0), 0);
    const avgTransactionValue = totalValue / orders.length;

    // Analyze hourly patterns from order creation times
    const hourlyDistribution: { [hour: number]: number } = {};
    orders.forEach(order => {
      if (!order.createdAt) return;
      const hour = new Date(order.createdAt).getHours();
      hourlyDistribution[hour] = (hourlyDistribution[hour] || 0) + 1;
    });

    // Find peak hours (hours with > 50% of average transactions)
    const avgTransactionsPerHour = orders.length / 24;
    const peakHours = Object.entries(hourlyDistribution)
      .filter(([_, count]) => count > avgTransactionsPerHour * 1.5)
      .map(([hour, _]) => `${hour}:00`)
      .sort();

    return {
      avgTransactionValue,
      transactionFrequency: orders.length,
      peakHours,
      seasonalTrends: [] // TODO: Implement seasonal analysis
    };
  }

  private analyzeCustomerPatterns(orders: any[], ledgerEntries: any[]): SellerBehaviorPattern['customerPatterns'] {
    if (orders.length === 0) {
      return {
        retentionRate: 0,
        creditSalesPercentage: 0,
        walkInPercentage: 0,
        loyalCustomerCount: 0
      };
    }

    const customerOrders: { [customerId: string]: number } = {};
    let walkInSales = 0;

    orders.forEach(order => {
      const customerId = order.buyerId || 'walk-in';
      customerOrders[customerId] = (customerOrders[customerId] || 0) + 1;
      
      if (!order.buyerId) walkInSales++;
    });

    // Calculate credit sales from ledger entries
    const creditSalesCount = ledgerEntries.filter(entry => 
      entry.entryType === 'sale_credit' && entry.status === 'open'
    ).length;

    const uniqueCustomers = Object.keys(customerOrders).length;
    const loyalCustomers = Object.values(customerOrders).filter(count => count >= 3);
    
    return {
      retentionRate: uniqueCustomers > 0 ? (loyalCustomers.length / uniqueCustomers) * 100 : 0,
      creditSalesPercentage: orders.length > 0 ? (creditSalesCount / orders.length) * 100 : 0,
      walkInPercentage: (walkInSales / orders.length) * 100,
      loyalCustomerCount: loyalCustomers.length
    };
  }

  private analyzeInventoryPatterns(orders: any[]): SellerBehaviorPattern['inventoryPatterns'] {
    if (orders.length === 0) {
      return {
        turnoverRate: 0,
        categoryDiversity: 0,
        stockManagementScore: 0,
        perishablePercentage: 0
      };
    }

    // Extract categories from order items
    const categories = new Set<string>();
    let totalItems = 0;
    let perishableItems = 0;

    orders.forEach(order => {
      if (order.items) {
        order.items.forEach((item: any) => {
          categories.add(item.category || 'general');
          totalItems++;
          if (item.isPerishable) perishableItems++;
        });
      }
    });

    const categoryDiversity = categories.size;
    const perishablePercentage = totalItems > 0 ? (perishableItems / totalItems) * 100 : 0;

    // Calculate basic turnover rate based on order frequency
    // Higher order frequency suggests good inventory turnover
    const daysSinceFirstOrder = orders.length > 0 ? 
      Math.max(1, (Date.now() - new Date(orders[0].createdAt).getTime()) / (1000 * 60 * 60 * 24)) : 1;
    const turnoverRate = Math.min(12, orders.length / (daysSinceFirstOrder / 30)); // Monthly turnover estimate

    // Stock management score based on order completion rate
    const completedOrders = orders.filter(order => 
      order.status === 'completed' || order.status === 'delivered'
    );
    const stockManagementScore = orders.length > 0 ? 
      (completedOrders.length / orders.length) * 100 : 0;

    return {
      turnoverRate,
      categoryDiversity,
      stockManagementScore,
      perishablePercentage
    };
  }

  private analyzeTechUsagePatterns(sellerId: number, messages: any[], orders: any[]): SellerBehaviorPattern['techUsagePatterns'] {
    // Calculate tech usage based on real interaction data
    
    // Feature adoption score based on message and order activity
    const totalInteractions = messages.length + orders.length;
    const recentInteractions = [...messages, ...orders].filter(item => {
      const itemDate = new Date(item.createdAt);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return itemDate >= weekAgo;
    });
    
    const featureAdoptionScore = Math.min(100, (totalInteractions / 10) * 20); // Scale based on activity
    
    // Analytics usage - higher for sellers who complete orders frequently
    const completedOrders = orders.filter(order => 
      order.status === 'completed' || order.status === 'delivered'
    );
    const analyticsUsage = orders.length > 0 ? 
      Math.min(100, (completedOrders.length / orders.length) * 80) : 0;
    
    // Mobile usage - assume high mobile usage for Ghana context
    // Based on messaging frequency (higher messages = more mobile engagement)
    const mobileUsage = Math.min(100, Math.max(60, (messages.length / 5) * 10)); // Ghana mobile-first
    
    // Advanced feature usage - based on recent activity patterns
    const advancedFeatureUsage = recentInteractions.length > 0 ? 
      Math.min(100, (recentInteractions.length / Math.max(1, totalInteractions)) * 70) : 0;
    
    return {
      featureAdoptionScore,
      analyticsUsage,
      mobileUsage,
      advancedFeatureUsage
    };
  }

  private analyzeBusinessMetrics(sellerId: number, orders: any[], ledgerEntries: any[]): SellerBehaviorPattern['businessMetrics'] {
    // Calculate actual time on platform from oldest order or ledger entry
    const allEntries = [...orders, ...ledgerEntries];
    const earliestEntry = allEntries.reduce((earliest, entry) => {
      const entryDate = new Date(entry.createdAt);
      return !earliest || entryDate < earliest ? entryDate : earliest;
    }, null as Date | null);
    
    const timeOnPlatform = earliestEntry ? 
      Math.max(1, Math.floor((Date.now() - earliestEntry.getTime()) / (1000 * 60 * 60 * 24))) : 1;

    // Calculate growth rate based on order frequency over time periods
    let growthRate = 0;
    if (orders.length > 1) {
      const sortedOrders = [...orders].sort((a, b) => 
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
      
      // Compare recent vs earlier periods
      const midpoint = Math.floor(sortedOrders.length / 2);
      const earlierOrders = sortedOrders.slice(0, midpoint);
      const recentOrders = sortedOrders.slice(midpoint);
      
      if (earlierOrders.length > 0) {
        const earlierRate = earlierOrders.length / Math.max(1, timeOnPlatform / 2);
        const recentRate = recentOrders.length / Math.max(1, timeOnPlatform / 2);
        growthRate = Math.min(50, Math.max(-50, ((recentRate - earlierRate) / Math.max(0.1, earlierRate)) * 100));
      }
    }

    const consistencyScore = this.calculateConsistencyScore(orders);
    const formalityIndicators = this.calculateFormalityScore(orders, ledgerEntries);

    return {
      timeOnPlatform,
      growthRate,
      consistencyScore,
      formalityIndicators
    };
  }

  private calculateConsistencyScore(orders: any[]): number {
    if (orders.length < 7) return 0;

    // Check daily order variance
    const dailyOrders: { [date: string]: number } = {};
    orders.forEach(order => {
      const date = new Date(order.createdAt).toDateString();
      dailyOrders[date] = (dailyOrders[date] || 0) + 1;
    });

    const dailyCounts = Object.values(dailyOrders);
    const avg = dailyCounts.reduce((sum, count) => sum + count, 0) / dailyCounts.length;
    const variance = dailyCounts.reduce((sum, count) => sum + Math.pow(count - avg, 2), 0) / dailyCounts.length;
    
    // Lower variance = higher consistency
    return Math.max(0, 100 - variance * 10);
  }

  private calculateFormalityScore(orders: any[], ledgerEntries: any[]): number {
    if (orders.length === 0) return 0;

    let formalityPoints = 0;
    
    // Formal payment methods (mobile money in Ghana context is formal)
    const formalPayments = orders.filter(order => 
      order.paymentMethod === 'momo' || order.paymentMethod === 'mobile_money' || order.paymentMethod === 'card'
    );
    formalityPoints += (formalPayments.length / orders.length) * 30;

    // Receipt generation (orders with receipts are more formal)
    const receiptsIssued = orders.filter(order => order.receiptGenerated || order.receiptUrl);
    formalityPoints += (receiptsIssued.length / orders.length) * 25;

    // Customer records (orders with buyer IDs show customer tracking)
    const customerRecords = orders.filter(order => order.buyerId);
    formalityPoints += (customerRecords.length / orders.length) * 25;

    // Credit tracking through ledger entries (formal businesses track credit)
    const creditEntries = ledgerEntries.filter(entry => 
      entry.entryType === 'sale_credit' || entry.entryType === 'repayment'
    );
    const hasActiveCreditSystem = creditEntries.length > 0;
    if (hasActiveCreditSystem) {
      formalityPoints += 20;
    }

    return Math.min(100, formalityPoints);
  }

  async classifyBusinessType(patterns: SellerBehaviorPattern): Promise<BusinessTypeClassification> {
    const classifications: Array<{type: string, score: number, reasoning: string[]}> = [];

    // Analyze against each business type
    for (const [businessType, rules] of Object.entries(BUSINESS_TYPE_RULES)) {
      const { score, reasoning } = this.calculateTypeScore(patterns, rules, businessType);
      classifications.push({ type: businessType, score, reasoning });
    }

    // Find best match
    classifications.sort((a, b) => b.score - a.score);
    const bestMatch = classifications[0];
    
    const confidence = Math.min(100, bestMatch.score);
    const businessCharacteristics = this.determineBusinessCharacteristics(patterns);
    const recommendedFeatures = this.getRecommendedFeatures(bestMatch.type, patterns);
    const optimalConfiguration = this.getOptimalConfiguration(bestMatch.type, businessCharacteristics);

    return {
      sellerId: patterns.sellerId,
      detectedType: bestMatch.type,
      confidence,
      reasoning: bestMatch.reasoning,
      businessCharacteristics,
      recommendedFeatures,
      optimalConfiguration,
      lastDetectionAt: new Date().toISOString(),
      accuracyScore: confidence // Simplified - in real system, track historical accuracy
    };
  }

  private calculateTypeScore(patterns: SellerBehaviorPattern, rules: any, businessType: string): { score: number, reasoning: string[] } {
    let score = 0;
    const reasoning: string[] = [];
    const indicators = rules.indicators;

    // Transaction value analysis
    if (indicators.avgTransactionValue) {
      const { min = 0, max = Infinity } = indicators.avgTransactionValue;
      if (patterns.transactionPatterns.avgTransactionValue >= min && 
          patterns.transactionPatterns.avgTransactionValue <= max) {
        score += 20;
        reasoning.push(`Average transaction value (GH₵${patterns.transactionPatterns.avgTransactionValue.toFixed(2)}) fits ${businessType} profile`);
      }
    }

    // Credit sales analysis
    if (indicators.creditSalesRate || indicators.cashSalesPercentage) {
      const creditPercentage = patterns.customerPatterns.creditSalesPercentage;
      if (indicators.creditSalesRate) {
        const { min = 0, max = 100 } = indicators.creditSalesRate;
        if (creditPercentage >= min && creditPercentage <= max) {
          score += 15;
          reasoning.push(`Credit sales rate (${creditPercentage.toFixed(1)}%) matches ${businessType} pattern`);
        }
      }
      if (indicators.cashSalesPercentage) {
        const cashPercentage = 100 - creditPercentage;
        if (cashPercentage >= indicators.cashSalesPercentage.min) {
          score += 15;
          reasoning.push(`High cash sales (${cashPercentage.toFixed(1)}%) typical for ${businessType}`);
        }
      }
    }

    // Category diversity
    if (indicators.categoryDiversity || indicators.simpleCategoryFocus) {
      const categoryCount = patterns.inventoryPatterns.categoryDiversity;
      if (indicators.categoryDiversity && categoryCount >= indicators.categoryDiversity.min) {
        score += 15;
        reasoning.push(`Product diversity (${categoryCount} categories) suggests ${businessType} operation`);
      }
      if (indicators.simpleCategoryFocus && categoryCount <= indicators.simpleCategoryFocus.max) {
        score += 15;
        reasoning.push(`Focused product range (${categoryCount} categories) typical for ${businessType}`);
      }
    }

    // Tech usage
    if (indicators.techUsage || indicators.lowTechUsage) {
      const techScore = patterns.techUsagePatterns.featureAdoptionScore;
      if (indicators.techUsage && techScore >= indicators.techUsage.min) {
        score += 10;
        reasoning.push(`Technology adoption (${techScore.toFixed(0)}%) indicates ${businessType} sophistication`);
      }
      if (indicators.lowTechUsage && techScore <= indicators.lowTechUsage.max) {
        score += 10;
        reasoning.push(`Simple tech usage (${techScore.toFixed(0)}%) fits ${businessType} profile`);
      }
    }

    // Walk-in rate
    if (indicators.highWalkInRate) {
      const walkInRate = patterns.customerPatterns.walkInPercentage;
      if (walkInRate >= indicators.highWalkInRate.min) {
        score += 10;
        reasoning.push(`High walk-in rate (${walkInRate.toFixed(1)}%) characteristic of ${businessType}`);
      }
    }

    // Inventory turnover
    if (indicators.inventoryTurnover || indicators.lowInventoryTurnover) {
      const turnover = patterns.inventoryPatterns.turnoverRate;
      if (indicators.inventoryTurnover && turnover >= indicators.inventoryTurnover.min) {
        score += 10;
        reasoning.push(`Inventory turnover (${turnover.toFixed(1)}x) suggests active ${businessType}`);
      }
      if (indicators.lowInventoryTurnover && turnover <= indicators.lowInventoryTurnover.max) {
        score += 10;
        reasoning.push(`Lower turnover (${turnover.toFixed(1)}x) typical for ${businessType}`);
      }
    }

    // Peak hour concentration for restaurants
    if (indicators.peakHourConcentration && businessType === 'restaurant') {
      const peakHours = patterns.transactionPatterns.peakHours.length;
      if (peakHours >= 2 && peakHours <= 4) {
        score += 20;
        reasoning.push(`Concentrated peak hours (${peakHours} periods) indicates meal-based business`);
      }
    }

    return { score: Math.min(100, score), reasoning };
  }

  private determineBusinessCharacteristics(patterns: SellerBehaviorPattern) {
    const avgTransaction = patterns.transactionPatterns.avgTransactionValue;
    const categoryCount = patterns.inventoryPatterns.categoryDiversity;
    const techScore = patterns.techUsagePatterns.featureAdoptionScore;
    const formalityScore = patterns.businessMetrics.formalityIndicators;

    return {
      scale: avgTransaction < 25 ? 'micro' as const : avgTransaction < 100 ? 'small' as const : 'medium' as const,
      formality: formalityScore < 40 ? 'informal' as const : formalityScore < 70 ? 'semi-formal' as const : 'formal' as const,
      complexity: categoryCount < 5 ? 'simple' as const : categoryCount < 15 ? 'moderate' as const : 'complex' as const,
      techSavviness: techScore < 40 ? 'traditional' as const : techScore < 70 ? 'comfortable' as const : 'power' as const,
      customerBase: patterns.customerPatterns.walkInPercentage > 80 ? 'local' as const : 'mixed' as const
    };
  }

  private getRecommendedFeatures(businessType: string, patterns: SellerBehaviorPattern): string[] {
    const features: string[] = [];

    // Base features for all types
    features.push('basic_pos', 'payment_tracking');

    switch (businessType) {
      case 'market_vendor':
        features.push('simple_inventory', 'credit_customer_tracking', 'ambassador_support');
        break;
      case 'retail_shop':
        features.push('advanced_inventory', 'analytics_dashboard', 'customer_database', 'bulk_pricing');
        break;
      case 'restaurant':
        features.push('table_management', 'order_queue', 'peak_hour_analytics');
        break;
      case 'wholesale':
        features.push('bulk_order_management', 'credit_terms', 'business_customer_portal');
        break;
      case 'mini_supermarket':
        features.push('category_management', 'supplier_tracking', 'profit_analytics', 'loyalty_programs');
        break;
    }

    // Add tech-appropriate features
    if (patterns.techUsagePatterns.featureAdoptionScore > 60) {
      features.push('mobile_app', 'cloud_backup', 'api_integrations');
    }

    return features;
  }

  private getOptimalConfiguration(businessType: string, characteristics: any) {
    const configs = {
      market_vendor: {
        posMode: 'simple' as const,
        inventoryLevel: 'basic' as const,
        analyticsDepth: 'essential' as const,
        supportLevel: 'guided' as const
      },
      retail_shop: {
        posMode: 'standard' as const,
        inventoryLevel: 'intermediate' as const,
        analyticsDepth: 'detailed' as const,
        supportLevel: 'self-service' as const
      },
      restaurant: {
        posMode: 'standard' as const,
        inventoryLevel: 'basic' as const,
        analyticsDepth: 'detailed' as const,
        supportLevel: 'guided' as const
      },
      wholesale: {
        posMode: 'advanced' as const,
        inventoryLevel: 'comprehensive' as const,
        analyticsDepth: 'advanced' as const,
        supportLevel: 'self-service' as const
      },
      mini_supermarket: {
        posMode: 'advanced' as const,
        inventoryLevel: 'comprehensive' as const,
        analyticsDepth: 'advanced' as const,
        supportLevel: 'self-service' as const
      }
    };

    return configs[businessType as keyof typeof configs] || configs.retail_shop;
  }
}