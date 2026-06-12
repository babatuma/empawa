import crypto from 'crypto';
import type { IStorage } from '../storage';
import type { 
  EnterpriseApiKey, 
  EnterpriseSubscription,
  InsertEnterpriseApiKey 
} from '@shared/schema';
import { EnterpriseSubscriptionService } from '../priceIntelligence/subscriptionService';

/**
 * Enterprise API Key Management Service
 * 
 * Handles creation, revocation, and management of API keys for enterprise subscriptions
 * Critical component for our $150K-400K annual revenue model
 */

export interface CreateApiKeyRequest {
  subscriptionId: string;
  keyName: string;
  permissions: string[];
  ipWhitelist?: string[];
  expiresAt?: Date;
  createdBy: string;
}

export interface ApiKeyInfo {
  id: string;
  keyName: string;
  keyPrefix: string;
  fullKey: string; // Only returned once during creation
  status: 'active' | 'suspended' | 'revoked';
  permissions: string[];
  ipWhitelist: string[];
  lastUsedAt: Date | null;
  expiresAt: Date | null;
  createdAt: Date;
}

export class EnterpriseApiKeyManager {
  private subscriptionService: EnterpriseSubscriptionService;

  constructor(private storage: IStorage) {
    this.subscriptionService = new EnterpriseSubscriptionService(storage);
  }

  /**
   * Create a new enterprise API key for a subscription
   */
  async createApiKey(request: CreateApiKeyRequest): Promise<ApiKeyInfo> {
    // Validate subscription exists and is active
    const subscription = await this.getActiveSubscription(request.subscriptionId);
    if (!subscription) {
      throw new Error('Invalid or inactive subscription');
    }

    // Generate secure API key
    const fullKey = this.generateApiKey(subscription.subscriptionTier);
    const keyHash = this.hashApiKey(fullKey);
    const keyPrefix = this.extractKeyPrefix(fullKey);

    // Validate permissions against subscription tier
    const validPermissions = this.validatePermissions(subscription, request.permissions);

    // Create API key record
    const apiKeyData: InsertEnterpriseApiKey = {
      subscriptionId: request.subscriptionId,
      keyName: request.keyName,
      keyHash,
      keyPrefix,
      status: 'active',
      permissions: validPermissions,
      ipWhitelist: request.ipWhitelist || [],
      expiresAt: request.expiresAt || null,
      createdBy: request.createdBy
    };

    const apiKeyId = await this.insertApiKey(apiKeyData);
    
    // Log API key creation for security audit
    console.log(`🔑 New enterprise API key created:`, {
      keyId: apiKeyId,
      subscription: request.subscriptionId,
      tier: subscription.subscriptionTier,
      keyName: request.keyName,
      permissions: validPermissions,
      createdBy: request.createdBy
    });

    return {
      id: apiKeyId,
      keyName: request.keyName,
      keyPrefix,
      fullKey, // Only returned once during creation
      status: 'active',
      permissions: validPermissions,
      ipWhitelist: request.ipWhitelist || [],
      lastUsedAt: null,
      expiresAt: request.expiresAt || null,
      createdAt: new Date()
    };
  }

  /**
   * List API keys for a subscription
   */
  async getApiKeys(subscriptionId: string): Promise<Omit<ApiKeyInfo, 'fullKey'>[]> {
    const apiKeys = await this.getApiKeysBySubscription(subscriptionId);
    
    return apiKeys.map(key => ({
      id: key.id,
      keyName: key.keyName,
      keyPrefix: key.keyPrefix,
      status: key.status as 'active' | 'suspended' | 'revoked',
      permissions: Array.isArray(key.permissions) ? key.permissions : [],
      ipWhitelist: Array.isArray(key.ipWhitelist) ? key.ipWhitelist : [],
      lastUsedAt: key.lastUsedAt,
      expiresAt: key.expiresAt,
      createdAt: key.createdAt
    }));
  }

  /**
   * Revoke an API key
   */
  async revokeApiKey(keyId: string, revokedBy: string): Promise<void> {
    await this.updateApiKeyStatus(keyId, 'revoked', revokedBy);
    
    console.log(`🚫 API key revoked:`, {
      keyId,
      revokedBy,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Suspend an API key temporarily
   */
  async suspendApiKey(keyId: string, suspendedBy: string): Promise<void> {
    await this.updateApiKeyStatus(keyId, 'suspended', suspendedBy);
    
    console.log(`⏸️ API key suspended:`, {
      keyId,
      suspendedBy,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Reactivate a suspended API key
   */
  async reactivateApiKey(keyId: string, reactivatedBy: string): Promise<void> {
    await this.updateApiKeyStatus(keyId, 'active', reactivatedBy);
    
    console.log(`✅ API key reactivated:`, {
      keyId,
      reactivatedBy,
      timestamp: new Date().toISOString()
    });
  }

  // Private helper methods

  private generateApiKey(tier: string): string {
    // Generate different key formats based on tier
    const keyPrefixes = {
      basic: 'ek_basic_',
      professional: 'ek_prof_',
      enterprise: 'ek_ent_'
    };

    const prefix = keyPrefixes[tier as keyof typeof keyPrefixes] || 'ek_live_';
    const randomBytes = crypto.randomBytes(24).toString('base64url');
    
    return `${prefix}${randomBytes}`;
  }

  private hashApiKey(key: string): string {
    return crypto.createHash('sha256').update(key).digest('hex');
  }

  private extractKeyPrefix(key: string): string {
    const parts = key.split('_');
    return parts.length >= 2 ? `${parts[0]}_${parts[1]}_` : key.substring(0, 8);
  }

  private validatePermissions(subscription: EnterpriseSubscription, requestedPermissions: string[]): string[] {
    const tierConfig = this.subscriptionService.getTierConfig(subscription.subscriptionTier);
    if (!tierConfig) {
      throw new Error(`Invalid subscription tier: ${subscription.subscriptionTier}`);
    }

    const availablePermissions = [
      'read_observations',
      'read_markets',  
      'read_commodities',
      'read_coverage'
    ];

    // Add premium permissions based on tier
    if (tierConfig.features.bulkExport) {
      availablePermissions.push('export_data');
    }
    
    if (tierConfig.features.customReports) {
      availablePermissions.push('create_reports');
    }
    
    if (tierConfig.features.webhooks) {
      availablePermissions.push('manage_webhooks');
    }
    
    if (tierConfig.features.dedicatedSupport) {
      availablePermissions.push('access_support');
    }

    // Filter requested permissions to only include those allowed by tier
    return requestedPermissions.filter(permission => 
      availablePermissions.includes(permission)
    );
  }

  // Storage interface methods (to be implemented in actual storage)

  private async getActiveSubscription(subscriptionId: string): Promise<EnterpriseSubscription | null> {
    console.log('Looking up subscription for API key creation:', subscriptionId);
    
    // Mock for demo - would query actual subscription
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

  private async insertApiKey(apiKeyData: InsertEnterpriseApiKey): Promise<string> {
    console.log('Creating API key:', {
      subscription: apiKeyData.subscriptionId,
      keyName: apiKeyData.keyName,
      permissions: apiKeyData.permissions
    });
    
    // Mock implementation - would insert into database
    return 'ak_' + crypto.randomUUID().substring(0, 8);
  }

  private async getApiKeysBySubscription(subscriptionId: string): Promise<EnterpriseApiKey[]> {
    console.log('Fetching API keys for subscription:', subscriptionId);
    
    // Mock implementation - would query from database
    return [
      {
        id: 'ak_demo_123',
        subscriptionId,
        keyName: 'Production API Access',
        keyHash: 'hashed_key_value',
        keyPrefix: 'ek_ent_',
        status: 'active',
        permissions: ['read_observations', 'export_data', 'create_reports'],
        ipWhitelist: [],
        lastUsedAt: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
        expiresAt: null,
        createdBy: 'admin@bankofghana.gov.gh',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7), // 1 week ago
        revokedAt: null,
        revokedBy: null
      }
    ];
  }

  private async updateApiKeyStatus(keyId: string, status: 'active' | 'suspended' | 'revoked', updatedBy: string): Promise<void> {
    console.log('Updating API key status:', {
      keyId,
      status,
      updatedBy,
      timestamp: new Date().toISOString()
    });
    
    // Mock implementation - would update in database
    if (status === 'revoked') {
      // Set revokedAt and revokedBy timestamps
    }
  }

  // Admin methods for API key management
  async getOrganizationApiKeys(organizationId: string, options?: { includeUsage?: boolean }) {
    return this.getApiKeysBySubscription(organizationId);
  }

  async getApiKey(keyId: string) {
    // Mock implementation - would query database
    return {
      id: keyId,
      keyName: 'Test Key',
      status: 'active',
      permissions: ['read'],
      createdAt: new Date()
    };
  }

  async createApiKey(data: any) {
    return super.createApiKey(data);
  }

  async updateApiKeyStatus(keyId: string, status: string, adminUserId: string) {
    await super.updateApiKeyStatus(keyId, status as any, adminUserId);
    return { id: keyId, status };
  }
}

// Mock storage for singleton
const mockStorage = {
  // Add mock storage methods as needed
};

// Export singleton instance
export const apiKeyManager = new EnterpriseApiKeyManager(mockStorage as any);