// Tenant Configuration Manager - Multi-tenant feature control and subscription management
import { EmpawaCoreComponents } from '../compositions/CompositionBuilder';

// Subscription Plans
export type SubscriptionPlan = 'free' | 'basic' | 'pro' | 'enterprise';

// Feature Categories
export interface FeatureFlags {
  // Core Commerce Features
  commerce: {
    enableSocialCommerce: boolean;
    enableCreditSales: boolean;
    enableBulkOrders: boolean;
    enableReservations: boolean;
    enableAuctions: boolean;
    maxProductsPerSeller: number;
    acceptedPaymentMethods: ('cash' | 'mtn_momo' | 'vodafone_cash' | 'airteltigo_money' | 'credit')[];
    momoProviders: ('mtn_momo' | 'vodafone_cash' | 'airteltigo_money')[];
  };
  
  // Intelligence & AI Features  
  intelligence: {
    enableFatimaAI: boolean;
    enablePriceAlerts: boolean;
    enableMarketInsights: boolean;
    enableCreditScoring: boolean;
    enablePersonalizedRecommendations: boolean;
    enableVoiceInteraction: boolean;
    maxAIRequestsPerDay: number;
    aiPersonality: 'basic' | 'premium' | 'enterprise';
  };
  
  // Communication Features
  communication: {
    channels: ('sms' | 'whatsapp' | 'voice' | 'ussd')[];
    enableMultiLanguage: boolean;
    enableBulkMessaging: boolean;
    enableTemplateMessages: boolean;
    maxMessagesPerDay: number;
    supportedLanguages: ('en' | 'tw')[];
  };
  
  // Social & Community Features
  social: {
    enableSocialFeeds: boolean;
    enableStoriesAndChannels: boolean;
    enableLiveAuctions: boolean;
    enableGroupBuying: boolean;
    enableFollowSystem: boolean;
    enableBusinessProfiles: boolean;
    maxFollowersAllowed: number;
    enableInfluencerFeatures: boolean;
  };
  
  // Enterprise & B2B Features
  enterprise: {
    enableAPIAccess: boolean;
    enableWebhooks: boolean;
    enableCustomReporting: boolean;
    enableWhitelabel: boolean;
    enableBulkUserManagement: boolean;
    maxAPICallsPerDay: number;
    enableRealTimeAnalytics: boolean;
  };
  
  // Logistics & Delivery
  logistics: {
    enableDelivery: boolean;
    enableVehicleTracking: boolean;
    enableAmbassadorNetwork: boolean;
    deliveryMethods: ('standard' | 'express' | 'pickup' | 'ambassador')[];
    maxDeliveryDistance: number;
    enableLogisticsInsights: boolean;
  };
}

// Subscription Plan Definitions
const PLAN_FEATURES: Record<SubscriptionPlan, FeatureFlags> = {
  free: {
    commerce: {
      enableSocialCommerce: true,
      enableCreditSales: false,
      enableBulkOrders: false,
      enableReservations: false,
      enableAuctions: false,
      maxProductsPerSeller: 10,
      acceptedPaymentMethods: ['cash', 'mtn_momo'],
      momoProviders: ['mtn_momo']
    },
    intelligence: {
      enableFatimaAI: true,
      enablePriceAlerts: false,
      enableMarketInsights: false,
      enableCreditScoring: false,
      enablePersonalizedRecommendations: false,
      enableVoiceInteraction: false,
      maxAIRequestsPerDay: 10,
      aiPersonality: 'basic'
    },
    communication: {
      channels: ['sms'],
      enableMultiLanguage: false,
      enableBulkMessaging: false,
      enableTemplateMessages: false,
      maxMessagesPerDay: 50,
      supportedLanguages: ['en']
    },
    social: {
      enableSocialFeeds: true,
      enableStoriesAndChannels: false,
      enableLiveAuctions: false,
      enableGroupBuying: false,
      enableFollowSystem: true,
      enableBusinessProfiles: false,
      maxFollowersAllowed: 100,
      enableInfluencerFeatures: false
    },
    enterprise: {
      enableAPIAccess: false,
      enableWebhooks: false,
      enableCustomReporting: false,
      enableWhitelabel: false,
      enableBulkUserManagement: false,
      maxAPICallsPerDay: 0,
      enableRealTimeAnalytics: false
    },
    logistics: {
      enableDelivery: false,
      enableVehicleTracking: false,
      enableAmbassadorNetwork: false,
      deliveryMethods: ['pickup'],
      maxDeliveryDistance: 0,
      enableLogisticsInsights: false
    }
  },
  
  basic: {
    commerce: {
      enableSocialCommerce: true,
      enableCreditSales: true,
      enableBulkOrders: false,
      enableReservations: true,
      enableAuctions: false,
      maxProductsPerSeller: 50,
      acceptedPaymentMethods: ['cash', 'mtn_momo', 'vodafone_cash', 'airteltigo_money', 'credit'],
      momoProviders: ['mtn_momo', 'vodafone_cash', 'airteltigo_money']
    },
    intelligence: {
      enableFatimaAI: true,
      enablePriceAlerts: true,
      enableMarketInsights: true,
      enableCreditScoring: true,
      enablePersonalizedRecommendations: true,
      enableVoiceInteraction: false,
      maxAIRequestsPerDay: 100,
      aiPersonality: 'basic'
    },
    communication: {
      channels: ['sms', 'whatsapp'],
      enableMultiLanguage: true,
      enableBulkMessaging: false,
      enableTemplateMessages: true,
      maxMessagesPerDay: 200,
      supportedLanguages: ['en', 'tw']
    },
    social: {
      enableSocialFeeds: true,
      enableStoriesAndChannels: true,
      enableLiveAuctions: false,
      enableGroupBuying: true,
      enableFollowSystem: true,
      enableBusinessProfiles: true,
      maxFollowersAllowed: 500,
      enableInfluencerFeatures: false
    },
    enterprise: {
      enableAPIAccess: false,
      enableWebhooks: false,
      enableCustomReporting: false,
      enableWhitelabel: false,
      enableBulkUserManagement: false,
      maxAPICallsPerDay: 0,
      enableRealTimeAnalytics: false
    },
    logistics: {
      enableDelivery: true,
      enableVehicleTracking: false,
      enableAmbassadorNetwork: true,
      deliveryMethods: ['standard', 'pickup', 'ambassador'],
      maxDeliveryDistance: 10,
      enableLogisticsInsights: false
    }
  },
  
  pro: {
    commerce: {
      enableSocialCommerce: true,
      enableCreditSales: true,
      enableBulkOrders: true,
      enableReservations: true,
      enableAuctions: true,
      maxProductsPerSeller: 200,
      acceptedPaymentMethods: ['cash', 'mtn_momo', 'vodafone_cash', 'airteltigo_money', 'credit'],
      momoProviders: ['mtn_momo', 'vodafone_cash', 'airteltigo_money']
    },
    intelligence: {
      enableFatimaAI: true,
      enablePriceAlerts: true,
      enableMarketInsights: true,
      enableCreditScoring: true,
      enablePersonalizedRecommendations: true,
      enableVoiceInteraction: true,
      maxAIRequestsPerDay: 500,
      aiPersonality: 'premium'
    },
    communication: {
      channels: ['sms', 'whatsapp', 'voice'],
      enableMultiLanguage: true,
      enableBulkMessaging: true,
      enableTemplateMessages: true,
      maxMessagesPerDay: 1000,
      supportedLanguages: ['en', 'tw']
    },
    social: {
      enableSocialFeeds: true,
      enableStoriesAndChannels: true,
      enableLiveAuctions: true,
      enableGroupBuying: true,
      enableFollowSystem: true,
      enableBusinessProfiles: true,
      maxFollowersAllowed: 2000,
      enableInfluencerFeatures: true
    },
    enterprise: {
      enableAPIAccess: true,
      enableWebhooks: true,
      enableCustomReporting: true,
      enableWhitelabel: false,
      enableBulkUserManagement: true,
      maxAPICallsPerDay: 10000,
      enableRealTimeAnalytics: true
    },
    logistics: {
      enableDelivery: true,
      enableVehicleTracking: true,
      enableAmbassadorNetwork: true,
      deliveryMethods: ['standard', 'express', 'pickup', 'ambassador'],
      maxDeliveryDistance: 25,
      enableLogisticsInsights: true
    }
  },
  
  enterprise: {
    commerce: {
      enableSocialCommerce: true,
      enableCreditSales: true,
      enableBulkOrders: true,
      enableReservations: true,
      enableAuctions: true,
      maxProductsPerSeller: -1, // Unlimited
      acceptedPaymentMethods: ['cash', 'mtn_momo', 'vodafone_cash', 'airteltigo_money', 'credit'],
      momoProviders: ['mtn_momo', 'vodafone_cash', 'airteltigo_money']
    },
    intelligence: {
      enableFatimaAI: true,
      enablePriceAlerts: true,
      enableMarketInsights: true,
      enableCreditScoring: true,
      enablePersonalizedRecommendations: true,
      enableVoiceInteraction: true,
      maxAIRequestsPerDay: -1, // Unlimited
      aiPersonality: 'enterprise'
    },
    communication: {
      channels: ['sms', 'whatsapp', 'voice', 'ussd'],
      enableMultiLanguage: true,
      enableBulkMessaging: true,
      enableTemplateMessages: true,
      maxMessagesPerDay: -1, // Unlimited
      supportedLanguages: ['en', 'tw']
    },
    social: {
      enableSocialFeeds: true,
      enableStoriesAndChannels: true,
      enableLiveAuctions: true,
      enableGroupBuying: true,
      enableFollowSystem: true,
      enableBusinessProfiles: true,
      maxFollowersAllowed: -1, // Unlimited
      enableInfluencerFeatures: true
    },
    enterprise: {
      enableAPIAccess: true,
      enableWebhooks: true,
      enableCustomReporting: true,
      enableWhitelabel: true,
      enableBulkUserManagement: true,
      maxAPICallsPerDay: -1, // Unlimited
      enableRealTimeAnalytics: true
    },
    logistics: {
      enableDelivery: true,
      enableVehicleTracking: true,
      enableAmbassadorNetwork: true,
      deliveryMethods: ['standard', 'express', 'pickup', 'ambassador'],
      maxDeliveryDistance: -1, // Unlimited
      enableLogisticsInsights: true
    }
  }
};

// Tenant Configuration
export interface TenantConfiguration {
  tenantId: string;
  organizationName: string;
  subscriptionPlan: SubscriptionPlan;
  features: FeatureFlags;
  customConfig?: Partial<FeatureFlags>; // Override specific features
  billingInfo: {
    status: 'active' | 'suspended' | 'trial' | 'cancelled';
    trialEndsAt?: Date;
    nextBillingDate?: Date;
    paymentMethod?: 'mtn_momo' | 'vodafone_cash' | 'airteltigo_money' | 'bank_transfer';
  };
  usage: {
    apiCallsToday: number;
    messagesUsedToday: number;
    aiRequestsToday: number;
    activeUsers: number;
  };
  metadata: {
    createdAt: Date;
    lastModifiedAt: Date;
    region: string;
    timezone: string;
  };
}

// Runtime Permission Checker
export class PermissionChecker {
  constructor(private config: TenantConfiguration) {}

  // Check if feature is available for this tenant
  hasFeature<T extends keyof FeatureFlags>(
    category: T, 
    feature: keyof FeatureFlags[T]
  ): boolean {
    return Boolean((this.config.features[category] as any)[feature]);
  }

  // Check usage limits
  canUseFeature(featureType: 'api' | 'messages' | 'ai'): {
    allowed: boolean;
    remaining?: number;
    limit?: number;
  } {
    const usage = this.config.usage;
    
    switch (featureType) {
      case 'api':
        const apiLimit = this.config.features.enterprise.maxAPICallsPerDay;
        if (apiLimit === -1) return { allowed: true };
        return {
          allowed: usage.apiCallsToday < apiLimit,
          remaining: Math.max(0, apiLimit - usage.apiCallsToday),
          limit: apiLimit
        };
        
      case 'messages':
        const messageLimit = this.config.features.communication.maxMessagesPerDay;
        if (messageLimit === -1) return { allowed: true };
        return {
          allowed: usage.messagesUsedToday < messageLimit,
          remaining: Math.max(0, messageLimit - usage.messagesUsedToday),
          limit: messageLimit
        };
        
      case 'ai':
        const aiLimit = this.config.features.intelligence.maxAIRequestsPerDay;
        if (aiLimit === -1) return { allowed: true };
        return {
          allowed: usage.aiRequestsToday < aiLimit,
          remaining: Math.max(0, aiLimit - usage.aiRequestsToday),
          limit: aiLimit
        };
        
      default:
        return { allowed: false };
    }
  }

  // Get available payment methods for this tenant
  getAvailablePaymentMethods(): ('cash' | 'momo' | 'credit')[] {
    return this.config.features.commerce.acceptedPaymentMethods;
  }

  // Get available communication channels
  getAvailableChannels(): ('sms' | 'whatsapp' | 'voice' | 'ussd')[] {
    return this.config.features.communication.channels;
  }
}

// Tenant Configuration Manager
export class TenantConfigurationManager {
  private configs: Map<string, TenantConfiguration> = new Map();

  // Create new tenant configuration
  createTenant(
    tenantId: string,
    organizationName: string,
    plan: SubscriptionPlan = 'free',
    region: string = 'ghana'
  ): TenantConfiguration {
    const config: TenantConfiguration = {
      tenantId,
      organizationName,
      subscriptionPlan: plan,
      features: this.deepClone(PLAN_FEATURES[plan]),
      billingInfo: {
        status: plan === 'free' ? 'active' : 'trial',
        trialEndsAt: plan !== 'free' ? new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) : undefined
      },
      usage: {
        apiCallsToday: 0,
        messagesUsedToday: 0,
        aiRequestsToday: 0,
        activeUsers: 0
      },
      metadata: {
        createdAt: new Date(),
        lastModifiedAt: new Date(),
        region,
        timezone: 'Africa/Accra'
      }
    };

    this.configs.set(tenantId, config);
    return config;
  }

  // Get tenant configuration
  getTenantConfig(tenantId: string): TenantConfiguration | null {
    return this.configs.get(tenantId) || null;
  }

  // Get all tenant configurations
  getAllTenants(): TenantConfiguration[] {
    return Array.from(this.configs.values());
  }

  // Update subscription plan (upgrade/downgrade)
  updateSubscriptionPlan(
    tenantId: string, 
    newPlan: SubscriptionPlan
  ): { success: boolean; changes: string[]; errors: string[] } {
    const config = this.configs.get(tenantId);
    if (!config) {
      return { success: false, changes: [], errors: ['Tenant not found'] };
    }

    const oldPlan = config.subscriptionPlan;
    const changes: string[] = [];
    const errors: string[] = [];

    // Check if downgrading with current usage exceeding new limits
    if (this.isPlanDowngrade(oldPlan, newPlan)) {
      const violations = this.checkDowngradeViolations(config, newPlan);
      if (violations.length > 0) {
        return { 
          success: false, 
          changes: [], 
          errors: [`Cannot downgrade: ${violations.join(', ')}`] 
        };
      }
    }

    // Apply new plan features
    config.subscriptionPlan = newPlan;
    config.features = this.deepClone(PLAN_FEATURES[newPlan]);
    
    // Apply any existing custom overrides (if compatible)
    if (config.customConfig) {
      config.features = this.mergeFeatures(config.features, config.customConfig);
    }

    config.metadata.lastModifiedAt = new Date();

    // Reset usage for new billing period if upgrading
    if (!this.isPlanDowngrade(oldPlan, newPlan)) {
      config.usage.apiCallsToday = 0;
      config.usage.messagesUsedToday = 0;
      config.usage.aiRequestsToday = 0;
    }

    changes.push(`Plan updated from ${oldPlan} to ${newPlan}`);

    return { success: true, changes, errors };
  }

  // Add custom feature override
  addCustomFeature(
    tenantId: string, 
    customFeatures: Partial<FeatureFlags>
  ): { success: boolean; errors: string[] } {
    const config = this.configs.get(tenantId);
    if (!config) {
      return { success: false, errors: ['Tenant not found'] };
    }

    config.customConfig = { ...config.customConfig, ...customFeatures };
    config.features = this.mergeFeatures(config.features, customFeatures);
    config.metadata.lastModifiedAt = new Date();

    return { success: true, errors: [] };
  }

  // Track feature usage
  trackUsage(
    tenantId: string, 
    usageType: 'api' | 'messages' | 'ai',
    amount: number = 1
  ): void {
    const config = this.configs.get(tenantId);
    if (!config) return;

    switch (usageType) {
      case 'api':
        config.usage.apiCallsToday += amount;
        break;
      case 'messages':
        config.usage.messagesUsedToday += amount;
        break;
      case 'ai':
        config.usage.aiRequestsToday += amount;
        break;
    }
  }

  // Create permission checker for tenant
  getPermissionChecker(tenantId: string): PermissionChecker | null {
    const config = this.configs.get(tenantId);
    if (!config) return null;
    
    return new PermissionChecker(config);
  }

  // Get configuration for CompositionBuilder
  getCompositionConfig(tenantId: string): any {
    const config = this.configs.get(tenantId);
    if (!config) return null;

    return {
      commerce: config.features.commerce,
      intelligence: config.features.intelligence,
      communication: config.features.communication,
      social: config.features.social,
      enterprise: config.features.enterprise,
      logistics: config.features.logistics
    };
  }

  // Helper methods
  private isPlanDowngrade(oldPlan: SubscriptionPlan, newPlan: SubscriptionPlan): boolean {
    const planOrder = { 'enterprise': 4, 'pro': 3, 'basic': 2, 'free': 1 };
    return planOrder[newPlan] < planOrder[oldPlan];
  }

  private checkDowngradeViolations(config: TenantConfiguration, newPlan: SubscriptionPlan): string[] {
    const violations: string[] = [];
    const newLimits = PLAN_FEATURES[newPlan];

    // Check current usage against new limits
    if (config.usage.apiCallsToday > newLimits.enterprise.maxAPICallsPerDay && 
        newLimits.enterprise.maxAPICallsPerDay !== -1) {
      violations.push(`API usage exceeds ${newPlan} plan limit`);
    }

    if (config.usage.messagesUsedToday > newLimits.communication.maxMessagesPerDay &&
        newLimits.communication.maxMessagesPerDay !== -1) {
      violations.push(`Message usage exceeds ${newPlan} plan limit`);
    }

    return violations;
  }

  private deepClone<T>(obj: T): T {
    return JSON.parse(JSON.stringify(obj));
  }

  private mergeFeatures(base: FeatureFlags, override: Partial<FeatureFlags>): FeatureFlags {
    const result = this.deepClone(base);
    
    for (const category in override) {
      if (override[category as keyof FeatureFlags]) {
        result[category as keyof FeatureFlags] = {
          ...result[category as keyof FeatureFlags],
          ...override[category as keyof FeatureFlags]
        } as any;
      }
    }
    
    return result;
  }
}

// Singleton instance
export const tenantConfigManager = new TenantConfigurationManager();

export default TenantConfigurationManager;