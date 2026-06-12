// Advanced Reference Features Service - Bulk creation, scheduling, group buying
import { storage } from '../storage';
import { ReferenceCodeEngine } from './referenceCodeEngine';
import { ReferenceNotificationService } from './referenceNotificationService';
import { SellerBuyerMatchingService } from './sellerBuyerMatchingService';

export interface BulkReferenceRequest {
  buyerId: number;
  products: Array<{
    productName: string;
    estimatedPrice?: number;
    quantity?: string;
  }>;
  sharedMetadata?: {
    shoppingTrip?: string;
    location?: string;
    deadline?: Date;
  };
}

export interface ScheduledReference {
  id: string;
  buyerId: number;
  productName: string;
  estimatedPrice?: number;
  scheduledFor: Date;
  recurring?: {
    frequency: 'daily' | 'weekly' | 'monthly';
    endDate?: Date;
  };
  status: 'scheduled' | 'created' | 'cancelled';
  createdAt: Date;
}

export interface GroupBuyingSession {
  id: string;
  organizerId: number;
  productName: string;
  targetQuantity: number;
  targetPrice?: number;
  deadline: Date;
  participants: Array<{
    userId: number;
    quantity: number;
    maxPrice?: number;
    joinedAt: Date;
  }>;
  status: 'open' | 'target_reached' | 'expired' | 'completed';
  referenceCode?: string;
  createdAt: Date;
}

export class AdvancedReferenceFeaturesService {
  
  // Bulk reference code creation for market trips
  static async createBulkReferences(request: BulkReferenceRequest): Promise<{
    success: boolean;
    referenceCodes: string[];
    failed: Array<{ product: string; error: string }>;
  }> {
    try {
      console.log(`📦 Creating bulk references for user ${request.buyerId}: ${request.products.length} products`);
      
      const results: string[] = [];
      const failed: Array<{ product: string; error: string }> = [];
      
      for (const product of request.products) {
        try {
          const referenceCode = await ReferenceCodeEngine.generateAutoReference({
            buyerId: request.buyerId,
            productName: product.productName,
            estimatedPrice: product.estimatedPrice,
            context: 'bulk_creation',
            metadata: {
              bulkRequest: true,
              sharedMetadata: request.sharedMetadata,
              quantity: product.quantity,
              bulkId: Date.now().toString()
            }
          });
          
          results.push(referenceCode);
          
        } catch (error) {
          failed.push({
            product: product.productName,
            error: error instanceof Error ? error.message : 'Unknown error'
          });
        }
      }
      
      // Send bulk notification
      if (results.length > 0) {
        await this.sendBulkCreationNotification(request.buyerId, results, request.sharedMetadata);
      }
      
      console.log(`✅ Bulk creation completed: ${results.length} successful, ${failed.length} failed`);
      
      return {
        success: results.length > 0,
        referenceCodes: results,
        failed
      };
      
    } catch (error) {
      console.error('❌ Error creating bulk references:', error);
      return {
        success: false,
        referenceCodes: [],
        failed: [{ product: 'bulk_operation', error: 'Bulk creation failed' }]
      };
    }
  }

  // Schedule reference codes for future creation
  static async scheduleReference(params: {
    buyerId: number;
    productName: string;
    estimatedPrice?: number;
    scheduledFor: Date;
    recurring?: {
      frequency: 'daily' | 'weekly' | 'monthly';
      endDate?: Date;
    };
  }): Promise<string | null> {
    try {
      const scheduledRef: ScheduledReference = {
        id: `sched_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        buyerId: params.buyerId,
        productName: params.productName,
        estimatedPrice: params.estimatedPrice,
        scheduledFor: params.scheduledFor,
        recurring: params.recurring,
        status: 'scheduled',
        createdAt: new Date()
      };
      
      // Store in metadata or separate storage
      await this.storeScheduledReference(scheduledRef);
      
      console.log(`⏰ Scheduled reference ${scheduledRef.id} for ${params.scheduledFor}`);
      return scheduledRef.id;
      
    } catch (error) {
      console.error('❌ Error scheduling reference:', error);
      return null;
    }
  }

  // Process scheduled references (called by cron job)
  static async processScheduledReferences(): Promise<void> {
    try {
      const now = new Date();
      const scheduledReferences = await this.getScheduledReferences();
      
      const dueReferences = scheduledReferences.filter(ref => 
        ref.status === 'scheduled' && ref.scheduledFor <= now
      );
      
      console.log(`⏰ Processing ${dueReferences.length} scheduled references`);
      
      for (const scheduledRef of dueReferences) {
        try {
          // Create the reference code
          const referenceCode = await ReferenceCodeEngine.generateAutoReference({
            buyerId: scheduledRef.buyerId,
            productName: scheduledRef.productName,
            estimatedPrice: scheduledRef.estimatedPrice,
            context: 'scheduled_creation',
            metadata: {
              scheduledReference: true,
              originalScheduleId: scheduledRef.id
            }
          });
          
          // Update scheduled reference status
          await this.updateScheduledReference(scheduledRef.id, {
            status: 'created',
            referenceCode
          });
          
          // Handle recurring schedules
          if (scheduledRef.recurring) {
            await this.createNextRecurringReference(scheduledRef);
          }
          
          console.log(`✅ Created scheduled reference: ${referenceCode}`);
          
        } catch (error) {
          console.error(`❌ Error processing scheduled reference ${scheduledRef.id}:`, error);
        }
      }
      
    } catch (error) {
      console.error('❌ Error processing scheduled references:', error);
    }
  }

  // Group buying functionality
  static async createGroupBuyingSession(params: {
    organizerId: number;
    productName: string;
    targetQuantity: number;
    targetPrice?: number;
    deadline: Date;
  }): Promise<string | null> {
    try {
      const session: GroupBuyingSession = {
        id: `group_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        organizerId: params.organizerId,
        productName: params.productName,
        targetQuantity: params.targetQuantity,
        targetPrice: params.targetPrice,
        deadline: params.deadline,
        participants: [{
          userId: params.organizerId,
          quantity: 1,
          joinedAt: new Date()
        }],
        status: 'open',
        createdAt: new Date()
      };
      
      await this.storeGroupBuyingSession(session);
      
      // Notify potential participants
      await this.notifyGroupBuyingOpened(session);
      
      console.log(`👥 Created group buying session: ${session.id}`);
      return session.id;
      
    } catch (error) {
      console.error('❌ Error creating group buying session:', error);
      return null;
    }
  }

  // Join group buying session
  static async joinGroupBuyingSession(
    sessionId: string,
    userId: number,
    quantity: number,
    maxPrice?: number
  ): Promise<boolean> {
    try {
      const session = await this.getGroupBuyingSession(sessionId);
      if (!session || session.status !== 'open' || session.deadline < new Date()) {
        return false;
      }
      
      // Check if user already participating
      const existingParticipant = session.participants.find(p => p.userId === userId);
      if (existingParticipant) {
        // Update existing participation
        existingParticipant.quantity = quantity;
        existingParticipant.maxPrice = maxPrice;
      } else {
        // Add new participant
        session.participants.push({
          userId,
          quantity,
          maxPrice,
          joinedAt: new Date()
        });
      }
      
      // Check if target reached
      const totalQuantity = session.participants.reduce((sum, p) => sum + p.quantity, 0);
      if (totalQuantity >= session.targetQuantity) {
        session.status = 'target_reached';
        await this.activateGroupBuying(session);
      }
      
      await this.updateGroupBuyingSession(session);
      
      console.log(`👥 User ${userId} joined group buying session ${sessionId}`);
      return true;
      
    } catch (error) {
      console.error('❌ Error joining group buying session:', error);
      return false;
    }
  }

  // Activate group buying (create reference code)
  private static async activateGroupBuying(session: GroupBuyingSession): Promise<void> {
    try {
      const totalQuantity = session.participants.reduce((sum, p) => sum + p.quantity, 0);
      
      // Create reference code for the group
      const referenceCode = await ReferenceCodeEngine.generateAutoReference({
        buyerId: session.organizerId,
        productName: session.productName,
        estimatedPrice: session.targetPrice,
        context: 'group_buying',
        metadata: {
          groupBuying: true,
          sessionId: session.id,
          totalQuantity,
          participants: session.participants.length
        }
      });
      
      session.referenceCode = referenceCode;
      session.status = 'completed';
      
      // Notify all participants
      await this.notifyGroupBuyingActivated(session);
      
      console.log(`🎉 Group buying activated for session ${session.id}: ${referenceCode}`);
      
    } catch (error) {
      console.error('❌ Error activating group buying:', error);
    }
  }

  // Smart shopping list management
  static async createSmartShoppingList(params: {
    buyerId: number;
    listName: string;
    products: Array<{
      productName: string;
      priority: 'high' | 'medium' | 'low';
      estimatedPrice?: number;
      preferredSellers?: number[];
    }>;
    budget?: number;
    deadline?: Date;
  }): Promise<string | null> {
    try {
      const listId = `list_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      // Prioritize products and create references in optimal order
      const sortedProducts = params.products.sort((a, b) => {
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      });
      
      const referenceCodes: string[] = [];
      
      for (const product of sortedProducts) {
        const referenceCode = await ReferenceCodeEngine.generateAutoReference({
          buyerId: params.buyerId,
          productName: product.productName,
          estimatedPrice: product.estimatedPrice,
          context: 'smart_shopping_list',
          metadata: {
            smartList: true,
            listId,
            listName: params.listName,
            priority: product.priority,
            preferredSellers: product.preferredSellers
          }
        });
        
        referenceCodes.push(referenceCode);
      }
      
      console.log(`📝 Created smart shopping list ${listId} with ${referenceCodes.length} references`);
      return listId;
      
    } catch (error) {
      console.error('❌ Error creating smart shopping list:', error);
      return null;
    }
  }

  // Helper methods for storage operations
  private static async storeScheduledReference(scheduledRef: ScheduledReference): Promise<void> {
    // This would be stored in a dedicated table or in metadata
    console.log(`💾 Storing scheduled reference: ${scheduledRef.id}`);
  }

  private static async getScheduledReferences(): Promise<ScheduledReference[]> {
    // This would fetch from storage
    return [];
  }

  private static async updateScheduledReference(id: string, updates: any): Promise<void> {
    console.log(`🔄 Updating scheduled reference ${id}`);
  }

  private static async createNextRecurringReference(originalRef: ScheduledReference): Promise<void> {
    if (!originalRef.recurring) return;
    
    const nextDate = new Date(originalRef.scheduledFor);
    
    switch (originalRef.recurring.frequency) {
      case 'daily':
        nextDate.setDate(nextDate.getDate() + 1);
        break;
      case 'weekly':
        nextDate.setDate(nextDate.getDate() + 7);
        break;
      case 'monthly':
        nextDate.setMonth(nextDate.getMonth() + 1);
        break;
    }
    
    // Check if we've reached the end date
    if (originalRef.recurring.endDate && nextDate > originalRef.recurring.endDate) {
      return;
    }
    
    // Create next scheduled reference
    await this.scheduleReference({
      buyerId: originalRef.buyerId,
      productName: originalRef.productName,
      estimatedPrice: originalRef.estimatedPrice,
      scheduledFor: nextDate,
      recurring: originalRef.recurring
    });
  }

  private static async storeGroupBuyingSession(session: GroupBuyingSession): Promise<void> {
    console.log(`💾 Storing group buying session: ${session.id}`);
  }

  private static async getGroupBuyingSession(sessionId: string): Promise<GroupBuyingSession | null> {
    // This would fetch from storage
    return null;
  }

  private static async updateGroupBuyingSession(session: GroupBuyingSession): Promise<void> {
    console.log(`🔄 Updating group buying session: ${session.id}`);
  }

  private static async sendBulkCreationNotification(
    buyerId: number,
    referenceCodes: string[],
    metadata?: any
  ): Promise<void> {
    try {
      const buyer = await storage.getUser(buyerId);
      if (!buyer?.phone) return;

      const message = `📦 Bulk references created! ${referenceCodes.length} codes ready: ${referenceCodes.slice(0, 3).join(', ')}${referenceCodes.length > 3 ? '...' : ''}`;
      
      await ReferenceNotificationService.sendNotification({
        type: 'bulk_created',
        recipient: {
          userId: buyer.id!,
          phone: buyer.phone,
          preferredChannel: 'sms',
          language: (buyer.language || 'en') as any
        },
        data: {
          codes: referenceCodes,
          count: referenceCodes.length,
          metadata
        }
      });
    } catch (error) {
      console.error('❌ Error sending bulk creation notification:', error);
    }
  }

  private static async notifyGroupBuyingOpened(session: GroupBuyingSession): Promise<void> {
    console.log(`📢 Notifying about new group buying session: ${session.id}`);
  }

  private static async notifyGroupBuyingActivated(session: GroupBuyingSession): Promise<void> {
    console.log(`🎉 Notifying group buying activation: ${session.id}`);
  }
}