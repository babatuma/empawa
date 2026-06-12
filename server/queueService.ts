import { desc, eq, and, gte, sql, count, avg, max } from 'drizzle-orm';
import { db } from './db';
import { 
  queueOrders, 
  queueNotifications, 
  queueAnalytics,
  sellerQRCodes,
  users,
  type QueueOrder,
  type InsertQueueOrder,
  type InsertQueueNotification
} from '../shared/schema';

export interface OrderItem {
  menuItemId: number;
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  preparationTime?: number;
  notes?: string;
}

export interface AddToQueueParams {
  sellerId: number;
  customerName: string;
  customerPhone: string;
  channel: 'qr' | 'app' | 'pos' | 'phone' | 'whatsapp' | 'vip';
  items: OrderItem[];
  totalAmount: number;
  orderType?: 'pickup' | 'delivery';
  specialInstructions?: string;
  deliveryAddress?: string;
  paymentMethod?: string;
  channelMetadata?: Record<string, any>;
}

export interface QueueStatus {
  position: number;
  estimatedWaitTime: number;
  currentQueueLength: number;
  averageServiceTime: number;
}

export class QueueManagementService {
  
  // Generate unique queue number for the day (truly concurrency-safe)
  async generateQueueNumber(sellerId: number): Promise<string> {
    const today = new Date();
    const queueDate = today.toISOString().split('T')[0]; // YYYY-MM-DD format
    const dateStr = today.getFullYear().toString() + 
                   (today.getMonth() + 1).toString().padStart(2, '0') + 
                   today.getDate().toString().padStart(2, '0');
    
    // Atomically get next queue number using database-level concurrency control
    const result = await db.execute(sql`
      INSERT INTO queue_counters (seller_id, queue_date, counter)
      VALUES (${sellerId}, ${queueDate}, 1)
      ON CONFLICT (seller_id, queue_date)
      DO UPDATE SET counter = queue_counters.counter + 1
      RETURNING counter
    `);
    
    const nextNumber = (result.rows[0].counter as number).toString().padStart(3, '0');
    return `S${sellerId}-${dateStr}-Q${nextNumber}`;
  }

  // Smart priority calculation based on customer and order context
  calculatePriority(
    customerPhone: string, 
    channel: string, 
    orderValue: number,
    isRepeatCustomer: boolean = false
  ): 'normal' | 'medium' | 'urgent' | 'vip' {
    
    // VIP customers get highest priority
    if (channel === 'vip') return 'vip';
    
    // Repeat customers with high order value
    if (isRepeatCustomer && orderValue > 50) return 'medium';
    
    // App users get slight priority (invested in ecosystem)
    if (channel === 'app' && orderValue > 30) return 'medium';
    
    // Large orders get priority
    if (orderValue > 75) return 'urgent';
    
    return 'normal';
  }

  // Estimate preparation time based on items and current queue
  async estimatePreparationTime(
    items: OrderItem[], 
    sellerId: number
  ): Promise<{ preparationMinutes: number; queueWaitMinutes: number; totalMinutes: number }> {
    
    // Base cooking time calculation
    const preparationMinutes = items.reduce((total, item) => {
      const itemCookTime = item.preparationTime || this.getDefaultCookTime(item.menuItemId);
      return total + (itemCookTime * Math.max(1, Math.ceil(item.quantity / 2))); // Batch cooking optimization
    }, 0);

    // Get current active queue length
    const activeOrders = await db.select({ count: count() })
      .from(queueOrders)
      .where(and(
        eq(queueOrders.sellerId, sellerId),
        sql`${queueOrders.status} IN ('pending', 'preparing')`
      ));

    // Historical average service time
    const avgServiceTime = await this.getAverageServiceTime(sellerId);
    
    const queueWaitMinutes = activeOrders[0].count * avgServiceTime;
    const totalMinutes = Math.max(preparationMinutes, queueWaitMinutes) + 2; // +2 buffer

    return {
      preparationMinutes,
      queueWaitMinutes,
      totalMinutes
    };
  }

  // Get default cooking time for menu items
  private getDefaultCookTime(menuItemId: number) {
    const cookTimes: Record<number, number> = {
      1: 20, // Jollof Rice
      2: 10, // Kelewele  
      3: 5,  // Sobolo
      4: 25, // Banku with Fish
      5: 15  // Bofrot
    };
    return cookTimes[menuItemId] || 15; // Default 15 minutes
  }

  // Get seller's historical average service time
  private async getAverageServiceTime(sellerId: number): Promise<number> {
    const result = await db.select({
      avgTime: avg(queueOrders.timeInQueue)
    })
    .from(queueOrders)
    .where(and(
      eq(queueOrders.sellerId, sellerId),
      eq(queueOrders.status, 'completed')
    ))
    .limit(20); // Last 20 orders

    return result[0]?.avgTime ? Number(result[0].avgTime) : 12; // Default 12 minutes
  }

  // Add order to unified queue
  async addToQueue(params: AddToQueueParams): Promise<QueueOrder> {
    const queueNumber = await this.generateQueueNumber(params.sellerId);
    
    // Calculate queue position (active orders + 1)
    const activeOrders = await this.getActiveOrders(params.sellerId);
    const queuePosition = activeOrders.length + 1;
    
    // Estimate timing
    const timeEstimate = await this.estimatePreparationTime(params.items, params.sellerId);
    const estimatedReadyTime = new Date(Date.now() + timeEstimate.totalMinutes * 60000);
    
    // Smart priority calculation
    const priority = this.calculatePriority(
      params.customerPhone, 
      params.channel, 
      params.totalAmount
    );
    
    const orderData: InsertQueueOrder = {
      id: queueNumber,
      sellerId: params.sellerId,
      customerName: params.customerName,
      customerPhone: params.customerPhone,
      channel: params.channel,
      channelMetadata: params.channelMetadata || {},
      items: params.items,
      totalAmount: params.totalAmount.toString(),
      specialInstructions: params.specialInstructions,
      status: 'pending',
      priority,
      queuePosition,
      estimatedReadyTime,
      orderType: params.orderType || 'pickup',
      deliveryAddress: params.deliveryAddress,
      paymentStatus: 'pending',
      paymentMethod: params.paymentMethod
    };

    const [newOrder] = await db.insert(queueOrders).values(orderData).returning();
    
    // Send confirmation notification
    await this.sendOrderConfirmation(newOrder);
    
    // Update analytics
    await this.updateChannelAnalytics(params.sellerId, params.channel);
    
    return newOrder;
  }

  // Get active orders for a seller
  async getActiveOrders(sellerId: number): Promise<QueueOrder[]> {
    return await db.select()
      .from(queueOrders)
      .where(and(
        eq(queueOrders.sellerId, sellerId),
        sql`${queueOrders.status} IN ('pending', 'preparing')`
      ))
      .orderBy(queueOrders.priority, queueOrders.createdAt);
  }

  // Get ready orders for pickup/delivery
  async getReadyOrders(sellerId: number): Promise<QueueOrder[]> {
    return await db.select()
      .from(queueOrders)
      .where(and(
        eq(queueOrders.sellerId, sellerId),
        eq(queueOrders.status, 'ready')
      ))
      .orderBy(queueOrders.actualReadyTime);
  }

  // Update order status
  async updateOrderStatus(
    orderId: string, 
    status: 'pending' | 'preparing' | 'ready' | 'completed' | 'cancelled',
    notes?: string
  ): Promise<QueueOrder | null> {
    
    const updateData: Partial<QueueOrder> = { 
      status,
      updatedAt: new Date()
    };

    // Set actual ready time when marked as ready
    if (status === 'ready') {
      updateData.actualReadyTime = new Date();
    }

    // Calculate time in queue when completed
    if (status === 'completed') {
      const order = await this.getOrderById(orderId);
      if (order && order.createdAt) {
        const timeInQueue = Math.round((Date.now() - order.createdAt.getTime()) / 60000);
        updateData.timeInQueue = timeInQueue;
      }
    }

    const [updatedOrder] = await db
      .update(queueOrders)
      .set(updateData)
      .where(eq(queueOrders.id, orderId))
      .returning();
    
    if (updatedOrder) {
      // Send status update notification
      await this.sendStatusUpdateNotification(updatedOrder, status);
      
      // Recalculate queue positions if order is completed/cancelled
      if (status === 'completed' || status === 'cancelled') {
        await this.recalculateQueuePositions(updatedOrder.sellerId);
      }
    }
    
    return updatedOrder || null;
  }

  // Get order by ID
  async getOrderById(orderId: string): Promise<QueueOrder | null> {
    const [order] = await db.select()
      .from(queueOrders)
      .where(eq(queueOrders.id, orderId));
    
    return order || null;
  }

  // Recalculate queue positions after order completion/cancellation
  private async recalculateQueuePositions(sellerId: number): Promise<void> {
    const activeOrders = await this.getActiveOrders(sellerId);
    
    for (let i = 0; i < activeOrders.length; i++) {
      await db
        .update(queueOrders)
        .set({ queuePosition: i + 1 })
        .where(eq(queueOrders.id, activeOrders[i].id));
    }
  }

  // Send order confirmation notification
  private async sendOrderConfirmation(order: QueueOrder): Promise<void> {
    const message = this.generateConfirmationMessage(order);
    
    await db.insert(queueNotifications).values({
      orderId: order.id,
      channel: 'sms',
      message,
      recipient: order.customerPhone,
      status: 'queued'
    });
  }

  // Send status update notification
  private async sendStatusUpdateNotification(order: QueueOrder, status: string): Promise<void> {
    const message = this.generateStatusUpdateMessage(order, status);
    
    await db.insert(queueNotifications).values({
      orderId: order.id,
      channel: 'sms',
      message,
      recipient: order.customerPhone,
      status: 'queued'
    });
  }

  // Generate confirmation SMS message
  private generateConfirmationMessage(order: QueueOrder): string {
    return `✅ Order ${order.id} confirmed!
${(order.items as OrderItem[]).map(item => `• ${item.quantity}x ${item.name}`).join('\n')}

💰 Total: GH₵${order.totalAmount}
📍 Position ${order.queuePosition} in queue
⏰ Est. ready: ${this.formatTime(order.estimatedReadyTime)}

📍 Pickup: Aunty Ama's Kitchen
📞 Questions? Call 024-123-4567`;
  }

  // Generate status update SMS message
  private generateStatusUpdateMessage(order: QueueOrder, status: string): string {
    const statusMessages = {
      preparing: `🍳 Your order ${order.id} is now being prepared! Est. ready: ${this.formatTime(order.estimatedReadyTime)}`,
      ready: `🎉 Order ${order.id} is ready for pickup! Total: GH₵${order.totalAmount}`,
      completed: `✅ Thank you! Order ${order.id} completed. Rate your experience: [link]`,
      cancelled: `❌ Order ${order.id} has been cancelled. Refund will be processed if paid.`
    };
    
    return statusMessages[status as keyof typeof statusMessages] || `Order ${order.id} status: ${status}`;
  }

  // Format time for SMS
  private formatTime(date: Date | null): string {
    if (!date) return 'TBD';
    return new Intl.DateTimeFormat('en-GB', { 
      hour: '2-digit', 
      minute: '2-digit'
    }).format(date);
  }

  // Update channel analytics
  private async updateChannelAnalytics(sellerId: number, channel: string): Promise<void> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Upsert daily analytics
    await db
      .insert(queueAnalytics)
      .values({
        sellerId,
        analyticsDate: today,
        totalOrders: 1,
        [`${channel}Orders` as keyof typeof queueAnalytics.$inferInsert]: 1
      })
      .onConflictDoUpdate({
        target: [queueAnalytics.sellerId, queueAnalytics.analyticsDate],
        set: {
          totalOrders: sql`${queueAnalytics.totalOrders} + 1`,
          [`${channel}Orders`]: sql`${queueAnalytics[`${channel}Orders` as keyof typeof queueAnalytics]} + 1`
        }
      });
  }

  // Extract seller ID from queue order ID (format: S{sellerId}-{date}-Q{number})
  extractSellerIdFromOrderId(orderId: string): number {
    const match = orderId.match(/^S(\d+)-\d{8}-Q\d{3}$/);
    if (match) {
      return parseInt(match[1]);
    }
    throw new Error(`Invalid order ID format: ${orderId}`);
  }

  // Get queue status for customer by order ID
  async getQueueStatusByOrderId(orderId: string): Promise<QueueStatus | null> {
    try {
      // Try to extract seller ID from new format first
      const sellerId = this.extractSellerIdFromOrderId(orderId);
      return await this.getQueueStatus(sellerId, orderId);
    } catch (error) {
      // Backward compatibility: try to find order directly for old format (Q001, etc.)
      try {
        const order = await db.select()
          .from(queueOrders)
          .where(eq(queueOrders.id, orderId))
          .limit(1);
        
        if (order.length > 0) {
          return await this.getQueueStatus(order[0].sellerId, orderId);
        }
      } catch (dbError) {
        // Ignore database errors
      }
      
      return null; // Order not found
    }
  }

  // Get queue status for customer
  async getQueueStatus(sellerId: number, orderId?: string): Promise<QueueStatus> {
    const activeOrders = await this.getActiveOrders(sellerId);
    const avgServiceTime = await this.getAverageServiceTime(sellerId);
    
    let position = 0;
    if (orderId) {
      const orderIndex = activeOrders.findIndex(order => order.id === orderId);
      position = orderIndex >= 0 ? orderIndex + 1 : 0;
    }
    
    return {
      position,
      estimatedWaitTime: position * avgServiceTime,
      currentQueueLength: activeOrders.length,
      averageServiceTime: avgServiceTime
    };
  }
}

// Export singleton instance
export const queueService = new QueueManagementService();