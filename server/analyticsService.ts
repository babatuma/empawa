import { storage } from './storage';

// Analytics Event Types - All snake_case as specified
export type AnalyticsEventType = 
  // Price Check Funnel
  | 'price_check_opened'
  | 'price_alert_created'
  | 'price_alert_triggered'
  | 'seller_discovery_opened'
  | 'buy_now_cta_clicked'
  // Seller Stand Funnel
  | 'stand_viewed'
  | 'stand_followed'
  | 'stand_rated'
  | 'stand_message_started'
  // Order & Money Flow
  | 'order_created'
  | 'order_paid'
  | 'autosave_incremented'
  // Gamification
  | 'coins_earned'
  | 'achievement_unlocked'
  | 'streak_extended'
  | 'anon_coins_claimed'
  // System
  | 'push_notification_sent'
  | 'dispute_filed';

// Feature flags that gate certain event types
const FEATURE_FLAG_EVENTS: Record<string, AnalyticsEventType[]> = {
  FF_ALERT_NOTIFICATIONS: ['price_alert_created', 'price_alert_triggered', 'push_notification_sent'],
  FF_STAND_POLISH: ['stand_viewed', 'stand_followed', 'stand_rated', 'stand_message_started'],
  FF_CONVERSION_ENFORCE: ['buy_now_cta_clicked'], // OTP-gated actions
};

// Analytics Service
export class AnalyticsService {
  // Core logging function - respects feature flags
  async logEvent(
    userId: number | null,
    eventType: AnalyticsEventType,
    payload: Record<string, any> = {},
    options: {
      anonRef?: string;
      sessionId?: string;
      userAgent?: string;
      ipAddress?: string;
    } = {}
  ): Promise<void> {
    try {
      // Check feature flags before logging
      if (!this.isEventAllowed(eventType)) {
        console.log(`📊 Event ${eventType} skipped - feature flag disabled`);
        return;
      }

      // Create analytics event
      const analyticsEvent = await storage.createAnalyticsEvent({
        event: eventType,
        userId,
        anonRef: options.anonRef,
        payload,
        sessionId: options.sessionId,
        userAgent: options.userAgent,
        ipAddress: options.ipAddress,
      });

      console.log(`📊 Analytics: ${eventType}`, payload);
      return analyticsEvent;
    } catch (error) {
      console.error(`❌ Failed to log analytics event ${eventType}:`, error);
    }
  }

  // Check if event type is allowed based on feature flags
  private isEventAllowed(eventType: AnalyticsEventType): boolean {
    for (const [flagName, eventTypes] of Object.entries(FEATURE_FLAG_EVENTS)) {
      if (eventTypes.includes(eventType)) {
        // Check if feature flag is enabled
        const flagValue = process.env[flagName];
        return flagValue === 'true' || flagValue === '1';
      }
    }
    // If no feature flag gates this event, it's allowed
    return true;
  }

  // Generate anonymous reference for tracking
  generateAnonRef(): string {
    return `anon_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Convenient logging methods for common events
  async logPriceCheck(userId: number | null, productSlug: string, city: string, anonRef?: string) {
    return this.logEvent(userId, 'price_check_opened', { product_slug: productSlug, city }, { anonRef });
  }

  async logPriceAlert(userId: number | null, productSlug: string, city: string, targetPriceMinor: number, anonRef?: string) {
    return this.logEvent(userId, 'price_alert_created', {
      product_slug: productSlug,
      city,
      target_price_minor: targetPriceMinor
    }, { anonRef });
  }

  async logStandView(userId: number | null, standHandle: string, anonRef?: string) {
    return this.logEvent(userId, 'stand_viewed', { stand_handle: standHandle }, { anonRef });
  }

  async logStandFollow(userId: number | null, standHandle: string) {
    return this.logEvent(userId, 'stand_followed', { stand_handle: standHandle });
  }

  async logOrderCreated(userId: number | null, orderId: number, productSlug: string, amountMinor: number, provider: string) {
    return this.logEvent(userId, 'order_created', {
      order_id: orderId,
      product_slug: productSlug,
      amount_minor: amountMinor,
      provider
    });
  }

  async logOrderPaid(userId: number | null, orderId: number, amountMinor: number, provider: string) {
    return this.logEvent(userId, 'order_paid', {
      order_id: orderId,
      amount_minor: amountMinor,
      provider
    });
  }

  async logAutosaveIncremented(userId: number | null, role: 'buyer' | 'seller', amountMinor: number) {
    return this.logEvent(userId, 'autosave_incremented', {
      role,
      amount_minor: amountMinor
    });
  }

  async logCoinsEarned(userId: number | null, action: string, amount: number, anonRef?: string) {
    return this.logEvent(userId, 'coins_earned', { action, amount }, { anonRef });
  }

  async logAchievementUnlocked(userId: number | null, type: string, name: string) {
    return this.logEvent(userId, 'achievement_unlocked', { type, name });
  }

  async logBuyNowCTA(userId: number | null, productSlug: string, source: 'price_page' | 'stand', anonRef?: string) {
    return this.logEvent(userId, 'buy_now_cta_clicked', {
      product_slug: productSlug,
      source
    }, { anonRef });
  }
}

// Singleton instance
export const analytics = new AnalyticsService();

// Convenient helper function for global usage
export async function logEvent(
  userId: number | null,
  eventType: AnalyticsEventType,
  payload: Record<string, any> = {},
  options: {
    anonRef?: string;
    sessionId?: string;
    userAgent?: string;
    ipAddress?: string;
  } = {}
): Promise<void> {
  return analytics.logEvent(userId, eventType, payload, options);
}