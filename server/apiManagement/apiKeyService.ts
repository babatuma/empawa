import { randomBytes, createHash } from 'crypto';
import { storage } from '../storage';
import type { 
  ApiKey, 
  InsertApiKey, 
  ApiKeyResponse, 
  UsageStatsResponse,
  SubscriptionDetailsResponse 
} from '@shared/schema';

/**
 * Enterprise-grade API Key Management Service
 * Following EODHD standards for financial data API management
 */
export class ApiKeyManagementService {
  /**
   * Generate a new API key with Ghana-specific prefix
   * Format: gpa_live_<random> or gpa_test_<random>
   */
  private generateApiKey(environment: 'live' | 'test' = 'live'): { key: string; hash: string; prefix: string } {
    const randomPart = randomBytes(32).toString('hex');
    const key = `gpa_${environment}_${randomPart}`;
    const hash = createHash('sha256').update(key).digest('hex');
    const prefix = key.substring(0, 12); // Show first 12 chars: gpa_live_12ab

    return { key, hash, prefix };
  }

  /**
   * Create a new API key for a user
   */
  async createApiKey(params: {
    userId: number;
    keyName: string;
    subscriptionTier: 'free' | 'professional' | 'enterprise';
    environment?: 'live' | 'test';
    customLimits?: {
      dailyLimit?: number;
      minuteLimit?: number;
    };
  }): Promise<{ apiKey: string; keyData: ApiKeyResponse }> {
    const { key, hash, prefix } = this.generateApiKey(params.environment);

    // Get tier limits
    const tierLimits = this.getTierLimits(params.subscriptionTier);
    
    const insertData: InsertApiKey = {
      userId: params.userId,
      keyName: params.keyName,
      keyHash: hash,
      keyPrefix: prefix,
      subscriptionTier: params.subscriptionTier,
      dailyLimit: params.customLimits?.dailyLimit ?? tierLimits.dailyLimit,
      minuteLimit: params.customLimits?.minuteLimit ?? tierLimits.minuteLimit,
      isActive: true,
      permissions: JSON.stringify(['price_data', 'market_data', 'analytics']),
    };

    const createdKey = await storage.createApiKey(insertData);

    const keyResponse: ApiKeyResponse = {
      id: createdKey.id,
      keyName: createdKey.keyName,
      keyPrefix: createdKey.keyPrefix,
      subscriptionTier: createdKey.subscriptionTier,
      dailyLimit: createdKey.dailyLimit,
      minuteLimit: createdKey.minuteLimit,
      isActive: createdKey.isActive,
      createdAt: createdKey.createdAt.toISOString(),
      expiresAt: createdKey.expiresAt?.toISOString(),
      permissions: JSON.parse(createdKey.permissions as string),
    };

    return { apiKey: key, keyData: keyResponse };
  }

  /**
   * Get tier limits based on subscription level
   * Following EODHD pricing model: Free (20/day) → Professional (100K/day) → Enterprise (Unlimited)
   */
  private getTierLimits(tier: 'free' | 'professional' | 'enterprise') {
    const limits = {
      free: {
        dailyLimit: 1000,
        minuteLimit: 60,
        features: {
          historicalDataAccess: false,
          realTimeStreaming: false,
          customAlerts: false,
          prioritySupport: false,
          webhookSupport: false,
          bulkDownloads: false,
        }
      },
      professional: {
        dailyLimit: 100000,
        minuteLimit: 1000,
        features: {
          historicalDataAccess: true,
          realTimeStreaming: true,
          customAlerts: true,
          prioritySupport: true,
          webhookSupport: true,
          bulkDownloads: true,
        }
      },
      enterprise: {
        dailyLimit: 1000000, // 1M requests per day
        minuteLimit: 5000,   // 5K requests per minute
        features: {
          historicalDataAccess: true,
          realTimeStreaming: true,
          customAlerts: true,
          prioritySupport: true,
          webhookSupport: true,
          bulkDownloads: true,
          slaGuarantee: '99.95%',
        }
      }
    };

    return limits[tier];
  }

  /**
   * Validate API key and return key data
   */
  async validateApiKey(apiKey: string): Promise<ApiKey | null> {
    const hash = createHash('sha256').update(apiKey).digest('hex');
    const result = await storage.getApiKeyByHash(hash);
    return result || null;
  }

  /**
   * Get all API keys for a user
   */
  async getUserApiKeys(userId: number): Promise<ApiKeyResponse[]> {
    const keys = await storage.getUserApiKeys(userId);
    
    return keys.map(key => ({
      id: key.id,
      keyName: key.keyName,
      keyPrefix: key.keyPrefix,
      subscriptionTier: key.subscriptionTier,
      dailyLimit: key.dailyLimit,
      minuteLimit: key.minuteLimit,
      isActive: key.isActive,
      lastUsed: key.lastUsed?.toISOString(),
      createdAt: key.createdAt.toISOString(),
      expiresAt: key.expiresAt?.toISOString(),
      permissions: JSON.parse(key.permissions as string),
    }));
  }

  /**
   * Regenerate an API key (security feature)
   */
  async regenerateApiKey(apiKeyId: string, userId: number): Promise<{ apiKey: string; keyData: ApiKeyResponse }> {
    const existingKey = await storage.getApiKey(apiKeyId);
    if (!existingKey || existingKey.userId !== userId) {
      throw new Error('API key not found or unauthorized');
    }

    const { key, hash, prefix } = this.generateApiKey('live');
    
    const updatedKey = await storage.updateApiKey(apiKeyId, {
      keyHash: hash,
      keyPrefix: prefix,
    });

    const keyResponse: ApiKeyResponse = {
      id: updatedKey.id,
      keyName: updatedKey.keyName,
      keyPrefix: updatedKey.keyPrefix,
      subscriptionTier: updatedKey.subscriptionTier,
      dailyLimit: updatedKey.dailyLimit,
      minuteLimit: updatedKey.minuteLimit,
      isActive: updatedKey.isActive,
      createdAt: updatedKey.createdAt.toISOString(),
      expiresAt: updatedKey.expiresAt?.toISOString(),
      permissions: JSON.parse(updatedKey.permissions as string),
    };

    return { apiKey: key, keyData: keyResponse };
  }

  /**
   * Delete an API key
   */
  async deleteApiKey(apiKeyId: string, userId: number): Promise<boolean> {
    const existingKey = await storage.getApiKey(apiKeyId);
    if (!existingKey || existingKey.userId !== userId) {
      throw new Error('API key not found or unauthorized');
    }

    return await storage.deleteApiKey(apiKeyId);
  }

  /**
   * Get usage statistics for an API key
   */
  async getUsageStats(apiKeyId: string, userId: number, days: number = 30): Promise<UsageStatsResponse> {
    const apiKey = await storage.getApiKey(apiKeyId);
    if (!apiKey || apiKey.userId !== userId) {
      throw new Error('API key not found or unauthorized');
    }

    const usage = await storage.getApiUsageStats(apiKeyId, days);
    
    return {
      totalRequests: usage.totalRequests || 0,
      requestsToday: usage.requestsToday || 0,
      requestsThisMonth: usage.requestsThisMonth || 0,
      averageResponseTime: usage.averageResponseTime || 0,
      errorRate: usage.errorRate || 0,
      dataPointsServed: usage.dataPointsServed || 0,
      topEndpoints: usage.topEndpoints || [],
      dailyUsage: usage.dailyUsage || [],
      usage30Days: usage.usage30Days || [],
    };
  }

  /**
   * Get subscription details for a user
   */
  async getSubscriptionDetails(userId: number): Promise<SubscriptionDetailsResponse> {
    const subscription = await storage.getUserSubscription(userId);
    
    if (!subscription) {
      // Return free tier as default
      const freeLimits = this.getTierLimits('free');
      return {
        tier: 'free',
        status: 'active',
        billingCycle: 'monthly',
        pricePerMonth: 0,
        currentPeriodStart: new Date().toISOString(),
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        cancelAtPeriodEnd: false,
        features: {
          dailyApiLimit: freeLimits.dailyLimit,
          minuteApiLimit: freeLimits.minuteLimit,
          ...freeLimits.features,
        },
      };
    }

    const tierLimits = this.getTierLimits(subscription.tier as any);
    
    return {
      tier: subscription.tier as any,
      status: subscription.status as any,
      billingCycle: subscription.billingCycle as any,
      pricePerMonth: subscription.pricePerMonth / 100, // Convert cents to dollars
      currentPeriodStart: subscription.currentPeriodStart.toISOString(),
      currentPeriodEnd: subscription.currentPeriodEnd.toISOString(),
      cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
      features: {
        dailyApiLimit: subscription.customDailyLimit || tierLimits.dailyLimit,
        minuteApiLimit: subscription.customMinuteLimit || tierLimits.minuteLimit,
        ...tierLimits.features,
      },
    };
  }

  // ==================================================================================
  // ENTERPRISE ADMIN MANAGEMENT METHODS
  // ==================================================================================

  /**
   * Admin method: Get all API keys across all users with admin details
   */
  async getAllApiKeysAdmin(filters?: {
    subscriptionTier?: string;
    isActive?: boolean;
    organizationName?: string;
    billingStatus?: string;
    limit?: number;
    offset?: number;
  }): Promise<{
    apiKeys: Array<ApiKeyResponse & {
      userId: number;
      userEmail?: string;
      organizationName?: string;
      billingStatus?: string;
      monthlySpend?: number;
      lastActivity?: string;
    }>;
    pagination: { total: number; limit: number; offset: number };
  }> {
    const keys = await storage.getAllApiKeysWithUserDetails?.(filters) || [];
    
    const enhancedKeys = keys.map(key => ({
      id: key.id,
      keyName: key.keyName,
      keyPrefix: key.keyPrefix,
      subscriptionTier: key.subscriptionTier,
      dailyLimit: key.dailyLimit,
      minuteLimit: key.minuteLimit,
      isActive: key.isActive,
      createdAt: key.createdAt.toISOString(),
      expiresAt: key.expiresAt?.toISOString(),
      permissions: JSON.parse(key.permissions as string),
      userId: key.userId,
      userEmail: key.userEmail,
      organizationName: key.organizationName,
      billingStatus: key.billingStatus,
      monthlySpend: key.monthlySpend,
      lastActivity: key.lastUsed?.toISOString()
    }));

    return {
      apiKeys: enhancedKeys,
      pagination: {
        total: enhancedKeys.length,
        limit: filters?.limit || 50,
        offset: filters?.offset || 0
      }
    };
  }

  /**
   * Admin method: Bulk update API key settings
   */
  async bulkUpdateApiKeys(
    keyIds: string[],
    updates: {
      subscriptionTier?: 'free' | 'professional' | 'enterprise';
      isActive?: boolean;
      dailyLimit?: number;
      minuteLimit?: number;
      permissions?: string[];
      expiresAt?: Date;
    },
    adminUserId: number
  ): Promise<{
    success: boolean;
    results: Array<{ keyId: string; success: boolean; message: string }>;
    summary: { total: number; successful: number; failed: number };
  }> {
    const results = [];
    
    for (const keyId of keyIds) {
      try {
        const existingKey = await storage.getApiKey(keyId);
        if (!existingKey) {
          results.push({ keyId, success: false, message: 'API key not found' });
          continue;
        }

        // Apply tier limits if tier is being updated
        let updateData = { ...updates };
        if (updates.subscriptionTier) {
          const tierLimits = this.getTierLimits(updates.subscriptionTier);
          updateData = {
            ...updates,
            dailyLimit: updates.dailyLimit || tierLimits.dailyLimit,
            minuteLimit: updates.minuteLimit || tierLimits.minuteLimit,
            permissions: updates.permissions || ['price_data', 'market_data', 'analytics']
          };
        }

        if (updateData.permissions) {
          updateData.permissions = JSON.stringify(updateData.permissions) as any;
        }

        await storage.updateApiKey(keyId, updateData);
        
        // Log admin action
        await this.logAdminAction(adminUserId, 'bulk_update', keyId, {
          before: { tier: existingKey.subscriptionTier, active: existingKey.isActive },
          after: updates
        });

        results.push({ keyId, success: true, message: 'Updated successfully' });
      } catch (error) {
        results.push({ keyId, success: false, message: 'Update failed' });
      }
    }

    const successCount = results.filter(r => r.success).length;
    
    return {
      success: successCount > 0,
      results,
      summary: {
        total: keyIds.length,
        successful: successCount,
        failed: keyIds.length - successCount
      }
    };
  }

  /**
   * Admin method: Get enterprise usage analytics across all keys
   */
  async getEnterpriseAnalytics(timeframe: 'day' | 'week' | 'month' = 'month'): Promise<{
    overview: {
      totalActiveKeys: number;
      totalRequests: number;
      totalRevenue: number;
      averageRequestsPerKey: number;
    };
    tierBreakdown: Record<string, {
      keyCount: number;
      requestCount: number;
      revenue: number;
      avgResponseTime: number;
    }>;
    topUsers: Array<{
      userId: number;
      userEmail: string;
      organizationName?: string;
      requestCount: number;
      revenue: number;
      tier: string;
    }>;
    usageTrends: Array<{
      date: string;
      requests: number;
      uniqueUsers: number;
      revenue: number;
    }>;
    errorAnalysis: {
      totalErrors: number;
      errorRate: number;
      topErrorTypes: Array<{ type: string; count: number }>;
    };
  }> {
    const analytics = await storage.getEnterpriseApiAnalytics?.(timeframe) || {};
    
    // Calculate enterprise metrics
    const totalActiveKeys = analytics.totalActiveKeys || 0;
    const totalRequests = analytics.totalRequests || 0;
    const totalRevenue = analytics.totalRevenue || 0;

    return {
      overview: {
        totalActiveKeys,
        totalRequests,
        totalRevenue,
        averageRequestsPerKey: totalActiveKeys > 0 ? Math.round(totalRequests / totalActiveKeys) : 0
      },
      tierBreakdown: analytics.tierBreakdown || {
        free: { keyCount: 0, requestCount: 0, revenue: 0, avgResponseTime: 0 },
        professional: { keyCount: 0, requestCount: 0, revenue: 0, avgResponseTime: 0 },
        enterprise: { keyCount: 0, requestCount: 0, revenue: 0, avgResponseTime: 0 }
      },
      topUsers: analytics.topUsers || [],
      usageTrends: analytics.usageTrends || [],
      errorAnalysis: analytics.errorAnalysis || {
        totalErrors: 0,
        errorRate: 0,
        topErrorTypes: []
      }
    };
  }

  /**
   * Admin method: Manage subscription tiers and billing
   */
  async updateSubscriptionTier(
    userId: number,
    newTier: 'free' | 'professional' | 'enterprise',
    adminUserId: number,
    billingDetails?: {
      pricePerMonth: number;
      billingCycle: 'monthly' | 'yearly';
      customLimits?: {
        dailyLimit: number;
        minuteLimit: number;
      };
    }
  ): Promise<{
    success: boolean;
    message: string;
    updatedSubscription?: any;
  }> {
    try {
      const tierLimits = this.getTierLimits(newTier);
      
      // Update subscription
      const subscriptionData = {
        userId,
        tier: newTier,
        status: 'active',
        billingCycle: billingDetails?.billingCycle || 'monthly',
        pricePerMonth: billingDetails?.pricePerMonth || this.getTierPricing(newTier),
        customDailyLimit: billingDetails?.customLimits?.dailyLimit || tierLimits.dailyLimit,
        customMinuteLimit: billingDetails?.customLimits?.minuteLimit || tierLimits.minuteLimit,
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        cancelAtPeriodEnd: false
      };

      const updatedSubscription = await storage.createOrUpdateUserSubscription?.(subscriptionData);

      // Update all user's API keys to new tier limits
      const userKeys = await storage.getUserApiKeys(userId);
      for (const key of userKeys) {
        await storage.updateApiKey(key.id.toString(), {
          subscriptionTier: newTier,
          dailyLimit: tierLimits.dailyLimit,
          minuteLimit: tierLimits.minuteLimit
        });
      }

      // Log admin action
      await this.logAdminAction(adminUserId, 'tier_update', userId.toString(), {
        newTier,
        billingDetails,
        affectedKeys: userKeys.length
      });

      return {
        success: true,
        message: `Subscription tier updated to ${newTier}`,
        updatedSubscription
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to update subscription tier'
      };
    }
  }

  /**
   * Admin method: Security monitoring and key rotation
   */
  async getSecurityMetrics(): Promise<{
    keySecurityStatus: {
      totalKeys: number;
      expiringSoon: number; // Within 30 days
      neverUsed: number;
      overLimitUsage: number;
      suspiciousActivity: number;
    };
    securityAlerts: Array<{
      keyId: string;
      userId: number;
      alertType: 'rate_limit_exceeded' | 'unusual_usage' | 'expired_key' | 'geographic_anomaly';
      severity: 'low' | 'medium' | 'high' | 'critical';
      description: string;
      timestamp: Date;
    }>;
    recommendations: Array<{
      type: 'rotate_key' | 'review_permissions' | 'update_limits' | 'investigate_usage';
      keyId: string;
      reason: string;
      priority: 'low' | 'medium' | 'high';
    }>;
  }> {
    const metrics = await storage.getApiKeySecurityMetrics?.() || {};
    
    return {
      keySecurityStatus: metrics.keySecurityStatus || {
        totalKeys: 0,
        expiringSoon: 0,
        neverUsed: 0,
        overLimitUsage: 0,
        suspiciousActivity: 0
      },
      securityAlerts: metrics.securityAlerts || [],
      recommendations: metrics.recommendations || []
    };
  }

  /**
   * Admin method: Force key rotation for security
   */
  async forceKeyRotation(
    keyIds: string[],
    adminUserId: number,
    reason: string
  ): Promise<{
    success: boolean;
    results: Array<{
      keyId: string;
      success: boolean;
      newKeyPrefix?: string;
      message: string;
    }>;
  }> {
    const results = [];

    for (const keyId of keyIds) {
      try {
        const existingKey = await storage.getApiKey(keyId);
        if (!existingKey) {
          results.push({ keyId, success: false, message: 'API key not found' });
          continue;
        }

        const { key, hash, prefix } = this.generateApiKey('live');
        
        await storage.updateApiKey(keyId, {
          keyHash: hash,
          keyPrefix: prefix,
        });

        // Log admin action
        await this.logAdminAction(adminUserId, 'force_rotation', keyId, {
          reason,
          oldPrefix: existingKey.keyPrefix,
          newPrefix: prefix
        });

        results.push({
          keyId,
          success: true,
          newKeyPrefix: prefix,
          message: 'Key rotated successfully'
        });
      } catch (error) {
        results.push({
          keyId,
          success: false,
          message: 'Key rotation failed'
        });
      }
    }

    const successCount = results.filter(r => r.success).length;
    
    return {
      success: successCount > 0,
      results
    };
  }

  /**
   * Admin method: Get billing and revenue analytics
   */
  async getBillingAnalytics(timeframe: 'month' | 'quarter' | 'year' = 'month'): Promise<{
    revenue: {
      total: number;
      byTier: Record<string, number>;
      growth: number; // Percentage
      averageRevenuePerUser: number;
    };
    subscriptions: {
      active: number;
      churned: number;
      new: number;
      upgraded: number;
      downgraded: number;
    };
    usage: {
      totalRequests: number;
      requestsPerDollar: number;
      mostPopularEndpoints: Array<{ endpoint: string; requests: number; revenue: number }>;
    };
    forecasting: {
      projectedRevenue: number;
      projectedGrowth: number;
      capacityUtilization: number;
    };
  }> {
    const analytics = await storage.getBillingAnalytics?.(timeframe) || {};
    
    return {
      revenue: analytics.revenue || {
        total: 0,
        byTier: { free: 0, professional: 0, enterprise: 0 },
        growth: 0,
        averageRevenuePerUser: 0
      },
      subscriptions: analytics.subscriptions || {
        active: 0,
        churned: 0,
        new: 0,
        upgraded: 0,
        downgraded: 0
      },
      usage: analytics.usage || {
        totalRequests: 0,
        requestsPerDollar: 0,
        mostPopularEndpoints: []
      },
      forecasting: analytics.forecasting || {
        projectedRevenue: 0,
        projectedGrowth: 0,
        capacityUtilization: 0
      }
    };
  }

  /**
   * Admin method: Manage enterprise client accounts
   */
  async manageEnterpriseAccount(
    userId: number,
    adminUserId: number,
    updates: {
      organizationName?: string;
      accountManagerId?: number;
      customSlaTerms?: string;
      supportPriority?: 'standard' | 'priority' | 'enterprise';
      isEnterpriseClient?: boolean;
      customLimits?: {
        dailyLimit: number;
        minuteLimit: number;
      };
      billingConfiguration?: {
        billingContactEmail: string;
        technicalContactEmail: string;
        customPricing: number;
        paymentTerms: string;
      };
    }
  ): Promise<{
    success: boolean;
    message: string;
    enterpriseAccount?: any;
  }> {
    try {
      // Update enterprise account details
      const enterpriseData = {
        userId,
        organizationName: updates.organizationName,
        accountManagerId: updates.accountManagerId,
        customSlaTerms: updates.customSlaTerms,
        supportPriority: updates.supportPriority,
        isEnterpriseClient: updates.isEnterpriseClient || true,
        ...updates.billingConfiguration
      };

      const enterpriseAccount = await storage.createOrUpdateEnterpriseAccount?.(enterpriseData);

      // Update API key limits if provided
      if (updates.customLimits) {
        const userKeys = await storage.getUserApiKeys(userId);
        for (const key of userKeys) {
          await storage.updateApiKey(key.id.toString(), {
            dailyLimit: updates.customLimits.dailyLimit,
            minuteLimit: updates.customLimits.minuteLimit
          });
        }
      }

      // Log admin action
      await this.logAdminAction(adminUserId, 'enterprise_update', userId.toString(), updates);

      return {
        success: true,
        message: 'Enterprise account updated successfully',
        enterpriseAccount
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to update enterprise account'
      };
    }
  }

  // ==================================================================================
  // PRIVATE ADMIN HELPER METHODS
  // ==================================================================================

  private getTierPricing(tier: 'free' | 'professional' | 'enterprise'): number {
    const pricing = {
      free: 0,
      professional: 4900, // $49.00 in cents
      enterprise: 19900   // $199.00 in cents
    };
    return pricing[tier];
  }

  private async logAdminAction(
    adminUserId: number,
    action: string,
    targetId: string,
    details: any
  ): Promise<void> {
    try {
      await storage.createIngestionAuditLog?.({
        adminUserId,
        action: action as any,
        actionCategory: 'api_management',
        description: `API key admin action: ${action}`,
        targetResourceType: 'api_key',
        targetResourceId: targetId,
        afterState: details,
        estimatedImpact: 'medium'
      });
    } catch (error) {
      console.error('Failed to log admin action:', error);
    }
  }
}

export const apiKeyService = new ApiKeyManagementService();