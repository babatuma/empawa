// Core queue management logic - can be used standalone or integrated
export interface QueueConfig {
  maxCapacity: number;
  estimatedServiceTime: number; // minutes per item
  enablePriority: boolean;
  enableReservations: boolean;
  enableNotifications: boolean;
  queueType: 'fifo' | 'priority' | 'appointment'; // First-in-first-out, priority, or appointment-based
  integrations: {
    sms?: boolean;
    whatsapp?: boolean; 
    pos?: boolean;
    payments?: boolean;
  };
}

export interface QueueItem {
  id: string;
  customerName: string;
  customerPhone: string;
  position: number;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  status: 'waiting' | 'called' | 'serving' | 'completed' | 'cancelled';
  estimatedWaitTime: number; // minutes
  items?: string[]; // What they're ordering/buying
  specialRequests?: string;
  joinedAt: Date;
  calledAt?: Date;
  completedAt?: Date;
}

export class QueueCore {
  private queue: QueueItem[] = [];
  private currentNumber = 0;

  constructor(private config: QueueConfig) {}

  // Add item to queue
  addToQueue(item: Omit<QueueItem, 'id' | 'position' | 'status' | 'estimatedWaitTime' | 'joinedAt'>): QueueItem {
    // Enforce capacity limits
    if (!this.canAddToQueue()) {
      throw new Error(`Queue at capacity (${this.config.maxCapacity}). Cannot add more customers.`);
    }

    const queueItem: QueueItem = {
      ...item,
      id: `Q${++this.currentNumber}`,
      position: this.getNextPosition(),
      status: 'waiting',
      estimatedWaitTime: this.calculateWaitTime(),
      joinedAt: new Date()
    };

    // Insert based on queue type
    if (this.config.queueType === 'priority') {
      this.insertByPriority(queueItem);
    } else {
      this.queue.push(queueItem);
    }

    this.updateWaitTimes();
    return queueItem;
  }

  // Get next customer to serve
  callNext(): QueueItem | null {
    const nextItem = this.queue.find(item => item.status === 'waiting');
    if (nextItem) {
      nextItem.status = 'called';
      nextItem.calledAt = new Date();
      this.updateWaitTimes();
    }
    return nextItem || null;
  }

  // Mark customer as being served
  startServing(itemId: string): boolean {
    const item = this.queue.find(q => q.id === itemId);
    if (item && item.status === 'called') {
      item.status = 'serving';
      return true;
    }
    return false;
  }

  // Complete service for customer
  completeService(itemId: string): boolean {
    const item = this.queue.find(q => q.id === itemId);
    if (item && item.status === 'serving') {
      item.status = 'completed';
      item.completedAt = new Date();
      this.updateWaitTimes();
      return true;
    }
    return false;
  }

  // Get current queue state
  getQueueState() {
    return {
      waiting: this.queue.filter(q => q.status === 'waiting'),
      called: this.queue.filter(q => q.status === 'called'),
      serving: this.queue.filter(q => q.status === 'serving'),
      totalWaiting: this.queue.filter(q => q.status === 'waiting').length,
      averageWaitTime: this.calculateAverageWaitTime(),
      isAtCapacity: this.queue.filter(q => ['waiting', 'called', 'serving'].includes(q.status)).length >= this.config.maxCapacity
    };
  }

  // Private helper methods
  private getNextPosition(): number {
    const waitingItems = this.queue.filter(q => q.status === 'waiting');
    return waitingItems.length + 1;
  }

  private insertByPriority(item: QueueItem): void {
    const priorityOrder = { urgent: 4, high: 3, normal: 2, low: 1 };
    const insertIndex = this.queue.findIndex(q => 
      q.status === 'waiting' && priorityOrder[item.priority] > priorityOrder[q.priority]
    );
    
    if (insertIndex === -1) {
      this.queue.push(item);
    } else {
      this.queue.splice(insertIndex, 0, item);
    }
  }

  private calculateWaitTime(): number {
    const waitingCount = this.queue.filter(q => q.status === 'waiting').length;
    return waitingCount * this.config.estimatedServiceTime;
  }

  private updateWaitTimes(): void {
    let cumulativeTime = 0;
    this.queue
      .filter(q => q.status === 'waiting')
      .forEach((item, index) => {
        item.estimatedWaitTime = cumulativeTime + this.config.estimatedServiceTime;
        item.position = index + 1;
        cumulativeTime += this.config.estimatedServiceTime;
      });
  }

  private calculateAverageWaitTime(): number {
    const waitingItems = this.queue.filter(q => q.status === 'waiting');
    if (waitingItems.length === 0) return 0;
    
    const totalWaitTime = waitingItems.reduce((sum, item) => sum + item.estimatedWaitTime, 0);
    return totalWaitTime / waitingItems.length;
  }

  // Feature checks
  canAddToQueue(): boolean {
    const activeCount = this.queue.filter(q => ['waiting', 'called', 'serving'].includes(q.status)).length;
    return activeCount < this.config.maxCapacity;
  }

  isFeatureEnabled(feature: keyof QueueConfig['integrations']): boolean {
    return !!this.config.integrations[feature];
  }
}

// Preset configurations for different use cases
export const QueueConfigs = {
  retail: {
    maxCapacity: 20,
    estimatedServiceTime: 3, // 3 minutes per customer
    enablePriority: false,
    enableReservations: false,  
    enableNotifications: true,
    queueType: 'fifo' as const,
    integrations: {
      sms: true,
      pos: true,
      payments: true
    }
  },

  restaurant: {
    maxCapacity: 50,
    estimatedServiceTime: 15, // 15 minutes per table
    enablePriority: true,
    enableReservations: true,
    enableNotifications: true,
    queueType: 'appointment' as const,
    integrations: {
      sms: true,
      whatsapp: true,
      pos: true,
      payments: true
    }
  },

  standalone: {
    maxCapacity: 100,
    estimatedServiceTime: 5,
    enablePriority: true,
    enableReservations: true,
    enableNotifications: true,
    queueType: 'priority' as const,
    integrations: {
      sms: true,
      whatsapp: true,
      pos: false,
      payments: false
    }
  }
} satisfies Record<string, QueueConfig>;