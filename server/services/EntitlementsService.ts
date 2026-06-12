/**
 * EMPAWA FREEMIUM + DAILY PASS ENTITLEMENTS SERVICE
 * Ghana-optimized subscription management with progressive feature enablement
 */

import { IStorage } from '../storage';
import { 
  UserSubscription, 
  FeatureEntitlement, 
  SubscriptionPayment,
  InsertUserSubscription,
  InsertFeatureEntitlement,
  InsertSubscriptionPayment
} from '@shared/schema';

export interface EntitlementCheck {
  hasAccess: boolean;
  reason?: string;
  upgradeRequired?: string;
  trialAvailable?: boolean;
  usageRemaining?: number;
}

export interface ProgressiveFeatureConfig {
  featureName: string;
  autoEnableAfterOrders?: number;
  autoEnableAfterDays?: number;
  requiresSubscription?: 'daily_pass' | 'weekly_pass' | 'monthly_pro' | 'annual_pro';
  allowsTrialAccess?: boolean;
  dailyLimit?: number;
  monthlyLimit?: number;
}

// GHANA-SPECIFIC FEATURE CONFIGURATIONS
const PROGRESSIVE_FEATURES: ProgressiveFeatureConfig[] = [
  // Restaurant Features
  {
    featureName: 'queue_management',
    autoEnableAfterOrders: 10, // Enable after 10 daily orders
    dailyLimit: 20, // Free tier: 20 orders max
  },
  {
    featureName: 'whatsapp_ordering',
    autoEnableAfterOrders: 50, // Critical for Ghana - enable after growth
    allowsTrialAccess: true,
  },
  {
    featureName: 'qr_ordering',
    requiresSubscription: 'monthly_pro', // Professional feature
    allowsTrialAccess: true,
  },
  {
    featureName: 'advanced_analytics',
    requiresSubscription: 'daily_pass', // GHS 3-5 daily pass feature
    dailyLimit: 50, // Daily pass: 50 analytics views
  },
  {
    featureName: 'multi_location',
    requiresSubscription: 'monthly_pro', // For growing restaurant chains
  },
  
  // Retail Features
  {
    featureName: 'inventory_tracking',
    autoEnableAfterOrders: 25, // Enable when business grows
    dailyLimit: 100, // Free tier: track 100 items
  },
  {
    featureName: 'customer_management',
    autoEnableAfterOrders: 15, // Enable for relationship building
    dailyLimit: 50, // Free tier: 50 customers max
  },
  {
    featureName: 'price_comparison',
    requiresSubscription: 'daily_pass', // Market intelligence feature
  },
];

export class EntitlementsService {
  constructor(private storage: IStorage) {}

  /**
   * Check if user has access to a specific feature
   */
  async checkFeatureAccess(userId: number, featureName: string): Promise<EntitlementCheck> {
    try {
      // Get user's current subscription
      const subscription = await this.getUserSubscription(userId);
      if (!subscription) {
        await this.createDefaultSubscription(userId);
        return this.checkFeatureAccess(userId, featureName); // Retry after creation
      }

      // Get feature entitlement
      const entitlement = await this.getFeatureEntitlement(userId, featureName);
      const featureConfig = PROGRESSIVE_FEATURES.find(f => f.featureName === featureName);
      
      if (!featureConfig) {
        // Feature not configured - assume free access
        return { hasAccess: true };
      }

      // Check progressive auto-enablement
      await this.checkAndEnableProgressiveFeatures(userId, subscription);

      // Re-fetch entitlement after potential auto-enablement
      const updatedEntitlement = await this.getFeatureEntitlement(userId, featureName);
      const currentEntitlement = updatedEntitlement || entitlement;

      // Check current access level
      if (currentEntitlement?.access === 'unlimited') {
        return { hasAccess: true };
      }

      if (currentEntitlement?.access === 'blocked') {
        return {
          hasAccess: false,
          reason: 'Feature not available for your account level',
          upgradeRequired: featureConfig.requiresSubscription || 'daily_pass',
          trialAvailable: featureConfig.allowsTrialAccess,
        };
      }

      // Check usage limits for 'limited' access
      if (currentEntitlement?.access === 'limited') {
        const dailyRemaining = (currentEntitlement.dailyLimit || 0) - (currentEntitlement.dailyUsage || 0);
        const monthlyRemaining = (currentEntitlement.monthlyLimit || 0) - (currentEntitlement.monthlyUsage || 0);

        if (dailyRemaining <= 0 || monthlyRemaining <= 0) {
          return {
            hasAccess: false,
            reason: 'Daily/monthly usage limit reached',
            upgradeRequired: featureConfig.requiresSubscription || 'daily_pass',
            usageRemaining: Math.max(dailyRemaining, monthlyRemaining),
          };
        }

        return {
          hasAccess: true,
          usageRemaining: Math.min(dailyRemaining, monthlyRemaining),
        };
      }

      return { hasAccess: false, reason: 'Unknown access level' };

    } catch (error) {
      console.error('Error checking feature access:', error);
      return { hasAccess: false, reason: 'Service error' };
    }
  }

  /**
   * Process daily pass purchase via MoMo
   */
  async purchaseDailyPass(
    userId: number,
    amount: number,
    paymentMethod: 'mtn_momo' | 'vodafone_cash',
    momoPhoneNumber: string
  ): Promise<{ success: boolean; paymentId?: number; error?: string }> {
    try {
      // Create payment record
      const paymentData: InsertSubscriptionPayment = {
        userId,
        amount: amount.toString(),
        paymentMethod,
        subscriptionTierPurchased: 'daily_pass',
        validFrom: new Date(),
        validUntil: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
        momoPhoneNumber,
        status: 'pending',
      };

      const payment = await this.storage.subscriptionPayments.create(paymentData);

      // TODO: Integrate with actual MoMo API
      // For now, simulate successful payment
      await this.storage.subscriptionPayments.update(payment.id!, {
        status: 'completed',
        processedAt: new Date(),
        momoReference: `MOMO_${Date.now()}`,
      });

      // Update user subscription
      await this.updateSubscriptionAfterPayment(userId, 'daily_pass');

      return { success: true, paymentId: payment.id };

    } catch (error) {
      console.error('Error processing daily pass purchase:', error);
      return { success: false, error: 'Payment processing failed' };
    }
  }

  /**
   * Check and enable progressive features based on usage
   */
  private async checkAndEnableProgressiveFeatures(
    userId: number, 
    subscription: UserSubscription
  ): Promise<void> {
    for (const feature of PROGRESSIVE_FEATURES) {
      if (!feature.autoEnableAfterOrders && !feature.autoEnableAfterDays) continue;

      const entitlement = await this.getFeatureEntitlement(userId, feature.featureName);
      if (entitlement?.access === 'unlimited' || entitlement?.enabledAt) continue;

      let shouldEnable = false;

      // Check order-based enablement
      if (feature.autoEnableAfterOrders && 
          subscription.dailyOrdersProcessed >= feature.autoEnableAfterOrders) {
        shouldEnable = true;
      }

      // Check days-based enablement
      if (feature.autoEnableAfterDays) {
        const daysSinceCreation = Math.floor(
          (Date.now() - subscription.createdAt.getTime()) / (24 * 60 * 60 * 1000)
        );
        if (daysSinceCreation >= feature.autoEnableAfterDays) {
          shouldEnable = true;
        }
      }

      if (shouldEnable) {
        await this.enableFeature(userId, feature.featureName, feature);
      }
    }
  }

  /**
   * Enable a feature for a user
   */
  private async enableFeature(
    userId: number, 
    featureName: string, 
    config: ProgressiveFeatureConfig
  ): Promise<void> {
    const entitlementData: InsertFeatureEntitlement = {
      userId,
      featureName,
      access: 'limited', // Start with limited access
      dailyLimit: config.dailyLimit,
      monthlyLimit: config.monthlyLimit,
      enabledAt: new Date(),
      allowsTrialAccess: config.allowsTrialAccess || false,
    };

    await this.storage.featureEntitlements.create(entitlementData);
  }

  /**
   * Create default free subscription for new user
   */
  private async createDefaultSubscription(userId: number): Promise<UserSubscription> {
    const subscriptionData: InsertUserSubscription = {
      userId,
      currentTier: 'free',
      status: 'active',
    };

    return await this.storage.userSubscriptions.create(subscriptionData);
  }

  /**
   * Get user's current subscription
   */
  private async getUserSubscription(userId: number): Promise<UserSubscription | null> {
    // This would be implemented in storage layer
    return await this.storage.userSubscriptions.findByUserId(userId);
  }

  /**
   * Get feature entitlement for user
   */
  private async getFeatureEntitlement(userId: number, featureName: string): Promise<FeatureEntitlement | null> {
    // This would be implemented in storage layer
    return await this.storage.featureEntitlements.findByUserAndFeature(userId, featureName);
  }

  /**
   * Update subscription after successful payment
   */
  private async updateSubscriptionAfterPayment(
    userId: number, 
    tier: 'daily_pass' | 'weekly_pass' | 'monthly_pro' | 'annual_pro'
  ): Promise<void> {
    const updates: Partial<UserSubscription> = {
      currentTier: tier,
      lastPaymentAt: new Date(),
    };

    switch (tier) {
      case 'daily_pass':
        updates.dailyPassesRemaining = 1;
        break;
      case 'weekly_pass':
        updates.weeklyPassExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        break;
      case 'monthly_pro':
        updates.monthlySubscriptionExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
        break;
      case 'annual_pro':
        updates.annualSubscriptionExpiresAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);
        break;
    }

    await this.storage.userSubscriptions.updateByUserId(userId, updates);
  }

  /**
   * Record feature usage for billing & analytics
   */
  async recordFeatureUsage(userId: number, featureName: string): Promise<void> {
    try {
      const entitlement = await this.getFeatureEntitlement(userId, featureName);
      if (!entitlement) return;

      await this.storage.featureEntitlements.update(entitlement.id!, {
        dailyUsage: (entitlement.dailyUsage || 0) + 1,
        monthlyUsage: (entitlement.monthlyUsage || 0) + 1,
      });
    } catch (error) {
      console.error('Error recording feature usage:', error);
    }
  }

  /**
   * Reset daily usage counters (called by cron job)
   */
  async resetDailyUsage(): Promise<void> {
    // Reset all daily usage counters
    await this.storage.featureEntitlements.resetDailyUsage();
  }

  /**
   * Get upgrade suggestions based on usage patterns
   */
  async getUpgradeSuggestions(userId: number): Promise<{
    suggestedTier?: string;
    reason?: string;
    benefits?: string[];
    pricing?: { daily: number; weekly: number; monthly: number };
  }> {
    const subscription = await this.getUserSubscription(userId);
    if (!subscription) return {};

    // Suggest daily pass for busy restaurants
    if (subscription.dailyOrdersProcessed > 15) {
      return {
        suggestedTier: 'daily_pass',
        reason: 'Busy day! Unlock unlimited orders',
        benefits: [
          'Unlimited daily orders',
          'Advanced queue management', 
          'Customer analytics',
          'Priority support'
        ],
        pricing: { daily: 3, weekly: 15, monthly: 30 }
      };
    }

    // Suggest monthly pro for growing businesses
    if (subscription.monthlyOrdersProcessed > 200) {
      return {
        suggestedTier: 'monthly_pro',
        reason: 'Your business is growing! Scale with Pro features',
        benefits: [
          'QR code ordering system',
          'Multi-location management',
          'Advanced inventory tracking',
          'WhatsApp Business integration'
        ],
        pricing: { daily: 3, weekly: 15, monthly: 30 }
      };
    }

    return {};
  }
}