// WhatsApp Reference Code Service - Handles WhatsApp operations for reference codes
import { whatsappService } from '../whatsappService';
import { ReferenceCodeEngine } from './referenceCodeEngine';
import { storage } from '../storage';

export class WhatsAppReferenceCodeService {

  // Create reference code message for WhatsApp
  static createReferenceCodeMessage(params: {
    referenceCode: string;
    productName: string;
    estimatedPrice?: number;
    context: string;
    recipientRole: 'buyer' | 'seller';
  }): {
    type: 'text';
    content: string;
    buttons?: Array<{ id: string; title: string; type: 'reply' }>;
  } {
    const { referenceCode, productName, estimatedPrice, context, recipientRole } = params;
    
    let content = '';
    let buttons = [];
    
    if (recipientRole === 'buyer') {
      const priceText = estimatedPrice ? ` (Est: GH₵${estimatedPrice})` : '';
      content = `🎯 *Your Reference Code: ${referenceCode}*\n\n` +
                `📦 Product: ${productName}${priceText}\n\n` +
                `✅ Share this code with sellers\n` +
                `📱 Use for price checks\n` +
                `⏰ Valid for 48 hours\n\n` +
                `_Powered by Empawa - Your Smart Shopping Assistant_`;
      
      buttons = [
        { id: 'share_code', title: '📤 Share Code', type: 'reply' },
        { id: 'check_status', title: '📊 Check Status', type: 'reply' }
      ];
    } else {
      // Seller role
      content = `💼 *New Buyer Request!*\n\n` +
                `🎯 Reference: ${referenceCode}\n` +
                `📦 Product: ${productName}\n\n` +
                `💰 Reply with your best price\n` +
                `📞 Or call the buyer directly\n\n` +
                `_Complete deals faster with Empawa_`;
      
      buttons = [
        { id: `confirm_${referenceCode}`, title: '✅ Confirm Deal', type: 'reply' },
        { id: `quote_${referenceCode}`, title: '💰 Send Quote', type: 'reply' }
      ];
    }
    
    return {
      type: 'text',
      content,
      buttons: buttons.length > 0 ? buttons : undefined
    };
  }

  // Create reference code status update message
  static createReferenceStatusMessage(params: {
    referenceCode: string;
    productName: string;
    status: 'confirmed' | 'completed' | 'expired' | 'cancelled';
    sellerName?: string;
    finalPrice?: number;
  }): {
    type: 'text';
    content: string;
    buttons?: Array<{ id: string; title: string; type: 'reply' }>;
  } {
    const { referenceCode, productName, status, sellerName, finalPrice } = params;
    
    let content = '';
    let buttons = [];
    
    switch (status) {
      case 'confirmed':
        content = `✅ *Deal Confirmed!*\n\n` +
                  `🎯 Reference: ${referenceCode}\n` +
                  `📦 Product: ${productName}\n` +
                  `👤 Seller: ${sellerName || 'Seller'}\n\n` +
                  `📞 Proceed to complete your purchase\n` +
                  `💳 Payment and delivery details will follow\n\n` +
                  `_Empawa - Making shopping easier_`;
        
        buttons = [
          { id: 'complete_purchase', title: '💳 Complete Purchase', type: 'reply' },
          { id: 'contact_seller', title: '📞 Contact Seller', type: 'reply' }
        ];
        break;
        
      case 'completed':
        const priceText = finalPrice ? ` for GH₵${finalPrice}` : '';
        content = `🎉 *Purchase Complete!*\n\n` +
                  `🎯 Reference: ${referenceCode}\n` +
                  `📦 Product: ${productName}${priceText}\n\n` +
                  `⭐ Rate your experience\n` +
                  `📱 Create another reference code\n\n` +
                  `_Thank you for using Empawa!_`;
        
        buttons = [
          { id: 'rate_experience', title: '⭐ Rate Experience', type: 'reply' },
          { id: 'new_reference', title: '🆕 New Reference', type: 'reply' }
        ];
        break;
        
      case 'expired':
        content = `⏰ *Reference Code Expired*\n\n` +
                  `🎯 Reference: ${referenceCode}\n` +
                  `📦 Product: ${productName}\n\n` +
                  `🆕 Create a new reference code to continue\n` +
                  `📱 Type: *REF [product name]*\n\n` +
                  `_Empawa - Your Smart Shopping Assistant_`;
        
        buttons = [
          { id: 'create_new', title: '🆕 Create New', type: 'reply' },
          { id: 'help_ref', title: '❓ How to Create', type: 'reply' }
        ];
        break;
        
      case 'cancelled':
        content = `❌ *Reference Code Cancelled*\n\n` +
                  `🎯 Reference: ${referenceCode}\n` +
                  `📦 Product: ${productName}\n\n` +
                  `🆕 You can create a new reference anytime\n` +
                  `📱 Type: *REF [product name]*\n\n` +
                  `_Empawa - Always here to help_`;
        
        buttons = [
          { id: 'create_new', title: '🆕 Create New', type: 'reply' },
          { id: 'browse_deals', title: '🛒 Browse Deals', type: 'reply' }
        ];
        break;
    }
    
    return {
      type: 'text',
      content,
      buttons: buttons.length > 0 ? buttons : undefined
    };
  }

  // Parse incoming WhatsApp message for reference code operations
  static parseReferenceCodeMessage(messageText: string, fromPhone: string): {
    action: 'create' | 'check' | 'confirm' | 'complete' | 'quote' | 'help' | 'unknown';
    referenceCode?: string;
    productName?: string;
    price?: number;
    data: any;
  } {
    const text = messageText.trim().toUpperCase();
    
    // Pattern: "REF [product] [price?]" to create reference
    const createPattern = /^REF\s+(.+?)(?:\s+(\d+(?:\.\d{1,2})?))?$/;
    const createMatch = text.match(createPattern);
    if (createMatch) {
      return {
        action: 'create',
        productName: createMatch[1].trim(),
        price: createMatch[2] ? parseFloat(createMatch[2]) : undefined,
        data: { fromPhone, requestType: 'whatsapp_create' }
      };
    }
    
    // Pattern: "STATUS [reference_code]" or "CHECK [reference_code]" to check status
    const checkPattern = /^(?:STATUS|CHECK)\s+([A-Z0-9]{6})$/;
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
    
    // Pattern: "QUOTE [reference_code] [price]" to send price quote
    const quotePattern = /^QUOTE\s+([A-Z0-9]{6})\s+(\d+(?:\.\d{1,2})?)$/;
    const quoteMatch = text.match(quotePattern);
    if (quoteMatch) {
      return {
        action: 'quote',
        referenceCode: quoteMatch[1],
        price: parseFloat(quoteMatch[2]),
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
    
    // Help requests
    if (text.includes('HELP') && (text.includes('REF') || text.includes('REFERENCE'))) {
      return {
        action: 'help',
        data: { fromPhone, helpType: 'reference' }
      };
    }
    
    return {
      action: 'unknown',
      data: { originalText: messageText, fromPhone }
    };
  }

  // Send reference code to buyer via WhatsApp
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
    
    try {
      await whatsappService.sendMessage({
        to: params.buyerPhone,
        type: message.type,
        content: message.content,
        buttons: message.buttons
      });
      
      console.log(`💬 Reference code WhatsApp sent to buyer: ${params.referenceCode}`);
    } catch (error) {
      console.error('❌ Failed to send reference code WhatsApp to buyer:', error);
    }
  }

  // Send reference code notification to seller via WhatsApp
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
    
    try {
      await whatsappService.sendMessage({
        to: params.sellerPhone,
        type: message.type,
        content: message.content,
        buttons: message.buttons
      });
      
      console.log(`💬 Reference code notification sent to seller: ${params.referenceCode}`);
    } catch (error) {
      console.error('❌ Failed to send reference code WhatsApp to seller:', error);
    }
  }

  // Send status update via WhatsApp
  static async sendStatusUpdate(params: {
    recipientPhone: string;
    referenceCode: string;
    productName: string;
    status: 'confirmed' | 'completed' | 'expired' | 'cancelled';
    sellerName?: string;
    finalPrice?: number;
  }): Promise<void> {
    const message = this.createReferenceStatusMessage(params);
    
    try {
      await whatsappService.sendMessage({
        to: params.recipientPhone,
        type: message.type,
        content: message.content,
        buttons: message.buttons
      });
      
      console.log(`💬 Status update WhatsApp sent: ${params.status} for ${params.referenceCode}`);
    } catch (error) {
      console.error('❌ Failed to send status update WhatsApp:', error);
    }
  }

  // Process incoming WhatsApp message for reference codes
  static async processIncomingMessage(params: {
    fromPhone: string;
    messageText: string;
    receivedAt: Date;
    messageId: string;
  }): Promise<{
    success: boolean;
    action: string;
    responseMessage: string;
    referenceCode?: string;
  }> {
    const { fromPhone, messageText, receivedAt, messageId } = params;
    
    try {
      const parsed = this.parseReferenceCodeMessage(messageText, fromPhone);
      console.log(`💬 WhatsApp Reference request: ${parsed.action} from ${fromPhone}`);
      
      switch (parsed.action) {
        case 'create':
          return await this.handleWhatsAppCreateRequest(parsed, fromPhone);
          
        case 'check':
          return await this.handleWhatsAppCheckRequest(parsed, fromPhone);
          
        case 'confirm':
          return await this.handleWhatsAppConfirmRequest(parsed, fromPhone);
          
        case 'quote':
          return await this.handleWhatsAppQuoteRequest(parsed, fromPhone);
          
        case 'complete':
          return await this.handleWhatsAppCompleteRequest(parsed, fromPhone);
          
        case 'help':
          return {
            success: true,
            action: 'help',
            responseMessage: `🤖 *Reference Code Help*\n\n` +
                           `📝 *Create:* REF [product name]\n` +
                           `📊 *Check:* STATUS [code]\n` +
                           `✅ *Confirm:* CONFIRM [code] [price]\n` +
                           `💰 *Quote:* QUOTE [code] [price]\n` +
                           `🎉 *Complete:* DONE [code]\n\n` +
                           `_Example: REF tomatoes 5.50_`
          };
          
        default:
          return {
            success: false,
            action: 'unknown',
            responseMessage: `🤖 *Unknown Command*\n\n` +
                           `Try these commands:\n` +
                           `• *REF [product]* - Create reference\n` +
                           `• *STATUS [code]* - Check status\n` +
                           `• *HELP REF* - Get help\n\n` +
                           `_Example: REF rice 10_`
          };
      }
      
    } catch (error) {
      console.error('❌ Error processing WhatsApp reference request:', error);
      return {
        success: false,
        action: 'error',
        responseMessage: '❌ *Error processing request*\n\nPlease try again or visit empawa.com'
      };
    }
  }

  // Handle WhatsApp create reference request
  private static async handleWhatsAppCreateRequest(parsed: any, fromPhone: string): Promise<{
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
          responseMessage: `❌ *Phone not registered*\n\nSign up at empawa.com to create reference codes`
        };
      }

      // Generate reference code
      const referenceCode = await ReferenceCodeEngine.generateAutoReference({
        buyerId: user.id,
        productName: parsed.productName,
        estimatedPrice: parsed.price,
        context: 'whatsapp_request',
        metadata: { 
          whatsappRequest: true,
          fromPhone,
          requestedAt: new Date()
        }
      });

      return {
        success: true,
        action: 'create',
        responseMessage: `✅ *Reference Created*\n\n` +
                        `🎯 Code: *${referenceCode}*\n` +
                        `📦 Product: ${parsed.productName}\n` +
                        `${parsed.price ? `💰 Price: GH₵${parsed.price}\n` : ''}` +
                        `⏰ Valid: 48 hours\n\n` +
                        `📤 Share with sellers to get quotes!`,
        referenceCode
      };
      
    } catch (error) {
      console.error('❌ Error creating WhatsApp reference:', error);
      return {
        success: false,
        action: 'create',
        responseMessage: '❌ *Failed to create reference*\n\nPlease try again'
      };
    }
  }

  // Handle WhatsApp check reference request  
  private static async handleWhatsAppCheckRequest(parsed: any, fromPhone: string): Promise<{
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
          responseMessage: `❌ *Reference not found*\n\nCode: ${parsed.referenceCode}`
        };
      }

      const status = transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1);
      const expiryText = transaction.expiresAt ? 
        `⏰ Expires: ${new Date(transaction.expiresAt).toLocaleDateString()}` : '';
      
      return {
        success: true,
        action: 'check',
        responseMessage: `📊 *Reference Status*\n\n` +
                        `🎯 Code: ${parsed.referenceCode}\n` +
                        `📦 Product: ${transaction.productType}\n` +
                        `📈 Status: ${status}\n` +
                        `${expiryText}`
      };
      
    } catch (error) {
      return {
        success: false,
        action: 'check',
        responseMessage: '❌ *Error checking reference*\n\nPlease try again'
      };
    }
  }

  // Handle WhatsApp confirm reference request
  private static async handleWhatsAppConfirmRequest(parsed: any, fromPhone: string): Promise<{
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
          responseMessage: `❌ *Reference not found*\n\nCode: ${parsed.referenceCode}`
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
        responseMessage: `✅ *Deal Confirmed*\n\n` +
                        `🎯 Code: ${parsed.referenceCode}\n` +
                        `📦 Product: ${transaction.productType}\n` +
                        `${parsed.price ? `💰 Price: GH₵${parsed.price}\n` : ''}` +
                        `👤 Buyer will be notified`
      };
      
    } catch (error) {
      return {
        success: false,
        action: 'confirm',
        responseMessage: '❌ *Error confirming reference*\n\nPlease try again'
      };
    }
  }

  // Handle WhatsApp quote reference request
  private static async handleWhatsAppQuoteRequest(parsed: any, fromPhone: string): Promise<{
    success: boolean;
    action: string;
    responseMessage: string;
  }> {
    try {
      const transaction = await storage.getReferenceTransactionByCode(parsed.referenceCode);
      if (!transaction) {
        return {
          success: false,
          action: 'quote',
          responseMessage: `❌ *Reference not found*\n\nCode: ${parsed.referenceCode}`
        };
      }

      // Update transaction with quote
      await storage.updateReferenceTransaction(transaction.id!, {
        status: 'quoted',
        actualPrice: parsed.price.toString(),
        sellerContactedAt: new Date(),
        followUpsSent: (transaction.followUpsSent || 0) + 1
      });

      return {
        success: true,
        action: 'quote',
        responseMessage: `💰 *Quote Sent*\n\n` +
                        `🎯 Code: ${parsed.referenceCode}\n` +
                        `📦 Product: ${transaction.productType}\n` +
                        `💰 Your Quote: GH₵${parsed.price}\n\n` +
                        `👤 Buyer will receive your quote`
      };
      
    } catch (error) {
      return {
        success: false,
        action: 'quote',
        responseMessage: '❌ *Error sending quote*\n\nPlease try again'
      };
    }
  }

  // Handle WhatsApp complete reference request
  private static async handleWhatsAppCompleteRequest(parsed: any, fromPhone: string): Promise<{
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
          responseMessage: `❌ *Reference not found*\n\nCode: ${parsed.referenceCode}`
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
        responseMessage: `🎉 *Deal Completed*\n\n` +
                        `🎯 Code: ${parsed.referenceCode}\n` +
                        `📦 Product: ${transaction.productType}\n\n` +
                        `⭐ Thank you for using Empawa!`
      };
      
    } catch (error) {
      return {
        success: false,
        action: 'complete',
        responseMessage: '❌ *Error completing reference*\n\nPlease try again'
      };
    }
  }
}