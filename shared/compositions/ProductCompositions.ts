// Product compositions - How to combine base components for different offerings
import { PaymentCore, PaymentConfigs } from '../base/PaymentCore';
import { QueueCore, QueueConfigs } from '../base/QueueCore';

// Retail POS Composition - Full featured retail system
export class RetailPOSComposition {
  public paymentCore: PaymentCore;
  public queueCore: QueueCore;
  
  constructor() {
    this.paymentCore = new PaymentCore(PaymentConfigs.retail);
    this.queueCore = new QueueCore(QueueConfigs.retail);
  }

  // Retail-specific business logic
  processRetailSale(customerPhone: string, amount: number, method: 'cash' | 'credit' | 'mobile_money') {
    // Add customer to queue for service
    const queueItem = this.queueCore.addToQueue({
      customerName: 'Customer',
      customerPhone,
      priority: 'normal',
      items: [`Sale: GH₵${amount}`]
    });

    // Process payment
    const paymentState = { method, amount };
    const validation = this.paymentCore.validatePayment(paymentState);
    
    return {
      success: validation.isValid,
      queuePosition: queueItem.position,
      estimatedWait: queueItem.estimatedWaitTime,
      errors: validation.errors
    };
  }
}

// Restaurant POS Composition - Restaurant with queue + tipping + split billing
export class RestaurantPOSComposition {
  public paymentCore: PaymentCore;
  public queueCore: QueueCore;
  
  constructor() {
    this.paymentCore = new PaymentCore(PaymentConfigs.restaurant);
    this.queueCore = new QueueCore(QueueConfigs.restaurant);
  }

  // Restaurant-specific business logic
  processRestaurantOrder(customerPhone: string, tableNumber: string, amount: number, tip?: number) {
    // Add to restaurant queue (table-based)
    const queueItem = this.queueCore.addToQueue({
      customerName: `Table ${tableNumber}`,
      customerPhone,
      priority: 'normal',
      items: [`Order: GH₵${amount}`],
      specialRequests: `Table: ${tableNumber}`
    });

    // Process payment with tip
    const paymentState = { 
      method: 'mobile_money' as const, 
      amount, 
      tip 
    };
    const finalAmount = this.paymentCore.calculateFinalAmount(paymentState);
    
    return {
      success: true,
      tableQueue: queueItem.position,
      estimatedPreparation: queueItem.estimatedWaitTime,
      totalAmount: finalAmount,
      tipIncluded: tip || 0
    };
  }

  // Split bill functionality
  splitBill(amount: number, splitWays: number) {
    if (!this.paymentCore.isFeatureEnabled('enableSplitBilling')) {
      throw new Error('Split billing not enabled for this configuration');
    }
    
    const splitAmount = amount / splitWays;
    return Array(splitWays).fill(splitAmount);
  }
}

// Standalone Queue Composition - Queue management only (no POS)
export class StandaloneQueueComposition {
  public queueCore: QueueCore;
  
  constructor() {
    this.queueCore = new QueueCore(QueueConfigs.standalone);
  }

  // Pure queue management - perfect for appointment booking, service queues, etc.
  joinQueue(customerName: string, customerPhone: string, serviceType: string, priority: 'low' | 'normal' | 'high' = 'normal') {
    const queueItem = this.queueCore.addToQueue({
      customerName,
      customerPhone,
      priority,
      items: [serviceType]
    });

    return {
      queueNumber: queueItem.id,
      position: queueItem.position,
      estimatedWait: queueItem.estimatedWaitTime,
      canReceiveNotifications: this.queueCore.isFeatureEnabled('sms')
    };
  }

  // Get queue status for display boards
  getPublicQueueStatus() {
    const state = this.queueCore.getQueueState();
    return {
      currentlyServing: state.serving.map(item => ({ 
        number: item.id, 
        customer: item.customerName.charAt(0) + '***' // Privacy
      })),
      waitingCount: state.totalWaiting,
      averageWaitTime: Math.round(state.averageWaitTime)
    };
  }
}

// Hybrid Composition - Mix features from different verticals
export class HybridComposition {
  public paymentCore: PaymentCore;
  public queueCore: QueueCore;
  
  constructor(paymentConfig: keyof typeof PaymentConfigs, queueConfig: keyof typeof QueueConfigs) {
    this.paymentCore = new PaymentCore(PaymentConfigs[paymentConfig]);
    this.queueCore = new QueueCore(QueueConfigs[queueConfig]);
  }

  // Example: Retail store with restaurant-style reservations
  // Custom composition for specific business needs
}

// Factory function to create compositions based on business type
export function createComposition(businessType: 'retail' | 'restaurant' | 'queue-only' | 'custom') {
  switch (businessType) {
    case 'retail':
      return new RetailPOSComposition();
    case 'restaurant': 
      return new RestaurantPOSComposition();
    case 'queue-only':
      return new StandaloneQueueComposition();
    case 'custom':
      return new HybridComposition('retail', 'restaurant'); // Example custom mix
    default:
      throw new Error(`Unknown business type: ${businessType}`);
  }
}

// Feature comparison matrix for sales purposes
export const FeatureMatrix = {
  'Payment Methods': {
    retail: ['Cash', 'Credit', 'Mobile Money'],
    restaurant: ['Cash', 'Mobile Money'],
    'queue-only': ['N/A']
  },
  'Queue Management': {
    retail: ['Basic FIFO'],
    restaurant: ['Priority + Reservations'],
    'queue-only': ['Full Priority System']
  },
  'Special Features': {
    retail: ['Credit Terms', 'Customer Profiles'],
    restaurant: ['Tipping', 'Split Billing', 'Table Management'],
    'queue-only': ['SMS/WhatsApp Notifications', 'Public Display']
  }
} as const;