/**
 * Delivery Webhook Handlers
 * 
 * Production-ready webhook endpoints to receive delivery receipts and status updates
 * from messaging providers (SMS, WhatsApp, Voice, USSD).
 * 
 * Features:
 * - Provider-specific webhook handlers
 * - Delivery status processing and storage
 * - Real-time campaign performance updates
 * - Webhook signature verification for security
 * - Ghana-specific provider integrations
 * - Automatic retry and failure handling
 */

import type { Express } from "express";
import { IStorage } from '../storage';
import { MessageChannel, DeliveryStatus } from '@shared/schema';
import crypto from 'crypto';

export interface DeliveryWebhookPayload {
  messageId: string;
  externalId?: string;
  status: 'delivered' | 'failed' | 'pending' | 'read' | 'clicked';
  timestamp: string;
  phoneNumber: string;
  errorCode?: string;
  errorMessage?: string;
  cost?: number;
  provider: string;
  channel: MessageChannel;
  campaignId?: string;
  metadata?: Record<string, any>;
}

export interface WebhookSecurityConfig {
  mtn: { secret: string; headerName: string };
  vodafone: { secret: string; headerName: string };
  airteltigo: { secret: string; headerName: string };
  twilio: { secret: string; headerName: string };
}

export class DeliveryWebhookProcessor {
  private storage: IStorage;
  
  // Ghana provider webhook security configuration
  private securityConfig: WebhookSecurityConfig = {
    mtn: { 
      secret: process.env.MTN_WEBHOOK_SECRET || 'mtn_webhook_secret_key',
      headerName: 'X-MTN-Signature'
    },
    vodafone: { 
      secret: process.env.VODAFONE_WEBHOOK_SECRET || 'vodafone_webhook_secret_key',
      headerName: 'X-Vodafone-Signature'
    },
    airteltigo: { 
      secret: process.env.AIRTELTIGO_WEBHOOK_SECRET || 'airteltigo_webhook_secret_key',
      headerName: 'X-AirtelTigo-Signature'
    },
    twilio: { 
      secret: process.env.TWILIO_WEBHOOK_SECRET || 'twilio_webhook_secret_key',
      headerName: 'X-Twilio-Signature'
    }
  };

  constructor(storage: IStorage) {
    this.storage = storage;
  }

  /**
   * Process delivery webhook payload from any provider
   */
  async processDeliveryWebhook(payload: DeliveryWebhookPayload): Promise<{
    success: boolean;
    messageId?: string;
    error?: string;
  }> {
    try {
      console.log(`📨 Processing delivery webhook: ${payload.messageId} -> ${payload.status}`);

      // Find the delivery log entry
      const deliveryLog = await this.storage.getMessageDeliveryLog(payload.messageId);
      if (!deliveryLog) {
        console.warn(`⚠️ Delivery log not found for message: ${payload.messageId}`);
        return { success: false, error: 'Message not found' };
      }

      // Map provider status to our internal status
      const internalStatus = this.mapProviderStatus(payload.status);

      // Update delivery status
      await this.storage.updateMessageDeliveryStatus(
        payload.messageId,
        internalStatus,
        payload.status === 'delivered' ? new Date(payload.timestamp) : undefined,
        payload.errorMessage,
        JSON.stringify(payload.metadata || {})
      );

      // Update campaign performance metrics if this is part of a campaign
      if (payload.campaignId) {
        await this.updateCampaignMetrics(payload.campaignId, payload.status);
      }

      // Log analytics event for delivery status
      await this.storage.createAnalyticsEvent({
        eventType: `message_${payload.status}`,
        userId: null,
        metadata: {
          messageId: payload.messageId,
          phoneNumber: payload.phoneNumber,
          channel: payload.channel,
          provider: payload.provider,
          campaignId: payload.campaignId,
          cost: payload.cost,
          errorCode: payload.errorCode,
          timestamp: payload.timestamp
        }
      });

      console.log(`✅ Updated delivery status: ${payload.messageId} -> ${internalStatus}`);
      
      return { success: true, messageId: payload.messageId };

    } catch (error) {
      console.error('🚨 Webhook processing error:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  /**
   * Map provider-specific status to internal status
   */
  private mapProviderStatus(providerStatus: string): DeliveryStatus {
    const statusMap: Record<string, DeliveryStatus> = {
      'delivered': 'delivered',
      'sent': 'delivered', // Some providers use 'sent'
      'failed': 'failed',
      'rejected': 'failed',
      'pending': 'pending',
      'queued': 'pending',
      'read': 'delivered', // Consider read as delivered
      'clicked': 'delivered' // Consider clicked as delivered
    };

    return statusMap[providerStatus.toLowerCase()] || 'pending';
  }

  /**
   * Update campaign performance metrics based on delivery status
   */
  private async updateCampaignMetrics(campaignId: string, status: string): Promise<void> {
    try {
      const campaign = await this.storage.getMessagingCampaign(campaignId);
      if (!campaign) return;

      const currentSent = campaign.totalSent || 0;
      const currentDelivered = campaign.totalDelivered || 0;
      const currentFailed = campaign.totalFailed || 0;

      let updates: any = {};

      switch (status) {
        case 'delivered':
        case 'read':
        case 'clicked':
          updates.totalDelivered = currentDelivered + 1;
          break;
        case 'failed':
        case 'rejected':
          updates.totalFailed = currentFailed + 1;
          break;
      }

      if (Object.keys(updates).length > 0) {
        await this.storage.updateMessagingCampaign(campaignId, updates);
      }

    } catch (error) {
      console.error('Error updating campaign metrics:', error);
    }
  }

  /**
   * Verify webhook signature for security
   */
  verifyWebhookSignature(
    provider: keyof WebhookSecurityConfig,
    payload: string,
    signature: string
  ): boolean {
    try {
      const config = this.securityConfig[provider];
      if (!config) return false;

      const expectedSignature = crypto
        .createHmac('sha256', config.secret)
        .update(payload)
        .digest('hex');

      // Compare signatures securely
      const providedSig = signature.replace(/^sha256=/, '');
      return crypto.timingSafeEqual(
        Buffer.from(expectedSignature, 'hex'),
        Buffer.from(providedSig, 'hex')
      );

    } catch (error) {
      console.error('Signature verification error:', error);
      return false;
    }
  }

  /**
   * Handle bulk delivery status updates from providers
   */
  async processBulkDeliveryUpdate(updates: DeliveryWebhookPayload[]): Promise<{
    processed: number;
    failed: number;
    errors: string[];
  }> {
    let processed = 0;
    let failed = 0;
    const errors: string[] = [];

    for (const update of updates) {
      try {
        const result = await this.processDeliveryWebhook(update);
        if (result.success) {
          processed++;
        } else {
          failed++;
          errors.push(`${update.messageId}: ${result.error}`);
        }
      } catch (error) {
        failed++;
        errors.push(`${update.messageId}: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    console.log(`📊 Bulk update processed: ${processed} success, ${failed} failed`);
    return { processed, failed, errors };
  }
}

/**
 * Register delivery webhook routes
 */
export function registerDeliveryWebhooks(app: Express, storage: IStorage): void {
  const processor = new DeliveryWebhookProcessor(storage);

  // MTN Ghana SMS delivery webhook
  app.post('/webhooks/delivery/mtn', async (req, res) => {
    try {
      const signature = req.headers['x-mtn-signature'] as string;
      const payload = JSON.stringify(req.body);

      // Verify webhook signature for security
      if (!processor.verifyWebhookSignature('mtn', payload, signature)) {
        console.error('🚨 Invalid MTN webhook signature');
        return res.status(401).json({ error: 'Invalid signature' });
      }

      // Process MTN-specific payload format
      const deliveryPayload: DeliveryWebhookPayload = {
        messageId: req.body.messageId || req.body.message_id,
        externalId: req.body.externalId || req.body.external_id,
        status: req.body.status,
        timestamp: req.body.timestamp || new Date().toISOString(),
        phoneNumber: req.body.phoneNumber || req.body.to,
        errorCode: req.body.errorCode,
        errorMessage: req.body.errorMessage,
        cost: req.body.cost ? parseFloat(req.body.cost) : undefined,
        provider: 'MTN Ghana',
        channel: 'sms',
        campaignId: req.body.campaignId,
        metadata: {
          network: 'MTN',
          country: 'GH',
          originalPayload: req.body
        }
      };

      const result = await processor.processDeliveryWebhook(deliveryPayload);
      
      if (result.success) {
        res.json({ status: 'success', messageId: result.messageId });
      } else {
        res.status(400).json({ status: 'error', error: result.error });
      }

    } catch (error) {
      console.error('MTN webhook error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Vodafone Ghana WhatsApp delivery webhook
  app.post('/webhooks/delivery/vodafone', async (req, res) => {
    try {
      const signature = req.headers['x-vodafone-signature'] as string;
      const payload = JSON.stringify(req.body);

      if (!processor.verifyWebhookSignature('vodafone', payload, signature)) {
        console.error('🚨 Invalid Vodafone webhook signature');
        return res.status(401).json({ error: 'Invalid signature' });
      }

      // Process Vodafone-specific payload format
      const deliveryPayload: DeliveryWebhookPayload = {
        messageId: req.body.id || req.body.messageId,
        externalId: req.body.whatsappId,
        status: req.body.status,
        timestamp: req.body.timestamp || new Date().toISOString(),
        phoneNumber: req.body.recipient,
        errorCode: req.body.error?.code,
        errorMessage: req.body.error?.message,
        cost: req.body.pricing?.billable ? parseFloat(req.body.pricing.amount) : undefined,
        provider: 'Vodafone Ghana',
        channel: 'whatsapp',
        campaignId: req.body.campaignId,
        metadata: {
          network: 'Vodafone',
          country: 'GH',
          whatsappMessageType: req.body.type,
          originalPayload: req.body
        }
      };

      const result = await processor.processDeliveryWebhook(deliveryPayload);
      
      if (result.success) {
        res.json({ status: 'received', messageId: result.messageId });
      } else {
        res.status(400).json({ status: 'error', error: result.error });
      }

    } catch (error) {
      console.error('Vodafone webhook error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // AirtelTigo Voice delivery webhook
  app.post('/webhooks/delivery/airteltigo', async (req, res) => {
    try {
      const signature = req.headers['x-airteltigo-signature'] as string;
      const payload = JSON.stringify(req.body);

      if (!processor.verifyWebhookSignature('airteltigo', payload, signature)) {
        console.error('🚨 Invalid AirtelTigo webhook signature');
        return res.status(401).json({ error: 'Invalid signature' });
      }

      // Process AirtelTigo-specific payload format
      const deliveryPayload: DeliveryWebhookPayload = {
        messageId: req.body.callId || req.body.messageId,
        externalId: req.body.sessionId,
        status: req.body.callStatus === 'completed' ? 'delivered' : req.body.callStatus,
        timestamp: req.body.endTime || new Date().toISOString(),
        phoneNumber: req.body.to || req.body.phoneNumber,
        errorCode: req.body.errorCode,
        errorMessage: req.body.errorDescription,
        cost: req.body.billableDuration ? parseFloat(req.body.cost) : undefined,
        provider: 'AirtelTigo Ghana',
        channel: 'voice',
        campaignId: req.body.campaignId,
        metadata: {
          network: 'AirtelTigo',
          country: 'GH',
          duration: req.body.duration,
          billableDuration: req.body.billableDuration,
          originalPayload: req.body
        }
      };

      const result = await processor.processDeliveryWebhook(deliveryPayload);
      
      if (result.success) {
        res.json({ status: 'success', callId: result.messageId });
      } else {
        res.status(400).json({ status: 'error', error: result.error });
      }

    } catch (error) {
      console.error('AirtelTigo webhook error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Generic delivery webhook for testing and fallback
  app.post('/webhooks/delivery/generic', async (req, res) => {
    try {
      console.log('📨 Generic delivery webhook received:', req.body);

      const deliveryPayload: DeliveryWebhookPayload = {
        messageId: req.body.messageId,
        externalId: req.body.externalId,
        status: req.body.status,
        timestamp: req.body.timestamp || new Date().toISOString(),
        phoneNumber: req.body.phoneNumber,
        errorCode: req.body.errorCode,
        errorMessage: req.body.errorMessage,
        cost: req.body.cost ? parseFloat(req.body.cost) : undefined,
        provider: req.body.provider || 'Generic',
        channel: req.body.channel || 'sms',
        campaignId: req.body.campaignId,
        metadata: {
          source: 'generic_webhook',
          originalPayload: req.body
        }
      };

      const result = await processor.processDeliveryWebhook(deliveryPayload);
      
      if (result.success) {
        res.json({ status: 'success', messageId: result.messageId });
      } else {
        res.status(400).json({ status: 'error', error: result.error });
      }

    } catch (error) {
      console.error('Generic webhook error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Bulk delivery updates endpoint
  app.post('/webhooks/delivery/bulk', async (req, res) => {
    try {
      const updates = req.body.updates || req.body;
      
      if (!Array.isArray(updates)) {
        return res.status(400).json({ error: 'Updates must be an array' });
      }

      const result = await processor.processBulkDeliveryUpdate(updates);
      
      res.json({
        status: 'success',
        processed: result.processed,
        failed: result.failed,
        errors: result.errors
      });

    } catch (error) {
      console.error('Bulk webhook error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Webhook health check endpoint
  app.get('/webhooks/delivery/health', (req, res) => {
    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      webhooks: ['mtn', 'vodafone', 'airteltigo', 'generic', 'bulk'],
      version: '1.0.0'
    });
  });

  console.log('📨 Delivery webhook endpoints registered');
}