// Composition Builder - Orchestrates all Empawa base components into unified products
import { AuthCore, AuthConfigs } from '../base/auth/AuthCore';
import { CommerceCore, CommerceConfigs } from '../base/commerce/CommerceCore';
import { IntelligenceCore, IntelligenceConfigs } from '../base/intelligence/IntelligenceCore';
import { CommunicationCore, CommunicationConfigs } from '../base/communication/CommunicationCore';
import { SocialCore, SocialConfigs } from '../base/social/SocialCore';
import { EnterpriseCore, EnterpriseConfigs } from '../base/enterprise/EnterpriseCore';
import { LogisticsCore, LogisticsConfigs } from '../base/logistics/LogisticsCore';
import { PaymentCore, PaymentConfigs } from '../base/PaymentCore';

// Event Bus for cross-core communication
export interface EmpawaPlatformEvent {
  type: string;
  payload: any;
  source: string;
  timestamp: Date;
  userId?: string;
}

export class EventBus {
  private listeners: Map<string, ((event: EmpawaPlatformEvent) => void)[]> = new Map();

  subscribe(eventType: string, callback: (event: EmpawaPlatformEvent) => void): void {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, []);
    }
    this.listeners.get(eventType)!.push(callback);
  }

  publish(event: EmpawaPlatformEvent): void {
    const eventListeners = this.listeners.get(event.type) || [];
    eventListeners.forEach(callback => {
      try {
        callback(event);
      } catch (error) {
        console.error(`Error in event listener for ${event.type}:`, error);
      }
    });
  }

  unsubscribe(eventType: string, callback: (event: EmpawaPlatformEvent) => void): void {
    const eventListeners = this.listeners.get(eventType);
    if (eventListeners) {
      const index = eventListeners.indexOf(callback);
      if (index !== -1) {
        eventListeners.splice(index, 1);
      }
    }
  }
}

// Role-based capability definitions
export interface RoleCapabilities {
  // Core Features
  authentication: {
    multiplePhones: boolean;
    ghanaCardVerification: boolean;
    biometricAuth: boolean;
    twoFactorAuth: boolean;
  };
  
  // Commerce Features
  commerce: {
    buying: boolean;
    selling: boolean;
    creditSales: boolean;
    reservations: boolean;
    auctionParticipation: boolean;
    bulkOrders: boolean;
    enterpriseOrders: boolean;
  };
  
  // Social Features
  social: {
    posts: boolean;
    stories: boolean;
    following: boolean;
    communities: boolean;
    influencerFeatures: boolean;
    contentModeration: boolean;
  };
  
  // Communication Features
  communication: {
    sms: boolean;
    whatsapp: boolean;
    voice: boolean;
    ussd: boolean;
    broadcastMessages: boolean;
    templates: boolean;
  };
  
  // Intelligence Features
  intelligence: {
    priceAlerts: boolean;
    marketInsights: boolean;
    personalizedRecommendations: boolean;
    creditScoring: boolean;
    fatimaAI: boolean;
    businessAnalytics: boolean;
  };
  
  // Logistics Features
  logistics: {
    deliveryBooking: boolean;
    routeOptimization: boolean;
    ambassadorCoordination: boolean;
    vehicleManagement: boolean;
    trackingAccess: boolean;
  };
  
  // Enterprise Features
  enterprise: {
    apiAccess: boolean;
    dataExports: boolean;
    customReports: boolean;
    whiteLabeling: boolean;
    webhooks: boolean;
    advancedAnalytics: boolean;
  };
}

// Core composition interface
export interface EmpawaCoreComponents {
  auth: AuthCore;
  commerce: CommerceCore;
  intelligence: IntelligenceCore;
  communication: CommunicationCore;
  social: SocialCore;
  enterprise: EnterpriseCore;
  logistics: LogisticsCore;
  payment: PaymentCore;
  eventBus: EventBus;
}

// Vertical-specific product configurations
export type EmpawVertical = 'buyer' | 'seller' | 'ambassador' | 'enterprise' | 'pos' | 'cooperative';

export class CompositionBuilder {
  private eventBus: EventBus;
  private components: Partial<EmpawaCoreComponents> = {};

  constructor() {
    this.eventBus = new EventBus();
    this.setupCrossComponentIntegrations();
  }

  // Main composition method for creating complete Empawa products
  composeForVertical(vertical: EmpawVertical, customConfig?: Partial<any>): EmpawaCoreComponents {
    // Get role capabilities
    const capabilities = this.getRoleCapabilities(vertical);
    
    // Create components with appropriate configurations
    const components: EmpawaCoreComponents = {
      auth: new AuthCore(this.getAuthConfig(vertical, capabilities, customConfig)),
      commerce: new CommerceCore(this.getCommerceConfig(vertical, capabilities, customConfig)),
      intelligence: new IntelligenceCore(this.getIntelligenceConfig(vertical, capabilities, customConfig)),
      communication: new CommunicationCore(this.getCommunicationConfig(vertical, capabilities, customConfig)),
      social: new SocialCore(this.getSocialConfig(vertical, capabilities, customConfig)),
      enterprise: new EnterpriseCore(this.getEnterpriseConfig(vertical, capabilities, customConfig)),
      logistics: new LogisticsCore(this.getLogisticsConfig(vertical, capabilities, customConfig)),
      payment: new PaymentCore(this.getPaymentConfig(vertical, capabilities, customConfig)),
      eventBus: this.eventBus
    };

    // Wire up cross-component integrations
    this.wireComponents(components);
    
    this.components = components;
    return components;
  }

  // Cross-component integration setup
  private setupCrossComponentIntegrations(): void {
    // Order lifecycle events
    this.eventBus.subscribe('order.created', (event) => {
      // Trigger credit scoring update
      // Send order confirmation messages
      // Create logistics delivery if needed
      this.handleOrderCreated(event);
    });

    this.eventBus.subscribe('order.paid', (event) => {
      // Update trust score
      // Notify seller
      // Initialize fulfillment
      this.handleOrderPaid(event);
    });

    this.eventBus.subscribe('order.delivered', (event) => {
      // Update credit score
      // Request review
      // Award Empawa coins
      this.handleOrderDelivered(event);
    });

    // Price intelligence events
    this.eventBus.subscribe('price.updated', (event) => {
      // Check price alerts
      // Update market insights
      // Notify relevant users
      this.handlePriceUpdated(event);
    });

    // Communication events
    this.eventBus.subscribe('message.sent', (event) => {
      // Track engagement
      // Update social activity
      this.handleMessageSent(event);
    });

    // Social engagement events
    this.eventBus.subscribe('post.liked', (event) => {
      // Update social credit score
      // Trigger personalized recommendations
      this.handleSocialEngagement(event);
    });

    // User verification events
    this.eventBus.subscribe('user.verified', (event) => {
      // Unlock features based on verification level
      // Update trust badges
      // Send congratulatory message
      this.handleUserVerified(event);
    });

    // Enterprise analytics events
    this.eventBus.subscribe('analytics.requested', (event) => {
      // Aggregate data from all components
      // Generate insights
      // Send webhook if configured
      this.handleAnalyticsRequest(event);
    });
  }

  // Event handlers for cross-component coordination
  private async handleOrderCreated(event: EmpawaPlatformEvent): Promise<void> {
    const { orderId, buyerId, sellerId, amount } = event.payload;
    
    if (!this.components.intelligence || !this.components.communication || !this.components.logistics) return;

    // Update credit score
    await this.components.intelligence.updateCreditScore(buyerId, {
      marketActivity: { ordersPlaced: 1, ordersCompleted: 0 }
    });

    // Send notifications
    await this.components.communication.sendMessage({
      recipientId: buyerId,
      content: {
        text: `Your order ${orderId} has been created. You'll receive updates as it progresses.`,
        order: { id: orderId, status: 'pending' }
      },
      channel: 'whatsapp'
    });

    // Create delivery if needed
    // This would be implemented based on order details
  }

  private async handleOrderPaid(event: EmpawaPlatformEvent): Promise<void> {
    const { orderId, buyerId, amount, onTime } = event.payload;
    
    if (!this.components.intelligence || !this.components.communication) return;

    // Update credit scores
    await this.components.intelligence.updateCreditScore(buyerId, {
      paymentMade: { amount, onTime }
    });

    // Notify seller
    await this.components.communication.sendMessage({
      recipientId: event.payload.sellerId,
      content: {
        text: `Payment received for order ${orderId}. GH₵${amount} has been confirmed.`,
        order: { id: orderId, status: 'paid' }
      }
    });
  }

  private async handleOrderDelivered(event: EmpawaPlatformEvent): Promise<void> {
    const { orderId, buyerId, sellerId } = event.payload;
    
    if (!this.components.intelligence || !this.components.commerce || !this.components.communication) return;

    // Update credit scores and award coins
    await this.components.intelligence.updateCreditScore(buyerId, {
      marketActivity: { ordersPlaced: 1, ordersCompleted: 1 }
    });

    // Award Empawa coins if enabled
    const order = this.components.commerce.getCurrentOrder();
    if (order) {
      // Coins would be awarded based on order amount
    }

    // Request review
    await this.components.communication.sendMessage({
      recipientId: buyerId,
      content: {
        text: `Your order has been delivered! Please rate your experience to help other buyers.`
      }
    });
  }

  private async handlePriceUpdated(event: EmpawaPlatformEvent): Promise<void> {
    const { product, location, price, source } = event.payload;
    
    if (!this.components.intelligence) return;

    // Update price intelligence
    await this.components.intelligence.updatePriceIntelligence({
      product,
      location,
      price,
      source
    });

    // Check for price alerts and notify users
    // This would query users with price alerts for this product/location
  }

  private async handleMessageSent(event: EmpawaPlatformEvent): Promise<void> {
    const { senderId, recipientId, messageType } = event.payload;
    
    if (!this.components.intelligence) return;

    // Update social engagement metrics
    await this.components.intelligence.updateCreditScore(senderId, {
      socialEngagement: { comments: 1, likes: 0, shares: 0 }
    });
  }

  private async handleSocialEngagement(event: EmpawaPlatformEvent): Promise<void> {
    const { userId, postId, engagementType } = event.payload;
    
    if (!this.components.intelligence) return;

    // Update social credit score
    const engagementData = engagementType === 'like' ? 
      { likes: 1, shares: 0, comments: 0 } :
      engagementType === 'share' ?
      { likes: 0, shares: 1, comments: 0 } :
      { likes: 0, shares: 0, comments: 1 };

    await this.components.intelligence.updateCreditScore(userId, {
      socialEngagement: engagementData
    });
  }

  private async handleUserVerified(event: EmpawaPlatformEvent): Promise<void> {
    const { userId, verificationLevel, previousLevel } = event.payload;
    
    if (!this.components.communication || !this.components.intelligence) return;

    // Send congratulations
    const congratsMessage = verificationLevel === 'ghana_card' ?
      'Congratulations! Your Ghana Card verification is complete. You now have access to premium features.' :
      'Great! Your phone verification is complete. Welcome to Empawa!';

    await this.components.communication.sendMessage({
      recipientId: userId,
      content: { text: congratsMessage }
    });

    // Update trust signals in credit scoring
    await this.components.intelligence.updateCreditScore(userId, {
      trustSignals: { verificationCompleted: true, reviewsReceived: 0 }
    });
  }

  private async handleAnalyticsRequest(event: EmpawaPlatformEvent): Promise<void> {
    const { enterpriseId, requestType, parameters } = event.payload;
    
    if (!this.components.enterprise) return;

    // Generate comprehensive analytics combining data from all components
    const analytics = await this.components.enterprise.getAnalytics(
      enterpriseId,
      parameters.period
    );

    // Send webhook if configured
    // This would check enterprise client webhook configuration
  }

  // Configuration builders for each vertical
  private getRoleCapabilities(vertical: EmpawVertical): RoleCapabilities {
    const baseCapabilities: Record<EmpawVertical, RoleCapabilities> = {
      buyer: {
        authentication: { multiplePhones: false, ghanaCardVerification: false, biometricAuth: true, twoFactorAuth: false },
        commerce: { buying: true, selling: false, creditSales: true, reservations: true, auctionParticipation: true, bulkOrders: false, enterpriseOrders: false },
        social: { posts: true, stories: true, following: true, communities: true, influencerFeatures: false, contentModeration: false },
        communication: { sms: true, whatsapp: true, voice: true, ussd: true, broadcastMessages: false, templates: false },
        intelligence: { priceAlerts: true, marketInsights: true, personalizedRecommendations: true, creditScoring: true, fatimaAI: true, businessAnalytics: false },
        logistics: { deliveryBooking: true, routeOptimization: false, ambassadorCoordination: false, vehicleManagement: false, trackingAccess: true },
        enterprise: { apiAccess: false, dataExports: false, customReports: false, whiteLabeling: false, webhooks: false, advancedAnalytics: false }
      },

      seller: {
        authentication: { multiplePhones: true, ghanaCardVerification: true, biometricAuth: true, twoFactorAuth: true },
        commerce: { buying: false, selling: true, creditSales: true, reservations: true, auctionParticipation: true, bulkOrders: true, enterpriseOrders: false },
        social: { posts: true, stories: true, following: true, communities: true, influencerFeatures: true, contentModeration: false },
        communication: { sms: true, whatsapp: true, voice: true, ussd: false, broadcastMessages: true, templates: true },
        intelligence: { priceAlerts: false, marketInsights: true, personalizedRecommendations: true, creditScoring: true, fatimaAI: true, businessAnalytics: true },
        logistics: { deliveryBooking: true, routeOptimization: true, ambassadorCoordination: true, vehicleManagement: false, trackingAccess: true },
        enterprise: { apiAccess: false, dataExports: true, customReports: true, whiteLabeling: false, webhooks: false, advancedAnalytics: false }
      },

      ambassador: {
        authentication: { multiplePhones: true, ghanaCardVerification: true, biometricAuth: true, twoFactorAuth: true },
        commerce: { buying: false, selling: false, creditSales: false, reservations: false, auctionParticipation: false, bulkOrders: false, enterpriseOrders: false },
        social: { posts: true, stories: false, following: false, communities: true, influencerFeatures: false, contentModeration: true },
        communication: { sms: true, whatsapp: true, voice: true, ussd: true, broadcastMessages: true, templates: true },
        intelligence: { priceAlerts: false, marketInsights: true, personalizedRecommendations: false, creditScoring: false, fatimaAI: true, businessAnalytics: true },
        logistics: { deliveryBooking: false, routeOptimization: true, ambassadorCoordination: true, vehicleManagement: true, trackingAccess: true },
        enterprise: { apiAccess: false, dataExports: true, customReports: true, whiteLabeling: false, webhooks: false, advancedAnalytics: true }
      },

      enterprise: {
        authentication: { multiplePhones: false, ghanaCardVerification: false, biometricAuth: false, twoFactorAuth: true },
        commerce: { buying: false, selling: false, creditSales: false, reservations: false, auctionParticipation: false, bulkOrders: false, enterpriseOrders: true },
        social: { posts: false, stories: false, following: false, communities: false, influencerFeatures: false, contentModeration: false },
        communication: { sms: false, whatsapp: false, voice: false, ussd: false, broadcastMessages: false, templates: false },
        intelligence: { priceAlerts: false, marketInsights: true, personalizedRecommendations: false, creditScoring: true, fatimaAI: false, businessAnalytics: true },
        logistics: { deliveryBooking: false, routeOptimization: false, ambassadorCoordination: false, vehicleManagement: false, trackingAccess: false },
        enterprise: { apiAccess: true, dataExports: true, customReports: true, whiteLabeling: true, webhooks: true, advancedAnalytics: true }
      },

      pos: {
        authentication: { multiplePhones: false, ghanaCardVerification: true, biometricAuth: true, twoFactorAuth: true },
        commerce: { buying: false, selling: true, creditSales: true, reservations: true, auctionParticipation: false, bulkOrders: true, enterpriseOrders: false },
        social: { posts: false, stories: false, following: false, communities: false, influencerFeatures: false, contentModeration: false },
        communication: { sms: true, whatsapp: false, voice: false, ussd: false, broadcastMessages: false, templates: true },
        intelligence: { priceAlerts: false, marketInsights: true, personalizedRecommendations: false, creditScoring: true, fatimaAI: false, businessAnalytics: true },
        logistics: { deliveryBooking: true, routeOptimization: false, ambassadorCoordination: false, vehicleManagement: false, trackingAccess: true },
        enterprise: { apiAccess: false, dataExports: true, customReports: true, whiteLabeling: false, webhooks: false, advancedAnalytics: false }
      },

      cooperative: {
        authentication: { multiplePhones: true, ghanaCardVerification: true, biometricAuth: true, twoFactorAuth: true },
        commerce: { buying: true, selling: true, creditSales: true, reservations: false, auctionParticipation: true, bulkOrders: true, enterpriseOrders: true },
        social: { posts: true, stories: false, following: false, communities: true, influencerFeatures: false, contentModeration: true },
        communication: { sms: true, whatsapp: true, voice: true, ussd: true, broadcastMessages: true, templates: true },
        intelligence: { priceAlerts: true, marketInsights: true, personalizedRecommendations: true, creditScoring: true, fatimaAI: true, businessAnalytics: true },
        logistics: { deliveryBooking: true, routeOptimization: true, ambassadorCoordination: true, vehicleManagement: true, trackingAccess: true },
        enterprise: { apiAccess: true, dataExports: true, customReports: true, whiteLabeling: true, webhooks: true, advancedAnalytics: true }
      }
    };

    return baseCapabilities[vertical];
  }

  private getAuthConfig(vertical: EmpawVertical, capabilities: RoleCapabilities, customConfig?: any) {
    return { ...AuthConfigs[vertical === 'pos' ? 'seller' : vertical === 'cooperative' ? 'seller' : vertical], ...customConfig?.auth };
  }

  private getCommerceConfig(vertical: EmpawVertical, capabilities: RoleCapabilities, customConfig?: any) {
    const configKey = vertical === 'pos' ? 'seller' : vertical === 'cooperative' ? 'seller' : vertical === 'ambassador' ? 'seller' : vertical === 'enterprise' ? 'enterprise' : vertical;
    return { ...CommerceConfigs[configKey as keyof typeof CommerceConfigs], ...customConfig?.commerce };
  }

  private getIntelligenceConfig(vertical: EmpawVertical, capabilities: RoleCapabilities, customConfig?: any) {
    const configKey = vertical === 'pos' ? 'seller' : vertical === 'cooperative' ? 'seller' : vertical === 'ambassador' ? 'seller' : vertical === 'enterprise' ? 'enterprise' : vertical;
    return { ...IntelligenceConfigs[configKey as keyof typeof IntelligenceConfigs], ...customConfig?.intelligence };
  }

  private getCommunicationConfig(vertical: EmpawVertical, capabilities: RoleCapabilities, customConfig?: any) {
    return { ...CommunicationConfigs[vertical === 'pos' ? 'seller' : vertical === 'cooperative' ? 'ambassador' : vertical], ...customConfig?.communication };
  }

  private getSocialConfig(vertical: EmpawVertical, capabilities: RoleCapabilities, customConfig?: any) {
    const configKey = vertical === 'pos' ? 'seller' : vertical === 'cooperative' ? 'seller' : vertical === 'enterprise' ? 'buyer' : vertical;
    return { ...SocialConfigs[configKey as keyof typeof SocialConfigs], ...customConfig?.social };
  }

  private getEnterpriseConfig(vertical: EmpawVertical, capabilities: RoleCapabilities, customConfig?: any) {
    const tierMap = { buyer: 'basic', seller: 'basic', ambassador: 'premium', enterprise: 'enterprise', pos: 'basic', cooperative: 'premium' };
    return { ...EnterpriseConfigs[tierMap[vertical] as keyof typeof EnterpriseConfigs], ...customConfig?.enterprise };
  }

  private getLogisticsConfig(vertical: EmpawVertical, capabilities: RoleCapabilities, customConfig?: any) {
    const configKey = vertical === 'pos' ? 'seller' : vertical === 'cooperative' ? 'seller' : vertical === 'enterprise' ? 'seller' : vertical;
    return { ...LogisticsConfigs[configKey as keyof typeof LogisticsConfigs], ...customConfig?.logistics };
  }

  private getPaymentConfig(vertical: EmpawVertical, capabilities: RoleCapabilities, customConfig?: any) {
    // Use retail configuration as default for buyers and sellers, quickService for enterprise/pos
    const configKey = vertical === 'enterprise' || vertical === 'pos' ? 'quickService' : 'retail';
    return { ...PaymentConfigs[configKey], ...customConfig?.payment };
  }

  // Wire components together for cross-component communication
  private wireComponents(components: EmpawaCoreComponents): void {
    // This enables direct component-to-component communication
    // Each component can publish events through the shared event bus
    
    // Components can now access each other through the event bus
    // Example: Commerce component publishes order events, Intelligence subscribes to them
  }

  // Factory methods for common Empawa products
  static createBuyerApp(customConfig?: any): EmpawaCoreComponents {
    const builder = new CompositionBuilder();
    return builder.composeForVertical('buyer', customConfig);
  }

  static createSellerApp(customConfig?: any): EmpawaCoreComponents {
    const builder = new CompositionBuilder();
    return builder.composeForVertical('seller', customConfig);
  }

  static createAmbassadorApp(customConfig?: any): EmpawaCoreComponents {
    const builder = new CompositionBuilder();
    return builder.composeForVertical('ambassador', customConfig);
  }

  static createEnterprisePortal(customConfig?: any): EmpawaCoreComponents {
    const builder = new CompositionBuilder();
    return builder.composeForVertical('enterprise', customConfig);
  }

  static createPOSSystem(customConfig?: any): EmpawaCoreComponents {
    const builder = new CompositionBuilder();
    return builder.composeForVertical('pos', customConfig);
  }

  static createCooperativePortal(customConfig?: any): EmpawaCoreComponents {
    const builder = new CompositionBuilder();
    return builder.composeForVertical('cooperative', customConfig);
  }

  // Get current composition state
  getComponents(): Partial<EmpawaCoreComponents> {
    return this.components;
  }

  getEventBus(): EventBus {
    return this.eventBus;
  }
}

// Default export
export default CompositionBuilder;