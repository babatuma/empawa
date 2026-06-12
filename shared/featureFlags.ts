// Feature Flag Service for Phase 1 UX Delight
export interface FeatureFlags {
  // Core MVP Features (already active)
  FF_PRICE_HOME: boolean;
  FF_CONVERSION_ENFORCE: boolean;
  FF_ALERT_NOTIFICATIONS: boolean;
  FF_SMS_PROVIDER_LIVE: boolean;
  FF_STAND_POLISH: boolean;
  FF_OPS_CONSOLE: boolean;
  FF_AMBASSADOR_MODE: boolean;

  // Phase 1 UX Delight Features (NEW)
  // Buyer UX Enhancements
  FF_DAILY_NUDGE: boolean;           // Morning SMS/push notifications
  FF_BUYER_COMPARE3: boolean;        // 3-seller compare strip
  FF_SOCIAL_VALIDATION: boolean;     // Social proof banners
  FF_SAVINGS_VISUALIZER: boolean;    // Savings counter
  FF_NOTIF_CENTER: boolean;          // Notification center

  // Seller UX Enhancements
  FF_SELLER_COLOR_CUES: boolean;     // Red/yellow/green receivables
  FF_SELLER_SCORE_MINI: boolean;     // Mini trust score tracker
  FF_REWARD_TOASTS: boolean;         // Collection rewards
  FF_WEEKLY_RECAP: boolean;          // Weekly summary SMS

  // Ambassador/Ops Enhancements
  FF_AMBASSADOR_QUICKSTART: boolean; // Quick onboarding scripts
  FF_AMBASSADOR_METRICS: boolean;    // Metrics dashboard

  // Channels Social Commerce Core - Phase 2
  FF_CHANNELS_CORE: boolean;         // Channel creation + browsing
  FF_CHANNELS_FEED: boolean;         // Personalized Channel feed
  FF_CHANNELS_SHARING: boolean;      // Public share links + attribution
  FF_CHANNELS_GAMIFY: boolean;       // Coins/confetti for channel interactions

  // Payment & Launch Control
  FF_MOMO_LIVE: boolean;            // Mobile Money payments (launch with cash-only)

  // Post-Launch Features (DISABLED)
  FF_STORIES: boolean;
  FF_LIVE: boolean;
  FF_HASHTAGS: boolean;
  FF_SUPPLIERS: boolean;
  FF_PARTNER_APIS: boolean;
  FF_ADV_RECS: boolean;
  FF_COMMENTS_UI: boolean;
}

// Default feature flag values
const DEFAULT_FLAGS: FeatureFlags = {
  // Core MVP (ON)
  FF_PRICE_HOME: true,
  FF_CONVERSION_ENFORCE: true,
  FF_ALERT_NOTIFICATIONS: true,
  FF_SMS_PROVIDER_LIVE: true,
  FF_STAND_POLISH: true,
  FF_OPS_CONSOLE: true,
  FF_AMBASSADOR_MODE: true,

  // Phase 1 UX Delight (ON)
  FF_DAILY_NUDGE: true,
  FF_BUYER_COMPARE3: true,
  FF_SOCIAL_VALIDATION: true,
  FF_SAVINGS_VISUALIZER: true,
  FF_SELLER_COLOR_CUES: true,
  FF_SELLER_SCORE_MINI: true,
  FF_REWARD_TOASTS: true,
  FF_WEEKLY_RECAP: true,
  FF_AMBASSADOR_QUICKSTART: true,
  FF_AMBASSADOR_METRICS: true,
  FF_NOTIF_CENTER: true,

  // Channels Social Commerce (ON for Phase 2)
  FF_CHANNELS_CORE: true,
  FF_CHANNELS_FEED: true,
  FF_CHANNELS_SHARING: true,
  FF_CHANNELS_GAMIFY: true,

  // Payment & Launch Control
  FF_MOMO_LIVE: false,              // Launch cash-only

  // Post-Launch (OFF)
  FF_STORIES: false,
  FF_LIVE: false,
  FF_HASHTAGS: false,
  FF_SUPPLIERS: false,
  FF_PARTNER_APIS: false,
  FF_ADV_RECS: false,
  FF_COMMENTS_UI: false,
};

export function getFeatureFlags(): FeatureFlags {
  // In production, these would come from environment variables or a config service
  const flags = { ...DEFAULT_FLAGS };
  
  // Override with environment variables if available (server-side)
  if (typeof process !== 'undefined' && process.env) {
    Object.keys(flags).forEach(key => {
      const envValue = process.env[key as keyof FeatureFlags];
      if (envValue !== undefined) {
        flags[key as keyof FeatureFlags] = envValue === 'true' as any;
      }
    });
  }

  return flags;
}

export function isFeatureEnabled(flag: keyof FeatureFlags): boolean {
  const flags = getFeatureFlags();
  return flags[flag];
}