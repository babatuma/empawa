import type { IStorage } from '../storage';
import type { 
  EnterpriseSubscription, 
  EnterpriseApiKey,
  PricingTierConfig,
  PRICING_TIERS 
} from '@shared/schema';

/**
 * Enterprise Subscription Service
 * 
 * Enforces pricing tier access controls for Ghana Price Intelligence API
 * Revenue Model: $150K-400K annual subscriptions
 */

export interface SubscriptionValidationResult {
  isValid: boolean;
  subscription?: EnterpriseSubscription;
  apiKey?: EnterpriseApiKey;
  errorCode?: 'INVALID_KEY' | 'SUSPENDED_KEY' | 'EXCEEDED_QUOTA' | 'INSUFFICIENT_TIER' | 'EXPIRED_SUBSCRIPTION';
  errorMessage?: string;
  remainingQuota?: {
    dailyApiCalls: number;
    monthlyExportGB: number;
  };
}

export interface ApiQuotaUsage {
  dailyApiCalls: number;
  monthlyExportSizeGB: number;
  currentConcurrentConnections: number;
}

export class EnterpriseSubscriptionService {
  constructor(private storage: IStorage) {}

  /**
   * Validate API key and check subscription access
   */
  async validateApiAccess(
    apiKey: string,
    endpoint: string,
    requestedDataPoints?: number
  ): Promise<SubscriptionValidationResult> {
    try {
      // Extract key hash for lookup
      const keyHash = this.hashApiKey(apiKey);
      
      // Get API key from storage
      const apiKeyRecord = await this.getApiKeyByHash(keyHash);
      if (!apiKeyRecord) {
        return {
          isValid: false,
          errorCode: 'INVALID_KEY',
          errorMessage: 'Invalid API key'
        };
      }

      // Check if key is active
      if (apiKeyRecord.status !== 'active') {
        return {
          isValid: false,
          errorCode: 'SUSPENDED_KEY',
          errorMessage: 'API key is suspended or revoked'
        };
      }

      // Get subscription details
      const subscription = await this.getSubscription(apiKeyRecord.subscriptionId);
      if (!subscription) {
        return {
          isValid: false,
          errorCode: 'EXPIRED_SUBSCRIPTION',
          errorMessage: 'Subscription not found or expired'
        };
      }

      // Check subscription status
      if (subscription.status !== 'active') {
        return {
          isValid: false,
          errorCode: 'SUSPENDED_KEY',
          errorMessage: 'Subscription is not active'
        };
      }

      // Get current usage
      const usage = await this.getCurrentUsage(subscription.id);
      
      // Check daily API quota
      if (usage.dailyApiCalls >= subscription.dailyApiLimit) {
        return {
          isValid: false,
          errorCode: 'EXCEEDED_QUOTA',
          errorMessage: `Daily API limit of ${subscription.dailyApiLimit} requests exceeded`,
          remainingQuota: {
            dailyApiCalls: 0,
            monthlyExportGB: Math.max(0, subscription.monthlyDataExportLimit - usage.monthlyExportSizeGB)
          }
        };
      }

      // Check endpoint permissions
      const hasPermission = await this.checkEndpointPermission(subscription, endpoint);
      if (!hasPermission) {
        return {
          isValid: false,
          errorCode: 'INSUFFICIENT_TIER',
          errorMessage: `Endpoint ${endpoint} requires higher subscription tier`
        };
      }

      return {
        isValid: true,
        subscription,
        apiKey: apiKeyRecord,
        remainingQuota: {
          dailyApiCalls: subscription.dailyApiLimit - usage.dailyApiCalls,
          monthlyExportGB: subscription.monthlyDataExportLimit - usage.monthlyExportSizeGB
        }
      };
    } catch (error) {
      console.error('Subscription validation error:', error);
      return {
        isValid: false,
        errorCode: 'INVALID_KEY',
        errorMessage: 'Internal validation error'
      };
    }
  }

  /**
   * Check if subscription tier allows access to specific endpoint
   */
  async checkEndpointPermission(subscription: EnterpriseSubscription, endpoint: string): Promise<boolean> {
    const tier = subscription.subscriptionTier;
    
    // Get tier configuration
    const tierConfig = this.getTierConfig(tier);
    if (!tierConfig) return false;

    // Define endpoint permission requirements
    const endpointPermissions: Record<string, keyof PricingTierConfig['features']> = {
      '/api/pi/observations/export': 'bulkExport',
      '/api/pi/reports/custom': 'customReports', 
      '/api/pi/webhooks': 'webhooks',
      '/api/pi/support/dedicated': 'dedicatedSupport'
    };

    // Check if endpoint requires special permission
    const requiredFeature = endpointPermissions[endpoint];
    if (requiredFeature) {
      return tierConfig.features[requiredFeature];
    }

    // Basic endpoints are accessible to all active subscriptions
    return true;
  }

  /**
   * Apply data quality filters based on subscription tier
   */
  applyTierDataFilters(subscription: EnterpriseSubscription, filters: any): any {
    const tierConfig = this.getTierConfig(subscription.subscriptionTier);
    if (!tierConfig) return filters;

    return {
      ...filters,
      minQualityScore: Math.max(
        filters.minQualityScore || 0,
        tierConfig.features.minQualityScore
      ),
      // Limit historical data access
      maxHistoricalYears: Math.min(
        filters.maxHistoricalYears || tierConfig.features.historicalYears,
        tierConfig.features.historicalYears
      ),
      // Apply market/commodity restrictions
      allowedMarkets: subscription.allowedMarkets?.length > 0 
        ? subscription.allowedMarkets 
        : filters.allowedMarkets,
      allowedCommodities: subscription.allowedCommodities?.length > 0
        ? subscription.allowedCommodities
        : filters.allowedCommodities
    };
  }

  /**
   * Record API usage for billing and quota tracking
   */
  async recordApiUsage(
    apiKeyId: string,
    subscriptionId: string,
    endpoint: string,
    method: string,
    responseStatus: number,
    responseTimeMs: number,
    dataPointsServed: number,
    clientIp?: string,
    userAgent?: string
  ): Promise<void> {
    try {
      // Insert usage record
      await this.insertApiUsage({
        apiKeyId,
        subscriptionId,
        endpoint,
        method,
        requestTimestamp: new Date(),
        responseStatus,
        responseTimeMs,
        dataPointsServed,
        clientIpAddress: clientIp || 'unknown',
        userAgent: userAgent || 'unknown',
        requestId: this.generateRequestId()
      });

      // Update API key last used timestamp
      await this.updateApiKeyLastUsed(apiKeyId);
    } catch (error) {
      console.error('Failed to record API usage:', error);
      // Non-blocking - don't fail the request if usage recording fails
    }
  }

  /**
   * Get subscription pricing tier configuration
   */
  getTierConfig(tier: string): any {
    // Use static tier configurations to avoid CommonJS require
    const tierConfigs = {
      basic: {
        monthlyPrice: 99,
        annualPrice: 990,
        features: {
          dailyApiLimit: 1000,
          monthlyDataExportLimitGB: 10,
          concurrentConnections: 5,
          historicalYears: 1
        }
      },
      professional: {
        monthlyPrice: 299,
        annualPrice: 2990,
        features: {
          dailyApiLimit: 10000,
          monthlyDataExportLimitGB: 100,
          concurrentConnections: 25,
          historicalYears: 5
        }
      },
      enterprise: {
        monthlyPrice: 999,
        annualPrice: 9990,
        features: {
          dailyApiLimit: 100000,
          monthlyDataExportLimitGB: 1000,
          concurrentConnections: 100,
          historicalYears: 10
        }
      }
    };
    return (tierConfigs as any)[tier] || null;
  }

  /**
   * Create new enterprise subscription with pricing tier
   */
  async createSubscription(
    organizationId: string,
    tier: 'basic' | 'professional' | 'enterprise',
    billingCycle: 'monthly' | 'annual' = 'annual'
  ): Promise<string> {
    const tierConfig = this.getTierConfig(tier);
    if (!tierConfig) {
      throw new Error(`Invalid subscription tier: ${tier}`);
    }

    const price = billingCycle === 'annual' ? tierConfig.annualPrice : tierConfig.monthlyPrice;
    
    return await this.insertSubscription({
      organizationId,
      subscriptionTier: tier,
      status: 'active',
      billingCycle,
      monthlyPrice: tierConfig.monthlyPrice,
      annualPrice: tierConfig.annualPrice,
      currentPrice: price,
      
      // Set limits from tier config
      dailyApiLimit: tierConfig.features.dailyApiLimit,
      monthlyDataExportLimit: tierConfig.features.monthlyDataExportLimitGB,
      concurrentApiConnections: tierConfig.features.concurrentConnections,
      allowHistoricalYears: tierConfig.features.historicalYears,
      
      // Feature flags
      allowRealTimeAccess: tierConfig.features.realTimeAccess,
      allowBulkExport: tierConfig.features.bulkExport,
      allowCustomReports: tierConfig.features.customReports,
      allowApiWebhooks: tierConfig.features.webhooks,
      allowDedicatedSupport: tierConfig.features.dedicatedSupport,
      
      // SLA settings
      slaUptimePercent: tierConfig.sla.uptimePercent,
      slaResponseTimeMs: tierConfig.sla.responseTimeMs,
      slaDataFreshnessMinutes: tierConfig.sla.dataFreshnessMinutes
    });
  }

  // Private helper methods

  private hashApiKey(apiKey: string): string {
    // Simple hash for demo - in production, use proper cryptographic hashing
    return Buffer.from(apiKey).toString('base64');
  }

  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private async getApiKeyByHash(keyHash: string): Promise<EnterpriseApiKey | null> {
    // This would be implemented in the storage layer
    console.log('Looking up API key by hash:', keyHash.substring(0, 10) + '...');
    
    // For demo, return a mock enterprise API key
    return {
      id: 'ak_demo_123',
      subscriptionId: 'sub_demo_456',
      keyName: 'Demo API Key',
      keyHash,
      keyPrefix: 'ek_live_',
      status: 'active',
      permissions: ['read_observations', 'export_data'],
      ipWhitelist: [],
      lastUsedAt: null,
      expiresAt: null,
      createdBy: 'demo@example.com',
      createdAt: new Date(),
      revokedAt: null,
      revokedBy: null
    };
  }

  private async getSubscription(subscriptionId: string): Promise<EnterpriseSubscription | null> {
    console.log('Looking up subscription:', subscriptionId);
    
    // For demo, return mock enterprise subscription
    return {
      id: subscriptionId,
      organizationId: 'org_demo_789',
      subscriptionTier: 'enterprise',
      status: 'active',
      billingCycle: 'annual',
      monthlyPrice: 35000,
      annualPrice: 350000,
      currentPrice: 350000,
      dailyApiLimit: 50000,
      monthlyDataExportLimit: 200,
      concurrentApiConnections: 25,
      allowedMarkets: [],
      allowedCommodities: [],
      allowedRegions: [],
      allowHistoricalYears: 5,
      minQualityScore: 90.0,
      allowRealTimeAccess: true,
      allowBulkExport: true,
      allowCustomReports: true,
      allowApiWebhooks: true,
      allowDedicatedSupport: true,
      slaUptimePercent: 99.9,
      slaResponseTimeMs: 200,
      slaDataFreshnessMinutes: 15,
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  private async getCurrentUsage(subscriptionId: string): Promise<ApiQuotaUsage> {
    console.log('Getting current usage for subscription:', subscriptionId);
    
    // For demo, return mock usage
    return {
      dailyApiCalls: 12547, // Well within enterprise limit of 50,000
      monthlyExportSizeGB: 25.3, // Well within enterprise limit of 200GB
      currentConcurrentConnections: 3
    };
  }

  private async insertApiUsage(usage: any): Promise<void> {
    console.log('Recording API usage:', {
      endpoint: usage.endpoint,
      dataPoints: usage.dataPointsServed,
      responseTime: usage.responseTimeMs + 'ms'
    });
  }

  private async updateApiKeyLastUsed(apiKeyId: string): Promise<void> {
    console.log('Updated last used timestamp for API key:', apiKeyId);
  }

  private async insertSubscription(subscription: any): Promise<string> {
    console.log('Creating new subscription:', {
      tier: subscription.subscriptionTier,
      price: subscription.currentPrice,
      cycle: subscription.billingCycle
    });
    return 'sub_' + Math.random().toString(36).substr(2, 9);
  }
}