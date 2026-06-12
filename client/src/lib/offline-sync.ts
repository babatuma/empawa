/**
 * Offline Sync Manager for POS Product Catalog
 * Handles offline data caching, pending operations queue, and sync when online
 */

interface PendingOperation {
  id: string;
  type: 'CREATE_PRODUCT' | 'UPDATE_PRODUCT' | 'RECORD_SALE' | 'UPDATE_INVENTORY' | 'COMPLETE_TRANSACTION' | 'PROCESS_PAYMENT' | 'GENERATE_RECEIPT';
  data: any;
  timestamp: number;
  retryCount: number;
  locationId: string;
  priority: 'low' | 'medium' | 'high' | 'critical'; // Transaction operations get critical priority
  category: 'product' | 'transaction' | 'payment' | 'analytics';
}

interface OfflineData {
  products: any[];
  locations: any[];
  customers: any[];
  transactions: any[]; // Store completed transactions for sync
  receipts: any[]; // Store generated receipts
  lastSync: number;
  pendingOperations: PendingOperation[];
}

class OfflineSyncManager {
  private storageKey = 'empawa-pos-offline-data';
  private operationsKey = 'empawa-pos-pending-operations';
  private isOnline = navigator.onLine;
  private syncInProgress = false;
  private listeners: Array<(status: { isOnline: boolean; syncInProgress: boolean }) => void> = [];

  constructor() {
    this.setupOnlineStatusListeners();
    this.initializeOfflineData();
  }

  private setupOnlineStatusListeners() {
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.notifyListeners();
      this.syncPendingOperations();
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
      this.notifyListeners();
    });
  }

  private initializeOfflineData() {
    const offlineData = this.getOfflineData();
    if (!offlineData.lastSync) {
      this.saveOfflineData({
        products: [],
        locations: [],
        customers: [],
        transactions: [],
        receipts: [],
        lastSync: 0,
        pendingOperations: []
      });
    }
  }

  private getOfflineData(): OfflineData {
    try {
      const data = localStorage.getItem(this.storageKey);
      return data ? JSON.parse(data) : {
        products: [],
        locations: [],
        customers: [],
        transactions: [],
        receipts: [],
        lastSync: 0,
        pendingOperations: []
      };
    } catch (error) {
      console.error('Failed to parse offline data:', error);
      return {
        products: [],
        locations: [],
        customers: [],
        transactions: [],
        receipts: [],
        lastSync: 0,
        pendingOperations: []
      };
    }
  }

  private saveOfflineData(data: OfflineData) {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save offline data:', error);
      // Handle storage quota exceeded - remove old data
      this.cleanupOldData();
    }
  }

  private cleanupOldData() {
    const data = this.getOfflineData();
    // Keep only last 7 days of pending operations
    const sevenDaysAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
    data.pendingOperations = data.pendingOperations.filter(op => op.timestamp > sevenDaysAgo);
    this.saveOfflineData(data);
  }

  // Cache products for offline access
  public cacheProducts(products: any[], locationId?: string) {
    const data = this.getOfflineData();
    if (locationId) {
      // Cache location-specific products
      data.products = data.products.filter(p => p.locationId !== locationId);
      data.products.push(...products.map(p => ({ ...p, locationId, cachedAt: Date.now() })));
    } else {
      data.products = products.map(p => ({ ...p, cachedAt: Date.now() }));
    }
    data.lastSync = Date.now();
    this.saveOfflineData(data);
  }

  // Get cached products for offline access
  public getCachedProducts(locationId?: string): any[] {
    const data = this.getOfflineData();
    if (locationId) {
      return data.products.filter(p => p.locationId === locationId);
    }
    return data.products;
  }

  // Cache customers for offline access
  public cacheCustomers(customers: any[]) {
    const data = this.getOfflineData();
    data.customers = customers.map(c => ({ ...c, cachedAt: Date.now() }));
    this.saveOfflineData(data);
  }

  // Get cached customers
  public getCachedCustomers(): any[] {
    const data = this.getOfflineData();
    return data.customers;
  }

  // Enhanced transaction queuing with priority (critical for Ghana's connectivity)
  public queueTransaction(transactionData: any, locationId: string = 'default'): string {
    const transactionOp: PendingOperation = {
      id: `transaction-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: 'COMPLETE_TRANSACTION',
      data: transactionData,
      timestamp: Date.now(),
      retryCount: 0,
      locationId,
      priority: 'critical',
      category: 'transaction'
    };

    // Store transaction locally first for instant seller feedback
    this.storeTransactionLocally(transactionData);
    this.queueOperation(transactionOp);
    
    console.log('✅ Transaction queued for sync:', transactionOp.id);
    return transactionOp.id;
  }

  // Queue payment processing with high priority
  public queuePayment(paymentData: any, locationId: string = 'default'): string {
    const paymentOp: PendingOperation = {
      id: `payment-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: 'PROCESS_PAYMENT',
      data: paymentData,
      timestamp: Date.now(),
      retryCount: 0,
      locationId,
      priority: 'critical',
      category: 'payment'
    };

    this.queueOperation(paymentOp);
    console.log('💳 Payment queued for processing:', paymentOp.id);
    return paymentOp.id;
  }

  // Store transaction locally for instant UI feedback
  private storeTransactionLocally(transactionData: any) {
    const data = this.getOfflineData();
    data.transactions.push({
      ...transactionData,
      id: `local-${Date.now()}`,
      status: 'pending_sync',
      timestamp: Date.now()
    });
    this.saveOfflineData(data);
  }

  // Enhanced queue operation with priority sorting
  public queueOperation(operation: Omit<PendingOperation, 'id' | 'timestamp' | 'retryCount'>) {
    const data = this.getOfflineData();
    const pendingOp: PendingOperation = {
      id: `offline-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      retryCount: 0,
      ...operation,
      // Set defaults only if not provided
      ...(operation.priority ? {} : { priority: 'medium' as const }),
      ...(operation.category ? {} : { category: 'product' as const })
    };
    
    data.pendingOperations.push(pendingOp);
    // Sort operations by priority: critical first, then high, medium, low
    data.pendingOperations.sort((a, b) => {
      const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
    this.saveOfflineData(data);

    // Try to sync immediately if online
    if (this.isOnline) {
      this.syncPendingOperations();
    }

    return pendingOp.id;
  }

  // Sync pending operations when back online
  public async syncPendingOperations(): Promise<void> {
    if (!this.isOnline || this.syncInProgress) {
      return;
    }

    this.syncInProgress = true;
    this.notifyListeners();

    try {
      const data = this.getOfflineData();
      const operations = [...data.pendingOperations];

      for (const operation of operations) {
        try {
          await this.syncSingleOperation(operation);
          // Remove successful operation
          data.pendingOperations = data.pendingOperations.filter(op => op.id !== operation.id);
        } catch (error) {
          console.error(`Failed to sync operation ${operation.id}:`, error);
          // Increment retry count
          const opIndex = data.pendingOperations.findIndex(op => op.id === operation.id);
          if (opIndex >= 0) {
            data.pendingOperations[opIndex].retryCount++;
            
            // Remove operations that have failed too many times
            if (data.pendingOperations[opIndex].retryCount > 3) {
              console.warn(`Removing operation ${operation.id} after 3 failed attempts`);
              data.pendingOperations.splice(opIndex, 1);
            }
          }
        }
      }

      this.saveOfflineData(data);
    } finally {
      this.syncInProgress = false;
      this.notifyListeners();
    }
  }

  private async syncSingleOperation(operation: PendingOperation): Promise<void> {
    const { type, data, locationId } = operation;

    switch (type) {
      case 'CREATE_PRODUCT':
        await fetch('/api/pos/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        break;

      case 'UPDATE_PRODUCT':
        await fetch(`/api/pos/products/${data.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        break;

      case 'RECORD_SALE':
        await fetch('/api/pos/sales', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...data, locationId })
        });
        break;

      case 'UPDATE_INVENTORY':
        await fetch(`/api/pos/products/${data.productId}/inventory`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...data, locationId })
        });
        break;

      default:
        throw new Error(`Unknown operation type: ${type}`);
    }
  }

  // Get sync status
  public getStatus() {
    const data = this.getOfflineData();
    return {
      isOnline: this.isOnline,
      syncInProgress: this.syncInProgress,
      pendingOperations: data.pendingOperations.length,
      lastSync: data.lastSync
    };
  }

  // Subscribe to status changes
  public onStatusChange(callback: (status: { isOnline: boolean; syncInProgress: boolean }) => void) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  private notifyListeners() {
    this.listeners.forEach(listener => {
      listener({
        isOnline: this.isOnline,
        syncInProgress: this.syncInProgress
      });
    });
  }

  // Check if data is stale (older than 1 hour)
  public isDataStale(): boolean {
    const data = this.getOfflineData();
    const oneHourAgo = Date.now() - (60 * 60 * 1000);
    return data.lastSync < oneHourAgo;
  }

  // Force refresh from server
  public async forceSync(locationId?: string): Promise<boolean> {
    if (!this.isOnline) {
      return false;
    }

    try {
      // Fetch fresh data from server
      const params = new URLSearchParams();
      if (locationId) params.append('locationId', locationId);
      
      const response = await fetch(`/api/pos/products?${params}`);
      if (!response.ok) throw new Error('Failed to fetch products');
      
      const products = await response.json();
      this.cacheProducts(products, locationId);
      
      return true;
    } catch (error) {
      console.error('Force sync failed:', error);
      return false;
    }
  }
}

// Export singleton instance
export const offlineSyncManager = new OfflineSyncManager();
export default offlineSyncManager;