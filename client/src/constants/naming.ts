/**
 * Empawa Platform Terminology
 * 
 * This file contains all official Empawa terms to be used consistently
 * across the platform. DO NOT reference external brand names.
 */

// Core Platform Terms
export const PLATFORM_TERMS = {
  // Main Platform
  PLATFORM_NAME: 'Empawa',
  PLATFORM_TAGLINE: 'Financial Operating System for Ghana',
  
  // User Interfaces
  STAND: 'Stand', // Seller storefront (not "shop" or external brand references)
  PRODUCT_FEED: 'Product Feed', // Main discovery interface
  DIRECT_MESSAGES: 'Direct Messages', // DM system
  
  // Price Intelligence
  PRICE_CHECK: 'Price Check',
  PRICE_ALERTS: 'Price Alerts', 
  MARKET_INTELLIGENCE: 'Market Intelligence',
  PRICE_HUB: 'Price Check Hub',
  
  // Financial Tools
  DIGITAL_SAFE: 'Digital Safe',
  CREDIT_LEDGER: 'Credit Ledger',
  CREDIT_PROFILE: 'Credit Profile',
  CREDIT_SCORE: 'Credit Score', // 0-100 scale
  LOAN_GATEWAY: 'Loan Gateway',
  
  // Gamification
  EMPAWA_COINS: 'Empawa Coins',
  BUYER_LEVELS: ['Bronze', 'Silver', 'Gold', 'Platinum'],
  
  // Logistics
  COMMUNITY_COURIER: 'Community Courier',
  DELIVERY_TRACKING: 'Delivery Tracking',
  
  // B2B Features
  SUPPLIER_DIRECT: 'Supplier Direct',
  BULK_ORDERING: 'Bulk Ordering',
  
  // Social Commerce
  CHANNELS: 'Channels', // Seller broadcast channels
  FOLLOWERS: 'Followers',
  SOCIAL_SELLING: 'Social Selling',
  
  // Payments
  MOBILE_MONEY: 'Mobile Money',
  CASH_ON_DELIVERY: 'Cash on Delivery',
  CREDIT_TERMS: 'Credit Terms',
  
  // System Features
  GHANA_CARD: 'Ghana Card',
  PHONE_VERIFICATION: 'Phone Verification',
  DIGITAL_ADDRESS: 'Digital Address'
} as const;

// User Role Terms
export const USER_ROLES = {
  BUYER: 'Buyer',
  SELLER: 'Seller', 
  COURIER: 'Courier',
  SUPPLIER: 'Supplier',
  PARTNER: 'Partner', // Financial institutions
  OPS: 'Operations'
} as const;

// Feature Categories
export const FEATURE_CATEGORIES = {
  SOCIAL_COMMERCE: 'Social Commerce',
  PRICE_INTELLIGENCE: 'Price Intelligence', 
  FINANCIAL_TOOLS: 'Financial Tools',
  LOGISTICS: 'Logistics & Delivery',
  GAMIFICATION: 'Rewards & Engagement',
  B2B_MARKETPLACE: 'B2B Marketplace'
} as const;

// Status Terms
export const STATUS_TERMS = {
  // Order statuses
  ORDER_PENDING: 'Pending',
  ORDER_PAID: 'Paid', 
  ORDER_SHIPPED: 'Shipped',
  ORDER_DELIVERED: 'Delivered',
  ORDER_CANCELLED: 'Cancelled',
  
  // Credit statuses
  CREDIT_OPEN: 'Open',
  CREDIT_PAID: 'Paid',
  CREDIT_OVERDUE: 'Overdue',
  
  // User verification
  VERIFICATION_PENDING: 'Pending Verification',
  VERIFICATION_VERIFIED: 'Verified',
  VERIFICATION_REJECTED: 'Rejected'
} as const;

// Navigation & UI Terms
export const UI_TERMS = {
  HOME: 'Home',
  SHOP: 'Shop',
  MESSAGES: 'Messages', 
  PROFILE: 'Profile',
  DASHBOARD: 'Dashboard',
  SETTINGS: 'Settings',
  NOTIFICATIONS: 'Notifications',
  SEARCH: 'Search',
  TRENDING: 'Trending',
  CATEGORIES: 'Categories'
} as const;

// Export all terms as a single object for easy import
export const EMPAWA_TERMS = {
  ...PLATFORM_TERMS,
  ...USER_ROLES,
  ...FEATURE_CATEGORIES,
  ...STATUS_TERMS,
  ...UI_TERMS
} as const;

// Banned external brand references (for CI checking)
export const BANNED_TERMS = [
  'whatsapp',
  'tiktok', 
  'instagram',
  'facebook',
  'twitter',
  'youtube',
  'linkedin',
  'snapchat',
  'telegram',
  'discord',
  'slack',
  'shopify',
  'amazon',
  'alibaba',
  'ebay',
  'etsy'
] as const;

// Helper function to get term safely
export function getTerm(category: keyof typeof EMPAWA_TERMS, key: string): string {
  const categoryTerms = EMPAWA_TERMS[category] as any;
  return categoryTerms?.[key] || key;
}

// Helper to check if text contains banned terms
export function containsBannedTerms(text: string): boolean {
  const lowerText = text.toLowerCase();
  return BANNED_TERMS.some(term => lowerText.includes(term));
}