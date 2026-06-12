/**
 * SyncManager - Orchestrates Offline-to-Online Synchronization
 * 
 * Handles Ghana's unreliable connectivity challenges:
 * - Auto-retry with exponential backoff
 * - Conflict resolution and deduplication
 * - Batch operations for efficiency  
 * - Network connectivity detection
 * - Priority-based sync queuing
 * 
 * Design: Resilient, vendor-friendly, works seamlessly in background
 */

import { indexedDBEngine } from './indexeddb-engine';
import { apiRequest } from '@/lib/queryClient';
import { PosSale, CreditLedger, ReceiptLog, OfflineOperation } from '@shared/schema';

// Sync Configuration for Ghana's Network Conditions
const SYNC_CONFIG = {
  // Retry settings for unreliable connectivity
  INITIAL_RETRY_DELAY: 1000,      // 1 second
  MAX_RETRY_DELAY: 30000,         // 30 seconds max
  MAX_RETRY_ATTEMPTS: 5,          // Give up after 5 attempts
  EXPONENTIAL_BASE: 2,            // Double delay each retry
  
  // Batch settings for efficiency  
  MAX_BATCH_SIZE: 10,             // Process 10 operations at once
  SYNC_INTERVAL: 5000,            // Check for sync every 5 seconds
  
  // Network detection
  CONNECTIVITY_CHECK_URL: '/api/health',
  CONNECTIVITY_TIMEOUT: 3000,     // 3 second timeout for connectivity check
} as const;

// Sync Status for UI feedback
export type SyncStatus = 'idle' | 'syncing' | 'success' | 'error' | 'offline';

// Sync Statistics for monitoring
export interface SyncStats {
  totalOperations: number;
  pendingOperations: number;
  successfulSyncs: number;
  failedSyncs: number;
  lastSyncAt: Date | null;
  currentStatus: SyncStatus;
  connectionStatus: 'online' | 'offline' | 'checking';
}

// Event listeners for sync updates
type SyncEventListener = (stats: SyncStats) => void;

/**
 * SyncManager - Core offline synchronization engine
 */
export class SyncManager {
  private syncTimer: NodeJS.Timeout | null = null;
  private isOnline: boolean = navigator.onLine;
  private currentStatus: SyncStatus = 'idle';
  private listeners: Set<SyncEventListener> = new Set();
  private isSyncing: boolean = false;
  
  // Statistics tracking
  private stats: SyncStats = {
    totalOperations: 0,
    pendingOperations: 0,
    successfulSyncs: 0,
    failedSyncs: 0,
    lastSyncAt: null,
    currentStatus: 'idle',
    connectionStatus: navigator.onLine ? 'online' : 'offline'
  };

  /**
   * Initialize the sync manager
   */
  async initialize(): Promise<void> {
    // Initialize IndexedDB engine
    await indexedDBEngine.initialize();
    
    // Set up network monitoring
    this.setupNetworkMonitoring();
    
    // Update initial statistics
    await this.updateStats();
    
    // Start automatic sync timer
    this.startAutoSync();
    
    console.log('🔄 SyncManager initialized for Ghana offline-first operations');
  }

  /**
   * Set up network connectivity monitoring
   */
  private setupNetworkMonitoring(): void {
    // Listen for browser network events  
    window.addEventListener('online', () => this.handleOnline());
    window.addEventListener('offline', () => this.handleOffline());
    
    // Initial connectivity check
    this.checkConnectivity();
  }

  /**
   * Handle coming back online
   */
  private async handleOnline(): Promise<void> {
    console.log('📡 Network: Coming back online, triggering sync...');
    this.isOnline = true;
    this.stats.connectionStatus = 'online';
    this.notifyListeners();
    
    // Trigger immediate sync when coming back online
    await this.syncNow();
  }

  /**
   * Handle going offline
   */
  private handleOffline(): void {
    console.log('📡 Network: Going offline, sync paused');
    this.isOnline = false;
    this.stats.connectionStatus = 'offline';
    this.setStatus('offline');
  }

  /**
   * Check actual connectivity with server
   */
  private async checkConnectivity(): Promise<boolean> {
    if (!navigator.onLine) {
      this.stats.connectionStatus = 'offline';
      this.isOnline = false;
      return false;
    }

    try {
      this.stats.connectionStatus = 'checking';
      this.notifyListeners();
      
      const response = await fetch(SYNC_CONFIG.CONNECTIVITY_CHECK_URL, {
        method: 'GET',
        cache: 'no-cache',
        signal: AbortSignal.timeout(SYNC_CONFIG.CONNECTIVITY_TIMEOUT)
      });
      
      const online = response.ok;
      this.isOnline = online;
      this.stats.connectionStatus = online ? 'online' : 'offline';
      
      return online;
    } catch (error) {
      console.log('📡 Connectivity check failed:', error);
      this.isOnline = false;
      this.stats.connectionStatus = 'offline';
      return false;
    } finally {
      this.notifyListeners();
    }
  }

  /**
   * Start automatic sync timer
   */
  private startAutoSync(): void {
    if (this.syncTimer) {
      clearInterval(this.syncTimer);
    }
    
    this.syncTimer = setInterval(async () => {
      if (this.isOnline && !this.isSyncing) {
        await this.syncNow();
      }
    }, SYNC_CONFIG.SYNC_INTERVAL);
  }

  /**
   * Stop automatic sync
   */
  stop(): void {
    if (this.syncTimer) {
      clearInterval(this.syncTimer);
      this.syncTimer = null;
    }
    
    // Store bound functions for proper cleanup
    window.removeEventListener('online', this.handleOnline);
    window.removeEventListener('offline', this.handleOffline);
  }

  // ==================== SYNC OPERATIONS ====================

  /**
   * Trigger immediate sync (called manually or when coming online)
   */
  async syncNow(): Promise<void> {
    if (this.isSyncing) {
      console.log('🔄 Sync already in progress, skipping...');
      return;
    }

    if (!this.isOnline) {
      console.log('🔄 Cannot sync while offline');
      this.setStatus('offline');
      return;
    }

    this.isSyncing = true;
    this.setStatus('syncing');

    try {
      console.log('🔄 Starting sync batch...');
      
      // Get operations ready for sync
      const operations = await indexedDBEngine.getOperationsReadyForSync();
      
      if (operations.length === 0) {
        console.log('🔄 No operations to sync');
        this.setStatus('success');
        return;
      }

      console.log(`🔄 Found ${operations.length} operations to sync`);
      
      // Process in batches for efficiency
      const batches = this.createBatches(operations, SYNC_CONFIG.MAX_BATCH_SIZE);
      let totalSuccessful = 0;
      let totalFailed = 0;

      for (const batch of batches) {
        const batchResults = await this.processBatch(batch);
        totalSuccessful += batchResults.successful;
        totalFailed += batchResults.failed;
      }

      console.log(`🔄 Sync completed: ${totalSuccessful} successful, ${totalFailed} failed`);
      
      this.stats.successfulSyncs += totalSuccessful;
      this.stats.failedSyncs += totalFailed;
      this.stats.lastSyncAt = new Date();
      
      this.setStatus(totalFailed > 0 ? 'error' : 'success');

    } catch (error) {
      console.error('🔄 Sync failed:', error);
      this.setStatus('error');
    } finally {
      this.isSyncing = false;
      await this.updateStats();
    }
  }

  /**
   * Create batches from operations for efficient processing
   */
  private createBatches<T>(items: T[], batchSize: number): T[][] {
    const batches: T[][] = [];
    for (let i = 0; i < items.length; i += batchSize) {
      batches.push(items.slice(i, i + batchSize));
    }
    return batches;
  }

  /**
   * Process a batch of sync operations
   */
  private async processBatch(operations: OfflineOperation[]): Promise<{ successful: number; failed: number }> {
    let successful = 0;
    let failed = 0;

    for (const operation of operations) {
      try {
        const success = await this.syncOperation(operation);
        if (success) {
          successful++;
        } else {
          failed++;
        }
      } catch (error) {
        console.error(`🔄 Failed to sync operation ${operation.id}:`, error);
        failed++;
      }
    }

    return { successful, failed };
  }

  /**
   * Sync a single operation with retry logic
   */
  private async syncOperation(operation: OfflineOperation): Promise<boolean> {
    try {
      let endpoint: string;
      let payload: any = operation.payload;

      // Determine endpoint based on operation type
      switch (operation.operationType) {
        case 'sale':
          endpoint = '/api/pos/sales';
          break;
        case 'credit_ledger':
          endpoint = '/api/credit/ledger';
          break;
        case 'receipt':
          endpoint = '/api/receipts/logs';
          break;
        case 'momo_pending':
          endpoint = '/api/mobile-money/sync';
          break;
        default:
          console.error(`🔄 Unknown operation type: ${operation.operationType}`);
          return false;
      }

      // Add idempotency key to payload for server deduplication
      payload.idempotencyKey = operation.idempotencyKey;

      // Attempt to sync with server (apiRequest throws on non-2xx)
      await apiRequest(endpoint, {
        method: 'POST',
        body: payload
      });

      // If we reach here, sync was successful
      await indexedDBEngine.updateOperation(operation.id, 'synced');
      console.log(`✅ Synced ${operation.operationType} operation ${operation.id}`);
      return true;

    } catch (error) {
      // Network or other error - schedule retry with incremented attempts
      const currentAttempts = (operation.attempts || 0) + 1;
      const nextRetryAt = this.calculateNextRetry(currentAttempts);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      await indexedDBEngine.updateOperation(
        operation.id, 
        'failed', 
        errorMessage,
        nextRetryAt
      );
      
      console.log(`❌ Sync error for operation ${operation.id}: ${errorMessage}, attempt ${currentAttempts}, will retry at ${nextRetryAt}`);
      return false;
    }
  }

  /**
   * Calculate next retry time with exponential backoff
   */
  private calculateNextRetry(attempts: number): Date {
    const delay = Math.min(
      SYNC_CONFIG.INITIAL_RETRY_DELAY * Math.pow(SYNC_CONFIG.EXPONENTIAL_BASE, attempts),
      SYNC_CONFIG.MAX_RETRY_DELAY
    );
    
    // Add jitter to prevent thundering herd
    const jitter = Math.random() * 0.3 * delay;
    
    return new Date(Date.now() + delay + jitter);
  }

  // ==================== MANUAL OPERATIONS ====================

  /**
   * Queue a POS sale for sync
   */
  async queueSale(sale: Omit<PosSale, 'id' | 'createdAt'>): Promise<PosSale> {
    // Store in IndexedDB
    const storedSale = await indexedDBEngine.createSale(sale);
    
    // Add to sync queue
    await indexedDBEngine.queueOperation({
      idempotencyKey: storedSale.idempotencyKey!,
      operationType: 'sale',
      clientId: this.getDeviceId(),
      payload: storedSale,
      userId: storedSale.sellerId,
      priority: 1
    });

    // Update stats and trigger sync if online
    await this.updateStats();
    if (this.isOnline) {
      this.syncNow(); // Don't await - let it run in background
    }

    return storedSale;
  }

  /**
   * Queue a credit ledger entry for sync
   */
  async queueCreditEntry(entry: Omit<CreditLedger, 'id' | 'createdAt'>): Promise<CreditLedger> {
    // Store in IndexedDB
    const storedEntry = await indexedDBEngine.createCreditEntry(entry);
    
    // Add to sync queue
    await indexedDBEngine.queueOperation({
      idempotencyKey: storedEntry.idempotencyKey!,
      operationType: 'credit_ledger',
      clientId: this.getDeviceId(),
      payload: storedEntry,
      userId: storedEntry.sellerId,
      priority: 2
    });

    await this.updateStats();
    if (this.isOnline) {
      this.syncNow();
    }

    return storedEntry;
  }

  /**
   * Queue a receipt log for sync
   */
  async queueReceiptLog(log: Omit<ReceiptLog, 'id' | 'sentAt'>): Promise<ReceiptLog> {
    // Store in IndexedDB
    const storedLog = await indexedDBEngine.createReceiptLog(log);
    
    // Add to sync queue
    await indexedDBEngine.queueOperation({
      idempotencyKey: storedLog.idempotencyKey!,
      operationType: 'receipt',
      clientId: this.getDeviceId(),
      payload: storedLog,
      userId: storedLog.sellerId,
      priority: 3
    });

    await this.updateStats();
    if (this.isOnline) {
      this.syncNow();
    }

    return storedLog;
  }

  // ==================== STATUS & STATISTICS ====================

  /**
   * Update sync statistics
   */
  private async updateStats(): Promise<void> {
    try {
      const storageStats = await indexedDBEngine.getStorageStats();
      
      this.stats.totalOperations = storageStats.queueCount;
      this.stats.pendingOperations = storageStats.pendingSyncCount;
      this.stats.currentStatus = this.currentStatus;
      
      this.notifyListeners();
    } catch (error) {
      console.error('Failed to update sync stats:', error);
    }
  }

  /**
   * Set current sync status
   */
  private setStatus(status: SyncStatus): void {
    this.currentStatus = status;
    this.stats.currentStatus = status;
    this.notifyListeners();
  }

  /**
   * Get current sync statistics
   */
  getStats(): SyncStats {
    return { ...this.stats };
  }

  /**
   * Check if there are pending operations
   */
  async hasPendingOperations(): Promise<boolean> {
    const stats = await indexedDBEngine.getStorageStats();
    return stats.pendingSyncCount > 0;
  }

  // ==================== EVENT LISTENERS ====================

  /**
   * Add listener for sync status updates
   */
  addListener(listener: SyncEventListener): void {
    this.listeners.add(listener);
  }

  /**
   * Remove sync status listener
   */
  removeListener(listener: SyncEventListener): void {
    this.listeners.delete(listener);
  }

  /**
   * Subscribe to sync status updates (React-friendly pattern)
   * Returns an unsubscribe function for cleanup
   */
  subscribe(listener: SyncEventListener): () => void {
    this.addListener(listener);
    // Immediately notify with current state
    listener(this.stats);
    
    // Return unsubscribe function
    return () => {
      this.removeListener(listener);
    };
  }

  /**
   * Notify all listeners of status changes
   */
  private notifyListeners(): void {
    this.listeners.forEach(listener => {
      try {
        listener(this.stats);
      } catch (error) {
        console.error('Sync listener error:', error);
      }
    });
  }

  // ==================== UTILITIES ====================

  /**
   * Get consistent device ID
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
   * Force retry all failed operations
   */
  async retryAllFailed(): Promise<void> {
    console.log('🔄 Manually retrying all failed operations...');
    
    // Reset failed operations to pending with immediate retry
    const operations = await indexedDBEngine.getOperationsReadyForSync();
    const failedOps = operations.filter(op => op.status === 'failed');
    
    for (const op of failedOps) {
      await indexedDBEngine.updateOperation(op.id, 'failed', undefined, new Date());
    }
    
    // Trigger immediate sync
    await this.syncNow();
  }

  /**
   * Clear all synced operations (cleanup)
   */
  async clearSyncedOperations(): Promise<void> {
    // This would need to be implemented in IndexedDB engine
    // For now, we keep all operations for audit trail
    console.log('🔄 Sync cleanup not implemented - keeping audit trail');
  }

  /**
   * Get connectivity status for UI
   */
  isConnected(): boolean {
    return this.isOnline;
  }

  /**
   * Manual connectivity check
   */
  async refreshConnectivity(): Promise<boolean> {
    return await this.checkConnectivity();
  }
}

// Singleton instance for global use
export const syncManager = new SyncManager();

// Auto-initialize on import
syncManager.initialize().catch(console.error);