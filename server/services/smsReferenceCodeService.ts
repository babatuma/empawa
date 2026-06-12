// SMS Reference Code Service - Handles SMS operations for reference codes
import { ghanaSmsService, type GhanaSmsMessage } from './smsService';
import { ReferenceCodeEngine } from './referenceCodeEngine';
import { storage } from '../storage';

export class SmsReferenceCodeService {
  
  // Create reference code generation SMS for buyer
  static createReferenceCodeMessage(params: {
    referenceCode: string;
    productName: string;
    estimatedPrice?: number;
    context: string;
    recipientRole: 'buyer' | 'seller';
  }): GhanaSmsMessage {
    const { referenceCode, productName, estimatedPrice, context, recipientRole } = params;
    
    let message = '';
    
    if (recipientRole === 'buyer') {
      const priceText = estimatedPrice ? ` (Est: GH₵${estimatedPrice})` : '';
      message = `🎯 Your reference code: ${referenceCode}\n${productName}${priceText}\nShare with sellers or use for price checks. Valid 48hrs - Empawa`;
    } else {
      // Seller role
      message = `💼 New buyer request!\nRef: ${referenceCode}\nProduct: ${productName}\nReply or call buyer to complete deal - Empawa`;
    }
    
    return {
      to: '', // Will be set when sending
      message: message.substring(0, 160),
      type: 'reference_code',
      priority: 'high'
    };
  }

  // Create reference code status update SMS
  static createReferenceStatusMessage(params: {
    referenceCode: string;
    productName: string;
    status: 'confirmed' | 'completed' | 'expired' | 'cancelled';
    sellerName?: string;
    finalPrice?: number;
  }): GhanaSmsMessage {
    const { referenceCode, productName, status, sellerName, finalPrice } = params;
    
    let message = '';
    
    switch (status) {
      case 'confirmed':
        message = `✅ Deal confirmed!\nRef: ${referenceCode}\n${productName} with ${sellerName || 'seller'}\nProceed to complete purchase - Empawa`;
        break;
      case 'completed':
        const priceText = finalPrice ? ` for GH₵${finalPrice}` : '';
        message = `🎉 Purchase complete!\nRef: ${referenceCode}\n${productName}${priceText}\nThank you for using Empawa!`;
        break;
      case 'expired':
        message = `⏰ Reference expired\nRef: ${referenceCode}\n${productName}\nCreate new reference at empawa.com - Empawa`;
        break;
      case 'cancelled':
        message = `❌ Reference cancelled\nRef: ${referenceCode}\n${productName}\nCreate new one anytime at empawa.com - Empawa`;
        break;
    }
    
    return {
      to: '', // Will be set when sending
      message: message.substring(0, 160),
      type: 'reference_status',
      priority: 'high'
    };
  }

  // Handle incoming SMS for reference code operations
  static parseReferenceCodeSms(smsText: string, fromPhone: string): {
    action: 'create' | 'check' | 'confirm' | 'complete' | 'unknown';
    referenceCode?: string;
    productName?: string;
    price?: number;
    data: any;
  } {
    const text = smsText.trim().toUpperCase();
    
    // Pattern: "REF [product] [price?]" to create reference
    const createPattern = /^REF\s+(.+?)(?:\s+(\d+(?:\.\d{1,2})?))?$/;
    const createMatch = text.match(createPattern);
    if (createMatch) {
      return {
        action: 'create',
        productName: createMatch[1].trim(),
        price: createMatch[2] ? parseFloat(createMatch[2]) : undefined,
        data: { fromPhone, requestType: 'sms_create' }
      };
    }
    
    // Pattern: "CHECK [reference_code]" to check status
    const checkPattern = /^CHECK\s+([A-Z0-9]{6})$/;
    const checkMatch = text.match(checkPattern);
    if (checkMatch) {
      return {
        action: 'check',
        referenceCode: checkMatch[1],
        data: { fromPhone }
      };
    }
    
    // Pattern: "CONFIRM [reference_code] [price?]" to confirm deal
    const confirmPattern = /^CONFIRM\s+([A-Z0-9]{6})(?:\s+(\d+(?:\.\d{1,2})?))?$/;
    const confirmMatch = text.match(confirmPattern);
    if (confirmMatch) {
      return {
        action: 'confirm',
        referenceCode: confirmMatch[1],
        price: confirmMatch[2] ? parseFloat(confirmMatch[2]) : undefined,
        data: { fromPhone, sellerPhone: fromPhone }
      };
    }
    
    // Pattern: "DONE [reference_code]" to mark complete
    const completePattern = /^DONE\s+([A-Z0-9]{6})$/;
    const completeMatch = text.match(completePattern);
    if (completeMatch) {
      return {
        action: 'complete',
        referenceCode: completeMatch[1],
        data: { fromPhone }
      };
    }
    
    return {
      action: 'unknown',
      data: { originalText: smsText, fromPhone }
    };
  }

  // Send reference code notification to buyer
  static async sendReferenceCodeToBuyer(params: {
    buyerPhone: string;
    referenceCode: string;
    productName: string;
    estimatedPrice?: number;
    context: string;
  }): Promise<void> {
    const message = this.createReferenceCodeMessage({
      ...params,
      recipientRole: 'buyer'
    });
    
    message.to = params.buyerPhone;
    
    try {
      await ghanaSmsService.sendSms(message);
      console.log(`📱 Reference code SMS sent to buyer: ${params.referenceCode}`);
    } catch (error) {
      console.error('❌ Failed to send reference code SMS to buyer:', error);
    }
  }

  // Send reference code notification to seller
  static async sendReferenceCodeToSeller(params: {
    sellerPhone: string;
    referenceCode: string;
    productName: string;
    buyerPhone: string;
  }): Promise<void> {
    const message = this.createReferenceCodeMessage({
      ...params,
      recipientRole: 'seller',
      context: 'seller_notification'
    });
    
    message.to = params.sellerPhone;
    
    try {
      await ghanaSmsService.sendSms(message);
      console.log(`📱 Reference code notification sent to seller: ${params.referenceCode}`);
    } catch (error) {
      console.error('❌ Failed to send reference code SMS to seller:', error);
    }
  }

  // Send status update SMS
  static async sendStatusUpdate(params: {
    recipientPhone: string;
    referenceCode: string;
    productName: string;
    status: 'confirmed' | 'completed' | 'expired' | 'cancelled';
    sellerName?: string;
    finalPrice?: number;
  }): Promise<void> {
    const message = this.createReferenceStatusMessage(params);
    message.to = params.recipientPhone;
    
    try {
      await ghanaSmsService.sendSms(message);
      console.log(`📱 Status update SMS sent: ${params.status} for ${params.referenceCode}`);
    } catch (error) {
      console.error('❌ Failed to send status update SMS:', error);
    }
  }

  // Process incoming SMS reference code requests
  static async processIncomingSms(params: {
    fromPhone: string;
    smsText: string;
    receivedAt: Date;
  }): Promise<{
    success: boolean;
    action: string;
    responseMessage: string;
    referenceCode?: string;
  }> {
    const { fromPhone, smsText, receivedAt } = params;
    
    try {
      const parsed = this.parseReferenceCodeSms(smsText, fromPhone);
      console.log(`📱 SMS Reference request: ${parsed.action} from ${fromPhone}`);
      
      switch (parsed.action) {
        case 'create':
          return await this.handleSmsCreateRequest(parsed, fromPhone);
          
        case 'check':
          return await this.handleSmsCheckRequest(parsed, fromPhone);
          
        case 'confirm':
          return await this.handleSmsConfirmRequest(parsed, fromPhone);
          
        case 'complete':
          return await this.handleSmsCompleteRequest(parsed, fromPhone);
          
        default:
          return {
            success: false,
            action: 'unknown',
            responseMessage: `📱 Unknown command. Try:\n• REF [product] - Create reference\n• CHECK [code] - Check status\n• CONFIRM [code] - Confirm deal\n• DONE [code] - Mark complete`
          };
      }
      
    } catch (error) {
      console.error('❌ Error processing SMS reference request:', error);
      return {
        success: false,
        action: 'error',
        responseMessage: '❌ Error processing request. Please try again or visit empawa.com'
      };
    }
  }

  // Handle SMS create reference request
  private static async handleSmsCreateRequest(parsed: any, fromPhone: string): Promise<{
    success: boolean;
    action: string;
    responseMessage: string;
    referenceCode?: string;
  }> {
    try {
      // Find user by phone number
      const user = await storage.getUserByPhone(fromPhone);
      if (!user) {
        return {
          success: false,
          action: 'create',
          responseMessage: '❌ Phone not registered. Sign up at empawa.com to create references'
        };
      }

      // Generate reference code
      const referenceCode = await ReferenceCodeEngine.generateAutoReference({
        buyerId: user.id,
        productName: parsed.productName,
        estimatedPrice: parsed.price,
        context: 'sms_request',
        metadata: { 
          smsRequest: true,
          fromPhone,
          requestedAt: new Date()
        }
      });

      return {
        success: true,
        action: 'create',
        responseMessage: `✅ Reference created: ${referenceCode}\n${parsed.productName}${parsed.price ? ` - GH₵${parsed.price}` : ''}\nShare with sellers. Valid 48hrs`,
        referenceCode
      };
      
    } catch (error) {
      console.error('❌ Error creating SMS reference:', error);
      return {
        success: false,
        action: 'create',
        responseMessage: '❌ Failed to create reference. Please try again'
      };
    }
  }

  // Handle SMS check reference request
  private static async handleSmsCheckRequest(parsed: any, fromPhone: string): Promise<{
    success: boolean;
    action: string;
    responseMessage: string;
  }> {
    try {
      const transaction = await storage.getReferenceTransactionByCode(parsed.referenceCode);
      if (!transaction) {
        return {
          success: false,
          action: 'check',
          responseMessage: `❌ Reference ${parsed.referenceCode} not found`
        };
      }

      const status = transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1);
      const expiryText = transaction.expiresAt ? `\nExpires: ${new Date(transaction.expiresAt).toLocaleDateString()}` : '';
      
      return {
        success: true,
        action: 'check',
        responseMessage: `📊 ${parsed.referenceCode}: ${status}\n${transaction.productType}${expiryText}`
      };
      
    } catch (error) {
      return {
        success: false,
        action: 'check',
        responseMessage: '❌ Error checking reference status'
      };
    }
  }

  // Handle SMS confirm reference request
  private static async handleSmsConfirmRequest(parsed: any, fromPhone: string): Promise<{
    success: boolean;
    action: string;
    responseMessage: string;
  }> {
    try {
      const transaction = await storage.getReferenceTransactionByCode(parsed.referenceCode);
      if (!transaction) {
        return {
          success: false,
          action: 'confirm',
          responseMessage: `❌ Reference ${parsed.referenceCode} not found`
        };
      }

      // Update transaction status
      await storage.updateReferenceTransaction(transaction.id!, {
        status: 'confirmed',
        actualPrice: parsed.price ? parsed.price.toString() : null,
        sellerContactedAt: new Date(),
        followUpsSent: (transaction.followUpsSent || 0) + 1
      });

      return {
        success: true,
        action: 'confirm',
        responseMessage: `✅ Deal confirmed for ${parsed.referenceCode}\n${transaction.productType}${parsed.price ? ` - GH₵${parsed.price}` : ''}\nBuyer will be notified`
      };
      
    } catch (error) {
      return {
        success: false,
        action: 'confirm',
        responseMessage: '❌ Error confirming reference'
      };
    }
  }

  // Handle SMS complete reference request
  private static async handleSmsCompleteRequest(parsed: any, fromPhone: string): Promise<{
    success: boolean;
    action: string;
    responseMessage: string;
  }> {
    try {
      const transaction = await storage.getReferenceTransactionByCode(parsed.referenceCode);
      if (!transaction) {
        return {
          success: false,
          action: 'complete',
          responseMessage: `❌ Reference ${parsed.referenceCode} not found`
        };
      }

      // Update transaction status
      await storage.updateReferenceTransaction(transaction.id!, {
        status: 'completed',
        completedAt: new Date()
      });

      return {
        success: true,
        action: 'complete',
        responseMessage: `🎉 Deal completed for ${parsed.referenceCode}\n${transaction.productType}\nThank you for using Empawa!`
      };
      
    } catch (error) {
      return {
        success: false,
        action: 'complete',
        responseMessage: '❌ Error completing reference'
      };
    }
  }
}