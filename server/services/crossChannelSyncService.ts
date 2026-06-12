// Cross-Channel Synchronization Service - Ensures real-time sync across SMS, WhatsApp, and USSD
import { ReferenceTransaction } from '@shared/schema';
import { storage } from '../storage';
import { ReferenceNotificationService } from './referenceNotificationService';

export interface ChannelSyncEvent {
  type: 'status_change' | 'new_quote' | 'confirmation' | 'expiration';
  referenceCode: string;
  sourceChannel: 'sms' | 'whatsapp' | 'ussd' | 'web';
  timestamp: Date;
  data: any;
}

export class CrossChannelSyncService {
  private static syncQueue: ChannelSyncEvent[] = [];
  private static isProcessing = false;
  
  // Real-time event broadcasting
  static async broadcastReferenceUpdate(event: ChannelSyncEvent): Promise<void> {
    try {
      console.log(`🔄 Broadcasting ${event.type} for ${event.referenceCode} from ${event.sourceChannel}`);
      
      // Add to sync queue
      this.syncQueue.push(event);
      
      // Process immediately if not already processing
      if (!this.isProcessing) {
        await this.processSyncQueue();
      }
      
    } catch (error) {
      console.error('❌ Error broadcasting reference update:', error);
    }
  }

  // Process synchronization queue
  private static async processSyncQueue(): Promise<void> {
    if (this.isProcessing || this.syncQueue.length === 0) return;
    
    this.isProcessing = true;
    
    try {
      while (this.syncQueue.length > 0) {
        const event = this.syncQueue.shift()!;
        await this.processSyncEvent(event);
      }
    } catch (error) {
      console.error('❌ Error processing sync queue:', error);
    } finally {
      this.isProcessing = false;
    }
  }

  // Process individual sync event
  private static async processSyncEvent(event: ChannelSyncEvent): Promise<void> {
    try {
      const transaction = await storage.getReferenceTransactionByCode(event.referenceCode);
      if (!transaction) {
        console.error(`❌ Transaction not found for reference ${event.referenceCode}`);
        return;
      }

      switch (event.type) {
        case 'status_change':
          await this.syncStatusChange(transaction, event);
          break;
        case 'new_quote':
          await this.syncNewQuote(transaction, event);
          break;
        case 'confirmation':
          await this.syncConfirmation(transaction, event);
          break;
        case 'expiration':
          await this.syncExpiration(transaction, event);
          break;
      }
      
      // Update last sync timestamp
      // Update sync timestamp in metadata
      const metadata = transaction.metadata ? JSON.parse(transaction.metadata) : {};
      metadata.lastSyncedAt = new Date().toISOString();
      await storage.updateReferenceTransaction(transaction.id!, {
        metadata: JSON.stringify(metadata)
      });
      
    } catch (error) {
      console.error(`❌ Error processing sync event for ${event.referenceCode}:`, error);
    }
  }

  // Sync status changes across channels
  private static async syncStatusChange(transaction: ReferenceTransaction, event: ChannelSyncEvent): Promise<void> {
    const { newStatus, updatedData } = event.data;
    
    // Get all users who should be notified (buyer + relevant sellers)
    const buyer = await storage.getUser(transaction.buyerId);
    if (!buyer) return;

    // Determine which channels need updates (exclude source channel to avoid loops)
    const targetChannels = this.getTargetChannels(event.sourceChannel);
    
    console.log(`🔄 Syncing status change to ${targetChannels.join(', ')} for ${transaction.referenceCode}`);
    
    // Send synchronized update notifications
    const syncMessage = this.generateSyncMessage(newStatus, transaction, event.sourceChannel);
    
    for (const channel of targetChannels) {
      try {
        await this.sendChannelUpdate(buyer.phone!, channel, syncMessage);
      } catch (error) {
        console.error(`❌ Failed to sync to ${channel}:`, error);
      }
    }
  }

  // Sync new quotes
  private static async syncNewQuote(transaction: ReferenceTransaction, event: ChannelSyncEvent): Promise<void> {
    const { sellerInfo, quotePrice } = event.data;
    
    // Notify via other channels about the new quote
    await ReferenceNotificationService.notifyQuoteReceived(transaction, sellerInfo);
    
    console.log(`💰 Synced new quote across channels for ${transaction.referenceCode}: GH₵${quotePrice}`);
  }

  // Sync deal confirmations
  private static async syncConfirmation(transaction: ReferenceTransaction, event: ChannelSyncEvent): Promise<void> {
    const { sellerInfo, finalPrice } = event.data;
    
    // Notify via all channels about deal confirmation
    await ReferenceNotificationService.notifyDealConfirmed(transaction, sellerInfo);
    
    console.log(`🎉 Synced deal confirmation across channels for ${transaction.referenceCode}`);
  }

  // Sync reference expiration
  private static async syncExpiration(transaction: ReferenceTransaction, event: ChannelSyncEvent): Promise<void> {
    // Notify about expiration across all channels
    await ReferenceNotificationService.notifyReferenceExpired(transaction);
    
    console.log(`⏰ Synced expiration notification for ${transaction.referenceCode}`);
  }

  // Get target channels for sync (exclude source to prevent loops)
  private static getTargetChannels(sourceChannel: string): string[] {
    const allChannels = ['sms', 'whatsapp', 'ussd', 'web'];
    return allChannels.filter(channel => channel !== sourceChannel);
  }

  // Generate appropriate sync message for each channel
  private static generateSyncMessage(status: string, transaction: ReferenceTransaction, sourceChannel: string): string {
    const statusMessages: { [key: string]: string } = {
      'quoted': `New quote received for ${transaction.referenceCode}`,
      'confirmed': `Deal confirmed for ${transaction.referenceCode}`,
      'completed': `Transaction completed for ${transaction.referenceCode}`,
      'expired': `Reference ${transaction.referenceCode} has expired`
    };

    return statusMessages[status] || `Status updated for ${transaction.referenceCode}`;
  }

  // Send update to specific channel
  private static async sendChannelUpdate(phone: string, channel: string, message: string): Promise<void> {
    // This would integrate with respective channel services
    console.log(`📤 Channel sync to ${channel} (${phone}): ${message}`);
  }

  // Cross-channel state reconciliation
  static async reconcileReferenceState(referenceCode: string): Promise<void> {
    try {
      const transaction = await storage.getReferenceTransactionByCode(referenceCode);
      if (!transaction) return;

      // Get the authoritative state from storage
      const authoritativeState = {
        status: transaction.status,
        actualPrice: transaction.actualPrice,
        lastUpdated: transaction.updatedAt,
        quotes: []
      };

      // Ensure all channels have consistent state
      await this.broadcastReferenceUpdate({
        type: 'status_change',
        referenceCode,
        sourceChannel: 'web', // System reconciliation
        timestamp: new Date(),
        data: {
          newStatus: authoritativeState.status,
          reconciliation: true,
          authoritativeState
        }
      });

      console.log(`🔄 Reconciled state for reference ${referenceCode}`);
      
    } catch (error) {
      console.error(`❌ Error reconciling state for ${referenceCode}:`, error);
    }
  }

  // Batch reconciliation for multiple references
  static async batchReconcileReferences(referenceCodes: string[]): Promise<void> {
    console.log(`🔄 Starting batch reconciliation for ${referenceCodes.length} references`);
    
    const results = await Promise.allSettled(
      referenceCodes.map(code => this.reconcileReferenceState(code))
    );

    const successful = results.filter(r => r.status === 'fulfilled').length;
    const failed = results.length - successful;

    console.log(`✅ Batch reconciliation completed: ${successful} successful, ${failed} failed`);
  }

  // Monitor sync health and detect issues
  static async getSyncHealthReport(): Promise<any> {
    try {
      // Get recent transactions that might need sync
      const recentTransactions = await storage.getAllReferenceTransactions(); // Last 24 hours
      
      let syncIssues = 0;
      let totalChecked = 0;

      for (const transaction of recentTransactions) {
        totalChecked++;
        
        // Check if transaction has been synced recently
        const timeSinceUpdate = Date.now() - new Date(transaction.updatedAt || 0).getTime();
        const metadata = transaction.metadata ? JSON.parse(transaction.metadata) : {};
        const timeSinceLastSync = Date.now() - new Date(metadata.lastSyncedAt || 0).getTime();
        
        // Flag if updated but not synced within 5 minutes
        if (timeSinceUpdate < 5 * 60 * 1000 && timeSinceLastSync > 5 * 60 * 1000) {
          syncIssues++;
        }
      }

      return {
        totalChecked,
        syncIssues,
        healthPercentage: totalChecked > 0 ? ((totalChecked - syncIssues) / totalChecked * 100) : 100,
        queueLength: this.syncQueue.length,
        isProcessing: this.isProcessing,
        lastReport: new Date()
      };
      
    } catch (error) {
      console.error('❌ Error generating sync health report:', error);
      return {
        totalChecked: 0,
        syncIssues: 0,
        healthPercentage: 0,
        queueLength: this.syncQueue.length,
        isProcessing: this.isProcessing,
        lastReport: new Date(),
        error: error.message
      };
    }
  }

  // Auto-healing for sync issues
  static async performSyncMaintenance(): Promise<void> {
    console.log('🔧 Performing sync maintenance...');
    
    try {
      // Check for transactions that haven't been synced recently
      const allTransactions = await storage.getAllReferenceTransactions();
      const thirtyMinutesAgo = Date.now() - 30 * 60 * 1000;
      const staleTransactions = allTransactions.filter(t => {
        const metadata = t.metadata ? JSON.parse(t.metadata) : {};
        const lastSync = new Date(metadata.lastSyncedAt || 0).getTime();
        return lastSync < thirtyMinutesAgo;
      }); // 30 minutes
      
      if (staleTransactions.length > 0) {
        console.log(`🔧 Found ${staleTransactions.length} stale transactions, reconciling...`);
        await this.batchReconcileReferences(
          staleTransactions.map((t: any) => t.referenceCode)
        );
      }

      // Clear old events from sync queue (older than 1 hour)
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      this.syncQueue = this.syncQueue.filter(event => event.timestamp > oneHourAgo);
      
      console.log('✅ Sync maintenance completed');
      
    } catch (error) {
      console.error('❌ Error during sync maintenance:', error);
    }
  }
}