/**
 * EMPAWA ENTITLEMENT & POLICY ENGINE
 * Runtime permission checking across all 70+ capabilities
 * Plans → Bundles → Features → Capabilities with real-time enforcement
 */

import { CapabilityRegistrar, CapabilityDefinition, FeatureDefinition } from './CapabilityRegistrar';
import { SelectTenantEntitlement, SelectUserPermissionSet, SelectUsageMeter, SelectSubscriptionPlan } from '../schema';

export interface PermissionContext {
  userId?: number;
  tenantId?: string;
  userRoles?: string[];
  requestPath?: string;
  method?: string;
  channel?: string;
  region?: string;
  isAuthenticated?: boolean;
  sessionId?: string;
  ipAddress?: string;
}

export interface EntitlementCheck {
  isAllowed: boolean;
  reason?: string;
  missingCapabilities?: string[];
  quotaExceeded?: string;
  suggestionPlan?: string;
}

export interface UsageQuota {
  meterType: string;
  currentUsage: number;
  dailyLimit?: number;
  monthlyLimit?: number;
  isExceeded: boolean;
}

/**
 * ENTERPRISE-GRADE ENTITLEMENT ENGINE
 * Manages permissions across all Empawa capabilities and features
 */
export class EntitlementEngine {
  private static tenantEntitlements: Map<string, SelectTenantEntitlement> = new Map();
  private static userPermissions: Map<string, SelectUserPermissionSet[]> = new Map();
  private static usageMeters: Map<string, SelectUsageMeter[]> = new Map();
  private static subscriptionPlans: Map<string, SelectSubscriptionPlan> = new Map();

  /**
   * Check if this is an emergency admin session that should bypass entitlement checks
   */
  private static isEmergencyAdminSession(context: PermissionContext): boolean {
    // Only enable in development for security
    if (process.env.NODE_ENV === 'production') {
      return false;
    }

    // Check for emergency session indicators
    const hasEmergencySession = context.sessionId && context.sessionId.includes('emergency_admin_session_');
    const hasAdminRoles = context.userRoles && (
      context.userRoles.includes('admin') || 
      context.userRoles.includes('ops_admin') ||
      context.userRoles.includes('seller') // Emergency sessions use seller role for compatibility
    );
    const isEmergencyUserId = context.userId === 999999; // Emergency admin user ID

    const isEmergency = hasEmergencySession && hasAdminRoles && isEmergencyUserId;
    
    if (isEmergency) {
      console.log('🚨 EMERGENCY ADMIN DETECTED:', {
        sessionId: context.sessionId ? '[REDACTED]' : 'none',
        roles: context.userRoles,
        userId: context.userId,
        emergencyChecks: {
          hasEmergencySession,
          hasAdminRoles,
          isEmergencyUserId
        }
      });
    }

    return isEmergency;
  }

  /**
   * Initialize entitlement data (called from storage layer)
   */
  static initialize(data: {
    tenantEntitlements: SelectTenantEntitlement[];
    userPermissions: SelectUserPermissionSet[];
    usageMeters: SelectUsageMeter[];
    subscriptionPlans: SelectSubscriptionPlan[];
  }) {
    // Build tenant entitlements map
    this.tenantEntitlements.clear();
    data.tenantEntitlements.forEach(entitlement => {
      this.tenantEntitlements.set(entitlement.tenantId, entitlement);
    });

    // Build user permissions map
    this.userPermissions.clear();
    data.userPermissions.forEach(permission => {
      const key = `${permission.userId}:${permission.tenantId || 'global'}`;
      if (!this.userPermissions.has(key)) {
        this.userPermissions.set(key, []);
      }
      this.userPermissions.get(key)!.push(permission);
    });

    // Build usage meters map
    this.usageMeters.clear();
    data.usageMeters.forEach(meter => {
      if (!this.usageMeters.has(meter.tenantId)) {
        this.usageMeters.set(meter.tenantId, []);
      }
      this.usageMeters.get(meter.tenantId)!.push(meter);
    });

    // Build subscription plans map
    this.subscriptionPlans.clear();
    data.subscriptionPlans.forEach(plan => {
      this.subscriptionPlans.set(plan.id, plan);
    });
  }

  /**
   * Check if a capability is allowed for the current context
   */
  static async checkCapabilityAccess(
    capabilityId: string,
    context: PermissionContext
  ): Promise<EntitlementCheck> {
    const capability = CapabilityRegistrar.getCapability(capabilityId);
    if (!capability) {
      return {
        isAllowed: false,
        reason: `Capability '${capabilityId}' not found`
      };
    }

    // EMERGENCY ADMIN BYPASS: Skip entitlement checks for emergency admin sessions
    if (this.isEmergencyAdminSession(context)) {
      console.log(`🚨 EMERGENCY ADMIN BYPASS: Allowing capability '${capabilityId}' for emergency admin session`);
      return {
        isAllowed: true,
        reason: 'Emergency admin session - entitlement checks bypassed'
      };
    }

    // 1. Check tenant entitlements
    if (context.tenantId) {
      const tenantCheck = await this.checkTenantEntitlement(capability, context.tenantId);
      if (!tenantCheck.isAllowed) {
        return tenantCheck;
      }
    }

    // 2. Check user permissions
    if (context.userId && context.tenantId) {
      const userCheck = await this.checkUserPermission(capability, context.userId, context.tenantId);
      if (!userCheck.isAllowed) {
        return userCheck;
      }
    }

    // 3. Check route pattern matching
    if (context.requestPath) {
      const routeCheck = this.checkRouteAccess(capability, context.requestPath);
      if (!routeCheck.isAllowed) {
        return routeCheck;
      }
    }

    // 4. Check channel restrictions
    if (context.channel && capability.channels.length > 0) {
      if (!capability.channels.includes(context.channel)) {
        return {
          isAllowed: false,
          reason: `Capability '${capabilityId}' not available for channel '${context.channel}'`
        };
      }
    }

    // 5. Check region restrictions
    if (context.region && capability.regions.length > 0) {
      if (!capability.regions.includes(context.region)) {
        return {
          isAllowed: false,
          reason: `Capability '${capabilityId}' not available in region '${context.region}'`
        };
      }
    }

    // 6. Check usage quotas
    if (context.tenantId) {
      const quotaCheck = await this.checkUsageQuotas(capability, context.tenantId);
      if (!quotaCheck.isAllowed) {
        return quotaCheck;
      }
    }

    return { isAllowed: true };
  }

  /**
   * Check if a feature is enabled for a tenant
   */
  static async checkFeatureAccess(
    featureId: string,
    tenantId: string
  ): Promise<EntitlementCheck> {
    const feature = CapabilityRegistrar.getFeature(featureId);
    if (!feature) {
      return {
        isAllowed: false,
        reason: `Feature '${featureId}' not found`
      };
    }

    const tenantEntitlement = this.tenantEntitlements.get(tenantId);
    if (!tenantEntitlement) {
      return {
        isAllowed: false,
        reason: `No entitlements found for tenant '${tenantId}'`,
        suggestionPlan: 'basic'
      };
    }

    // Check if tenant's plan includes this feature
    const plan = tenantEntitlement.planId ? this.subscriptionPlans.get(tenantEntitlement.planId) : null;
    if (plan) {
      const includedFeatures = plan.includedFeatures as string[] || [];
      if (!includedFeatures.includes(featureId)) {
        // Check custom features
        const customFeatures = tenantEntitlement.customFeatures as string[] || [];
        if (!customFeatures.includes(featureId)) {
          return {
            isAllowed: false,
            reason: `Feature '${featureId}' not included in plan '${plan.name}'`,
            suggestionPlan: plan.planType === 'free' ? 'basic' : 'enterprise'
          };
        }
      }
    }

    // Check all required capabilities for this feature
    const missingCapabilities: string[] = [];
    for (const capabilityId of feature.requiredCapabilities) {
      const capabilityCheck = await this.checkCapabilityAccess(capabilityId, { tenantId });
      if (!capabilityCheck.isAllowed) {
        missingCapabilities.push(capabilityId);
      }
    }

    if (missingCapabilities.length > 0) {
      return {
        isAllowed: false,
        reason: `Feature '${featureId}' requires missing capabilities`,
        missingCapabilities
      };
    }

    return { isAllowed: true };
  }

  /**
   * Get current usage quotas for a tenant
   */
  static getUsageQuotas(tenantId: string): UsageQuota[] {
    const meters = this.usageMeters.get(tenantId) || [];
    return meters.map(meter => ({
      meterType: meter.meterType,
      currentUsage: meter.currentCount || 0,
      dailyLimit: meter.dailyLimit || undefined,
      monthlyLimit: meter.monthlyLimit || undefined,
      isExceeded: this.isQuotaExceeded(meter)
    }));
  }

  /**
   * Increment usage for a specific meter type
   */
  static async incrementUsage(
    tenantId: string, 
    meterType: string, 
    amount: number = 1
  ): Promise<boolean> {
    const meters = this.usageMeters.get(tenantId) || [];
    const meter = meters.find(m => m.meterType === meterType);
    
    if (!meter) {
      // No meter configured, allow usage
      return true;
    }

    // Check if increment would exceed limits
    const newDailyCount = (meter.dailyCount || 0) + amount;
    const newMonthlyCount = (meter.monthlyCount || 0) + amount;

    if (meter.hardLimit) {
      if (meter.dailyLimit && newDailyCount > meter.dailyLimit) {
        return false;
      }
      if (meter.monthlyLimit && newMonthlyCount > meter.monthlyLimit) {
        return false;
      }
    }

    // Update usage counts (in real implementation, this would update database)
    meter.currentCount = (meter.currentCount || 0) + amount;
    meter.dailyCount = newDailyCount;
    meter.monthlyCount = newMonthlyCount;

    return true;
  }

  /**
   * Get comprehensive entitlement summary for a tenant
   */
  static getTenantEntitlementSummary(tenantId: string) {
    const entitlement = this.tenantEntitlements.get(tenantId);
    const plan = entitlement?.planId ? this.subscriptionPlans.get(entitlement.planId) : null;
    const quotas = this.getUsageQuotas(tenantId);
    
    const includedFeatures = plan ? (plan.includedFeatures as string[] || []) : [];
    const customFeatures = entitlement ? (entitlement.customFeatures as string[] || []) : [];
    const featuresSet = new Set([...includedFeatures, ...customFeatures]);
    const allFeatures = Array.from(featuresSet);

    // Get capabilities from features
    const enabledCapabilities = new Set<string>();
    allFeatures.forEach(featureId => {
      const feature = CapabilityRegistrar.getFeature(featureId);
      if (feature) {
        feature.requiredCapabilities.forEach(cap => enabledCapabilities.add(cap));
      }
    });

    return {
      tenantId,
      plan: plan ? {
        id: plan.id,
        name: plan.name,
        type: plan.planType,
        monthlyPrice: plan.monthlyPrice
      } : null,
      features: {
        total: allFeatures.length,
        included: includedFeatures.length,
        custom: customFeatures.length,
        list: allFeatures
      },
      capabilities: {
        total: enabledCapabilities.size,
        list: Array.from(enabledCapabilities)
      },
      quotas: {
        total: quotas.length,
        exceeded: quotas.filter(q => q.isExceeded).length,
        details: quotas
      },
      status: entitlement?.isActive ? 'active' : 'inactive',
      expiresAt: entitlement?.expiresAt
    };
  }

  // ==================================================================================
  // PRIVATE HELPER METHODS
  // ==================================================================================

  private static async checkTenantEntitlement(
    capability: CapabilityDefinition,
    tenantId: string
  ): Promise<EntitlementCheck> {
    const entitlement = this.tenantEntitlements.get(tenantId);
    if (!entitlement || !entitlement.isActive) {
      return {
        isAllowed: false,
        reason: `No active entitlement for tenant '${tenantId}'`,
        suggestionPlan: 'basic'
      };
    }

    if (entitlement.expiresAt && new Date() > new Date(entitlement.expiresAt)) {
      return {
        isAllowed: false,
        reason: `Entitlement expired for tenant '${tenantId}'`,
        suggestionPlan: 'renewal'
      };
    }

    return { isAllowed: true };
  }

  private static async checkUserPermission(
    capability: CapabilityDefinition,
    userId: number,
    tenantId: string
  ): Promise<EntitlementCheck> {
    const permissionKey = `${userId}:${tenantId}`;
    const globalKey = `${userId}:global`;
    
    const userPermissions = [
      ...(this.userPermissions.get(permissionKey) || []),
      ...(this.userPermissions.get(globalKey) || [])
    ];

    if (userPermissions.length === 0) {
      return {
        isAllowed: false,
        reason: `No permissions found for user ${userId} in tenant '${tenantId}'`
      };
    }

    // Check if user has any of the required scopes
    const requiredScopes = capability.requiredScopes;
    for (const permission of userPermissions) {
      if (!permission.isActive) continue;
      if (permission.expiresAt && new Date() > new Date(permission.expiresAt)) continue;

      const userCapabilities = permission.capabilities as string[] || [];
      const userRoles = permission.roles as string[] || [];

      // Direct capability grant
      if (userCapabilities.includes(capability.id)) {
        return { isAllowed: true };
      }

      // Role-based access
      for (const scope of requiredScopes) {
        if (scope.startsWith('role:')) {
          const requiredRole = scope.replace('role:', '');
          if (userRoles.includes(requiredRole)) {
            return { isAllowed: true };
          }
        }
      }
    }

    return {
      isAllowed: false,
      reason: `User ${userId} lacks required permissions for capability '${capability.id}'`
    };
  }

  private static checkRouteAccess(
    capability: CapabilityDefinition,
    requestPath: string
  ): EntitlementCheck {
    // Check if request path matches capability route patterns
    for (const pattern of capability.routePatterns) {
      const regex = new RegExp(pattern.replace('*', '.*'));
      if (regex.test(requestPath)) {
        return { isAllowed: true };
      }
    }

    return {
      isAllowed: false,
      reason: `Request path '${requestPath}' not covered by capability '${capability.id}'`
    };
  }

  private static async checkUsageQuotas(
    capability: CapabilityDefinition,
    tenantId: string
  ): Promise<EntitlementCheck> {
    const meters = this.usageMeters.get(tenantId) || [];
    
    // Map capability to relevant meter types
    const relevantMeterTypes = this.getRelevantMeterTypes(capability);
    
    for (const meterType of relevantMeterTypes) {
      const meter = meters.find(m => m.meterType === meterType);
      if (meter && this.isQuotaExceeded(meter)) {
        return {
          isAllowed: false,
          reason: `Usage quota exceeded for ${meterType}`,
          quotaExceeded: meterType,
          suggestionPlan: 'upgrade'
        };
      }
    }

    return { isAllowed: true };
  }

  private static getRelevantMeterTypes(capability: CapabilityDefinition): string[] {
    const meterTypes: string[] = [];
    
    // Map capabilities to meter types based on domain and channels
    if (capability.domain === 'messaging') {
      if (capability.channels.includes('SMS')) meterTypes.push('sms_messages');
      if (capability.channels.includes('WhatsApp')) meterTypes.push('whatsapp_messages');
      if (capability.channels.includes('Voice')) meterTypes.push('voice_minutes');
    }
    
    if (capability.domain === 'api_management' || capability.tags.includes('public_api')) {
      meterTypes.push('api_calls');
    }
    
    if (capability.domain === 'intelligence' || capability.domain === 'analytics') {
      meterTypes.push('api_calls');
    }

    return meterTypes;
  }

  private static isQuotaExceeded(meter: SelectUsageMeter): boolean {
    if (meter.dailyLimit && (meter.dailyCount || 0) >= meter.dailyLimit) {
      return true;
    }
    if (meter.monthlyLimit && (meter.monthlyCount || 0) >= meter.monthlyLimit) {
      return true;
    }
    return false;
  }

  /**
   * Create default subscription plans for Ghana market
   */
  static getDefaultPlans(): SelectSubscriptionPlan[] {
    return [
      {
        id: 'ghana_free',
        name: 'Ghana Starter',
        description: 'Free plan for micro-sellers getting started',
        planType: 'free',
        isActive: true,
        isPublic: true,
        monthlyPrice: '0',
        yearlyPrice: null,
        currency: 'GHS',
        includedFeatures: ['multi_channel_messaging', 'mobile_money_integration'],
        featureLimits: {
          daily_sms: 10,
          daily_whatsapp: 5,
          monthly_transactions: 100
        },
        usageQuotas: {
          sms_messages: 300,
          whatsapp_messages: 150,
          transactions: 1000
        },
        targetRegions: ['ghana'],
        targetSegments: ['micro_sellers'],
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'ghana_seller_pro',
        name: 'Ghana Seller Pro',
        description: 'Professional plan for growing businesses',
        planType: 'pro',
        isActive: true,
        isPublic: true,
        monthlyPrice: '50.00',
        yearlyPrice: '500.00',
        currency: 'GHS',
        includedFeatures: [
          'multi_channel_messaging',
          'reference_code_campaigns', 
          'mobile_money_integration',
          'seller_management_suite'
        ],
        featureLimits: {
          daily_sms: 100,
          daily_whatsapp: 50,
          monthly_campaigns: 5,
          monthly_transactions: 5000
        },
        usageQuotas: {
          sms_messages: 3000,
          whatsapp_messages: 1500,
          transactions: 50000,
          api_calls: 10000
        },
        targetRegions: ['ghana'],
        targetSegments: ['sme', 'growing_businesses'],
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'ghana_enterprise',
        name: 'Ghana Enterprise',
        description: 'Full platform access for large organizations',
        planType: 'enterprise',
        isActive: true,
        isPublic: false,
        monthlyPrice: '500.00',
        yearlyPrice: '5000.00',
        currency: 'GHS',
        includedFeatures: [
          'multi_channel_messaging',
          'reference_code_campaigns',
          'ghana_market_intelligence',
          'credit_scoring_platform',
          'mobile_money_integration',
          'seller_management_suite'
        ],
        featureLimits: {},
        usageQuotas: {
          sms_messages: 50000,
          whatsapp_messages: 25000,
          voice_minutes: 1000,
          transactions: 500000,
          api_calls: 100000
        },
        targetRegions: ['ghana'],
        targetSegments: ['enterprise', 'financial_institutions'],
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];
  }
}