// Configurable Composition Builder - Tenant-aware composable architecture
import CompositionBuilder, { EmpawaCoreComponents } from '../compositions/CompositionBuilder';
import { TenantConfigurationManager, PermissionChecker, TenantConfiguration } from './TenantConfigurationManager';

// Extended components with permission checking
export interface ConfigurableEmpawaCoreComponents extends EmpawaCoreComponents {
  permissions: PermissionChecker;
  tenantId: string;
}

// Tenant-aware wrapper that enforces permissions
class PermissionEnforcedWrapper {
  constructor(
    private originalComponent: any,
    private permissions: PermissionChecker,
    private tenantConfigManager: TenantConfigurationManager,
    private tenantId: string
  ) {}

  // Wrap method calls with permission checks
  wrapMethod(methodName: string, category: string, feature?: string) {
    const originalMethod = this.originalComponent[methodName];
    if (typeof originalMethod !== 'function') return originalMethod;

    return async (...args: any[]) => {
      // Check if feature is enabled
      if (feature && !this.permissions.hasFeature(category, feature)) {
        throw new Error(`Feature '${feature}' not available in current subscription plan`);
      }

      // Check usage limits for relevant features
      if (methodName.includes('sendMessage') || methodName.includes('sendSMS') || methodName.includes('sendWhatsApp')) {
        const usage = this.permissions.canUseFeature('messages');
        if (!usage.allowed) {
          throw new Error(`Message limit exceeded. Used ${usage.limit}/${usage.limit} messages today`);
        }
        // Track usage
        this.tenantConfigManager.trackUsage(this.tenantId, 'messages');
      }

      if (methodName.includes('askFatima') || methodName.includes('AI') || methodName.includes('generateRecommendations')) {
        const usage = this.permissions.canUseFeature('ai');
        if (!usage.allowed) {
          throw new Error(`AI request limit exceeded. Used ${usage.limit}/${usage.limit} requests today`);
        }
        // Track usage
        this.tenantConfigManager.trackUsage(this.tenantId, 'ai');
      }

      // Execute original method
      return await originalMethod.apply(this.originalComponent, args);
    };
  }
}

export class ConfigurableCompositionBuilder {
  constructor(private tenantConfigManager: TenantConfigurationManager) {}

  // Create tenant-aware app configuration
  createTenantApp(
    tenantId: string,
    vertical: 'buyer' | 'seller' | 'ambassador' | 'enterprise' | 'pos' | 'cooperative' = 'buyer'
  ): ConfigurableEmpawaCoreComponents | null {
    
    const tenantConfig = this.tenantConfigManager.getTenantConfig(tenantId);
    if (!tenantConfig) {
      console.error(`Tenant ${tenantId} not found`);
      return null;
    }

    // Check if subscription is active
    if (tenantConfig.billingInfo.status === 'suspended' || tenantConfig.billingInfo.status === 'cancelled') {
      throw new Error(`Account suspended. Please update billing information.`);
    }

    // Get composition config based on tenant features
    const compositionConfig = this.tenantConfigManager.getCompositionConfig(tenantId);
    
    // Create base components using existing CompositionBuilder
    const baseComponents = vertical === 'buyer' 
      ? CompositionBuilder.createBuyerApp(compositionConfig)
      : vertical === 'seller' 
      ? CompositionBuilder.createSellerApp(compositionConfig)
      : vertical === 'enterprise' 
      ? CompositionBuilder.createEnterprisePortal(compositionConfig)
      : vertical === 'ambassador' 
      ? CompositionBuilder.createAmbassadorApp(compositionConfig)
      : vertical === 'pos' 
      ? CompositionBuilder.createSellerApp(compositionConfig) // Use seller app for POS
      : CompositionBuilder.createCooperativePortal(compositionConfig);

    const permissions = this.tenantConfigManager.getPermissionChecker(tenantId)!;

    // Wrap components with permission enforcement
    const configurableComponents: ConfigurableEmpawaCoreComponents = {
      tenantId,
      permissions,
      auth: this.wrapAuthCore(baseComponents.auth, permissions, tenantId),
      commerce: this.wrapCommerceCore(baseComponents.commerce, permissions, tenantId),
      intelligence: this.wrapIntelligenceCore(baseComponents.intelligence, permissions, tenantId),
      communication: this.wrapCommunicationCore(baseComponents.communication, permissions, tenantId),
      social: this.wrapSocialCore(baseComponents.social, permissions, tenantId),
      enterprise: this.wrapEnterpriseCore(baseComponents.enterprise, permissions, tenantId),
      logistics: this.wrapLogisticsCore(baseComponents.logistics, permissions, tenantId),
      eventBus: baseComponents.eventBus
    };

    return configurableComponents;
  }

  // Permission-enforced wrapper for AuthCore
  private wrapAuthCore(originalAuth: any, permissions: PermissionChecker, tenantId: string) {
    const wrapper = new PermissionEnforcedWrapper(originalAuth, permissions, this.tenantConfigManager, tenantId);
    
    return {
      ...originalAuth,
      initiateAuth: wrapper.wrapMethod('initiateAuth', 'commerce', 'enableSocialCommerce'),
      verifyCode: wrapper.wrapMethod('verifyCode', 'commerce', 'enableSocialCommerce')
    };
  }

  // Permission-enforced wrapper for CommerceCore  
  private wrapCommerceCore(originalCommerce: any, permissions: PermissionChecker, tenantId: string) {
    const wrapper = new PermissionEnforcedWrapper(originalCommerce, permissions, this.tenantConfigManager, tenantId);
    
    return {
      ...originalCommerce,
      createOrder: wrapper.wrapMethod('createOrder', 'commerce', 'enableSocialCommerce'),
      processPayment: async (paymentData: any) => {
        // Check if payment method is allowed
        const allowedMethods = permissions.getAvailablePaymentMethods();
        if (!allowedMethods.includes(paymentData.paymentMethod)) {
          throw new Error(`Payment method '${paymentData.paymentMethod}' not available in current plan`);
        }
        return wrapper.wrapMethod('processPayment', 'commerce', 'enableSocialCommerce').call(this, paymentData);
      },
      enableCreditSales: () => {
        if (!permissions.hasFeature('commerce', 'enableCreditSales')) {
          throw new Error('Credit sales not available in current subscription plan');
        }
        return true;
      }
    };
  }

  // Permission-enforced wrapper for IntelligenceCore
  private wrapIntelligenceCore(originalIntelligence: any, permissions: PermissionChecker, tenantId: string) {
    const wrapper = new PermissionEnforcedWrapper(originalIntelligence, permissions, this.tenantConfigManager, tenantId);
    
    return {
      ...originalIntelligence,
      askFatima: async (question: string, context?: any) => {
        if (!permissions.hasFeature('intelligence', 'enableFatimaAI')) {
          throw new Error('Fatima AI not available in current subscription plan. Upgrade to Basic or higher.');
        }
        
        const usage = permissions.canUseFeature('ai');
        if (!usage.allowed) {
          throw new Error(`AI request limit exceeded. Used ${usage.limit}/${usage.limit} requests today. Upgrade for more requests.`);
        }

        // Track usage before making request
        this.tenantConfigManager.trackUsage(tenantId, 'ai');
        
        return await originalIntelligence.askFatima(question, context);
      },
      
      generateRecommendations: wrapper.wrapMethod('generateRecommendations', 'intelligence', 'enablePersonalizedRecommendations'),
      
      getPriceIntelligence: (product: string, location: string) => {
        if (!permissions.hasFeature('intelligence', 'enableMarketInsights')) {
          throw new Error('Price intelligence not available in current subscription plan');
        }
        return originalIntelligence.getPriceIntelligence(product, location);
      },

      updateCreditScore: (userId: string, data: any) => {
        if (!permissions.hasFeature('intelligence', 'enableCreditScoring')) {
          return { success: false, errors: ['Credit scoring not available in current plan'] };
        }
        return originalIntelligence.updateCreditScore(userId, data);
      }
    };
  }

  // Permission-enforced wrapper for CommunicationCore
  private wrapCommunicationCore(originalComm: any, permissions: PermissionChecker, tenantId: string) {
    const wrapper = new PermissionEnforcedWrapper(originalComm, permissions, this.tenantConfigManager, tenantId);
    
    return {
      ...originalComm,
      sendMessage: async (messageData: any) => {
        // Check if channel is allowed
        const allowedChannels = permissions.getAvailableChannels();
        if (!allowedChannels.includes(messageData.channel)) {
          throw new Error(`Communication channel '${messageData.channel}' not available in current plan`);
        }

        // Check message limits
        const usage = permissions.canUseFeature('messages');
        if (!usage.allowed) {
          throw new Error(`Message limit exceeded. Used ${usage.limit}/${usage.limit} messages today`);
        }

        // Track usage before sending
        this.tenantConfigManager.trackUsage(tenantId, 'messages');
        
        return await originalComm.sendMessage(messageData);
      },

      sendBulkMessage: async (messageData: any) => {
        if (!permissions.hasFeature('communication', 'enableBulkMessaging')) {
          throw new Error('Bulk messaging not available in current subscription plan. Upgrade to Pro or higher.');
        }
        return wrapper.wrapMethod('sendBulkMessage', 'communication', 'enableBulkMessaging').call(this, messageData);
      }
    };
  }

  // Permission-enforced wrapper for SocialCore
  private wrapSocialCore(originalSocial: any, permissions: PermissionChecker, tenantId: string) {
    const wrapper = new PermissionEnforcedWrapper(originalSocial, permissions, this.tenantConfigManager, tenantId);
    
    return {
      ...originalSocial,
      createPost: wrapper.wrapMethod('createPost', 'social', 'enableSocialFeeds'),
      
      createLiveAuction: (auctionData: any) => {
        if (!permissions.hasFeature('social', 'enableLiveAuctions')) {
          throw new Error('Live auctions not available in current subscription plan. Upgrade to Pro or higher.');
        }
        return originalSocial.createLiveAuction(auctionData);
      },

      followUser: async (followData: any) => {
        const config = this.tenantConfigManager.getTenantConfig(tenantId);
        const maxFollowers = config?.features.social.maxFollowersAllowed || 0;
        
        if (maxFollowers !== -1) {
          // Check current follower count (would come from actual data)
          const currentFollowers = 50; // Would get from database
          if (currentFollowers >= maxFollowers) {
            throw new Error(`Follower limit exceeded. Maximum ${maxFollowers} followers allowed in current plan.`);
          }
        }
        
        return originalSocial.followUser(followData);
      }
    };
  }

  // Permission-enforced wrapper for EnterpriseCore
  private wrapEnterpriseCore(originalEnterprise: any, permissions: PermissionChecker, tenantId: string) {
    const wrapper = new PermissionEnforcedWrapper(originalEnterprise, permissions, this.tenantConfigManager, tenantId);
    
    return {
      ...originalEnterprise,
      handleAPIRequest: async (request: any) => {
        if (!permissions.hasFeature('enterprise', 'enableAPIAccess')) {
          throw new Error('API access not available in current subscription plan. Upgrade to Pro or higher.');
        }

        const usage = permissions.canUseFeature('api');
        if (!usage.allowed) {
          throw new Error(`API call limit exceeded. Used ${usage.limit}/${usage.limit} calls today`);
        }

        // Track usage
        this.tenantConfigManager.trackUsage(tenantId, 'api');
        
        return await originalEnterprise.handleAPIRequest(request);
      },

      generateCustomReport: (reportConfig: any) => {
        if (!permissions.hasFeature('enterprise', 'enableCustomReporting')) {
          throw new Error('Custom reporting not available in current subscription plan');
        }
        return originalEnterprise.generateCustomReport(reportConfig);
      }
    };
  }

  // Permission-enforced wrapper for LogisticsCore
  private wrapLogisticsCore(originalLogistics: any, permissions: PermissionChecker, tenantId: string) {
    const wrapper = new PermissionEnforcedWrapper(originalLogistics, permissions, this.tenantConfigManager, tenantId);
    
    return {
      ...originalLogistics,
      createDelivery: async (deliveryData: any) => {
        if (!permissions.hasFeature('logistics', 'enableDelivery')) {
          throw new Error('Delivery service not available in current subscription plan. Upgrade to Basic or higher.');
        }

        // Check delivery method is allowed
        const allowedMethods = permissions.hasFeature('logistics', 'enableAmbassadorNetwork') 
          ? ['standard', 'express', 'pickup', 'ambassador']
          : ['pickup'];
          
        if (!allowedMethods.includes(deliveryData.method)) {
          throw new Error(`Delivery method '${deliveryData.method}' not available in current plan`);
        }

        return await originalLogistics.createDelivery(deliveryData);
      },

      trackVehicle: (vehicleId: string) => {
        if (!permissions.hasFeature('logistics', 'enableVehicleTracking')) {
          throw new Error('Vehicle tracking not available in current subscription plan');
        }
        return originalLogistics.trackVehicle(vehicleId);
      }
    };
  }
}

// Subscription management API
export class SubscriptionManager {
  constructor(private tenantConfigManager: TenantConfigurationManager) {}

  // Upgrade tenant subscription
  async upgradeTenant(
    tenantId: string, 
    newPlan: 'basic' | 'pro' | 'enterprise',
    paymentDetails?: any
  ): Promise<{ success: boolean; message: string; newFeatures?: string[] }> {
    
    const result = this.tenantConfigManager.updateSubscriptionPlan(tenantId, newPlan);
    
    if (!result.success) {
      return { success: false, message: result.errors.join(', ') };
    }

    // Process payment (would integrate with actual payment processor)
    // await this.processPayment(tenantId, newPlan, paymentDetails);

    const config = this.tenantConfigManager.getTenantConfig(tenantId);
    const newFeatures = this.getNewFeaturesForPlan(newPlan);

    return {
      success: true,
      message: `Successfully upgraded to ${newPlan} plan`,
      newFeatures
    };
  }

  // Downgrade tenant subscription
  async downgradeTenant(
    tenantId: string,
    newPlan: 'free' | 'basic' | 'pro'
  ): Promise<{ success: boolean; message: string; lostFeatures?: string[] }> {
    
    const oldConfig = this.tenantConfigManager.getTenantConfig(tenantId);
    const result = this.tenantConfigManager.updateSubscriptionPlan(tenantId, newPlan);
    
    if (!result.success) {
      return { 
        success: false, 
        message: result.errors.join(', ') + '. Please reduce usage before downgrading.'
      };
    }

    const lostFeatures = this.getLostFeaturesForDowngrade(oldConfig?.subscriptionPlan!, newPlan);

    return {
      success: true,
      message: `Successfully downgraded to ${newPlan} plan`,
      lostFeatures
    };
  }

  // Get usage summary for tenant
  getUsageSummary(tenantId: string) {
    const config = this.tenantConfigManager.getTenantConfig(tenantId);
    if (!config) return null;

    const permissions = this.tenantConfigManager.getPermissionChecker(tenantId)!;
    
    return {
      plan: config.subscriptionPlan,
      usage: {
        apiCalls: {
          used: config.usage.apiCallsToday,
          limit: config.features.enterprise.maxAPICallsPerDay,
          remaining: permissions.canUseFeature('api').remaining
        },
        messages: {
          used: config.usage.messagesUsedToday,
          limit: config.features.communication.maxMessagesPerDay,
          remaining: permissions.canUseFeature('messages').remaining
        },
        aiRequests: {
          used: config.usage.aiRequestsToday,
          limit: config.features.intelligence.maxAIRequestsPerDay,
          remaining: permissions.canUseFeature('ai').remaining
        }
      },
      features: {
        commerce: Object.keys(config.features.commerce),
        intelligence: Object.keys(config.features.intelligence),
        communication: Object.keys(config.features.communication),
        social: Object.keys(config.features.social),
        enterprise: Object.keys(config.features.enterprise),
        logistics: Object.keys(config.features.logistics)
      }
    };
  }

  private getNewFeaturesForPlan(plan: string): string[] {
    // Return human-readable list of new features
    switch (plan) {
      case 'basic':
        return ['Credit Sales', 'WhatsApp Messaging', 'Price Alerts', 'Delivery Service'];
      case 'pro':
        return ['Voice Interaction', 'Live Auctions', 'Bulk Messaging', 'API Access', 'Vehicle Tracking'];
      case 'enterprise':
        return ['Custom Reporting', 'White-label', 'Unlimited Usage', 'USSD Support', 'Priority Support'];
      default:
        return [];
    }
  }

  private getLostFeaturesForDowngrade(oldPlan: string, newPlan: string): string[] {
    const allFeatures = {
      enterprise: ['Custom Reporting', 'White-label', 'Unlimited Usage'],
      pro: ['Voice Interaction', 'Live Auctions', 'Bulk Messaging', 'API Access'],
      basic: ['Credit Sales', 'WhatsApp Messaging', 'Price Alerts'],
      free: []
    };

    const planOrder = ['free', 'basic', 'pro', 'enterprise'];
    const oldIndex = planOrder.indexOf(oldPlan);
    const newIndex = planOrder.indexOf(newPlan);

    const lostFeatures: string[] = [];
    for (let i = newIndex + 1; i <= oldIndex; i++) {
      lostFeatures.push(...allFeatures[planOrder[i] as keyof typeof allFeatures]);
    }

    return lostFeatures;
  }
}

export default ConfigurableCompositionBuilder;