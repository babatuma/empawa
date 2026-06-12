import React from 'react';
import { useSocialBundleStrategy } from './useSocialBundleStrategy';
import { useNetworkStatus } from './useNetworkStatus';

/**
 * Universal hook for making any component bundle-aware
 * Use this pattern for all future feature builds
 */
export function useDataAwareComponent() {
  const { bundleDetection, shouldCompress, isWhatsAppOptimal, getCurrentStrategy } = useSocialBundleStrategy();
  const networkStatus = useNetworkStatus();
  const strategy = getCurrentStrategy();

  // Core data awareness decisions
  const dataAware = {
    // Image handling
    shouldLoadImages: bundleDetection.bundleType !== 'whatsapp-only' || networkStatus.dataMode === 'full',
    imageQuality: shouldCompress ? 'compressed' : 'full',
    showVideoThumbnails: bundleDetection.bundleType === 'full-data',
    
    // Feature availability
    enableRichFeatures: strategy.route === 'full-app',
    enableMaps: bundleDetection.bundleType === 'full-data',
    enableRealTime: !isWhatsAppOptimal,
    
    // Content strategy
    prioritizeText: bundleDetection.bundleType === 'whatsapp-only',
    showPricesOnly: bundleDetection.estimatedDataLeft === 'critical',
    enableOfflineMode: networkStatus.dataMode === 'emergency',
    
    // Navigation hints
    suggestWhatsApp: isWhatsAppOptimal,
    showDataSavings: shouldCompress,
    bundleMessage: strategy.message
  };

  // Ghana-specific helpers
  const ghanaOptimizations = {
    // Pricing display
    showCediSavings: true,
    prioritizeMoMo: true,
    
    // Language/Culture
    useLocalUnits: true, // kg, litres, not lbs
    showLocationInCedi: true, // transport costs
    
    // Network awareness
    preloadCritical: networkStatus.connectionType === 'wifi',
    queueActions: networkStatus.dataMode === 'emergency'
  };

  // Component decision helpers
  const getComponentVariant = (feature: string) => {
    switch (feature) {
      case 'product-card':
        return dataAware.shouldLoadImages ? 'full' : 'text-only';
      case 'seller-profile':
        return dataAware.enableRichFeatures ? 'detailed' : 'compact';
      case 'price-display':
        return dataAware.showPricesOnly ? 'price-focus' : 'full-info';
      case 'navigation':
        return dataAware.suggestWhatsApp ? 'whatsapp-first' : 'app-first';
      default:
        return 'default';
    }
  };

  // Action routing helpers
  const getActionRoute = (action: string) => {
    if (action === 'purchase') return 'app'; // Always secure
    if (isWhatsAppOptimal && ['price-check', 'seller-contact'].includes(action)) return 'whatsapp';
    return 'app';
  };

  // Data usage tracking
  const trackFeatureUsage = (feature: string, dataUsed: number = 0) => {
    // Track for learning user patterns
    const usage = {
      feature,
      dataUsed,
      bundleType: bundleDetection.bundleType,
      timestamp: Date.now()
    };
    
    const existing = localStorage.getItem('empawa_feature_usage') || '[]';
    const usageHistory = JSON.parse(existing);
    usageHistory.push(usage);
    
    // Keep last 100 entries
    if (usageHistory.length > 100) {
      usageHistory.splice(0, usageHistory.length - 100);
    }
    
    localStorage.setItem('empawa_feature_usage', JSON.stringify(usageHistory));
  };

  return {
    dataAware,
    ghanaOptimizations,
    getComponentVariant,
    getActionRoute,
    trackFeatureUsage,
    
    // Quick access helpers
    isDataSaver: shouldCompress,
    isWhatsAppMode: isWhatsAppOptimal,
    isCriticalData: bundleDetection.estimatedDataLeft === 'critical',
    bundleType: bundleDetection.bundleType,
    networkMode: networkStatus.dataMode
  };
}

// Pre-built component variants for common patterns
export const DataAwareVariants = {
  ProductCard: {
    'full': { showImages: true, showVideo: true, showDetails: true },
    'text-only': { showImages: false, showVideo: false, showDetails: true },
    'compact': { showImages: true, showVideo: false, showDetails: false }
  },
  
  SellerProfile: {
    'detailed': { showAvatar: true, showStats: true, showProducts: true },
    'compact': { showAvatar: false, showStats: false, showProducts: true }
  },
  
  PriceDisplay: {
    'price-focus': { showPrice: true, showComparison: false, showHistory: false },
    'full-info': { showPrice: true, showComparison: true, showHistory: true }
  }
};

// Architecture pattern for new components
export interface DataAwareComponentProps {
  fallbackContent?: React.ReactNode;
  bundleOptimized?: boolean;
  trackUsage?: boolean;
  whatsAppFallback?: string; // URL for WhatsApp equivalent
}

/**
 * HOC wrapper for making existing components data-aware
 */
export function withDataAwareness<T extends object>(
  WrappedComponent: React.ComponentType<T>,
  options: {
    trackAsFeature?: string;
    fallbackComponent?: React.ComponentType<T>;
    whatsAppAlternative?: string;
  } = {}
) {
  return function DataAwareComponent(props: T & DataAwareComponentProps) {
    const { getComponentVariant, trackFeatureUsage, isWhatsAppMode } = useDataAwareComponent();
    
    // Track usage if requested
    if (options.trackAsFeature && props.trackUsage !== false) {
      trackFeatureUsage(options.trackAsFeature);
    }
    
    // Route to WhatsApp if optimal
    if (isWhatsAppMode && options.whatsAppAlternative) {
      window.location.href = options.whatsAppAlternative;
      return null;
    }
    
    // Use fallback component if needed
    if (options.fallbackComponent && !props.bundleOptimized) {
      const FallbackComponent = options.fallbackComponent;
      return React.createElement(FallbackComponent, props);
    }
    
    return React.createElement(WrappedComponent, props);
  };
}