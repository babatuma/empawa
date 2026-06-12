import { db } from './db';
import { momoPayments, systemEvents, type SelectMomoPayment, type InsertMomoPayment, type InsertSystemEvent } from '@shared/schema';
import { eq, and } from 'drizzle-orm';
import { notificationService } from './notificationService';
import { normalizeGhanaPhone, detectGhanaNetwork, generateStableHash, scrubPII } from '@shared/utils';

// Ghana Mobile Money Provider interfaces
interface MomoPaymentRequest {
  orderId: string;
  sellerId: number;
  buyerId?: number;
  amount: number;
  momoPhone: string;
  provider: 'mtn_momo' | 'vodafone_cash' | 'airteltigo_money' | 'bank_transfer';
  customerName: string;
  description: string;
}

interface MomoPaymentResponse {
  success: boolean;
  transactionId?: string;
  providerReference?: string;
  message: string;
  error?: string;
}

interface WebhookPayload {
  transactionId: string;
  status: 'completed' | 'failed';
  providerReference: string;
  failureReason?: string;
}

export class PaymentService {
  constructor() {
    // Using existing notification service
  }

  // Initiate Mobile Money payment
  async initiatePayment(request: MomoPaymentRequest): Promise<MomoPaymentResponse> {
    try {
      // Generate stable idempotency key (prevents duplicate payments on retry)
      const idempotencyKey = this.generateIdempotencyKey(
        request.orderId,
        request.amount,
        request.momoPhone,
        request.provider
      );
      
      // Check for existing payment with same idempotency key
      const existingPayment = await db.select()
        .from(momoPayments)
        .where(eq(momoPayments.idempotencyKey, idempotencyKey))
        .limit(1);
      
      if (existingPayment.length > 0) {
        return {
          success: existingPayment[0].status !== 'failed',
          transactionId: existingPayment[0].id,
          providerReference: existingPayment[0].providerReference,
          message: 'Payment already processed',
        };
      }
      
      // Create payment record
      const paymentData: InsertMomoPayment = {
        orderId: request.orderId,
        sellerId: request.sellerId,
        buyerId: request.buyerId,
        type: 'payment',
        amount: request.amount.toString(),
        paymentProvider: request.provider,
        momoPhone: normalizeGhanaPhone(request.momoPhone),
        momoNetwork: detectGhanaNetwork(request.momoPhone),
        idempotencyKey,
      };

      const [payment] = await db.insert(momoPayments).values(paymentData).returning();
      
      // Call appropriate provider
      let providerResponse: MomoPaymentResponse;
      if (request.provider === 'mtn_momo') {
        providerResponse = await this.initiateMtnMomoPayment(payment, request);
      } else if (request.provider === 'vodafone_cash') {
        providerResponse = await this.initiateVodafonePayment(payment, request);
      } else if (request.provider === 'airteltigo_money') {
        providerResponse = await this.initiateAirtelTigoPayment(payment, request);
      } else if (request.provider === 'bank_transfer') {
        providerResponse = await this.initiateBankTransferPayment(payment, request);
      } else {
        throw new Error(`Unsupported payment provider: ${request.provider}`);
      }
      
      // Update payment with provider response
      await db.update(momoPayments)
        .set({
          providerTransactionId: providerResponse.transactionId,
          providerReference: providerResponse.providerReference,
          status: providerResponse.success ? 'processing' : 'failed',
          failureReason: providerResponse.error,
          updatedAt: new Date(),
        })
        .where(eq(momoPayments.id, payment.id));

      // Emit payment initiated event
      await this.emitEvent({
        eventType: 'payment_initiated',
        entityType: 'payment',
        entityId: payment.id,
        sellerId: request.sellerId,
        buyerId: request.buyerId,
        orderId: request.orderId,
        transactionId: payment.id,
        eventData: {
          amount: request.amount,
          provider: request.provider,
          momoPhone: request.momoPhone,
          success: providerResponse.success,
        },
      });

      return {
        success: providerResponse.success,
        transactionId: payment.id,
        providerReference: providerResponse.providerReference,
        message: providerResponse.message,
        error: providerResponse.error,
      };

    } catch (error) {
      console.error('Payment initiation error:', error);
      return {
        success: false,
        message: 'Failed to initiate payment',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // Handle payment webhook (called by MoMo providers)
  async handleWebhook(payload: WebhookPayload, provider: 'mtn_momo' | 'vodafone_cash' | 'airteltigo_money' | 'bank_transfer', signature?: string): Promise<boolean> {
    try {
      // Verify webhook signature for security
      if (!this.verifyWebhookSignature(payload, provider, signature)) {
        console.error('Invalid webhook signature for provider:', provider);
        return false;
      }

      // Find payment by provider transaction ID with deduplication
      const [payment] = await db.select()
        .from(momoPayments)
        .where(
          and(
            eq(momoPayments.providerTransactionId, payload.transactionId),
            eq(momoPayments.paymentProvider, provider)
          )
        )
        .limit(1);

      if (!payment) {
        console.error('Payment not found for webhook:', payload.transactionId);
        return false;
      }

      // Prevent duplicate webhook processing
      if (payment.webhookVerified && payment.status === payload.status) {
        console.log('Webhook already processed for payment:', payment.id);
        return true;
      }

      // Update payment status
      await db.update(momoPayments)
        .set({
          status: payload.status,
          completedAt: payload.status === 'completed' ? new Date() : null,
          failureReason: payload.failureReason,
          webhookVerified: true,
          updatedAt: new Date(),
        })
        .where(eq(momoPayments.id, payment.id));

      // Update order status when payment is completed
      if (payload.status === 'completed' && payment.orderId) {
        await this.updateOrderStatus(payment.orderId, 'paid');
      }

      // Emit payment completed event
      await this.emitEvent({
        eventType: 'payment_completed',
        entityType: 'payment',
        entityId: payment.id,
        sellerId: payment.sellerId,
        buyerId: payment.buyerId,
        orderId: payment.orderId,
        transactionId: payment.id,
        eventData: {
          status: payload.status,
          amount: payment.amount,
          provider: payment.paymentProvider,
          providerReference: payload.providerReference,
        },
      });

      // Send SMS receipt if payment successful
      if (payload.status === 'completed') {
        // Send SMS receipt using existing SMS service
        try {
          const { smsService } = await import('./smsService');
          await smsService.sendSMS({
            to: payment.momoPhone!,
            message: `✅ PAYMENT RECEIPT\n\nOrder: ${payment.orderId}\nAmount: GHS ${payment.amount}\nMethod: ${payment.paymentProvider}\nStatus: COMPLETED\n\n📱 Empawa - Ghana Smart Shopping\nThank you!`
          });
        } catch (error) {
          console.error('Failed to send SMS receipt:', error);
        }
      }

      return true;
    } catch (error) {
      console.error('Webhook handling error:', error);
      return false;
    }
  }

  // MTN MoMo integration (SANDBOX mode)
  private async initiateMtnMomoPayment(
    payment: SelectMomoPayment,
    request: MomoPaymentRequest
  ): Promise<MomoPaymentResponse> {
    console.log('🏦 MTN MoMo Payment Request (SANDBOX):', scrubPII({
      orderId: request.orderId,
      amount: request.amount,
      phone: request.momoPhone,
    }));

    // In SANDBOX mode, simulate payment flow
    if (process.env.NODE_ENV === 'development') {
      // Simulate processing delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simulate 90% success rate
      const success = Math.random() > 0.1;
      
      if (success) {
        return {
          success: true,
          transactionId: `MTN_${Date.now()}`,
          providerReference: `REF_${payment.id.slice(-8)}`,
          message: `Payment request sent to ${request.momoPhone}. Customer will receive a prompt to approve.`,
        };
      } else {
        return {
          success: false,
          message: 'MTN MoMo payment failed',
          error: 'Insufficient balance or invalid phone number',
        };
      }
    }

    // Production MTN MoMo API integration would go here
    // const apiKey = process.env.MTN_MOMO_API_KEY;
    // const subscriptionKey = process.env.MTN_MOMO_SUBSCRIPTION_KEY;
    // const userId = process.env.MTN_MOMO_USER_ID;
    
    return {
      success: false,
      message: 'MTN MoMo not configured for production',
      error: 'Missing production API keys',
    };
  }

  // Vodafone Cash integration (SANDBOX mode)
  private async initiateVodafonePayment(
    payment: SelectMomoPayment,
    request: MomoPaymentRequest
  ): Promise<MomoPaymentResponse> {
    console.log('🏦 Vodafone Cash Payment Request (SANDBOX):', scrubPII({
      orderId: request.orderId,
      amount: request.amount,
      phone: request.momoPhone,
    }));

    // In SANDBOX mode, simulate payment flow
    if (process.env.NODE_ENV === 'development') {
      // Simulate processing delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Simulate 85% success rate
      const success = Math.random() > 0.15;
      
      if (success) {
        return {
          success: true,
          transactionId: `VOD_${Date.now()}`,
          providerReference: `VCASH_${payment.id.slice(-8)}`,
          message: `Vodafone Cash payment request sent to ${request.momoPhone}. Customer will receive SMS prompt.`,
        };
      } else {
        return {
          success: false,
          message: 'Vodafone Cash payment failed',
          error: 'Network timeout or invalid phone number',
        };
      }
    }

    // Production Vodafone Cash API integration would go here
    // const apiKey = process.env.VODAFONE_CASH_API_KEY;
    
    return {
      success: false,
      message: 'Vodafone Cash not configured for production',
      error: 'Missing production API keys',
    };
  }

  // AirtelTigo Money integration (SANDBOX mode)
  private async initiateAirtelTigoPayment(
    payment: SelectMomoPayment,
    request: MomoPaymentRequest
  ): Promise<MomoPaymentResponse> {
    console.log('🏦 AirtelTigo Money Payment Request (SANDBOX):', scrubPII({
      orderId: request.orderId,
      amount: request.amount,
      phone: request.momoPhone,
    }));

    // In SANDBOX mode, simulate payment flow
    if (process.env.NODE_ENV === 'development') {
      // Simulate processing delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simulate 80% success rate
      const success = Math.random() > 0.2;
      
      if (success) {
        return {
          success: true,
          transactionId: `ATIGO_${Date.now()}`,
          providerReference: `ATIGO_${payment.id.slice(-8)}`,
          message: `AirtelTigo Money payment request sent to ${request.momoPhone}. Customer will receive USSD prompt.`,
        };
      } else {
        return {
          success: false,
          message: 'AirtelTigo Money payment failed',
          error: 'Service temporarily unavailable or invalid phone number',
        };
      }
    }

    // Production AirtelTigo Money API integration would go here
    // const apiKey = process.env.AIRTELTIGO_API_KEY;
    
    return {
      success: false,
      message: 'AirtelTigo Money not configured for production',
      error: 'Missing production API keys',
    };
  }

  // Bank Transfer integration (SANDBOX mode)
  private async initiateBankTransferPayment(
    payment: SelectMomoPayment,
    request: MomoPaymentRequest
  ): Promise<MomoPaymentResponse> {
    console.log('🏦 Bank Transfer Payment Request (SANDBOX):', scrubPII({
      orderId: request.orderId,
      amount: request.amount,
      phone: request.momoPhone,
    }));

    // In SANDBOX mode, simulate payment flow
    if (process.env.NODE_ENV === 'development') {
      // Simulate processing delay
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Simulate 95% success rate for bank transfers
      const success = Math.random() > 0.05;
      
      if (success) {
        return {
          success: true,
          transactionId: `BANK_${Date.now()}`,
          providerReference: `BT_${payment.id.slice(-8)}`,
          message: `Bank transfer initiated for ${request.momoPhone}. Processing may take 1-3 business days.`,
        };
      } else {
        return {
          success: false,
          message: 'Bank transfer failed',
          error: 'Insufficient funds or invalid account details',
        };
      }
    }

    // Production Bank Transfer API integration would go here
    // const apiKey = process.env.BANK_TRANSFER_API_KEY;
    
    return {
      success: false,
      message: 'Bank Transfer not configured for production',
      error: 'Missing production API keys',
    };
  }

  // Get payment status
  async getPaymentStatus(transactionId: string): Promise<SelectMomoPayment | null> {
    try {
      const [payment] = await db.select()
        .from(momoPayments)
        .where(eq(momoPayments.id, transactionId))
        .limit(1);
      
      return payment || null;
    } catch (error) {
      console.error('Error fetching payment status:', error);
      return null;
    }
  }

  // Generate stable idempotency key (prevents duplicate payments on retry)
  private generateIdempotencyKey(orderId: string, amount: number, phone: string, provider: string): string {
    // Normalize phone to ensure consistent hashing regardless of input format
    const normalizedPhone = normalizeGhanaPhone(phone);
    const roundedAmount = Math.round(amount * 100); // Round to cents for consistency
    const data = `${orderId}_${roundedAmount}_${normalizedPhone}_${provider}`;
    return generateStableHash(data);
  }

  // Verify webhook signature for security
  private verifyWebhookSignature(payload: WebhookPayload, provider: 'mtn_momo' | 'vodafone_cash' | 'airteltigo_money' | 'bank_transfer', signature?: string): boolean {
    // In SANDBOX mode, allow unsigned webhooks for testing
    if (!signature && process.env.NODE_ENV === 'development') {
      return true;
    }

    if (!signature) {
      return false;
    }

    try {
      const crypto = require('node:crypto');
      let secretKey: string | undefined;
      if (provider === 'mtn_momo') {
        secretKey = process.env.MTN_MOMO_WEBHOOK_SECRET;
      } else if (provider === 'vodafone_cash') {
        secretKey = process.env.VODAFONE_WEBHOOK_SECRET;
      } else if (provider === 'airteltigo_money') {
        secretKey = process.env.AIRTELTIGO_WEBHOOK_SECRET;
      } else if (provider === 'bank_transfer') {
        secretKey = process.env.BANK_TRANSFER_WEBHOOK_SECRET;
      }
      
      if (!secretKey) {
        console.error(`Missing webhook secret for provider: ${provider}`);
        return false;
      }

      const expectedSignature = crypto
        .createHmac('sha256', secretKey)
        .update(JSON.stringify(payload))
        .digest('hex');

      return signature === expectedSignature;
    } catch (error) {
      console.error('Webhook signature verification failed:', error);
      return false;
    }
  }

  // Update order status when payment is completed
  private async updateOrderStatus(orderId: string, status: string): Promise<void> {
    try {
      const { queueOrders } = await import('@shared/schema');
      
      await db.update(queueOrders)
        .set({ 
          orderStatus: status,
          updatedAt: new Date().toISOString() 
        })
        .where(eq(queueOrders.id, orderId));

      console.log(`✅ Order ${orderId} status updated to: ${status}`);
    } catch (error) {
      console.error('Failed to update order status:', error);
    }
  }

  // Phone normalization now uses shared utilities from @shared/utils

  // Helper: Emit system event
  private async emitEvent(eventData: InsertSystemEvent): Promise<void> {
    try {
      await db.insert(systemEvents).values(eventData);
    } catch (error) {
      console.error('Error emitting event:', error);
    }
  }
}