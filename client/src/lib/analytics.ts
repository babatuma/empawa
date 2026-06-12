// Client-side analytics event tracking
import { apiRequest } from './queryClient';

// Analytics Event Types (must match server-side types)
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
  // Cart & Shopping
  | 'item_added_to_cart'
  | 'signup_nudge_clicked'
  // System
  | 'push_notification_sent'
  | 'dispute_filed';

interface AnalyticsEvent {
  eventType: AnalyticsEventType;
  payload?: Record<string, any>;
  anonRef?: string;
}

// Local storage key for anonymous reference
const ANON_REF_KEY = 'empawa_anon_ref';

// Client-side analytics service
class ClientAnalyticsService {
  private anonRef: string | null = null;

  constructor() {
    this.initAnonRef();
    this.initNetworkMonitoring();
  }

  // Initialize or get anonymous reference for tracking
  private initAnonRef(): string {
    if (this.anonRef) return this.anonRef;
    
    let anonRef = localStorage.getItem(ANON_REF_KEY);
    if (!anonRef) {
      anonRef = `anon_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem(ANON_REF_KEY, anonRef);
    }
    
    this.anonRef = anonRef;
    return anonRef;
  }

  // Get current anonymous reference
  getAnonRef(): string {
    return this.initAnonRef();
  }

  // Clear anonymous reference (e.g., on user login)
  clearAnonRef(): void {
    localStorage.removeItem(ANON_REF_KEY);
    this.anonRef = null;
  }

  // New track method (alias for logEvent for consistency)
  async track(
    eventType: AnalyticsEventType,
    payload: Record<string, any> = {}
  ): Promise<void> {
    return this.logEvent(eventType, payload);
  }

  // Enhanced event queue for offline support
  private eventQueue: AnalyticsEvent[] = [];
  private isOnline = navigator.onLine;
  private debugMode = import.meta.env.DEV || localStorage.getItem('empawa_analytics_debug') === 'true';

  // Log analytics event to backend with proper error handling and offline support
  async logEvent(
    eventType: AnalyticsEventType,
    payload: Record<string, any> = {}
  ): Promise<void> {
    const eventData: AnalyticsEvent = {
      eventType,
      payload,
      anonRef: this.getAnonRef()
    };

    // Add timestamp for better debugging and tracking
    const enrichedPayload = {
      ...payload,
      timestamp: new Date().toISOString(),
      user_agent: navigator.userAgent,
      page_url: window.location.href
    };

    const enrichedEvent = { ...eventData, payload: enrichedPayload };

    try {
      if (this.isOnline) {
        // Send immediately if online
        await apiRequest('/api/analytics/events', 'POST', enrichedEvent);
        
        // Also process any queued events
        await this.processEventQueue();
        
        if (this.debugMode) {
          console.log(`📊 Analytics Sent: ${eventType}`, enrichedPayload);
        }
        
        // Dispatch custom event for debugging/monitoring
        window.dispatchEvent(new CustomEvent('empawa:analytics', {
          detail: { eventType, payload: enrichedPayload, status: 'sent' }
        }));
      } else {
        // Queue for later if offline
        this.eventQueue.push(enrichedEvent);
        
        if (this.debugMode) {
          console.log(`📊 Analytics Queued: ${eventType} (offline)`, enrichedPayload);
        }
        
        window.dispatchEvent(new CustomEvent('empawa:analytics', {
          detail: { eventType, payload: enrichedPayload, status: 'queued' }
        }));
      }
    } catch (error) {
      // Add to queue on failure for retry
      this.eventQueue.push(enrichedEvent);
      
      if (this.debugMode) {
        console.warn(`📊 Analytics Failed, Queued: ${eventType}`, error);
      }
      
      window.dispatchEvent(new CustomEvent('empawa:analytics', {
        detail: { eventType, payload: enrichedPayload, status: 'failed' }
      }));
    }
  }

  // Process queued events when back online
  private async processEventQueue(): Promise<void> {
    if (!this.isOnline || this.eventQueue.length === 0) return;

    const events = [...this.eventQueue];
    this.eventQueue = [];

    for (const event of events) {
      try {
        await apiRequest('/api/analytics/events', 'POST', event);
        
        if (this.debugMode) {
          console.log(`📊 Analytics Queue Processed: ${event.eventType}`);
        }
      } catch (error) {
        // Re-queue failed events
        this.eventQueue.push(event);
        
        if (this.debugMode) {
          console.warn(`📊 Analytics Queue Failed: ${event.eventType}`, error);
        }
      }
    }
  }


  private initNetworkMonitoring(): void {
    // Monitor network status for queue processing
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.processEventQueue();
    });
    
    window.addEventListener('offline', () => {
      this.isOnline = false;
    });
  }

  // Enable/disable debug mode
  setDebugMode(enabled: boolean): void {
    this.debugMode = enabled;
    if (enabled) {
      localStorage.setItem('empawa_analytics_debug', 'true');
    } else {
      localStorage.removeItem('empawa_analytics_debug');
    }
  }

  // Get analytics debug info
  getDebugInfo(): object {
    return {
      isOnline: this.isOnline,
      queuedEvents: this.eventQueue.length,
      anonRef: this.anonRef,
      debugMode: this.debugMode
    };
  }

  // Convenient logging methods for common events
  async logPriceCheck(productSlug: string, city: string) {
    return this.logEvent('price_check_opened', { product_slug: productSlug, city });
  }

  async logPriceAlert(productSlug: string, city: string, targetPriceMinor: number) {
    return this.logEvent('price_alert_created', {
      product_slug: productSlug,
      city,
      target_price_minor: targetPriceMinor
    });
  }

  async logStandView(standHandle: string) {
    return this.logEvent('stand_viewed', { stand_handle: standHandle });
  }

  async logCoinsEarned(amount: number, source: string) {
    return this.logEvent('coins_earned', { amount, source });
  }

  async logAchievementUnlocked(achievementId: string, achievementName: string) {
    return this.logEvent('achievement_unlocked', { achievement_id: achievementId, achievement_name: achievementName });
  }

  async logStandFollow(standHandle: string) {
    return this.logEvent('stand_followed', { stand_handle: standHandle });
  }

  async logBuyNowCTA(productSlug: string, source: 'price_page' | 'stand') {
    return this.logEvent('buy_now_cta_clicked', {
      product_slug: productSlug,
      source
    });
  }


  async logSellerDiscovery(productSlug: string, filters: Record<string, any> = {}) {
    return this.logEvent('seller_discovery_opened', { product_slug: productSlug, filters });
  }

  async logStandMessageStarted(standHandle: string) {
    return this.logEvent('stand_message_started', { stand_handle: standHandle });
  }

  async logStandRated(standHandle: string, stars: number) {
    return this.logEvent('stand_rated', { stand_handle: standHandle, stars });
  }
}

// Singleton instance
export const analytics = new ClientAnalyticsService();

// Convenient helper function for global usage
export function logEvent(
  eventType: AnalyticsEventType,
  payload: Record<string, any> = {}
): Promise<void> {
  return analytics.logEvent(eventType, payload);
}