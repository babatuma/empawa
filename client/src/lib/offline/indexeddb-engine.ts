/**
 * IndexedDB Engine for Offline-First Operations
 * 
 * Provides local database storage for Ghana's unreliable connectivity:
 * - Sales transactions (cash, mobile money, credit)
 * - Credit ledger entries 
 * - Receipt logs and delivery tracking
 * - Sync operation queue with retry logic
 * 
 * Design: Fast writes, efficient sync queries, vendor-friendly UX
 */

import { 
  PosSale, InsertPosSale,
  CreditLedger, 
  ReceiptLog, InsertReceiptLog,
  OfflineOperation, InsertOfflineOperation
} from '@shared/schema';
// Define insert types to match actual schema
type InsertCreditLedger = {
  sellerId: number;
  buyerId: number;
  transactionId?: number | null;
  creditAmount: string;
  paidAmount?: string | null;
  remainingAmount: string;
  dueDate?: Date | null;
  status: string;
  notes?: string | null;
  idempotencyKey?: string | null;
  clientId?: string | null;
  clientTimestamp?: Date | null;
  syncStatus?: 'pending' | 'synced' | 'failed' | null;
};

// IndexedDB Database Configuration
const DB_NAME = 'empawa_offline';
const DB_VERSION = 2; // Bumped for index fixes

// Store Names
const STORES = {
  POS_SALES: 'pos_sales',
  CREDIT_LEDGER: 'credit_ledger', 
  RECEIPT_LOGS: 'receipt_logs',
  OFFLINE_OPERATIONS: 'offline_operations',
  CUSTOMERS: 'customers', // Quick customer lookup cache
} as const;

type StoreName = typeof STORES[keyof typeof STORES];

/**
 * IndexedDB Engine - Core offline database for Empawa
 */
export class IndexedDBEngine {
  private db: IDBDatabase | null = null;
  private dbPromise: Promise<IDBDatabase> | null = null;

  /**
   * Initialize IndexedDB with all required stores and indexes
   */
  async initialize(): Promise<void> {
    if (this.dbPromise) {
      await this.dbPromise;
      return;
    }

    this.dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        const transaction = (event.target as IDBOpenDBRequest).transaction!;
        this.setupStores(db, transaction, event.oldVersion);
      };
    });

    await this.dbPromise;
  }

  /**
   * Set up all IndexedDB stores with proper indexes for Ghana's use cases
   */
  private setupStores(db: IDBDatabase, transaction?: IDBTransaction, oldVersion?: number): void {
    // POS Sales Store - Core transaction records
    if (!db.objectStoreNames.contains(STORES.POS_SALES)) {
      const salesStore = db.createObjectStore(STORES.POS_SALES, { 
        keyPath: 'id', 
        autoIncrement: true 
      });
      
      // Indexes for efficient queries
      salesStore.createIndex('seller_id', 'sellerId');
      salesStore.createIndex('customer_phone', 'customerPhone');
      salesStore.createIndex('payment_method', 'paymentMethod');
      salesStore.createIndex('created_at', 'createdAt');
      salesStore.createIndex('sync_status', 'syncStatus');
      salesStore.createIndex('sync_status_timestamp', ['syncStatus', 'clientTimestamp']);
      salesStore.createIndex('idempotency_key', 'idempotencyKey', { unique: true });
    }

    // Credit Ledger Store - Customer credit tracking
    if (!db.objectStoreNames.contains(STORES.CREDIT_LEDGER)) {
      const creditStore = db.createObjectStore(STORES.CREDIT_LEDGER, { 
        keyPath: 'id', 
        autoIncrement: true 
      });
      
      creditStore.createIndex('seller_id', 'sellerId');
      creditStore.createIndex('buyer_id', 'buyerId');
      creditStore.createIndex('status', 'status');
      creditStore.createIndex('due_date', 'dueDate');
      creditStore.createIndex('sync_status', 'syncStatus');
      creditStore.createIndex('sync_status_timestamp', ['syncStatus', 'clientTimestamp']);
      creditStore.createIndex('idempotency_key', 'idempotencyKey', { unique: true });
    }

    // Receipt Logs Store - SMS/delivery tracking
    if (!db.objectStoreNames.contains(STORES.RECEIPT_LOGS)) {
      const receiptStore = db.createObjectStore(STORES.RECEIPT_LOGS, { 
        keyPath: 'id', 
        autoIncrement: true 
      });
      
      receiptStore.createIndex('sale_id', 'saleId');
      receiptStore.createIndex('phone', 'phone');
      receiptStore.createIndex('seller_id', 'sellerId');
      receiptStore.createIndex('sent_at', 'sentAt');
      receiptStore.createIndex('sync_status', 'syncStatus');
      receiptStore.createIndex('sync_status_timestamp', ['syncStatus', 'clientTimestamp']);
      receiptStore.createIndex('idempotency_key', 'idempotencyKey', { unique: true });
    }

    // Offline Operations Queue - Sync management
    if (!db.objectStoreNames.contains(STORES.OFFLINE_OPERATIONS)) {
      const queueStore = db.createObjectStore(STORES.OFFLINE_OPERATIONS, { 
        keyPath: 'id', 
        autoIncrement: true 
      });
      
      queueStore.createIndex('operation_type', 'operationType');
      queueStore.createIndex('status', 'status');
      queueStore.createIndex('status_next_retry', ['status', 'nextRetryAt']);
      queueStore.createIndex('idempotency_key', 'idempotencyKey', { unique: true });
      queueStore.createIndex('created_at', 'createdAt');
    } else if (oldVersion && oldVersion < 2 && transaction) {
      // Migrate v1 to v2: Fix index names in existing store
      const queueStore = transaction.objectStore(STORES.OFFLINE_OPERATIONS);
      
      // Remove obsolete indexes if they exist
      try {
        if (queueStore.indexNames.contains('sync_status')) {
          queueStore.deleteIndex('sync_status');
        }
        if (queueStore.indexNames.contains('sync_status_next_attempt')) {
          queueStore.deleteIndex('sync_status_next_attempt');
        }
      } catch (e) {
        // Indexes may not exist, continue
      }
      
      // Add corrected indexes
      if (!queueStore.indexNames.contains('status')) {
        queueStore.createIndex('status', 'status');
      }
      if (!queueStore.indexNames.contains('status_next_retry')) {
        queueStore.createIndex('status_next_retry', ['status', 'nextRetryAt']);
      }
    }

    // Customer Cache Store - Quick customer lookup
    if (!db.objectStoreNames.contains(STORES.CUSTOMERS)) {
      const customerStore = db.createObjectStore(STORES.CUSTOMERS, { 
        keyPath: 'id'
      });
      
      customerStore.createIndex('phone', 'phone', { unique: true });
      customerStore.createIndex('seller_id', 'sellerId');
    }
  }

  /**
   * Get database instance (ensures initialization)
   */
  private async getDB(): Promise<IDBDatabase> {
    if (!this.db) {
      await this.initialize();
    }
    return this.db!;
  }

  // ==================== POS SALES OPERATIONS ====================

  /**
   * Create a new POS sale (offline-first)
   */
  async createSale(sale: Omit<InsertPosSale, 'id' | 'createdAt'>): Promise<PosSale> {
    const db = await this.getDB();
    const now = new Date();
    
    const saleRecord: Omit<PosSale, 'id'> = {
      ...sale,
      saleNumber: this.generateSaleNumber(),
      receiptGenerated: false,
      updatedAt: now,
      createdAt: now,
      syncStatus: 'pending',
      clientTimestamp: now,
      idempotencyKey: sale.idempotencyKey || this.generateIdempotencyKey(),
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORES.POS_SALES], 'readwrite');
      const store = transaction.objectStore(STORES.POS_SALES);
      
      const request = store.add(saleRecord);
      
      request.onsuccess = () => {
        const result = { ...saleRecord, id: request.result as number };
        resolve(result);
      };
      
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Get all unsync'd sales for sync queue processing
   */
  async getUnsyncedSales(): Promise<PosSale[]> {
    const db = await this.getDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORES.POS_SALES], 'readonly');
      const store = transaction.objectStore(STORES.POS_SALES);
      const index = store.index('sync_status');
      
      const request = index.getAll('pending');
      
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Update sale sync status after successful upload
   */
  async updateSaleSyncStatus(id: number, status: 'synced' | 'failed'): Promise<void> {
    const db = await this.getDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORES.POS_SALES], 'readwrite');
      const store = transaction.objectStore(STORES.POS_SALES);
      
      const getRequest = store.get(id);
      
      getRequest.onsuccess = () => {
        const sale = getRequest.result;
        if (sale) {
          sale.syncStatus = status;
          sale.updatedAt = new Date();
          if (status === 'synced' && sale.syncedAt !== undefined) {
            sale.syncedAt = new Date();
          }
          const updateRequest = store.put(sale);
          updateRequest.onsuccess = () => resolve();
          updateRequest.onerror = () => reject(updateRequest.error);
        } else {
          reject(new Error('Sale not found'));
        }
      };
      
      getRequest.onerror = () => reject(getRequest.error);
    });
  }

  /**
   * Get sales by customer phone (for credit verification)
   */
  async getSalesByCustomerPhone(phone: string): Promise<PosSale[]> {
    const db = await this.getDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORES.POS_SALES], 'readonly');
      const store = transaction.objectStore(STORES.POS_SALES);
      const index = store.index('customer_phone');
      
      const request = index.getAll(phone);
      
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  // ==================== CREDIT LEDGER OPERATIONS ====================

  /**
   * Create credit ledger entry (offline-first)
   */
  async createCreditEntry(entry: Omit<InsertCreditLedger, 'createdAt'>): Promise<CreditLedger> {
    const db = await this.getDB();
    const now = new Date();
    
    const creditRecord: Omit<CreditLedger, 'id'> = {
      ...entry,
      createdAt: now,
      syncStatus: 'pending',
      clientTimestamp: now,
      idempotencyKey: entry.idempotencyKey || this.generateIdempotencyKey(),
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORES.CREDIT_LEDGER], 'readwrite');
      const store = transaction.objectStore(STORES.CREDIT_LEDGER);
      
      const request = store.add(creditRecord);
      
      request.onsuccess = () => {
        const result = { ...creditRecord, id: request.result as number };
        resolve(result);
      };
      
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Get credit entries for a specific buyer-seller pair
   */
  async getCreditEntriesByBuyer(buyerId: number, sellerId?: number): Promise<CreditLedger[]> {
    const db = await this.getDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORES.CREDIT_LEDGER], 'readonly');
      const store = transaction.objectStore(STORES.CREDIT_LEDGER);
      const index = store.index('buyer_id');
      
      const request = index.getAll(buyerId);
      
      request.onsuccess = () => {
        let results = request.result;
        
        // Filter by seller if specified
        if (sellerId) {
          results = results.filter(entry => entry.sellerId === sellerId);
        }
        
        resolve(results);
      };
      
      request.onerror = () => reject(request.error);
    });
  }

  // ==================== RECEIPT LOGS OPERATIONS ====================

  /**
   * Log receipt delivery attempt (offline-first)
   */
  async createReceiptLog(log: Omit<InsertReceiptLog, 'id' | 'sentAt'>): Promise<ReceiptLog> {
    const db = await this.getDB();
    const now = new Date();
    
    const logRecord: Omit<ReceiptLog, 'id'> = {
      ...log,
      clientId: log.clientId || this.getDeviceId(),
      sentAt: now,
      syncStatus: 'pending',
      clientTimestamp: now,
      idempotencyKey: log.idempotencyKey || this.generateIdempotencyKey(),
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORES.RECEIPT_LOGS], 'readwrite');
      const store = transaction.objectStore(STORES.RECEIPT_LOGS);
      
      const request = store.add(logRecord);
      
      request.onsuccess = () => {
        const result = { ...logRecord, id: request.result as number };
        resolve(result);
      };
      
      request.onerror = () => reject(request.error);
    });
  }

  // ==================== OFFLINE OPERATIONS QUEUE ====================

  /**
   * Add operation to sync queue
   */
  async queueOperation(operation: Omit<InsertOfflineOperation, 'id' | 'createdAt'>): Promise<OfflineOperation> {
    const db = await this.getDB();
    const now = new Date();
    
    const opRecord: Omit<OfflineOperation, 'id'> = {
      ...operation,
      createdAt: now,
      attempts: operation.attempts || 0,
      nextRetryAt: operation.nextRetryAt || now,
      status: 'pending',
      syncedAt: null,
      idempotencyKey: operation.idempotencyKey || this.generateIdempotencyKey(),
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORES.OFFLINE_OPERATIONS], 'readwrite');
      const store = transaction.objectStore(STORES.OFFLINE_OPERATIONS);
      
      const request = store.add(opRecord);
      
      request.onsuccess = () => {
        const result = { ...opRecord, id: request.result as number };
        console.log('📦 Queued operation for sync:', operation.operationType, result.id);
        
        // Register background sync for this operation
        this.registerBackgroundSync();
        
        resolve(result);
      };
      
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Register background sync when operations are queued
   */
  private registerBackgroundSync(): void {
    if ('serviceWorker' in navigator && 'sync' in window.ServiceWorkerRegistration.prototype) {
      navigator.serviceWorker.ready.then(registration => {
        if (registration.sync) {
          registration.sync.register('empawa-offline-sync').then(() => {
            console.log('🚀 Background sync registered for queued operation');
          }).catch(error => {
            console.error('❌ Failed to register background sync:', error);
          });
        }
      }).catch(error => {
        console.error('❌ Service worker not ready for background sync:', error);
      });
    } else {
      console.log('⚠️ Background sync not supported - using online event fallback');
    }
  }

  /**
   * Get operations ready for sync (pending + nextAttemptAt <= now)
   */
  async getOperationsReadyForSync(): Promise<OfflineOperation[]> {
    const db = await this.getDB();
    const now = new Date();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORES.OFFLINE_OPERATIONS], 'readonly');
      const store = transaction.objectStore(STORES.OFFLINE_OPERATIONS);
      
      // Use composite index for efficient query
      const range = IDBKeyRange.bound(['pending', new Date(0)], ['pending', now]);
      const request = store.index('status_next_retry').getAll(range);
      
      request.onsuccess = () => {
        resolve(request.result);
      };
      
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Update operation after sync attempt
   */
  async updateOperation(
    id: number, 
    status: 'synced' | 'failed', 
    error?: string,
    nextRetryAt?: Date
  ): Promise<void> {
    const db = await this.getDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORES.OFFLINE_OPERATIONS], 'readwrite');
      const store = transaction.objectStore(STORES.OFFLINE_OPERATIONS);
      
      const getRequest = store.get(id);
      
      getRequest.onsuccess = () => {
        const operation = getRequest.result;
        if (operation) {
          operation.status = status;
          if (status === 'synced') {
            operation.syncedAt = new Date();
            operation.lastError = null;
            operation.nextRetryAt = null;
          } else if (status === 'failed') {
            operation.attempts = (operation.attempts || 0) + 1;
            operation.lastError = error;
            if (nextRetryAt) {
              operation.nextRetryAt = nextRetryAt;
            }
          }
          
          const updateRequest = store.put(operation);
          updateRequest.onsuccess = () => resolve();
          updateRequest.onerror = () => reject(updateRequest.error);
        } else {
          reject(new Error('Operation not found'));
        }
      };
      
      getRequest.onerror = () => reject(getRequest.error);
    });
  }

  // ==================== CUSTOMER CACHE OPERATIONS ====================

  /**
   * Cache customer data for quick offline lookup
   */
  async cacheCustomer(customer: {
    id: number;
    phone: string;
    displayName: string;
    sellerId: number;
  }): Promise<void> {
    const db = await this.getDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORES.CUSTOMERS], 'readwrite');
      const store = transaction.objectStore(STORES.CUSTOMERS);
      
      const request = store.put(customer);
      
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Get cached customer by phone for instant lookup
   */
  async getCachedCustomerByPhone(phone: string): Promise<any | null> {
    const db = await this.getDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORES.CUSTOMERS], 'readonly');
      const store = transaction.objectStore(STORES.CUSTOMERS);
      const index = store.index('phone');
      
      const request = index.get(phone);
      
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  // ==================== UTILITY METHODS ====================

  /**
   * Generate unique idempotency key for operations
   */
  private generateIdempotencyKey(): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 9);
    const deviceId = this.getDeviceId();
    return `${deviceId}-${timestamp}-${random}`;
  }

  /**
   * Generate unique sale number for POS transactions
   */
  private generateSaleNumber(): string {
    const timestamp = Date.now();
    const deviceId = this.getDeviceId().slice(-4);
    return `EMP-${deviceId}-${timestamp}`;
  }

  /**
   * Get consistent device ID for this browser/device
   */
  private getDeviceId(): string {
    let deviceId = localStorage.getItem('empawa_device_id');
    if (!deviceId) {
      deviceId = Math.random().toString(36).substr(2, 12);
      localStorage.setItem('empawa_device_id', deviceId);
    }
    return deviceId;
  }

  /**
   * Get storage usage statistics
   */
  async getStorageStats(): Promise<{
    salesCount: number;
    creditCount: number;
    receiptCount: number;
    queueCount: number;
    pendingSyncCount: number;
  }> {
    const db = await this.getDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([
        STORES.POS_SALES, 
        STORES.CREDIT_LEDGER, 
        STORES.RECEIPT_LOGS, 
        STORES.OFFLINE_OPERATIONS
      ], 'readonly');
      
      const results = {
        salesCount: 0,
        creditCount: 0,
        receiptCount: 0,
        queueCount: 0,
        pendingSyncCount: 0,
      };
      
      let completedQueries = 0;
      const totalQueries = 5;
      
      const checkComplete = () => {
        completedQueries++;
        if (completedQueries === totalQueries) {
          resolve(results);
        }
      };
      
      // Count all records
      transaction.objectStore(STORES.POS_SALES).count().onsuccess = (e) => {
        results.salesCount = (e.target as IDBRequest).result;
        checkComplete();
      };
      
      transaction.objectStore(STORES.CREDIT_LEDGER).count().onsuccess = (e) => {
        results.creditCount = (e.target as IDBRequest).result;
        checkComplete();
      };
      
      transaction.objectStore(STORES.RECEIPT_LOGS).count().onsuccess = (e) => {
        results.receiptCount = (e.target as IDBRequest).result;
        checkComplete();
      };
      
      transaction.objectStore(STORES.OFFLINE_OPERATIONS).count().onsuccess = (e) => {
        results.queueCount = (e.target as IDBRequest).result;
        checkComplete();
      };
      
      // Count pending sync operations
      transaction.objectStore(STORES.OFFLINE_OPERATIONS)
        .index('status').count('pending').onsuccess = (e) => {
        results.pendingSyncCount = (e.target as IDBRequest).result;
        checkComplete();
      };
      
      transaction.onerror = () => reject(transaction.error);
    });
  }

  /**
   * Clear all data (for testing/reset)
   */
  async clearAllData(): Promise<void> {
    const db = await this.getDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([
        STORES.POS_SALES, 
        STORES.CREDIT_LEDGER, 
        STORES.RECEIPT_LOGS, 
        STORES.OFFLINE_OPERATIONS,
        STORES.CUSTOMERS
      ], 'readwrite');
      
      let cleared = 0;
      const totalStores = 5;
      
      const checkComplete = () => {
        cleared++;
        if (cleared === totalStores) {
          resolve();
        }
      };
      
      transaction.objectStore(STORES.POS_SALES).clear().onsuccess = checkComplete;
      transaction.objectStore(STORES.CREDIT_LEDGER).clear().onsuccess = checkComplete;
      transaction.objectStore(STORES.RECEIPT_LOGS).clear().onsuccess = checkComplete;
      transaction.objectStore(STORES.OFFLINE_OPERATIONS).clear().onsuccess = checkComplete;
      transaction.objectStore(STORES.CUSTOMERS).clear().onsuccess = checkComplete;
      
      transaction.onerror = () => reject(transaction.error);
    });
  }
}

// Singleton instance for global use
export const indexedDBEngine = new IndexedDBEngine();

// Auto-initialize on import
indexedDBEngine.initialize().catch(console.error);