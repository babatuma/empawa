// WhatsApp Business API Service for Ghana
// Integrates with WhatsApp Business Platform API for seamless messaging
// Supports both Cloud API and On-Premises API
import fetch from 'node-fetch';
import { analytics } from './analyticsService';

interface WhatsAppConfig {
  provider: 'meta_cloud' | 'meta_onpremise' | 'twilio' | 'sandbox' | 'test';
  accessToken?: string;
  phoneNumberId?: string;
  webhookVerifyToken?: string;
  businessId?: string;
  isLive?: boolean;
}

interface WhatsAppMessage {
  to: string; // Ghana phone number in +233XXXXXXXXX format
  type: 'text' | 'template' | 'interactive';
  content: string;
  templateName?: string;
  templateLanguage?: string;
  buttons?: Array<{
    id: string;
    title: string;
    type: 'reply' | 'url';
    url?: string;
  }>;
}

interface WhatsAppResponse {
  success: boolean;
  messageId?: string;
  error?: string;
  provider?: string;
  isLive?: boolean;
  timestamp?: number;
}

interface WhatsAppWebhookMessage {
  from: string;
  id: string;
  timestamp: string;
  text?: {
    body: string;
  };
  type: string;
  context?: {
    from: string;
    id: string;
  };
}

class WhatsAppBusinessService {
  private config: WhatsAppConfig;
  private isLive: boolean;

  constructor(config: WhatsAppConfig) {
    this.config = config;
    // Check feature flag for live WhatsApp
    this.isLive = config.isLive || (process.env.NODE_ENV === 'production' && process.env.FF_WHATSAPP_LIVE === 'true');
    
    console.log(`💬 WhatsApp Business Service initialized: ${this.isLive ? 'LIVE' : 'SANDBOX'} mode with ${config.provider}`);
  }

  // Validate Ghana phone numbers
  private validateGhanaPhone(phone: string): boolean {
    const ghanaPhoneRegex = /^\+233[0-9]{9}$/;
    return ghanaPhoneRegex.test(phone);
  }

  // Format phone number for WhatsApp API (remove + sign)
  private formatPhoneForAPI(phone: string): string {
    return phone.replace('+', '');
  }

  // Send WhatsApp message using configured provider
  async sendMessage(message: WhatsAppMessage, userId?: string): Promise<WhatsAppResponse> {
    const startTime = Date.now();
    
    if (!this.validateGhanaPhone(message.to)) {
      return {
        success: false,
        error: "Invalid Ghana phone number format",
        provider: this.config.provider,
        isLive: this.isLive,
        timestamp: Date.now()
      };
    }
    
    try {
      let result: WhatsAppResponse;
      
      // Force sandbox mode if not live
      if (!this.isLive && this.config.provider !== 'test') {
        result = this.sandboxSendMessage(message);
      } else {
        switch (this.config.provider) {
          case 'meta_cloud':
            result = await this.sendMetaCloudMessage(message);
            break;
          case 'meta_onpremise':
            result = await this.sendMetaOnPremiseMessage(message);
            break;
          case 'twilio':
            result = await this.sendTwilioWhatsAppMessage(message);
            break;
          case 'sandbox':
            result = this.sandboxSendMessage(message);
            break;
          case 'test':
            result = this.mockSendMessage(message);
            break;
          default:
            throw new Error(`Unsupported WhatsApp provider: ${this.config.provider}`);
        }
      }
      
      // Add metadata to result
      result.provider = this.config.provider;
      result.isLive = this.isLive;
      result.timestamp = Date.now();
      
      // Track analytics
      await analytics.logEvent(
        userId ? parseInt(userId) : null,
        'push_notification_sent',
        {
          success: result.success,
          provider: result.provider,
          to: message.to.replace(/(\+233)(\d{2})(\d{3})(\d{4})/, '$1$2***$4'), // Mask phone
          messageType: message.type,
          messageLength: message.content.length,
          duration: Date.now() - startTime,
          error: result.error,
          isLive: this.isLive,
          channel: 'whatsapp'
        }
      );
      
      return result;
    } catch (error) {
      console.error(`WhatsApp sending failed:`, error);
      
      const errorResult = {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
        provider: this.config.provider,
        isLive: this.isLive,
        timestamp: Date.now()
      };
      
      // Track error analytics
      await analytics.logEvent(
        userId ? parseInt(userId) : null,
        'push_notification_sent',
        {
          success: false,
          provider: this.config.provider,
          error: errorResult.error,
          duration: Date.now() - startTime,
          isLive: this.isLive,
          channel: 'whatsapp'
        }
      );
      
      return errorResult;
    }
  }

  // Meta Cloud API implementation
  private async sendMetaCloudMessage(message: WhatsAppMessage): Promise<WhatsAppResponse> {
    const url = `https://graph.facebook.com/v17.0/${this.config.phoneNumberId}/messages`;
    
    const payload = {
      messaging_product: 'whatsapp',
      to: this.formatPhoneForAPI(message.to),
      type: message.type,
      text: message.type === 'text' ? { body: message.content } : undefined,
      template: message.type === 'template' ? {
        name: message.templateName,
        language: { code: message.templateLanguage || 'en' }
      } : undefined,
      interactive: message.type === 'interactive' ? {
        type: 'button',
        body: { text: message.content },
        action: {
          buttons: message.buttons?.map(btn => ({
            type: btn.type,
            reply: btn.type === 'reply' ? { id: btn.id, title: btn.title } : undefined,
            url: btn.type === 'url' ? btn.url : undefined
          }))
        }
      } : undefined
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.config.accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const result = await response.json() as any;
    
    if (response.ok && result.messages?.[0]?.id) {
      return {
        success: true,
        messageId: result.messages[0].id
      };
    } else {
      return {
        success: false,
        error: result.error?.message || 'Unknown Meta API error'
      };
    }
  }

  // Meta On-Premise API implementation
  private async sendMetaOnPremiseMessage(message: WhatsAppMessage): Promise<WhatsAppResponse> {
    // Implementation for Meta WhatsApp Business API On-Premise
    // This would be similar to Cloud API but with different endpoint
    return {
      success: false,
      error: 'Meta On-Premise API not configured'
    };
  }

  // Twilio WhatsApp implementation
  private async sendTwilioWhatsAppMessage(message: WhatsAppMessage): Promise<WhatsAppResponse> {
    // Implementation for Twilio WhatsApp API
    return {
      success: false,
      error: 'Twilio WhatsApp API not configured'
    };
  }

  // Sandbox mode for testing (only in development)
  private sandboxSendMessage(message: WhatsAppMessage): WhatsAppResponse {
    // PRODUCTION SAFETY: Only allow sandbox in development mode
    if (process.env.NODE_ENV === 'production') {
      console.error('🚨 PRODUCTION ERROR: Attempted to use sandbox WhatsApp in production');
      return {
        success: false,
        error: 'Sandbox mode disabled in production',
        provider: 'sandbox',
        isLive: false
      };
    }
    
    console.log(`📱 [SANDBOX] WhatsApp to ${message.to}:`, message.content);
    
    return {
      success: true,
      messageId: `sandbox_${Date.now()}`,
      provider: 'sandbox',
      isLive: false
    };
  }

  // Mock mode for testing (only in development)
  private mockSendMessage(message: WhatsAppMessage): WhatsAppResponse {
    // PRODUCTION SAFETY: Only allow mock in development mode
    if (process.env.NODE_ENV === 'production') {
      console.error('🚨 PRODUCTION ERROR: Attempted to use mock WhatsApp in production');
      return {
        success: false,
        error: 'Mock mode disabled in production',
        provider: 'test',
        isLive: false
      };
    }
    
    console.log(`🧪 [MOCK] WhatsApp to ${message.to}:`, message.content);
    
    return {
      success: true,
      messageId: `mock_${Date.now()}`,
      provider: 'test',
      isLive: false
    };
  }

  // Webhook message processing
  async processWebhookMessage(webhookData: any): Promise<WhatsAppWebhookMessage | null> {
    try {
      const entry = webhookData.entry?.[0];
      const change = entry?.changes?.[0];
      const value = change?.value;
      const message = value?.messages?.[0];

      if (!message) {
        return null;
      }

      return {
        from: message.from,
        id: message.id,
        timestamp: message.timestamp,
        text: message.text,
        type: message.type,
        context: message.context
      };
    } catch (error) {
      console.error('Error processing WhatsApp webhook:', error);
      return null;
    }
  }

  // Verify webhook signature
  verifyWebhook(mode: string, token: string, challenge: string): string | null {
    if (mode === 'subscribe' && token === this.config.webhookVerifyToken) {
      return challenge;
    }
    return null;
  }

  // Create Empawa-specific message templates
  createSellerConnectionMessage(sellerName: string, productName?: string, context?: string): WhatsAppMessage {
    let content = '';
    
    switch (context) {
      case 'price_check':
        content = `👋 Akwaaba! This is Fatima from Empawa. A buyer is interested in the current price for ${productName}. Please reply with your latest pricing.`;
        break;
      case 'product_inquiry':
        content = `👋 Akwaaba! This is Fatima from Empawa. A buyer is asking about the availability of ${productName}. Please let me know if it's still available.`;
        break;
      case 'want_to_buy':
        content = `👋 Akwaaba! This is Fatima from Empawa. A buyer wants to purchase ${productName}. Please confirm availability and next steps.`;
        break;
      case 'delivery_question':
        content = `👋 Akwaaba! This is Fatima from Empawa. A buyer is asking about delivery options for ${productName}. Please share your delivery information.`;
        break;
      default:
        content = `👋 Akwaaba! This is Fatima from Empawa. A buyer is interested in connecting with you${productName ? ` about ${productName}` : ''}. Please reply to start the conversation.`;
    }

    return {
      to: '', // Will be set when sending
      type: 'text',
      content,
      buttons: [
        {
          id: 'empawa_reply',
          title: '💬 Reply to Buyer',
          type: 'reply'
        },
        {
          id: 'empawa_call',
          title: '📞 Call Buyer',
          type: 'reply'
        }
      ]
    };
  }

  // NEW: Market Intelligence WhatsApp Templates
  createMarketIntelligenceMessage(query: string, marketData?: any): WhatsAppMessage {
    let content = '';
    
    // Detect price inquiry
    if (query.toLowerCase().includes('price') || query.toLowerCase().includes('cost') || query.toLowerCase().includes('how much')) {
      const product = this.extractProductFromQuery(query);
      
      if (marketData && marketData.priceComparison) {
        const price = marketData.priceComparison.currentPrice;
        const trend = marketData.priceComparison.trend === 'up' ? '📈 Rising' : 
                     marketData.priceComparison.trend === 'down' ? '📉 Falling' : '📊 Stable';
        
        content = `🏪 *Empawa Market Intelligence*

*${product}* current price: *GH₵${price?.toFixed(2)}*
${trend} ${marketData.priceComparison.changePercent ? `(${Math.abs(marketData.priceComparison.changePercent).toFixed(1)}%)` : ''}

🎯 *Best sellers near you:*`;
        
        if (marketData.priceComparison.sellers?.slice(0, 3)) {
          marketData.priceComparison.sellers.slice(0, 3).forEach((seller: any, index: number) => {
            content += `\n${index + 1}. ${seller.name} - GH₵${seller.price} (${seller.location})`;
          });
        }
        
        content += `\n\n💡 *Fatima says:* `;
        if (marketData.priceComparison.trend === 'down') {
          content += `Chale! Good time to buy - prices dropping!`;
        } else if (marketData.priceComparison.trend === 'up') {
          content += `Prices rising-o. Compare sellers for better deals.`;
        } else {
          content += `Prices stable. Good quality available.`;
        }
        
      } else {
        content = `🏪 *Empawa Market Intelligence*

Akwaaba! Fatima here 👋

I'm checking current *${product}* prices in your area...

💡 *Quick tip:* I can help you find:
✅ Current market prices
✅ Best sellers near you  
✅ Price trends & alerts
✅ Quality recommendations

Type the product name to get instant market intelligence!`;
      }
    } else {
      // General market intelligence response
      content = `🏪 *Fatima - Your Ghana Market Intelligence*

Akwaaba! 👋 I'm your AI assistant for Ghana's markets.

🎯 *Ask me about:*
• "Rice price in Accra"
• "Tomato cost today"
• "Best gari sellers"
• "Plantain market trends"

📊 *I provide:*
✅ Real-time market prices
✅ Trusted seller recommendations
✅ Price alerts & trends
✅ Local market intelligence

*What would you like to know about Ghana's markets?*`;
    }

    return {
      to: '', // Will be set when sending
      type: 'text',
      content,
      buttons: [
        {
          id: 'price_check',
          title: '💰 Check Prices',
          type: 'reply'
        },
        {
          id: 'find_sellers',
          title: '👥 Find Sellers',
          type: 'reply'
        },
        {
          id: 'market_trends',
          title: '📈 Market Trends',
          type: 'reply'
        }
      ]
    };
  }

  // Extract product names from Ghana English queries
  private extractProductFromQuery(query: string): string {
    const ghanaProducts = ['rice', 'gari', 'plantain', 'banana', 'tomato', 'onion', 'pepper', 'yam', 'cassava', 'maize', 'beans', 'groundnut', 'akple', 'banku', 'kenkey'];
    const lowerQuery = query.toLowerCase();
    
    for (const product of ghanaProducts) {
      if (lowerQuery.includes(product)) {
        return product.charAt(0).toUpperCase() + product.slice(1);
      }
    }
    
    // Extract product from common Ghana English patterns
    const patterns = [
      /(?:price|cost).*?(?:of|for)\s+(\w+)/i,
      /(\w+)\s+(?:price|cost|dey|be)/i,
      /how much.*?(\w+)/i
    ];
    
    for (const pattern of patterns) {
      const match = query.match(pattern);
      if (match && match[1]) {
        return match[1].charAt(0).toUpperCase() + match[1].slice(1);
      }
    }
    
    return 'product';
  }
}

// Initialize WhatsApp service
const whatsappConfig: WhatsAppConfig = {
  provider: (process.env.WHATSAPP_PROVIDER as any) || 'sandbox',
  accessToken: process.env.WHATSAPP_ACCESS_TOKEN,
  phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID,
  webhookVerifyToken: process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN,
  businessId: process.env.WHATSAPP_BUSINESS_ID,
  isLive: process.env.FF_WHATSAPP_LIVE === 'true'
};

export const whatsappService = new WhatsAppBusinessService(whatsappConfig);
export { WhatsAppBusinessService, type WhatsAppMessage, type WhatsAppResponse, type WhatsAppWebhookMessage };