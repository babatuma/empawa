import { WebSocket } from 'ws';

// Dynamic Queue Management Service for Ghana Smart Shopping Assistant
// Provides real-time queue position updates and smart capacity-based timing

export interface KitchenCapacityData {
  sellerId: string;
  currentOrders: number;
  averageServiceMinutes: number;
  rushHourMultiplier: number;
  lastCapacityUpdate: Date;
  peakHourHistory: number[]; // Last 7 days peak performance
}

export interface QueuePositionUpdate {
  trackingToken: string;
  oldPosition: number;
  newPosition: number;
  estimatedMinutes: number;
  timestamp: Date;
}

export interface OrderData {
  trackingToken: string;
  orderId: string;
  sellerPhone: string;
  currentStatus: string;
  queuePosition: number;
  estimatedMinutes: number;
  createdAt: Date;
  lastStatusUpdate: Date;
}

class DynamicQueueService {
  private kitchenCapacityData = new Map<string, KitchenCapacityData>();
  private webSocketBroadcaster: ((token: string, data: any) => void) | null = null;
  
  // Set WebSocket broadcaster for real-time updates
  setWebSocketBroadcaster(broadcaster: (token: string, data: any) => void) {
    this.webSocketBroadcaster = broadcaster;
    console.log('📡 Dynamic Queue Service WebSocket broadcaster initialized');
  }

  // Calculate smart capacity-based timing
  calculateDynamicEstimatedTime(sellerPhone: string, queuePosition: number, orderComplexity: number = 1.0): number {
    const sellerId = this.cleanPhoneForId(sellerPhone);
    let capacity = this.kitchenCapacityData.get(sellerId);
    
    // Initialize capacity data if not exists
    if (!capacity) {
      capacity = {
        sellerId,
        currentOrders: 1,
        averageServiceMinutes: 12, // Default 12 minutes per order
        rushHourMultiplier: 1.0,
        lastCapacityUpdate: new Date(),
        peakHourHistory: [12, 12, 12, 12, 12, 12, 12] // Week of 12-minute averages
      };
      this.kitchenCapacityData.set(sellerId, capacity);
    }
    
    // Determine if we're in rush hour (11am-2pm, 6pm-9pm Ghana time)
    const currentHour = new Date().getHours();
    const isRushHour = (currentHour >= 11 && currentHour <= 14) || (currentHour >= 18 && currentHour <= 21);
    
    // Calculate dynamic multiplier based on current load
    const loadFactor = Math.min(2.5, 1 + (capacity.currentOrders * 0.15)); // Max 2.5x slower when very busy
    const rushMultiplier = isRushHour ? 1.4 : 1.0; // 40% longer during rush hours
    
    // Smart timing calculation with order complexity factor
    const baseTime = capacity.averageServiceMinutes * orderComplexity;
    const queueWaitTime = Math.max(0, queuePosition - 1) * (baseTime * 0.7); // 70% overlap for parallel prep
    const totalTime = baseTime + queueWaitTime;
    
    const estimatedMinutes = Math.ceil(totalTime * loadFactor * rushMultiplier);
    
    console.log(`⏰ Dynamic timing for ${this.maskPhone(sellerPhone)} position ${queuePosition}: ${estimatedMinutes}min (base: ${baseTime.toFixed(1)}, load: ${loadFactor.toFixed(1)}x, rush: ${rushMultiplier}x)`);
    return Math.max(5, estimatedMinutes); // Minimum 5 minutes
  }

  // Recalculate queue positions for all active orders from a seller
  recalculateAllQueuePositions(orders: OrderData[]): QueuePositionUpdate[] {
    if (orders.length === 0) return [];
    
    const sellerPhone = orders[0].sellerPhone;
    console.log(`🔄 Recalculating queue positions for seller: ${this.maskPhone(sellerPhone)}`);
    
    // Filter and sort active orders
    const activeOrders = orders
      .filter(order => ['received', 'queued', 'preparing'].includes(order.currentStatus))
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    
    const positionUpdates: QueuePositionUpdate[] = [];
    
    // Update positions and estimated times dynamically
    activeOrders.forEach((order, index) => {
      const newPosition = index + 1;
      const oldPosition = order.queuePosition;
      
      if (oldPosition !== newPosition) {
        const estimatedMinutes = this.calculateDynamicEstimatedTime(sellerPhone, newPosition);
        
        // Update the order data (this would be done by the calling service)
        order.queuePosition = newPosition;
        order.estimatedMinutes = estimatedMinutes;
        order.lastStatusUpdate = new Date();
        
        const update: QueuePositionUpdate = {
          trackingToken: order.trackingToken,
          oldPosition,
          newPosition,
          estimatedMinutes,
          timestamp: order.lastStatusUpdate
        };
        
        positionUpdates.push(update);
        
        // Broadcast real-time update to customer
        this.broadcastQueueUpdate(order.trackingToken, {
          type: 'queue_position_update',
          trackingToken: order.trackingToken,
          newPosition: newPosition,
          oldPosition: oldPosition,
          estimatedMinutes: estimatedMinutes,
          timestamp: order.lastStatusUpdate,
          message: newPosition === 1 ? 
            "🎉 You're next in line! Your order will be prepared shortly." : 
            `📍 Queue update: Position ${newPosition} (${estimatedMinutes} minutes)`
        });
      }
    });
    
    console.log(`📊 Queue recalculation complete. Updated ${positionUpdates.length} positions`);
    return positionUpdates;
  }

  // Update kitchen capacity when orders complete
  updateKitchenCapacity(sellerPhone: string, completionTimeMinutes: number, orderCompleted: boolean = true) {
    const sellerId = this.cleanPhoneForId(sellerPhone);
    const capacity = this.kitchenCapacityData.get(sellerId) || {
      sellerId,
      currentOrders: 0,
      averageServiceMinutes: 12,
      rushHourMultiplier: 1.0,
      lastCapacityUpdate: new Date(),
      peakHourHistory: [12, 12, 12, 12, 12, 12, 12]
    };
    
    if (orderCompleted) {
      // Update running average (weighted - recent performance matters more)
      const validCompletionTime = Math.max(3, Math.min(60, completionTimeMinutes)); // Clamp between 3-60 minutes
      capacity.averageServiceMinutes = Math.round(
        (capacity.averageServiceMinutes * 0.7) + (validCompletionTime * 0.3)
      );
      
      capacity.currentOrders = Math.max(0, capacity.currentOrders - 1);
      
      console.log(`📈 Kitchen capacity updated for ${this.maskPhone(sellerPhone)}: avg ${capacity.averageServiceMinutes}min, ${capacity.currentOrders} active orders`);
    } else {
      // New order added
      capacity.currentOrders += 1;
      console.log(`📥 New order added for ${this.maskPhone(sellerPhone)}: ${capacity.currentOrders} active orders`);
    }
    
    capacity.lastCapacityUpdate = new Date();
    this.kitchenCapacityData.set(sellerId, capacity);
  }

  // Get current kitchen status for seller dashboard
  getKitchenStatus(sellerPhone: string) {
    const sellerId = this.cleanPhoneForId(sellerPhone);
    const capacity = this.kitchenCapacityData.get(sellerId);
    
    if (!capacity) {
      return {
        currentOrders: 0,
        averageServiceMinutes: 12,
        status: 'idle',
        efficiency: 100,
        rushHour: this.isRushHour()
      };
    }
    
    const efficiency = this.calculateEfficiency(capacity);
    let status = 'normal';
    
    if (capacity.currentOrders >= 8) status = 'overwhelmed';
    else if (capacity.currentOrders >= 5) status = 'busy';
    else if (capacity.currentOrders >= 3) status = 'moderate';
    else if (capacity.currentOrders <= 1) status = 'idle';
    
    return {
      currentOrders: capacity.currentOrders,
      averageServiceMinutes: capacity.averageServiceMinutes,
      status,
      efficiency,
      rushHour: this.isRushHour(),
      recommendedAction: this.getRecommendedAction(status, efficiency)
    };
  }

  // Calculate kitchen efficiency percentage
  private calculateEfficiency(capacity: KitchenCapacityData): number {
    const optimalServiceTime = 10; // Optimal 10 minutes per order
    const efficiency = Math.round((optimalServiceTime / capacity.averageServiceMinutes) * 100);
    return Math.min(100, Math.max(50, efficiency)); // Clamp between 50-100%
  }

  // Get recommended action for seller
  private getRecommendedAction(status: string, efficiency: number): string {
    if (status === 'overwhelmed') return 'Consider pausing new orders temporarily';
    if (status === 'busy' && efficiency < 75) return 'Focus on completing current orders quickly';
    if (status === 'idle') return 'Ready to accept new orders';
    if (efficiency < 70) return 'Review preparation workflow for efficiency';
    return 'Operating optimally';
  }

  // Check if current time is rush hour
  private isRushHour(): boolean {
    const currentHour = new Date().getHours();
    return (currentHour >= 11 && currentHour <= 14) || (currentHour >= 18 && currentHour <= 21);
  }

  // Broadcast queue update via WebSocket
  private broadcastQueueUpdate(trackingToken: string, data: any) {
    if (this.webSocketBroadcaster) {
      this.webSocketBroadcaster(trackingToken, data);
    } else {
      console.warn('⚠️ WebSocket broadcaster not initialized for queue updates');
    }
  }

  // Utility to clean phone number for use as ID
  private cleanPhoneForId(phone: string): string {
    return phone.replace(/[^\d+]/g, '');
  }

  // Utility to mask phone number for privacy in logs
  private maskPhone(phone: string): string {
    if (!phone || phone.length < 8) return phone;
    
    // For Ghana numbers (+233XXXXXXXXX), mask middle digits: +233***XXXX
    if (phone.startsWith('+233') && phone.length === 13) {
      return phone.slice(0, 4) + '***' + phone.slice(-4);
    }
    
    // For other formats, mask middle digits
    if (phone.length > 6) {
      const start = phone.slice(0, 3);
      const end = phone.slice(-3);
      return start + '*'.repeat(Math.min(phone.length - 6, 6)) + end;
    }
    
    return phone;
  }

  // Get queue analytics for seller insights
  getQueueAnalytics(sellerPhone: string, days: number = 7) {
    const sellerId = this.cleanPhoneForId(sellerPhone);
    const capacity = this.kitchenCapacityData.get(sellerId);
    
    if (!capacity) {
      return {
        averageServiceTime: 12,
        peakHours: ['12:00-14:00', '18:00-21:00'],
        efficiency: 85,
        totalOrders: 0,
        recommendations: ['Set up kitchen capacity tracking']
      };
    }
    
    return {
      averageServiceTime: capacity.averageServiceMinutes,
      peakHours: this.isRushHour() ? ['Currently in peak hours'] : ['11:00-14:00', '18:00-21:00'],
      efficiency: this.calculateEfficiency(capacity),
      totalOrders: capacity.currentOrders,
      recommendations: this.generateRecommendations(capacity)
    };
  }

  // Generate efficiency recommendations
  private generateRecommendations(capacity: KitchenCapacityData): string[] {
    const recommendations: string[] = [];
    
    if (capacity.averageServiceMinutes > 15) {
      recommendations.push('Consider prep work optimization to reduce service time');
    }
    
    if (capacity.currentOrders > 6) {
      recommendations.push('High volume detected - consider limiting concurrent orders');
    }
    
    if (this.isRushHour()) {
      recommendations.push('Rush hour active - prepare for increased demand');
    }
    
    if (recommendations.length === 0) {
      recommendations.push('Kitchen operating efficiently');
    }
    
    return recommendations;
  }
}

// Export singleton instance
export const dynamicQueueService = new DynamicQueueService();

console.log('🚀 Dynamic Queue Management Service initialized');