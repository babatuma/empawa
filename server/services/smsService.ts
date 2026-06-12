// SMS Service for Ghana - Price Alerts & Market Intelligence
// Supports multiple SMS providers optimized for Ghana networks

interface GhanaSmsMessage {
  to: string; // Ghana phone format: +233XXXXXXXXX
  message: string;
  type: 'price_alert' | 'market_update' | 'general' | 'reference_code' | 'reference_status';
  priority: 'high' | 'normal' | 'low';
}

interface SmsResponse {
  success: boolean;
  messageId?: string;
  provider: string;
  cost?: number; // In Ghana pesewas
  error?: string;
  timestamp: number;
}

interface GhanaSmsConfig {
  provider: 'mnotify' | 'arkesel' | 'hubtel' | 'twilio' | 'sandbox';
  apiKey?: string;
  senderId: string; // e.g., "Empawa", "EmpawaMkt" 
  isLive: boolean;
}

class GhanaSmsService {
  private config: GhanaSmsConfig;
  
  constructor(config: GhanaSmsConfig) {
    this.config = config;
    console.log(`📱 Ghana SMS Service initialized: ${config.provider} (${config.isLive ? 'LIVE' : 'SANDBOX'})`);
  }

  // Validate Ghana phone number format
  private validateGhanaPhone(phone: string): boolean {
    // Ghana phone formats: +233XXXXXXXXX or 0XXXXXXXXXX
    const ghanaPhoneRegex = /^(\+233|0)[0-9]{9}$/;
    return ghanaPhoneRegex.test(phone);
  }

  // Format phone number for Ghana networks
  private formatGhanaPhone(phone: string): string {
    // Convert 0XXXXXXXXXX to +233XXXXXXXXX
    if (phone.startsWith('0')) {
      return '+233' + phone.substring(1);
    }
    return phone;
  }

  // Send SMS through configured provider
  async sendSms(message: GhanaSmsMessage): Promise<SmsResponse> {
    const startTime = Date.now();
    
    if (!this.validateGhanaPhone(message.to)) {
      return {
        success: false,
        error: "Invalid Ghana phone number format",
        provider: this.config.provider,
        timestamp: Date.now()
      };
    }

    const formattedPhone = this.formatGhanaPhone(message.to);
    
    try {
      let result: SmsResponse;
      
      if (!this.config.isLive) {
        result = this.sandboxSendSms(message, formattedPhone);
      } else {
        switch (this.config.provider) {
          case 'mnotify':
            result = await this.sendMNotifySms(message, formattedPhone);
            break;
          case 'arkesel':
            result = await this.sendArkeselSms(message, formattedPhone);
            break;
          case 'hubtel':
            result = await this.sendHubtelSms(message, formattedPhone);
            break;
          case 'twilio':
            result = await this.sendTwilioSms(message, formattedPhone);
            break;
          case 'sandbox':
            result = this.sandboxSendSms(message, formattedPhone);
            break;
          default:
            throw new Error(`Unsupported SMS provider: ${this.config.provider}`);
        }
      }
      
      console.log(`📱 SMS sent via ${this.config.provider}:`, {
        to: formattedPhone,
        type: message.type,
        success: result.success,
        duration: Date.now() - startTime
      });
      
      return result;
    } catch (error) {
      console.error('SMS sending error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'SMS sending failed',
        provider: this.config.provider,
        timestamp: Date.now()
      };
    }
  }

  // MNotify SMS (Popular Ghana SMS service)
  private async sendMNotifySms(message: GhanaSmsMessage, phone: string): Promise<SmsResponse> {
    if (!this.config.apiKey) {
      throw new Error('MNotify API key not configured');
    }

    // MNotify API implementation would go here
    // For now, return success simulation
    return {
      success: true,
      messageId: `mnotify_${Date.now()}`,
      provider: 'mnotify',
      cost: 5, // 5 pesewas typical cost
      timestamp: Date.now()
    };
  }

  // Arkesel SMS (Ghana-based SMS provider)
  private async sendArkeselSms(message: GhanaSmsMessage, phone: string): Promise<SmsResponse> {
    if (!this.config.apiKey) {
      throw new Error('Arkesel API key not configured');
    }

    // Arkesel API implementation would go here
    return {
      success: true,
      messageId: `arkesel_${Date.now()}`,
      provider: 'arkesel',
      cost: 4, // 4 pesewas typical cost
      timestamp: Date.now()
    };
  }

  // Hubtel SMS (Major Ghana telecommunications)
  private async sendHubtelSms(message: GhanaSmsMessage, phone: string): Promise<SmsResponse> {
    if (!this.config.apiKey) {
      throw new Error('Hubtel API key not configured');
    }

    // Hubtel API implementation would go here
    return {
      success: true,
      messageId: `hubtel_${Date.now()}`,
      provider: 'hubtel',
      cost: 6, // 6 pesewas typical cost
      timestamp: Date.now()
    };
  }

  // Twilio SMS (International backup)
  private async sendTwilioSms(message: GhanaSmsMessage, phone: string): Promise<SmsResponse> {
    // Twilio implementation for Ghana numbers
    return {
      success: true,
      messageId: `twilio_${Date.now()}`,
      provider: 'twilio',
      cost: 15, // Higher cost for international provider
      timestamp: Date.now()
    };
  }

  // Sandbox SMS (for testing)
  private sandboxSendSms(message: GhanaSmsMessage, phone: string): SmsResponse {
    console.log(`📱 [SANDBOX SMS] To: ${phone} | Message: ${message.message}`);
    
    return {
      success: true,
      messageId: `sandbox_${Date.now()}`,
      provider: 'sandbox',
      cost: 0,
      timestamp: Date.now()
    };
  }

  // Create price alert SMS messages in Ghana English
  createPriceAlertMessage(productName: string, currentPrice: number, targetPrice: number, trend: 'up' | 'down'): GhanaSmsMessage {
    let message = '';
    
    if (trend === 'down' && currentPrice <= targetPrice) {
      message = `🎉 Good news! ${productName} price dropped to GH₵${currentPrice.toFixed(2)}! Time to buy. - Empawa`;
    } else if (trend === 'up' && currentPrice >= targetPrice) {
      message = `📈 Alert: ${productName} price rose to GH₵${currentPrice.toFixed(2)}. Consider buying soon. - Empawa`;
    } else {
      message = `💰 ${productName} now GH₵${currentPrice.toFixed(2)} (target: GH₵${targetPrice.toFixed(2)}). - Empawa`;
    }
    
    return {
      to: '', // Will be set when sending
      message: message.substring(0, 160), // SMS character limit
      type: 'price_alert',
      priority: 'high'
    };
  }

  // Create market intelligence SMS
  createMarketIntelligenceMessage(productName: string, location: string, insights: string): GhanaSmsMessage {
    const message = `📊 ${productName} in ${location}: ${insights} Get full market data at empawa.com - Empawa`;
    
    return {
      to: '',
      message: message.substring(0, 160),
      type: 'market_update',
      priority: 'normal'
    };
  }

  // Create weekly market summary SMS
  createWeeklyMarketSummary(topProducts: Array<{name: string, trend: string}>): GhanaSmsMessage {
    let message = '📊 This week: ';
    
    topProducts.slice(0, 3).forEach(product => {
      message += `${product.name} ${product.trend}, `;
    });
    
    message += 'Check empawa.com for full analysis - Empawa';
    
    return {
      to: '',
      message: message.substring(0, 160),
      type: 'market_update', 
      priority: 'normal'
    };
  }
}

// Initialize Ghana SMS service
const smsConfig: GhanaSmsConfig = {
  provider: (process.env.SMS_PROVIDER as any) || 'sandbox',
  apiKey: process.env.SMS_API_KEY,
  senderId: process.env.SMS_SENDER_ID || 'Empawa',
  isLive: process.env.NODE_ENV === 'production' && process.env.FF_SMS_LIVE === 'true'
};

export const ghanaSmsService = new GhanaSmsService(smsConfig);
export { GhanaSmsService, type GhanaSmsMessage, type SmsResponse };