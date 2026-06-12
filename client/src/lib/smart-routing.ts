/**
 * Smart Routing Utilities for Empawa
 * 
 * Provides context-aware routing that adapts to seller types and business modes
 * to eliminate hardcoded routes and improve UX flow
 */

import { SellerPosMode } from '@/hooks/useSellerPosMode';

/**
 * Determines the optimal dashboard route based on seller type and detection confidence
 */
export function getSmartDashboardRoute(
  mode?: SellerPosMode | null, 
  confidence?: number
): string {
  // Always route to simple seller dashboard - no complex routing
  return '/seller';
}

/**
 * Gets appropriate POS route based on seller type
 */
export function getSmartPOSRoute(mode?: SellerPosMode | null): string {
  if (!mode) return '/pos';
  
  const config = {
    restaurant: '/pos/restaurant/orders',
    retail: '/pos/retail/sell', 
    wholesale: '/pos/wholesale/sell',
    mini_supermarket: '/pos/market/quick-sell'
  };
  
  return config[mode] || '/pos';
}

/**
 * Gets contextual back route for a given page
 */
export function getSmartBackRoute(
  currentPath: string,
  mode?: SellerPosMode | null,
  confidence?: number
): string {
  // If coming from POS system, go back to simple dashboard
  if (currentPath.startsWith('/pos')) {
    return '/seller';
  }
  
  // If in seller console, go back to simple dashboard  
  if (currentPath.startsWith('/seller/console')) {
    return '/seller';
  }
  
  // Default to simple dashboard
  return '/seller';
}

/**
 * Hook for getting smart routes with current context
 */
export function useSmartRouting() {
  const getContextualDashboard = (mode?: SellerPosMode | null, confidence?: number) => 
    getSmartDashboardRoute(mode, confidence);
    
  const getContextualPOS = (mode?: SellerPosMode | null) => 
    getSmartPOSRoute(mode);
    
  const getContextualBack = (currentPath: string, mode?: SellerPosMode | null, confidence?: number) =>
    getSmartBackRoute(currentPath, mode, confidence);
  
  return {
    getContextualDashboard,
    getContextualPOS, 
    getContextualBack
  };
}