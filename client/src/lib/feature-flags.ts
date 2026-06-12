/**
 * Feature Flag System for Empawa
 * 
 * Controls feature rollout and A/B testing capabilities
 */

export interface FeatureFlags {
  FF_PRICE_HOME: boolean;
  FF_ENHANCED_MESSAGING: boolean;
  FF_ADVANCED_ANALYTICS: boolean;
  FF_SUPPLIER_MARKETPLACE: boolean;
  FF_COURIER_DISPATCH: boolean;
  FF_PRICE_ALERTS: boolean;
  FF_SELLER_DISCOVERY: boolean;
  FF_PURCHASE_FLOW: boolean;
  FF_ANON_REWARDS: boolean;
  FF_ALERT_NOTIFICATIONS: boolean;
  FF_STAND_POLISH: boolean;
  FF_CONVERSION_ENFORCE: boolean;
  FF_BUYER_COMPARE3: boolean;
  // Sprint 4: MVP Launch Hardening flags
  FF_NOTIF_CENTER: boolean;
  FF_SMS_PROVIDER_LIVE: boolean;
  FF_MOMO_LIVE: boolean;
  FF_DISPUTES_MVP: boolean;
  FF_OPS_DASH: boolean;
  // Phase 1-2: Operations Console flags
  FF_OPS_CONSOLE: boolean;
  FF_AMBASSADOR_MODE: boolean;
  FF_MONEY_HUB_ADVANCED: boolean;
  
  // PHASE 4: QUICK SALE MODE - Cash App Style Interface
  FF_QUICK_SALE_MODE: boolean;
  FF_DETAILED_SALE_MODE: boolean;
  FF_INTERFACE_COMPLEXITY_TOGGLE: boolean;
  
  // FREEMIUM TIER SYSTEM - Gradual Feature Reveals
  FF_CUSTOMER_MEMORY_FEATURES: boolean;    // Basic tier
  FF_BUSINESS_INTELLIGENCE: boolean;       // Pro tier  
  FF_VIRAL_GROWTH_TOOLS: boolean;         // Premium tier
  FF_CREDIT_ASSESSMENT_VISIBLE: boolean;  // Future release
  FF_GRANULAR_ITEM_MANAGEMENT: boolean;   // Pro tier (our Phase 3 work)
  FF_VIRAL_INVITATION_SYSTEM: boolean;    // Premium tier (our Phase 4 work)
  
  // FEATURE RELEASE - ROLE-BASED UI SIMPLIFICATION
  FF_SIMPLIFIED_SELLER_UI: boolean;       // Show simplified seller experience (5 tabs: Dashboard, Sell, Who Owes Me, History, Settings)
  FF_DEBT_TRACKING: boolean;              // Show "Who Owes Me?" debt tracking tab
  FF_HIDE_SOCIAL_COMMERCE: boolean;       // Hide stories, channels, social features for sellers
  FF_HIDE_ADVANCED_ANALYTICS: boolean;    // Hide complex dashboards/analytics for sellers  
  FF_ENTERPRISE_FULL_ACCESS: boolean;     // Enterprises get full feature access
  FF_AMBASSADOR_TOOLS_ACCESS: boolean;    // Ambassador coordination tools remain available
  FF_AI_INVISIBLE_MODE: boolean;          // AI works behind scenes without chat interface
  FF_SIMPLE_NAVIGATION: boolean;          // Use bottom navigation with 5 core tabs
  
  // POS SYSTEM - PHASE 1: Foundation Infrastructure (Enhanced with Enterprise Controls)
  FF_POS_INTERFACE: boolean;              // Enable POS tablet interface for verified/premium sellers
  FF_TABLET_LAYOUT: boolean;              // Enable responsive tablet layouts (screen ≥768px)
  FF_PRODUCT_CATALOG: boolean;            // Basic product catalog for POS sellers
  ENABLE_POS_INTERFACE: boolean;          // Master POS enable/disable (instant override capability)
  ENABLE_TABLET_LAYOUT: boolean;          // Master tablet layout toggle (instant override capability)
  FF_MULTI_USER_ACCESS: boolean;          // Multiple users per seller account (family business)
  FF_LOCATION_SWITCHING: boolean;         // Sellers operating at multiple locations
  FF_CULTURAL_SETTINGS: boolean;          // Prayer times, cultural holidays, respectful notifications
  FF_VOICE_COMMANDS: boolean;             // Voice interface for low-literacy sellers
  FF_CREDIT_SALES: boolean;               // "Pay small-small" installment tracking
  FF_OFFLINE_SYNC: boolean;               // Offline transaction recording with sync
  
  // POS SYSTEM - PHASE 2: Food Service
  FF_FOOD_SERVICE_POS: boolean;           // Food seller menu management and digital ordering
  FF_DIRECT_BUYER_ORDERING: boolean;      // In-app ordering without QR scanning
  FF_ORDER_QUEUE_MANAGEMENT: boolean;     // Digital + walk-in order queue interface
  FF_MENU_BUILDER: boolean;               // Photo-based menu creation for food sellers
  
  // POS SYSTEM - PHASE 3: General Retail
  FF_RETAIL_POS: boolean;                 // General retail inventory and variants
  FF_PRODUCT_VARIANTS: boolean;           // Size, color variants for retail products
  FF_BULK_PRICING: boolean;               // Wholesale/bulk customer pricing tiers
  FF_INVENTORY_TRACKING: boolean;         // Optional stock level management
  
  // ADMIN EXPERIENCE - USER-FRIENDLY INTERFACE
  FF_SIMPLE_ADMIN_UI: boolean;            // Enable streamlined, task-focused admin interface (vs enterprise command center)
}

// Default feature flag values
const DEFAULT_FLAGS: FeatureFlags = {
  FF_PRICE_HOME: true, // Price Check Hub as home page (enabled by default)
  FF_ENHANCED_MESSAGING: false, // WebSocket messaging
  FF_ADVANCED_ANALYTICS: false, // Advanced business analytics
  FF_SUPPLIER_MARKETPLACE: false, // B2B supplier features
  FF_COURIER_DISPATCH: false, // Advanced logistics
  FF_PRICE_ALERTS: true, // Price alert creation and notifications (enabled for conversion layer)
  FF_SELLER_DISCOVERY: true, // Seller discovery from price data (enabled for conversion layer)
  FF_PURCHASE_FLOW: false, // Quick purchase from price check
  FF_ANON_REWARDS: true, // Anonymous coin rewards buffer (enabled for conversion layer)
  FF_ALERT_NOTIFICATIONS: true, // Push/SMS/in-app notification delivery
  FF_STAND_POLISH: true, // Enhanced seller stand pages with trust badges
  FF_CONVERSION_ENFORCE: true, // Inline OTP gates for all conversion actions
  FF_BUYER_COMPARE3: true, // Buyer comparison feature for sellers
  // Sprint 4: MVP Launch Hardening flags (MVP components ready)
  FF_NOTIF_CENTER: true, // In-app notification center UI
  FF_SMS_PROVIDER_LIVE: true, // Live SMS provider for OTP and alerts (requires live API keys)
  FF_MOMO_LIVE: false, // Live mobile money providers (requires live API keys)
  FF_DISPUTES_MVP: true, // Dispute filing and resolution system ✅ MVP READY
  FF_OPS_DASH: true, // Operations admin panel ✅ MVP READY
  // Phase 1-2: Operations Console flags
  FF_OPS_CONSOLE: true, // Full ops console with RBAC and audit logging ✅ PHASE 1-2 READY
  FF_AMBASSADOR_MODE: true, // Tablet-friendly ambassador onboarding flows ✅ PHASE 1-2 READY
  FF_MONEY_HUB_ADVANCED: false, // Advanced money features hidden for MVP (cash-only launch)
  
  // PHASE 4: QUICK SALE MODE - Cash App Style Interface
  FF_QUICK_SALE_MODE: true, // Enable simplified 10-second sale interface ✅ READY FOR LAUNCH
  FF_DETAILED_SALE_MODE: true, // Keep existing sophisticated interface available
  FF_INTERFACE_COMPLEXITY_TOGGLE: true, // Allow A/B testing between interfaces
  
  // FREEMIUM TIER SYSTEM - Gradual Feature Reveals  
  FF_CUSTOMER_MEMORY_FEATURES: false, // Basic tier ($3/month) - Customer contact lists, notes
  FF_BUSINESS_INTELLIGENCE: false, // Pro tier ($10/month) - Analytics, trends, comparisons
  FF_VIRAL_GROWTH_TOOLS: false, // Premium tier ($25/month) - Invitation system, growth tools
  FF_CREDIT_ASSESSMENT_VISIBLE: false, // Future release - Credit scoring UI (hidden for now)
  FF_GRANULAR_ITEM_MANAGEMENT: true, // Pro tier - Multi-item sales, detailed inventory (✅ PHASE 3 ENABLED)
  FF_VIRAL_INVITATION_SYSTEM: false, // Premium tier - Customer invitations, viral codes (our Phase 4 work)
  
  // FEATURE RELEASE - ROLE-BASED UI SIMPLIFICATION
  FF_SIMPLIFIED_SELLER_UI: true, // Show simplified seller experience (5 tabs: Dashboard, Sell Now, Who Owes Me, History, Settings)
  FF_DEBT_TRACKING: true, // Show "Who Owes Me?" debt tracking tab
  FF_HIDE_SOCIAL_COMMERCE: true, // Hide stories, channels, social features for sellers
  FF_HIDE_ADVANCED_ANALYTICS: true, // Hide complex dashboards/analytics for sellers  
  FF_ENTERPRISE_FULL_ACCESS: true, // Enterprises get full feature access - TESTING ENABLED
  FF_AMBASSADOR_TOOLS_ACCESS: true, // Ambassador coordination tools remain available
  FF_AI_INVISIBLE_MODE: true, // AI works behind scenes without chat interface
  FF_SIMPLE_NAVIGATION: true, // Use bottom navigation with 5 core tabs
  
  // POS SYSTEM - PHASE 1: Foundation Infrastructure (ENHANCED CHECKPOINT 1.1)
  FF_POS_INTERFACE: true, // ✅ TESTING COMPLETE: Flag restored - POS interface enabled
  FF_TABLET_LAYOUT: true, // Enable responsive tablet layouts - ✅ CHECKPOINT 1.2 COMPLETE
  FF_PRODUCT_CATALOG: true, // Basic product catalog - ✅ CHECKPOINT 1.3 COMPLETE
  ENABLE_POS_INTERFACE: true, // Master POS control (can instantly disable) - ✅ CHECKPOINT 1.1 ENHANCED
  ENABLE_TABLET_LAYOUT: true, // Master tablet control (can instantly disable) - ✅ CHECKPOINT 1.1 ENHANCED
  FF_MULTI_USER_ACCESS: true, // Multiple users per seller account - building in checkpoint 1.1
  FF_LOCATION_SWITCHING: false, // Multi-location sellers - building in checkpoint 1.3
  FF_CULTURAL_SETTINGS: false, // Cultural/religious features - building in checkpoint 1.2
  FF_VOICE_COMMANDS: false, // Voice interface - building in checkpoint 1.2
  FF_CREDIT_SALES: false, // Installment tracking - building in checkpoint 1.3
  FF_OFFLINE_SYNC: true, // Offline sync capability - building in checkpoint 1.3
  
  // POS SYSTEM - PHASE 2: Food Service - ✅ CHECKPOINT 2.2 ACTIVE  
  FF_FOOD_SERVICE_POS: true, // Food seller features - ✅ CHECKPOINT 2.1: Menu Management
  FF_DIRECT_BUYER_ORDERING: true, // In-app ordering - ✅ CHECKPOINT 2.2: Digital ordering flow
  FF_ORDER_QUEUE_MANAGEMENT: false, // Queue interface - Phase 2.3 only
  FF_MENU_BUILDER: true, // Menu creation - ✅ CHECKPOINT 2.1: Photo-based menu builder
  
  // POS SYSTEM - PHASE 3: General Retail (NOW ACTIVE!)
  FF_RETAIL_POS: true, // Retail features - ✅ PHASE 3 ENABLED
  FF_PRODUCT_VARIANTS: true, // Product variants - ✅ PHASE 3 ENABLED
  FF_BULK_PRICING: true, // Bulk pricing - ✅ PHASE 3 ENABLED  
  FF_INVENTORY_TRACKING: true, // Inventory tracking - ✅ PHASE 3 ENABLED
  
  // ADMIN EXPERIENCE - USER-FRIENDLY INTERFACE  
  FF_SIMPLE_ADMIN_UI: false, // Streamlined admin interface - ❌ TEMPORARILY DISABLED due to rendering issue
};

// Runtime feature flag getters
export function getFeatureFlags(): FeatureFlags {
  // In production, this would check environment variables, database, or external config
  return DEFAULT_FLAGS;
}

export function isFeatureEnabled(flag: keyof FeatureFlags): boolean {
  return getFeatureFlags()[flag];
}

// Specific feature flag getters
export function isPOSEnabled(): boolean {
  return isFeatureEnabled('FF_POS_INTERFACE') && isFeatureEnabled('ENABLE_POS_INTERFACE');
}

export function isTabletLayoutEnabled(): boolean {
  return isFeatureEnabled('FF_TABLET_LAYOUT') && isFeatureEnabled('ENABLE_TABLET_LAYOUT');
}

export function isFoodServiceEnabled(): boolean {
  return isFeatureEnabled('FF_FOOD_SERVICE_POS');
}

export function isMenuBuilderEnabled(): boolean {
  return isFeatureEnabled('FF_MENU_BUILDER');
}

export function isProductCatalogEnabled(): boolean {
  return isFeatureEnabled('FF_PRODUCT_CATALOG');
}

// Screen size detection
export function useScreenSize(): string {
  if (typeof window === 'undefined') return 'mobile';
  
  const width = window.innerWidth;
  if (width >= 1024) return 'desktop';
  if (width >= 768) return 'tablet';
  return 'mobile';
}

// Feature flag hook for React components
export function useFeatureFlag(flag: keyof FeatureFlags): boolean {
  return isFeatureEnabled(flag);
}

// Development/testing utilities
export function enableFeature(flag: keyof FeatureFlags): void {
  // In development, this would update the feature flag value
  console.log(`🚩 Feature flag ${flag} enabled`);
}

export function disableFeature(flag: keyof FeatureFlags): void {
  // In development, this would update the feature flag value
  console.log(`🚩 Feature flag ${flag} disabled`);
}

// Export feature flag constants for use in other files
export const FEATURE_FLAGS = DEFAULT_FLAGS;

// Additional utility functions that were referenced elsewhere
export function clearFeatureFlagOverrides(): void {
  // In development, this would clear any feature flag overrides
  console.log('🚩 Feature flag overrides cleared');
}

export function getAllFeatureFlags(): FeatureFlags {
  return getFeatureFlags();
}

export function setFeatureFlag(flag: keyof FeatureFlags, value: boolean): void {
  // In development, this would update the feature flag value
  console.log(`🚩 Feature flag ${flag} set to ${value}`);
}