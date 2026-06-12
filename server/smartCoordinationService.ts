// Smart Coordination Service for Fatima
// Provides intelligent channel recommendation and context bridging
import { analytics } from './analyticsService';
// Note: SellerTierSystem logic would be imported from shared module
// For now, we'll use inline tier detection logic

interface ChannelRecommendation {
  primary: 'app' | 'whatsapp';
  secondary?: 'app' | 'whatsapp';
  confidence: number; // 0-100
  reason: string;
  fallbackAvailable: boolean;
  estimatedResponseTime: string;
}

interface UserContext {
  previousChannelChoice?: 'app' | 'whatsapp';
  timeOfDay: 'morning' | 'afternoon' | 'evening' | 'night';
  isWeekend: boolean;
  deviceType?: 'mobile' | 'desktop' | 'tablet';
  networkQuality?: 'good' | 'poor' | 'unknown';
  dataConstraints?: boolean;
}

interface ConversationContext {
  sellerId: string;
  sellerName: string;
  productName?: string;
  productPrice?: number;
  context: 'price_check' | 'product_inquiry' | 'want_to_buy' | 'delivery_question';
  urgency: 'low' | 'medium' | 'high';
  complexity: 'simple' | 'medium' | 'complex';
}

export class SmartCoordinationService {
  
  // Get intelligent channel recommendation based on multiple factors
  async getChannelRecommendation(
    sellerProfile: any,
    userContext: UserContext,
    conversationContext: ConversationContext
  ): Promise<ChannelRecommendation> {
    
    const factors = await this.analyzeRecommendationFactors(
      sellerProfile, 
      userContext, 
      conversationContext
    );
    
    // Scoring algorithm
    let appScore = 50; // Base score
    let whatsappScore = 50; // Base score
    
    // Factor 1: Seller Technology Comfort (30% weight)
    const isDirectCapable = sellerProfile.techComfort === 'comfortable' || sellerProfile.techComfort === 'power';
    if (isDirectCapable) {
      appScore += 30;
      whatsappScore -= 15; // Still available but less preferred
    } else {
      whatsappScore += 30; // Traditional sellers prefer WhatsApp
      appScore -= 15;
    }
    
    // Factor 2: Time of Day (15% weight)
    if (userContext.timeOfDay === 'evening' || userContext.timeOfDay === 'night') {
      whatsappScore += 15; // WhatsApp more personal for evening
    } else {
      appScore += 10; // Business hours favor in-app
    }
    
    // Factor 3: Network Quality and Data Constraints (20% weight)
    if (userContext.networkQuality === 'poor' || userContext.dataConstraints) {
      whatsappScore += 20; // WhatsApp uses less data
      appScore -= 10;
    } else if (userContext.networkQuality === 'good') {
      appScore += 15; // Good network can handle rich features
    }
    
    // Factor 4: Conversation Complexity (15% weight)
    if (conversationContext.complexity === 'complex' || conversationContext.context === 'want_to_buy') {
      appScore += 15; // Complex transactions need rich features
    } else if (conversationContext.complexity === 'simple') {
      whatsappScore += 10; // Simple inquiries work fine on WhatsApp
    }
    
    // Factor 5: Urgency (10% weight)
    if (conversationContext.urgency === 'high') {
      if (sellerProfile.preferredContactMethod === 'whatsapp') {
        whatsappScore += 10;
      } else {
        appScore += 10;
      }
    }
    
    // Factor 6: User Preference Learning (10% weight)
    if (userContext.previousChannelChoice === 'whatsapp') {
      whatsappScore += 10;
    } else if (userContext.previousChannelChoice === 'app') {
      appScore += 10;
    }
    
    // Determine recommendation
    const primary = appScore > whatsappScore ? 'app' : 'whatsapp';
    const secondary = primary === 'app' ? 'whatsapp' : 'app';
    const confidence = Math.min(95, Math.abs(appScore - whatsappScore) + 60);
    
    const reason = this.generateRecommendationReason(
      primary, 
      factors, 
      sellerProfile, 
      conversationContext
    );
    
    return {
      primary,
      secondary,
      confidence,
      reason,
      fallbackAvailable: true,
      estimatedResponseTime: this.getEstimatedResponseTime(primary, sellerProfile, userContext)
    };
  }
  
  // Analyze all factors for recommendation
  private async analyzeRecommendationFactors(
    sellerProfile: any,
    userContext: UserContext,
    conversationContext: ConversationContext
  ) {
    return {
      sellerTechComfort: sellerProfile.techComfort,
      sellerPreferredMethod: sellerProfile.preferredContactMethod,
      timeOfDay: userContext.timeOfDay,
      networkQuality: userContext.networkQuality,
      conversationComplexity: conversationContext.complexity,
      urgency: conversationContext.urgency,
      userHistory: userContext.previousChannelChoice
    };
  }
  
  // Generate human-readable recommendation reason
  private generateRecommendationReason(
    primary: 'app' | 'whatsapp',
    factors: any,
    sellerProfile: any,
    conversationContext: ConversationContext
  ): string {
    if (primary === 'app') {
      if (factors.sellerTechComfort === 'power' || factors.sellerTechComfort === 'comfortable') {
        return `${sellerProfile.name || 'This seller'} is tech-savvy and responds quickly in-app! 🚀`;
      } else if (conversationContext.context === 'want_to_buy') {
        return 'In-app chat is perfect for purchases with secure payments! 💳';
      } else if (conversationContext.complexity === 'complex') {
        return 'In-app chat offers rich features for detailed discussions! 📱';
      } else {
        return 'In-app chat will give you the fastest response! ⚡';
      }
    } else {
      if (factors.sellerTechComfort === 'traditional') {
        return `${sellerProfile.name || 'This seller'} prefers WhatsApp - more comfortable for them! 📱`;
      } else if (factors.timeOfDay === 'evening' || factors.timeOfDay === 'night') {
        return 'WhatsApp is perfect for evening conversations! 🌙';
      } else if (factors.networkQuality === 'poor') {
        return 'WhatsApp works great even with slow internet! 📶';
      } else {
        return 'WhatsApp offers a familiar, personal chat experience! 💬';
      }
    }
  }
  
  // Estimate response time based on channel and seller profile
  private getEstimatedResponseTime(
    channel: 'app' | 'whatsapp',
    sellerProfile: any,
    userContext: UserContext
  ): string {
    if (channel === 'app') {
      if (sellerProfile.techComfort === 'power') {
        return '2-5 minutes';
      } else if (sellerProfile.techComfort === 'comfortable') {
        return '5-15 minutes';
      } else {
        return '15-30 minutes';
      }
    } else {
      // WhatsApp response times are generally more consistent
      if (userContext.timeOfDay === 'morning' || userContext.timeOfDay === 'afternoon') {
        return '10-20 minutes';
      } else {
        return '20-45 minutes';
      }
    }
  }
  
  // Context bridging: Transfer conversation context across channels
  async bridgeConversationContext(
    fromChannel: 'app' | 'whatsapp',
    toChannel: 'app' | 'whatsapp',
    conversationId: string,
    context: ConversationContext
  ): Promise<{
    success: boolean;
    bridgeMessage: string;
    newConversationId?: string;
  }> {
    
    console.log(`🌉 Bridging conversation from ${fromChannel} to ${toChannel}:`, conversationId);
    
    // Generate context bridge message
    const bridgeMessage = this.generateBridgeMessage(fromChannel, toChannel, context);
    
    // In real implementation, this would:
    // 1. Save conversation history
    // 2. Create new conversation in target channel
    // 3. Send context message to seller/buyer
    // 4. Link conversations for continuity
    
    const newConversationId = `bridge-${toChannel}-${Date.now()}`;
    
    // Track analytics
    await analytics.logEvent(
      null,
      'channel_bridge',
      {
        fromChannel,
        toChannel,
        conversationId,
        newConversationId,
        context: context.context,
        sellerId: context.sellerId
      }
    );
    
    return {
      success: true,
      bridgeMessage,
      newConversationId
    };
  }
  
  // Generate message for channel bridging
  private generateBridgeMessage(
    fromChannel: 'app' | 'whatsapp',
    toChannel: 'app' | 'whatsapp',
    context: ConversationContext
  ): string {
    const fromLabel = fromChannel === 'app' ? 'in-app chat' : 'WhatsApp';
    const toLabel = toChannel === 'app' ? 'in-app chat' : 'WhatsApp';
    
    return `🔄 I'm moving our conversation from ${fromLabel} to ${toLabel} for a better experience. ` +
           `We were discussing ${context.productName ? `${context.productName} ` : ''}` +
           `with ${context.sellerName}. All your previous context is preserved!`;
  }
  
  // Network quality detection (would integrate with real network APIs)
  detectNetworkQuality(userAgent?: string, connectionType?: string): 'good' | 'poor' | 'unknown' {
    // Mock implementation - would use real network detection
    // Could integrate with Navigator.connection API on frontend
    
    if (connectionType === '2g' || connectionType === 'slow-2g') {
      return 'poor';
    } else if (connectionType === '4g' || connectionType === 'wifi') {
      return 'good';
    }
    
    return 'unknown';
  }
  
  // Get user context from request/session
  getUserContext(req: any): UserContext {
    const now = new Date();
    const hour = now.getHours();
    const isWeekend = now.getDay() === 0 || now.getDay() === 6;
    
    let timeOfDay: UserContext['timeOfDay'];
    if (hour >= 6 && hour < 12) timeOfDay = 'morning';
    else if (hour >= 12 && hour < 18) timeOfDay = 'afternoon';
    else if (hour >= 18 && hour < 22) timeOfDay = 'evening';
    else timeOfDay = 'night';
    
    return {
      timeOfDay,
      isWeekend,
      deviceType: this.detectDeviceType(req.headers['user-agent']),
      networkQuality: this.detectNetworkQuality(req.headers['user-agent']),
      // Would get from user preferences/history
      previousChannelChoice: undefined,
      dataConstraints: false
    };
  }
  
  // Detect device type from user agent
  private detectDeviceType(userAgent?: string): 'mobile' | 'desktop' | 'tablet' {
    if (!userAgent) return 'mobile'; // Default to mobile for Ghana market
    
    if (/tablet|ipad/i.test(userAgent)) return 'tablet';
    if (/mobile|android|iphone/i.test(userAgent)) return 'mobile';
    return 'desktop';
  }
  
  // Get conversation complexity based on context
  getConversationComplexity(context: string, productPrice?: number): 'simple' | 'medium' | 'complex' {
    if (context === 'want_to_buy') {
      if (productPrice && productPrice > 100) return 'complex'; // High-value purchases
      return 'medium';
    } else if (context === 'delivery_question') {
      return 'medium';
    } else {
      return 'simple'; // price_check, product_inquiry
    }
  }
  
  // Get urgency level based on context
  getUrgency(context: string, timeOfDay: string): 'low' | 'medium' | 'high' {
    if (context === 'want_to_buy') return 'high';
    if (context === 'price_check' && (timeOfDay === 'morning' || timeOfDay === 'afternoon')) return 'medium';
    return 'low';
  }
}

export const smartCoordinationService = new SmartCoordinationService();