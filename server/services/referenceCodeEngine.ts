import { storage } from "../storage";
import type { InsertReferenceTransaction } from "@shared/schema";
import { ReferenceNotificationService } from './referenceNotificationService';
import { CrossChannelSyncService } from './crossChannelSyncService';
import { SellerBuyerMatchingService } from './sellerBuyerMatchingService';
import { ReferenceAnalyticsService } from './referenceAnalyticsService';
import { AdvancedReferenceFeaturesService } from './advancedReferenceFeatures';
import { ReferenceIntegrationService } from './referenceIntegrationService';

export class ReferenceCodeEngine {
  /**
   * Auto-generate reference codes for all deal types
   */
  static async generateAutoReference(params: {
    buyerId: number;
    sellerId?: number;
    productName: string;
    estimatedPrice?: number;
    quantity?: string;
    context: 'price_check' | 'fatima_chat' | 'list_sharing' | 'direct_deal' | 'group_purchase';
    conversationId?: string;
    metadata?: any;
  }): Promise<string> {
    const {
      buyerId,
      sellerId,
      productName,
      estimatedPrice,
      quantity,
      context,
      conversationId,
      metadata = {}
    } = params;

    try {
      // Generate unique reference code
      const referenceCode = await this.generateUniqueCode();
      
      // Set expiry based on context (48 hours for most, 7 days for lists)
      const expiresAt = new Date();
      const hoursToAdd = context === 'list_sharing' || context === 'group_purchase' ? 168 : 48; // 7 days vs 48 hours
      expiresAt.setHours(expiresAt.getHours() + hoursToAdd);

      // Create reference transaction
      const referenceTransaction: InsertReferenceTransaction = {
        referenceCode,
        buyerId,
        sellerId: sellerId || buyerId, // Use buyer as seller if no seller specified (for list sharing)
        productType: productName,
        quantity: quantity || '1 unit',
        estimatedPrice: estimatedPrice ? estimatedPrice.toString() : null,
        status: 'pending',
        conversationId,
        fatimaRecommendation: this.generateContextMessage(context, productName, estimatedPrice),
        buyerRequirements: this.extractBuyerRequirements(metadata),
        referralMadeAt: new Date(),
        expiresAt,
        followUpsSent: 0
      };

      const transaction = await storage.createReferenceTransaction(referenceTransaction);
      
      // Trigger integrated services
      await this.triggerIntegratedServices(transaction, context, metadata);
      
      console.log(`🎯 Auto-generated reference code: ${referenceCode} for ${context}:${productName}`);
      return referenceCode;
      
    } catch (error) {
      console.error('❌ Failed to generate auto reference code:', error);
      throw error;
    }
  }

  /**
   * Generate reference codes for multi-item shopping lists with item-level tracking
   */
  static async generateMultiPurchaseReferences(params: {
    buyerId: number;
    shoppingList: Array<{
      productName: string;
      estimatedPrice?: number;
      quantity?: string;
      preferredSeller?: number;
    }>;
    context: 'list_sharing' | 'fatima_coordination';
    conversationId?: string;
  }): Promise<{ masterReferenceCode: string; itemReferences: Array<{ product: string; referenceCode: string; itemId: number }> }> {
    const { buyerId, shoppingList, context, conversationId } = params;

    try {
      // Generate master reference code for the entire shopping list
      const masterReferenceCode = await this.generateUniqueCode('MP'); // Multi-Purchase prefix
      
      // Generate individual reference codes for each item
      const itemReferences = await Promise.all(
        shoppingList.map(async (item) => {
          const referenceCode = await this.generateAutoReference({
            buyerId,
            sellerId: item.preferredSeller,
            productName: item.productName,
            estimatedPrice: item.estimatedPrice,
            quantity: item.quantity,
            context,
            conversationId,
            metadata: { 
              masterReferenceCode,
              isPartOfMultiPurchase: true,
              totalItemsInList: shoppingList.length
            }
          });

          return {
            product: item.productName,
            referenceCode
          };
        })
      );

      console.log(`🛍️ Generated multi-purchase reference: ${masterReferenceCode} with ${itemReferences.length} items`);
      
      return {
        masterReferenceCode,
        itemReferences
      };
      
    } catch (error) {
      console.error('❌ Failed to generate multi-purchase references:', error);
      throw error;
    }
  }

  /**
   * Update reference code status automatically based on user interactions
   */
  static async updateReferenceStatus(referenceCode: string, newStatus: 'contacted' | 'negotiating' | 'completed' | 'expired' | 'abandoned', metadata?: any) {
    try {
      const transaction = await storage.getReferenceTransactionByCode(referenceCode);
      if (!transaction) {
        throw new Error(`Reference transaction ${referenceCode} not found`);
      }

      // Update status with appropriate timestamps
      const updates: any = { status: newStatus };
      
      switch (newStatus) {
        case 'contacted':
          updates.buyerContactedAt = new Date();
          break;
        case 'negotiating':
          updates.negotiationStartedAt = new Date();
          break;
        case 'completed':
          updates.transactionCompletedAt = new Date();
          if (metadata?.actualPrice) {
            updates.actualPrice = metadata.actualPrice.toString();
            // Calculate price variance
            if (transaction.estimatedPrice) {
              const variance = parseFloat(metadata.actualPrice) - parseFloat(transaction.estimatedPrice);
              updates.priceVariance = variance.toString();
            }
          }
          break;
      }

      await storage.updateReferenceTransaction(transaction.id, updates);
      
      console.log(`📊 Updated reference ${referenceCode}: ${transaction.status} → ${newStatus}`);
      return true;
      
    } catch (error) {
      console.error(`❌ Failed to update reference ${referenceCode}:`, error);
      return false;
    }
  }

  /**
   * Generate unique reference codes with prefix based on context
   */
  private static async generateUniqueCode(prefix: string = 'EMP'): Promise<string> {
    let attempts = 0;
    const maxAttempts = 5;
    
    while (attempts < maxAttempts) {
      // Format: EMP-240907-A1B2 or MP-240907-C3D4 for multi-purchase
      const date = new Date();
      const year = date.getFullYear().toString().slice(-2);
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const day = date.getDate().toString().padStart(2, '0');
      const random = Math.random().toString(36).substring(2, 6).toUpperCase();
      
      const referenceCode = `${prefix}-${year}${month}${day}-${random}`;
      
      // Check if code already exists
      const existing = await storage.getReferenceTransactionByCode(referenceCode);
      if (!existing) {
        return referenceCode;
      }
      
      attempts++;
    }
    
    throw new Error('Failed to generate unique reference code after maximum attempts');
  }

  /**
   * Generate context-appropriate message for Fatima's recommendation
   */
  private static generateContextMessage(context: string, productName: string, estimatedPrice?: number): string {
    const priceText = estimatedPrice ? ` around GHS ${estimatedPrice}` : '';
    
    const messages = {
      'price_check': `I found you a great deal on ${productName}${priceText}. This seller has good reviews and competitive pricing. Use this reference code to get the deal I negotiated for you!`,
      'fatima_chat': `Based on our conversation, I'm connecting you with a trusted seller for ${productName}${priceText}. They're reliable and offer good value.`,
      'list_sharing': `I've coordinated your shopping list to save you time and money. This reference covers ${productName}${priceText} from a verified seller.`,
      'direct_deal': `Direct connection to seller for ${productName}${priceText}. I've verified they have good inventory and fair pricing.`,
      'group_purchase': `Group purchase opportunity for ${productName}${priceText}. Better pricing available with multiple buyers coordinated.`
    };
    
    return messages[context] || `Great deal found for ${productName}${priceText}. Reference code protects your transaction.`;
  }

  /**
   * Extract buyer requirements from metadata
   */
  private static extractBuyerRequirements(metadata: any): string {
    if (!metadata) return 'Standard purchase request';
    
    const requirements: string[] = [];
    
    if (metadata.preferredLocation) requirements.push(`Preferred location: ${metadata.preferredLocation}`);
    if (metadata.timeframe) requirements.push(`Timeline: ${metadata.timeframe}`);
    if (metadata.qualityPreference) requirements.push(`Quality: ${metadata.qualityPreference}`);
    if (metadata.budgetRange) requirements.push(`Budget: ${metadata.budgetRange}`);
    if (metadata.deliveryNeeds) requirements.push(`Delivery: ${metadata.deliveryNeeds}`);
    if (metadata.isPartOfMultiPurchase) requirements.push(`Part of multi-item shopping list (${metadata.totalItemsInList} items)`);
    
    return requirements.length > 0 ? requirements.join('; ') : 'Standard purchase request';
  }

  /**
   * Analytics: Track reference code usage patterns
   */
  static async getAnalytics(timeframe: 'day' | 'week' | 'month' = 'week') {
    try {
      const analytics = await storage.getReferenceTransactionAnalytics(timeframe);
      return {
        totalGenerated: analytics.totalGenerated || 0,
        totalCompleted: analytics.totalCompleted || 0,
        completionRate: analytics.totalGenerated ? (analytics.totalCompleted / analytics.totalGenerated * 100).toFixed(1) + '%' : '0%',
        averageTransactionValue: analytics.averageTransactionValue || 0,
        topProductTypes: analytics.topProductTypes || [],
        conversionByContext: analytics.conversionByContext || {}
      };
    } catch (error) {
      console.error('❌ Failed to get reference code analytics:', error);
      return null;
    }
  }

  /**
   * Auto-expire old reference codes
   */
  static async expireOldReferences() {
    try {
      const expiredCount = await storage.expireReferenceTransactions();
      if (expiredCount > 0) {
        console.log(`⏰ Auto-expired ${expiredCount} old reference transactions`);
      }
      return expiredCount;
    } catch (error) {
      console.error('❌ Failed to expire old references:', error);
      return 0;
    }
  }

  /**
   * Trigger all integrated services after reference creation
   */
  private static async triggerIntegratedServices(
    transaction: any,
    context: string,
    metadata: any
  ): Promise<void> {
    try {
      // 1. Send creation notification
      await ReferenceNotificationService.notifyReferenceCreated(transaction);
      
      // 2. Broadcast sync event
      await CrossChannelSyncService.broadcastReferenceUpdate({
        type: 'status_change',
        referenceCode: transaction.referenceCode,
        sourceChannel: 'web',
        timestamp: new Date(),
        data: {
          newStatus: 'pending',
          context,
          metadata
        }
      });
      
      // 3. Find and notify matching sellers
      await SellerBuyerMatchingService.distributeReferenceToSellers(
        transaction,
        ReferenceNotificationService
      );
      
      // 4. Update credit scoring
      await ReferenceIntegrationService.updateCreditScoreFromReferenceActivity(
        transaction.buyerId,
        {
          type: 'created',
          dealValue: parseFloat(transaction.estimatedPrice || '0')
        }
      );
      
      console.log(`🔗 Integrated services triggered for ${transaction.referenceCode}`);
      
    } catch (error) {
      console.error('❌ Error triggering integrated services:', error);
      // Don't throw - reference creation should succeed even if integrations fail
    }
  }

  /**
   * Handle reference status updates with full integration
   */
  static async updateReferenceStatus(
    referenceCode: string,
    newStatus: string,
    updates: any = {}
  ): Promise<boolean> {
    try {
      const transaction = await storage.getReferenceTransactionByCode(referenceCode);
      if (!transaction) return false;
      
      // Update the transaction
      await storage.updateReferenceTransaction(transaction.id!, {
        status: newStatus,
        ...updates
      });
      
      // Get updated transaction
      const updatedTransaction = await storage.getReferenceTransactionByCode(referenceCode);
      if (!updatedTransaction) return false;
      
      // Trigger integrated services for status change
      await this.handleStatusChangeIntegrations(updatedTransaction, newStatus, updates);
      
      return true;
      
    } catch (error) {
      console.error('❌ Error updating reference status:', error);
      return false;
    }
  }

  /**
   * Handle integrations for status changes
   */
  private static async handleStatusChangeIntegrations(
    transaction: any,
    newStatus: string,
    updates: any
  ): Promise<void> {
    try {
      // Sync across channels
      await CrossChannelSyncService.broadcastReferenceUpdate({
        type: 'status_change',
        referenceCode: transaction.referenceCode,
        sourceChannel: 'web',
        timestamp: new Date(),
        data: {
          newStatus,
          updatedData: updates
        }
      });
      
      // Handle status-specific integrations
      switch (newStatus) {
        case 'quoted':
          if (updates.sellerInfo) {
            await ReferenceNotificationService.notifyQuoteReceived(transaction, updates.sellerInfo);
          }
          break;
          
        case 'confirmed':
          if (updates.sellerInfo) {
            await ReferenceNotificationService.notifyDealConfirmed(transaction, updates.sellerInfo);
          }
          break;
          
        case 'completed':
          await ReferenceIntegrationService.updateCreditScoreFromReferenceActivity(
            transaction.buyerId,
            {
              type: 'completed',
              dealValue: parseFloat(transaction.actualPrice || '0'),
              responseTime: this.calculateResponseTime(transaction)
            }
          );
          break;
          
        case 'expired':
          await ReferenceNotificationService.notifyReferenceExpired(transaction);
          break;
      }
      
    } catch (error) {
      console.error('❌ Error in status change integrations:', error);
    }
  }

  /**
   * Calculate response time for analytics
   */
  private static calculateResponseTime(transaction: any): number {
    if (!transaction.sellerContactedAt || !transaction.createdAt) return 0;
    
    const contacted = new Date(transaction.sellerContactedAt).getTime();
    const created = new Date(transaction.createdAt).getTime();
    return (contacted - created) / (1000 * 60); // minutes
  }

  /**
   * Add individual item tracking to a reference transaction
   */
  static async addItemToReference(params: {
    referenceTransactionId: number;
    productName: string;
    quantity?: string;
    unitPrice?: number;
    sellerId?: number;
  }): Promise<{ itemId: number; itemReferenceCode: string }> {
    const { referenceTransactionId, productName, quantity, unitPrice, sellerId } = params;

    try {
      // Generate unique item reference code
      const itemReferenceCode = await this.generateUniqueCode('ITM');
      
      const itemData = {
        referenceTransactionId,
        productName,
        quantity: quantity || '1 unit',
        unitPrice: unitPrice ? unitPrice.toString() : null,
        totalPrice: unitPrice ? unitPrice.toString() : null,
        sellerId,
        itemReferenceCode,
        status: 'active'
      };

      const itemId = await storage.addReferenceTransactionItem(itemData);
      
      console.log(`📦 Added item ${productName} to reference transaction ${referenceTransactionId}`);
      return { itemId, itemReferenceCode };
      
    } catch (error) {
      console.error('❌ Failed to add item to reference:', error);
      throw error;
    }
  }

  /**
   * Remove individual item from multi-item reference
   */
  static async removeItemFromReference(params: {
    itemId: number;
    referenceTransactionId: number;
    reason?: string;
  }): Promise<{ removedItem: any; updatedTotalPrice: number }> {
    const { itemId, referenceTransactionId, reason } = params;

    try {
      // Mark item as removed
      await storage.removeReferenceTransactionItem(itemId, reason || 'Customer request');
      
      // Recalculate total price for the reference transaction
      const remainingItems = await storage.getReferenceTransactionItems(referenceTransactionId, 'active');
      const updatedTotalPrice = this.calculateTotalPrice(remainingItems);
      
      // Update the master reference transaction price
      await storage.updateReferenceTransactionPrice(referenceTransactionId, updatedTotalPrice);
      
      console.log(`🗑️ Removed item ${itemId} from reference ${referenceTransactionId}`);
      console.log(`💰 Updated total price to: ${updatedTotalPrice}`);
      
      return { 
        removedItem: await storage.getReferenceTransactionItem(itemId),
        updatedTotalPrice 
      };
      
    } catch (error) {
      console.error('❌ Failed to remove item from reference:', error);
      throw error;
    }
  }

  /**
   * Update individual item price and recalculate total
   */
  static async updateItemPrice(params: {
    itemId: number;
    referenceTransactionId: number;
    newPrice: number;
    newQuantity?: string;
  }): Promise<{ updatedItem: any; updatedTotalPrice: number }> {
    const { itemId, referenceTransactionId, newPrice, newQuantity } = params;

    try {
      // Update individual item
      const updatedItem = await storage.updateReferenceTransactionItem(itemId, {
        unitPrice: newPrice.toString(),
        totalPrice: newPrice.toString(),
        quantity: newQuantity
      });
      
      // Recalculate total price
      const allItems = await storage.getReferenceTransactionItems(referenceTransactionId, 'active');
      const updatedTotalPrice = this.calculateTotalPrice(allItems);
      
      // Update master reference transaction
      await storage.updateReferenceTransactionPrice(referenceTransactionId, updatedTotalPrice);
      
      console.log(`💰 Updated item ${itemId} price to ${newPrice}`);
      console.log(`💰 Updated total reference price to: ${updatedTotalPrice}`);
      
      return { updatedItem, updatedTotalPrice };
      
    } catch (error) {
      console.error('❌ Failed to update item price:', error);
      throw error;
    }
  }

  /**
   * Get all items for a reference transaction
   */
  static async getReferenceItems(referenceTransactionId: number): Promise<any[]> {
    try {
      return await storage.getReferenceTransactionItems(referenceTransactionId);
    } catch (error) {
      console.error('❌ Failed to get reference items:', error);
      throw error;
    }
  }

  /**
   * Calculate total price from items array
   */
  private static calculateTotalPrice(items: any[]): number {
    return items.reduce((total, item) => {
      const itemPrice = parseFloat(item.totalPrice || item.unitPrice || '0');
      return total + itemPrice;
    }, 0);
  }
}