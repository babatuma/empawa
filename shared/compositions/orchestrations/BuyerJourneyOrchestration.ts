// Buyer Journey Orchestration - Complete end-to-end buyer experience
import { CompositionBuilder, EmpawaCoreComponents } from '../CompositionBuilder';

export interface BuyerJourneyContext {
  userId: string;
  sessionId: string;
  location: string;
  language: string;
  phone: string;
}

export class BuyerJourneyOrchestration {
  private components: EmpawaCoreComponents;

  constructor(customConfig?: any) {
    this.components = CompositionBuilder.createBuyerApp(customConfig);
    this.setupJourneyEventHandlers();
  }

  // Setup buyer-specific event handlers
  private setupJourneyEventHandlers(): void {
    // Price discovery triggers personalized recommendations
    this.components.eventBus.subscribe('price.discovered', async (event) => {
      const { product, location, price, userId } = event.payload;
      
      // Update user activity in intelligence core
      await this.components.intelligence.updateCreditScore(userId, {
        marketActivity: { ordersPlaced: 0, ordersCompleted: 0 }
      });

      // Generate smart recommendations
      const recommendations = await this.components.intelligence.generateRecommendations(userId, {
        userType: 'buyer',
        location,
        recentActivity: [{ type: 'price_search', product, timestamp: new Date() }]
      });

      // Send personalized message with recommendations
      if (recommendations.length > 0) {
        await this.components.communication.sendMessage({
          recipientId: userId,
          content: {
            text: `Great find! Based on your search for ${product}, here are some recommendations that might interest you.`,
            product: {
              id: recommendations[0]?.data?.productId || 'rec1',
              name: recommendations[0]?.title || 'Recommended Product',
              price: 0
            }
          },
          channel: 'whatsapp'
        });
      }
    });

    // Order completion triggers multiple workflows
    this.components.eventBus.subscribe('order.completed', async (event) => {
      const { orderId, buyerId, sellerId, amount, onTime } = event.payload;
      
      // Update credit score
      await this.components.intelligence.updateCreditScore(buyerId, {
        paymentMade: { amount, onTime },
        marketActivity: { ordersPlaced: 1, ordersCompleted: 1 }
      });

      // Award Empawa coins if applicable
      // Post social update if user allows
      const socialPost = {
        content: {
          text: `Just completed another great purchase on Empawa! 🛒`,
          media: [],
          products: [{
            id: orderId,
            name: 'Recent Purchase',
            price: amount,
            currency: 'GHS'
          }]
        },
        visibility: 'followers' as const
      };

      await this.components.social.createPost(socialPost);

      // Request review
      await this.components.communication.sendMessage({
        recipientId: buyerId,
        content: {
          text: 'How was your experience? Your feedback helps the community make better choices!'
        }
      });
    });
  }

  // Complete buyer onboarding journey
  async onboardNewBuyer(context: BuyerJourneyContext): Promise<{
    success: boolean;
    steps: { step: string; success: boolean; data?: any }[];
    errors: string[];
  }> {
    const steps: { step: string; success: boolean; data?: any }[] = [];
    const errors: string[] = [];

    // Step 1: Authentication
    try {
      const authResult = await this.components.auth.initiateAuth(
        context.phone
      );
      
      steps.push({
        step: 'phone_verification_initiated',
        success: authResult.success,
        data: { verificationId: authResult.verificationId }
      });

      if (!authResult.success) {
        errors.push(...authResult.errors);
        return { success: false, steps, errors };
      }
    } catch (error) {
      steps.push({ step: 'phone_verification_initiated', success: false });
      errors.push('Failed to initiate phone verification');
      return { success: false, steps, errors };
    }

    // Step 2: Welcome message via communication core
    try {
      const welcomeResult = await this.components.communication.sendMessage({
        recipientId: context.userId,
        content: {
          text: `Akwaaba! Welcome to Empawa, Ghana's smart shopping assistant. Let's help you discover the best prices in your area! 🛒`
        },
        channel: 'sms'
      });

      steps.push({
        step: 'welcome_message_sent',
        success: welcomeResult.success
      });
    } catch (error) {
      steps.push({ step: 'welcome_message_sent', success: false });
      errors.push('Failed to send welcome message');
    }

    // Step 3: Setup buyer profile and preferences
    try {
      const profileData = {
        userId: context.userId,
        username: `buyer_${Date.now()}`,
        displayName: 'New Buyer',
        location: context.location,
        preferences: {
          language: context.language,
          contentFilter: 'mild' as const,
          notifications: {
            price_alerts: true,
            order_updates: true,
            social_activity: false
          },
          privacy: {
            showPhoneNumber: false,
            showLocation: true,
            allowMessages: 'followers' as const
          }
        }
      };

      this.components.social.setCurrentUser(profileData as any);

      steps.push({
        step: 'profile_created',
        success: true,
        data: { userId: context.userId }
      });
    } catch (error) {
      steps.push({ step: 'profile_created', success: false });
      errors.push('Failed to create user profile');
    }

    // Step 4: Initialize personalized recommendations
    try {
      const recommendations = await this.components.intelligence.generateRecommendations(context.userId, {
        userType: 'buyer',
        location: context.location,
        preferences: { categories: ['food', 'household'] }
      });

      steps.push({
        step: 'initial_recommendations',
        success: true,
        data: { recommendationCount: recommendations.length }
      });

      // Send personalized onboarding recommendations
      if (recommendations.length > 0) {
        await this.components.communication.sendMessage({
          recipientId: context.userId,
          content: {
            text: `Based on your location in ${context.location}, here are some popular products and trusted sellers nearby!`
          }
        });
      }
    } catch (error) {
      steps.push({ step: 'initial_recommendations', success: false });
      errors.push('Failed to generate initial recommendations');
    }

    const overallSuccess = steps.every(step => step.success);
    return { success: overallSuccess, steps, errors };
  }

  // Smart shopping assistant journey
  async executeSmartShoppingFlow(context: BuyerJourneyContext, searchQuery: string): Promise<{
    success: boolean;
    results: {
      priceIntelligence: any[];
      recommendations: any[];
      marketInsights: any;
    };
    actions: string[];
    errors: string[];
  }> {
    const actions: string[] = [];
    const errors: string[] = [];

    // Step 1: Get price intelligence
    const priceIntelligence = await this.components.intelligence.getPriceIntelligence(
      searchQuery,
      context.location
    );
    actions.push(`Found ${priceIntelligence.length} price data points for "${searchQuery}"`);

    // Step 2: Ask Fatima AI for shopping advice
    const fatimaResponse = await this.components.intelligence.askFatima(
      `What's the best way to buy ${searchQuery} in ${context.location}? Show me price comparisons.`,
      {
        userId: context.userId,
        language: context.language,
        location: context.location,
        userType: 'buyer'
      }
    );
    actions.push('Generated Fatima AI shopping advice');

    // Step 3: Generate personalized recommendations
    const recommendations = await this.components.intelligence.generateRecommendations(context.userId, {
      userType: 'buyer',
      location: context.location,
      recentActivity: [{ type: 'product_search', query: searchQuery, timestamp: new Date() }]
    });
    actions.push(`Generated ${recommendations.length} personalized recommendations`);

    // Step 4: Get market insights
    const marketInsights = await this.components.intelligence.generateMarketInsight(
      context.location.includes('Market') ? context.location : 'Local Market',
      context.location
    );
    actions.push('Generated local market insights');

    // Step 5: Send comprehensive shopping advice
    const adviceMessage = `
🛒 Smart Shopping Results for "${searchQuery}":

💰 Best Price: GH₵${priceIntelligence[0]?.currentPrice || 'N/A'}
📍 Location: ${priceIntelligence[0]?.location || context.location}
📈 Trend: ${priceIntelligence[0]?.trend || 'stable'}

🧠 Fatima says: ${fatimaResponse.message}

${recommendations.length > 0 ? `💡 You might also like: ${recommendations[0].title}` : ''}
    `.trim();

    const messageResult = await this.components.communication.sendMessage({
      recipientId: context.userId,
      content: { text: adviceMessage },
      channel: 'whatsapp'
    });

    if (messageResult.success) {
      actions.push('Sent smart shopping advice to buyer');
    } else {
      errors.push(...messageResult.errors);
    }

    // Step 6: Publish discovery event for other systems
    this.components.eventBus.publish({
      type: 'price.discovered',
      payload: {
        userId: context.userId,
        product: searchQuery,
        location: context.location,
        price: priceIntelligence[0]?.currentPrice || 0,
        timestamp: new Date()
      },
      source: 'buyer_journey',
      timestamp: new Date()
    });

    return {
      success: errors.length === 0,
      results: {
        priceIntelligence,
        recommendations,
        marketInsights
      },
      actions,
      errors
    };
  }

  // Complete purchase journey with all integrations
  async executePurchaseJourney(context: BuyerJourneyContext, purchaseData: {
    productId: string;
    sellerId: string;
    quantity: number;
    useCredit?: boolean;
    deliveryAddress?: any;
  }): Promise<{
    success: boolean;
    orderId?: string;
    deliveryId?: string;
    timeline: { step: string; timestamp: Date; success: boolean }[];
    errors: string[];
  }> {
    const timeline: { step: string; timestamp: Date; success: boolean }[] = [];
    const errors: string[] = [];

    // Step 1: Check credit eligibility if needed
    if (purchaseData.useCredit) {
      const creditScore = this.components.intelligence.getCreditScore(context.userId);
      timeline.push({ step: 'credit_check', timestamp: new Date(), success: !!creditScore });
      
      if (!creditScore || creditScore.score < 600) {
        errors.push('Credit score too low for credit purchase');
        return { success: false, timeline, errors };
      }
    }

    // Step 2: Create order
    const orderResult = await this.components.commerce.createOrder({
      paymentMethod: purchaseData.useCredit ? 'credit' : 'momo',
      deliveryAddress: purchaseData.deliveryAddress?.address || context.location,
      useCredit: purchaseData.useCredit
    });

    timeline.push({ step: 'order_created', timestamp: new Date(), success: orderResult.success });

    if (!orderResult.success) {
      errors.push(...orderResult.errors);
      return { success: false, timeline, errors };
    }

    // Step 3: Setup delivery if needed
    let deliveryId: string | undefined;
    if (purchaseData.deliveryAddress) {
      const deliveryResult = await this.components.logistics.createDelivery({
        orderId: orderResult.order!.id,
        method: 'standard',
        pickupAddress: {
          id: 'pickup1',
          label: 'Seller Location',
          recipientName: 'Seller',
          phoneNumber: '+233500000000',
          address: 'Market Location',
          city: context.location,
          region: 'Greater Accra',
          isDefault: false
        },
        deliveryAddress: purchaseData.deliveryAddress,
        package: {
          dimensions: { length: 20, width: 15, height: 10 },
          weight: 1.0,
          value: orderResult.order!.totalAmount,
          fragile: false
        }
      });

      timeline.push({ step: 'delivery_created', timestamp: new Date(), success: deliveryResult.success });
      
      if (deliveryResult.success) {
        deliveryId = deliveryResult.delivery?.id;
      }
    }

    // Step 4: Send order confirmation
    const confirmationResult = await this.components.communication.sendMessage({
      recipientId: context.userId,
      content: {
        text: `Order confirmed! Order #${orderResult.order!.id} total: GH₵${orderResult.order!.totalAmount}. ${deliveryId ? `Delivery #${deliveryId} is being arranged.` : 'Ready for pickup.'}`,
        order: {
          id: orderResult.order!.id,
          status: 'confirmed',
          trackingNumber: deliveryId
        }
      },
      channel: 'whatsapp'
    });

    timeline.push({ step: 'confirmation_sent', timestamp: new Date(), success: confirmationResult.success });

    // Step 5: Publish order event
    this.components.eventBus.publish({
      type: 'order.created',
      payload: {
        orderId: orderResult.order!.id,
        buyerId: context.userId,
        sellerId: purchaseData.sellerId,
        amount: orderResult.order!.totalAmount,
        deliveryId
      },
      source: 'buyer_journey',
      timestamp: new Date(),
      userId: context.userId
    });

    return {
      success: errors.length === 0,
      orderId: orderResult.order?.id,
      deliveryId,
      timeline,
      errors
    };
  }

  // Get components for external access
  getComponents(): EmpawaCoreComponents {
    return this.components;
  }
}

export default BuyerJourneyOrchestration;