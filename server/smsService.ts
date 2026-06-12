// Ghana SMS Service Integration
// Supports popular Ghana SMS providers like SMS Ghana, Hubtel, Arkesel
// Sprint 4: Added live/sandbox toggle with FF_SMS_PROVIDER_LIVE
import fetch from 'node-fetch';
import { analytics } from './analyticsService';

interface SMSConfig {
  provider: 'hubtel' | 'arkesel' | 'sms_ghana' | 'sandbox' | 'test';
  apiKey?: string;
  apiSecret?: string;
  senderId?: string;
  isLive?: boolean;
}

interface SMSMessage {
  to: string; // Ghana phone number in +233XXXXXXXXX format
  message: string;
  senderId?: string;
}

interface SMSResponse {
  success: boolean;
  messageId?: string;
  error?: string;
  cost?: number; // In GHS
  provider?: string;
  isLive?: boolean;
}

class GhanaSMSService {
  private config: SMSConfig;
  private isLive: boolean;

  constructor(config: SMSConfig) {
    this.config = config;
    // Check feature flag for live SMS
    this.isLive = config.isLive || (process.env.NODE_ENV === 'production' && process.env.FF_SMS_PROVIDER_LIVE === 'true');
    
    console.log(`📱 SMS Service initialized: ${this.isLive ? 'LIVE' : 'SANDBOX'} mode with ${config.provider}`);
  }

  // Validate Ghana phone numbers
  private validateGhanaPhone(phone: string): boolean {
    const ghanaPhoneRegex = /^\+233[0-9]{9}$/;
    return ghanaPhoneRegex.test(phone);
  }

  // Format message for SMS (160 characters max for single SMS)
  private formatMessage(message: string): string {
    return message.length > 160 ? message.substring(0, 157) + "..." : message;
  }

  // Send SMS using configured provider
  async sendSMS(message: SMSMessage, userId?: string): Promise<SMSResponse> {
    const startTime = Date.now();
    
    if (!this.validateGhanaPhone(message.to)) {
      return {
        success: false,
        error: "Invalid Ghana phone number format",
        provider: this.config.provider,
        isLive: this.isLive
      };
    }

    const formattedMessage = this.formatMessage(message.message);
    
    try {
      let result: SMSResponse;
      
      // Force sandbox mode if not live
      if (!this.isLive && this.config.provider !== 'test') {
        result = this.sandboxSendSMS(message.to, formattedMessage);
      } else {
        switch (this.config.provider) {
          case 'hubtel':
            result = await this.sendHubtelSMS(message.to, formattedMessage);
            break;
          case 'arkesel':
            result = await this.sendArkeselSMS(message.to, formattedMessage);
            break;
          case 'sms_ghana':
            result = await this.sendSMSGhanaSMS(message.to, formattedMessage);
            break;
          case 'sandbox':
            result = this.sandboxSendSMS(message.to, formattedMessage);
            break;
          case 'test':
            result = this.mockSendSMS(message.to, formattedMessage);
            break;
          default:
            throw new Error(`Unsupported SMS provider: ${this.config.provider}`);
        }
      }
      
      // Add metadata to result
      result.provider = this.config.provider;
      result.isLive = this.isLive;
      
      // Track analytics
      await analytics.logEvent(
        userId ? parseInt(userId) : null,
        'push_notification_sent', // Using closest available event type
        {
          success: result.success,
          provider: result.provider,
          to: message.to.replace(/(\+233)(\d{2})(\d{3})(\d{4})/, '$1$2***$4'), // Mask phone
          messageLength: formattedMessage.length,
          cost: result.cost,
          duration: Date.now() - startTime,
          error: result.error,
          isLive: this.isLive,
          channel: 'sms'
        }
      );
      
      return result;
    } catch (error) {
      console.error(`SMS sending failed:`, error);
      
      const errorResult = {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
        provider: this.config.provider,
        isLive: this.isLive
      };
      
      // Track error analytics
      await analytics.logEvent(
        userId ? parseInt(userId) : null,
        'push_notification_sent', // Using available event type with error flag
        {
          success: false,
          provider: this.config.provider,
          to: message.to.replace(/(\+233)(\d{2})(\d{3})(\d{4})/, '$1$2***$4'),
          error: errorResult.error,
          duration: Date.now() - startTime,
          isLive: this.isLive,
          channel: 'sms'
        }
      );
      
      return errorResult;
    }
  }

  // Hubtel SMS API integration
  private async sendHubtelSMS(to: string, message: string): Promise<SMSResponse> {
    try {
      if (!this.config.apiKey || !this.config.apiSecret) {
        throw new Error("Hubtel API credentials not configured");
      }

      const url = 'https://smsc.hubtel.com/v1/messages/send';
      const auth = Buffer.from(`${this.config.apiKey}:${this.config.apiSecret}`).toString('base64');
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          From: this.config.senderId || 'Empawa',
          To: to,
          Content: message
        })
      }).catch(error => {
        console.error('Hubtel fetch error:', error);
        throw new Error('Network error connecting to Hubtel');
      });

      const result: any = await response.json().catch(error => {
        console.error('Hubtel JSON parse error:', error);
        throw new Error('Invalid response from Hubtel API');
      });
      
      if (response.ok && result.Status === 0) {
        return {
          success: true,
          messageId: result.MessageId,
          cost: result.Rate,
          provider: 'hubtel',
          isLive: this.isLive
        };
      } else {
        return {
          success: false,
          error: result.Message || 'Hubtel SMS failed',
          provider: 'hubtel',
          isLive: this.isLive
        };
      }
    } catch (error) {
      console.error('Hubtel SMS error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Hubtel SMS service error',
        provider: 'hubtel',
        isLive: this.isLive
      };
    }
  }

  // Arkesel SMS API integration
  private async sendArkeselSMS(to: string, message: string): Promise<SMSResponse> {
    try {
      if (!this.config.apiKey) {
        throw new Error("Arkesel API key not configured");
      }

      const url = 'https://sms.arkesel.com/api/v2/sms/send';
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'api-key': this.config.apiKey,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          sender: this.config.senderId || 'Empawa',
          message: message,
          recipients: [to]
        })
      }).catch(error => {
        console.error('Arkesel fetch error:', error);
        throw new Error('Network error connecting to Arkesel');
      });

      const result: any = await response.json().catch(error => {
        console.error('Arkesel JSON parse error:', error);
        throw new Error('Invalid response from Arkesel API');
      });
      
      if (response.ok && result.code === '200') {
        return {
          success: true,
          messageId: result.data.id,
          cost: result.data.cost,
          provider: 'arkesel',
          isLive: this.isLive
        };
      } else {
        return {
          success: false,
          error: result.message || 'Arkesel SMS failed',
          provider: 'arkesel',
          isLive: this.isLive
        };
      }
    } catch (error) {
      console.error('Arkesel SMS error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Arkesel SMS service error',
        provider: 'arkesel',
        isLive: this.isLive
      };
    }
  }

  // SMS Ghana API integration
  private async sendSMSGhanaSMS(to: string, message: string): Promise<SMSResponse> {
    try {
      if (!this.config.apiKey || !this.config.apiSecret) {
        throw new Error("SMS Ghana API credentials not configured");
      }

      const url = 'https://api.smsgh.com/v3/messages/send';
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          From: this.config.senderId || 'Empawa',
          To: to,
          Content: message
        })
      }).catch(error => {
        console.error('SMS Ghana fetch error:', error);
        throw new Error('Network error connecting to SMS Ghana');
      });

      const result: any = await response.json().catch(error => {
        console.error('SMS Ghana JSON parse error:', error);
        throw new Error('Invalid response from SMS Ghana API');
      });
      
      if (response.ok) {
        return {
          success: true,
          messageId: result.MessageId,
          provider: 'sms_ghana',
          isLive: this.isLive
        };
      } else {
        return {
          success: false,
          error: result.message || 'SMS Ghana failed',
          provider: 'sms_ghana',
          isLive: this.isLive
        };
      }
    } catch (error) {
      console.error('SMS Ghana error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'SMS Ghana service error',
        provider: 'sms_ghana',
        isLive: this.isLive
      };
    }
  }

  // Sandbox SMS for development/testing
  private sandboxSendSMS(to: string, message: string): SMSResponse {
    console.log(`📱 [SANDBOX SMS] TO: ${to}`);
    console.log(`📱 [SANDBOX SMS] MESSAGE: ${message}`);
    console.log(`📱 [SANDBOX SMS] COST: GHS 0.02`);
    
    // Simulate realistic delays and occasional failures
    const success = Math.random() > 0.05; // 95% success rate
    
    return {
      success,
      messageId: success ? `sandbox_${Date.now()}_${Math.random().toString(36).substr(2, 9)}` : undefined,
      cost: success ? 0.02 : 0,
      error: success ? undefined : 'Simulated network timeout',
      provider: 'sandbox',
      isLive: false
    };
  }

  // Mock SMS for testing/development (legacy)
  private mockSendSMS(to: string, message: string): SMSResponse {
    console.log(`📱 [MOCK SMS] TO: ${to}`);
    console.log(`📱 [MOCK SMS] MESSAGE: ${message}`);
    console.log(`📱 [MOCK SMS] COST: GHS 0.05`);
    
    return {
      success: true,
      messageId: `mock_${Date.now()}`,
      cost: 0.05,
      provider: 'test',
      isLive: false
    };
  }

  // Bulk SMS sending for multiple recipients
  async sendBulkSMS(messages: SMSMessage[], userId?: string): Promise<SMSResponse[]> {
    const results: SMSResponse[] = [];
    
    // Process in batches to avoid rate limiting
    const batchSize = 10;
    for (let i = 0; i < messages.length; i += batchSize) {
      const batch = messages.slice(i, i + batchSize);
      const batchPromises = batch.map(msg => this.sendSMS(msg, userId));
      const batchResults = await Promise.all(batchPromises);
      results.push(...batchResults);
      
      // Small delay between batches
      if (i + batchSize < messages.length) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
    
    return results;
  }

  // Method to check if service is in live mode
  isLiveMode(): boolean {
    return this.isLive;
  }

  // Method to get provider name
  getProviderName(): string {
    return this.config.provider;
  }
}

// Pre-defined SMS templates for common scenarios
// Generate deep link for payment reminder
function generatePaymentReminderLink(ledgerEntryId: number, customerId: number): string {
  const baseUrl = process.env.BASE_URL || 'https://empawa.app';
  return `${baseUrl}/seller/receivables?focus=${customerId}&entry=${ledgerEntryId}`;
}

// Generate deep link for price alert
function generatePriceAlertLink(productSlug: string, city: string, targetPrice: number): string {
  const baseUrl = process.env.BASE_URL || 'https://empawa.app';
  return `${baseUrl}/price/${productSlug}?city=${city}&target=${targetPrice}`;
}

export const SMS_TEMPLATES = {
  CREDIT_SALE_CONFIRMATION: (customerName: string, amount: number, dueDate: string, sellerName: string) =>
    `Hi ${customerName}! Your credit purchase of GHS ${amount} from ${sellerName} has been recorded. Payment due: ${dueDate}. Thank you!`,
    
  PAYMENT_REMINDER_3_DAYS: (customerName: string, amount: number, dueDate: string, sellerName: string, deepLink?: string) =>
    `Hi ${customerName}! Friendly reminder: Your payment of GHS ${amount} to ${sellerName} is due in 3 days (${dueDate}). ${deepLink ? `View details: ${deepLink}` : 'Thank you!'}`,
    
  PAYMENT_REMINDER_DUE_TODAY: (customerName: string, amount: number, sellerName: string, deepLink?: string) =>
    `Hi ${customerName}! Your payment of GHS ${amount} to ${sellerName} is due today. Please settle when convenient. ${deepLink ? `Details: ${deepLink}` : 'Thank you!'}`,
    
  PAYMENT_OVERDUE: (customerName: string, amount: number, daysPastDue: number, sellerName: string, deepLink?: string) =>
    `Hi ${customerName}! Your payment of GHS ${amount} to ${sellerName} is ${daysPastDue} day(s) overdue. Please settle ASAP. ${deepLink ? `Pay now: ${deepLink}` : 'Thank you!'}`,
    
  PAYMENT_RECEIVED: (customerName: string, amount: number, sellerName: string) =>
    `Hi ${customerName}! Thank you for your payment of GHS ${amount} to ${sellerName}. Your account is now up to date. Akpe!`,

  CREDIT_SCORE_IMPROVED: (customerName: string, newScore: number, sellerName: string) =>
    `Great news ${customerName}! Your business score improved to ${newScore} after your recent payment to ${sellerName}. Keep it up!`,

  PRICE_ALERT_TRIGGERED: (productName: string, currentPrice: number, targetPrice: number, city: string, sellersCount: number, deepLink?: string) =>
    `🎯 Price Alert! ${productName} is now GHS ${currentPrice} (was GHS ${targetPrice}) in ${city}. ${sellersCount} sellers available. ${deepLink ? `Shop now: ${deepLink}` : 'Check Empawa!'}`
};

// Initialize SMS service based on environment and feature flags
const smsConfig: SMSConfig = {
  provider: (process.env.SMS_PROVIDER as SMSConfig['provider']) || 'sandbox',
  apiKey: process.env.SMS_API_KEY,
  apiSecret: process.env.SMS_API_SECRET,
  senderId: process.env.SMS_SENDER_ID || 'Empawa',
  isLive: process.env.NODE_ENV === 'production' && process.env.FF_SMS_PROVIDER_LIVE === 'true'
};

export const smsService = new GhanaSMSService(smsConfig);

// SMS Service with OTP and Alert methods
export class SMSServiceManager {
  private service: GhanaSMSService;

  constructor(service: GhanaSMSService) {
    this.service = service;
  }

  // Send OTP code
  async sendOTP(phone: string, code: string): Promise<SMSResponse> {
    const message = `Your Empawa verification code is: ${code}. Valid for 10 minutes. Do not share this code.`;
    return await this.service.sendSMS({ to: phone, message });
  }

  // Send price alert
  async sendPriceAlert(phone: string, product: string, city: string, price: number, userId?: string): Promise<SMSResponse> {
    const message = `Price Alert: ${product} in ${city} is now GHS ${price}. Check Empawa for details!`;
    return await this.service.sendSMS({ to: phone, message }, userId);
  }

  // Send order update
  async sendOrderUpdate(phone: string, orderId: string, status: string, userId?: string): Promise<SMSResponse> {
    const message = `Order Update: Your order #${orderId} is now ${status}. Track on Empawa app.`;
    return await this.service.sendSMS({ to: phone, message }, userId);
  }

  // Generate OTP code
  generateOTPCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // Validate Ghana phone number
  validateGhanaPhoneNumber(phone: string): boolean {
    return this.service['validateGhanaPhone'](phone);
  }

  // Format phone number to international format
  formatPhoneNumber(phone: string): string {
    if (phone.startsWith('+233')) {
      return phone;
    }
    if (phone.startsWith('0')) {
      return '+233' + phone.slice(1);
    }
    if (phone.length === 9) {
      return '+233' + phone;
    }
    return phone;
  }

  // Get service status
  getStatus(): { provider: string; isLive: boolean } {
    return {
      provider: this.service['config'].provider,
      isLive: this.service['isLive']
    };
  }
}

export const smsManager = new SMSServiceManager(smsService);

// Helper functions for common SMS operations
export class PaymentReminderSMSService {
  
  // Send credit sale confirmation SMS
  static async sendCreditSaleConfirmation(
    customerName: string,
    customerPhone: string,
    amount: number,
    dueDate: Date,
    sellerName: string,
    userId?: string
  ): Promise<SMSResponse> {
    const message = SMS_TEMPLATES.CREDIT_SALE_CONFIRMATION(
      customerName,
      amount,
      dueDate.toLocaleDateString(),
      sellerName
    );

    return await smsService.sendSMS({
      to: customerPhone,
      message
    }, userId);
  }

  // Send payment reminder based on days until due
  static async sendPaymentReminder(
    customerName: string,
    customerPhone: string,
    amount: number,
    dueDate: Date,
    sellerName: string,
    daysUntilDue: number,
    userId?: string,
    ledgerEntryId?: number,
    customerId?: number
  ): Promise<SMSResponse> {
    // Generate deep link if entry and customer IDs are provided
    const deepLink = (ledgerEntryId && customerId) ? 
      generatePaymentReminderLink(ledgerEntryId, customerId) : undefined;
    
    let message: string;
    
    if (daysUntilDue === 3) {
      message = SMS_TEMPLATES.PAYMENT_REMINDER_3_DAYS(
        customerName,
        amount,
        dueDate.toLocaleDateString(),
        sellerName,
        deepLink
      );
    } else if (daysUntilDue === 0) {
      message = SMS_TEMPLATES.PAYMENT_REMINDER_DUE_TODAY(
        customerName,
        amount,
        sellerName,
        deepLink
      );
    } else if (daysUntilDue < 0) {
      message = SMS_TEMPLATES.PAYMENT_OVERDUE(
        customerName,
        amount,
        Math.abs(daysUntilDue),
        sellerName,
        deepLink
      );
    } else {
      // Generic reminder for other day counts
      message = `Hi ${customerName}! Your payment of GHS ${amount} to ${sellerName} is due in ${daysUntilDue} days. ${deepLink ? `Details: ${deepLink}` : 'Thank you!'}`;
    }

    return await smsService.sendSMS({
      to: customerPhone,
      message
    }, userId);
  }

  // New method for price alert SMS with deep links
  static async sendPriceAlert(
    customerName: string,
    customerPhone: string,
    productName: string,
    currentPrice: number,
    targetPrice: number,
    city: string,
    sellersCount: number,
    productSlug: string,
    userId?: string
  ): Promise<SMSResponse> {
    const deepLink = generatePriceAlertLink(productSlug, city, targetPrice);
    
    const message = SMS_TEMPLATES.PRICE_ALERT_TRIGGERED(
      productName,
      currentPrice,
      targetPrice,
      city,
      sellersCount,
      deepLink
    );

    return await smsService.sendSMS({
      to: customerPhone,
      message
    }, userId);
  }

  // Send payment received confirmation
  static async sendPaymentConfirmation(
    customerName: string,
    customerPhone: string,
    amount: number,
    sellerName: string,
    userId?: string
  ): Promise<SMSResponse> {
    const message = SMS_TEMPLATES.PAYMENT_RECEIVED(
      customerName,
      amount,
      sellerName
    );

    return await smsService.sendSMS({
      to: customerPhone,
      message
    }, userId);
  }

  // Send credit score improvement notification
  static async sendCreditScoreUpdate(
    customerName: string,
    customerPhone: string,
    newScore: number,
    sellerName: string,
    userId?: string
  ): Promise<SMSResponse> {
    const message = SMS_TEMPLATES.CREDIT_SCORE_IMPROVED(
      customerName,
      newScore,
      sellerName
    );

    return await smsService.sendSMS({
      to: customerPhone,
      message
    }, userId);
  }
}