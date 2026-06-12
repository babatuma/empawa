/**
 * V2 Unified Design System Feature Flags
 * 
 * Provides fail-proof feature gating for the comprehensive seller journey 
 * improvement rollout using sticky sessionStorage persistence
 */

import React from 'react';
import { ErrorBoundary } from '@/components/ErrorBoundary';

// V2 Feature Flag Keys
export type V2FeatureFlag = 
  | 'unified_design_v2'           // Master toggle for unified design system
  | 'seller_setup_v2'             // /seller/setup unified design
  | 'organization_setup_v2'       // /organization/setup unified design
  | 'unified_progress_system'     // Cross-route progress tracking
  | 'celebration_transitions'     // Route completion celebrations
  | 'contextual_promotions'       // Cross-selling between routes
  | 'information_architecture'    // Onboarding/Management/Collaboration clusters
  | 'ghana_mobile_optimization'   // Ghana mobile-first features
  | 'data_bundle_awareness'       // Progressive loading for data conservation

// SessionStorage keys for persistence
const V2_SESSION_KEYS = {
  UNIFIED_V2_ENABLED: 'empawa_unified_v2_enabled',
  V2_FLAGS_OVERRIDE: 'empawa_v2_flags_override',
  V2_KILL_SWITCH: 'empawa_v2_kill_switch'
} as const;

// Runtime kill switch for emergency rollback
let killSwitchActive = false;

/**
 * Initialize V2 flag system from URL parameters
 * Should be called on app startup
 */
export function initializeV2Flags(): void {
  try {
    // Check for URL parameter override
    const urlParams = new URLSearchParams(window.location.search);
    const v2Param = urlParams.get('v2');
    
    if (v2Param !== null) {
      const isEnabled = v2Param === '1' || v2Param === 'true';
      sessionStorage.setItem(V2_SESSION_KEYS.UNIFIED_V2_ENABLED, String(isEnabled));
      console.log(`🎯 V2 Unified Design ${isEnabled ? 'ENABLED' : 'DISABLED'} via URL parameter`);
    }
    
    // Check for kill switch
    const killSwitch = sessionStorage.getItem(V2_SESSION_KEYS.V2_KILL_SWITCH);
    if (killSwitch === 'true') {
      killSwitchActive = true;
      console.log('🚨 V2 Kill Switch ACTIVE - all V2 features disabled');
    }
  } catch (error) {
    console.warn('Failed to initialize V2 flags:', error);
  }
}

/**
 * Check if V2 unified design system is enabled
 * Default: TRUE (unified experience is now the standard seller experience)
 */
export function isV2Enabled(): boolean {
  if (killSwitchActive) return false;
  
  try {
    const stored = sessionStorage.getItem(V2_SESSION_KEYS.UNIFIED_V2_ENABLED);
    // Default to enabled (unified experience is standard)
    if (stored === null) return true;
    return stored === 'true';
  } catch (error) {
    console.warn('Failed to read V2 flag:', error);
    return true; // Fail safe to unified experience
  }
}

/**
 * Check if specific V2 feature is enabled
 * Default: Core features enabled by default
 */
export function isV2FeatureEnabled(feature: V2FeatureFlag): boolean {
  if (!isV2Enabled()) return false;
  if (killSwitchActive) return false;
  
  try {
    // Check for individual feature overrides
    const overrides = sessionStorage.getItem(V2_SESSION_KEYS.V2_FLAGS_OVERRIDE);
    if (overrides) {
      const parsedOverrides = JSON.parse(overrides);
      if (feature in parsedOverrides) {
        return parsedOverrides[feature];
      }
    }
    
    // Default enabled features (core unified experience)
    const defaultEnabledFeatures: V2FeatureFlag[] = [
      'unified_design_v2',
      'seller_setup_v2', 
      'organization_setup_v2',
      'unified_progress_system',
      'celebration_transitions',
      'ghana_mobile_optimization',
      'data_bundle_awareness'
    ];
    
    return defaultEnabledFeatures.includes(feature);
  } catch (error) {
    console.warn(`Failed to check V2 feature ${feature}:`, error);
    return true; // Fail safe to enabled for core features
  }
}

/**
 * Enable V2 unified design system
 */
export function enableV2(): void {
  try {
    sessionStorage.setItem(V2_SESSION_KEYS.UNIFIED_V2_ENABLED, 'true');
    console.log('✅ V2 Unified Design ENABLED');
  } catch (error) {
    console.warn('Failed to enable V2:', error);
  }
}

/**
 * Disable V2 unified design system
 */
export function disableV2(): void {
  try {
    sessionStorage.setItem(V2_SESSION_KEYS.UNIFIED_V2_ENABLED, 'false');
    console.log('❌ V2 Unified Design DISABLED');
  } catch (error) {
    console.warn('Failed to disable V2:', error);
  }
}

/**
 * Enable specific V2 feature
 */
export function enableV2Feature(feature: V2FeatureFlag): void {
  try {
    const overrides = JSON.parse(sessionStorage.getItem(V2_SESSION_KEYS.V2_FLAGS_OVERRIDE) || '{}');
    overrides[feature] = true;
    sessionStorage.setItem(V2_SESSION_KEYS.V2_FLAGS_OVERRIDE, JSON.stringify(overrides));
    console.log(`✅ V2 Feature ${feature} ENABLED`);
  } catch (error) {
    console.warn(`Failed to enable V2 feature ${feature}:`, error);
  }
}

/**
 * Disable specific V2 feature
 */
export function disableV2Feature(feature: V2FeatureFlag): void {
  try {
    const overrides = JSON.parse(sessionStorage.getItem(V2_SESSION_KEYS.V2_FLAGS_OVERRIDE) || '{}');
    overrides[feature] = false;
    sessionStorage.setItem(V2_SESSION_KEYS.V2_FLAGS_OVERRIDE, JSON.stringify(overrides));
    console.log(`❌ V2 Feature ${feature} DISABLED`);
  } catch (error) {
    console.warn(`Failed to disable V2 feature ${feature}:`, error);
  }
}

/**
 * Activate emergency kill switch - disables all V2 features immediately
 */
export function activateKillSwitch(): void {
  try {
    killSwitchActive = true;
    sessionStorage.setItem(V2_SESSION_KEYS.V2_KILL_SWITCH, 'true');
    console.log('🚨 V2 KILL SWITCH ACTIVATED - All V2 features disabled');
  } catch (error) {
    console.warn('Failed to activate kill switch:', error);
  }
}

/**
 * Deactivate emergency kill switch
 */
export function deactivateKillSwitch(): void {
  try {
    killSwitchActive = false;
    sessionStorage.removeItem(V2_SESSION_KEYS.V2_KILL_SWITCH);
    console.log('✅ V2 Kill switch deactivated');
  } catch (error) {
    console.warn('Failed to deactivate kill switch:', error);
  }
}

/**
 * Clear all V2 flags and return to default state
 */
export function resetV2Flags(): void {
  try {
    Object.values(V2_SESSION_KEYS).forEach(key => {
      sessionStorage.removeItem(key);
    });
    killSwitchActive = false;
    console.log('🔄 V2 flags reset to default state');
  } catch (error) {
    console.warn('Failed to reset V2 flags:', error);
  }
}

/**
 * Get current V2 system status for debugging
 */
export function getV2Status(): {
  isV2Enabled: boolean;
  killSwitchActive: boolean;
  enabledFeatures: V2FeatureFlag[];
  sessionData: Record<string, string | null>;
} {
  const enabledFeatures: V2FeatureFlag[] = [];
  const allFeatures: V2FeatureFlag[] = [
    'unified_design_v2',
    'seller_setup_v2',
    'organization_setup_v2',
    'unified_progress_system',
    'celebration_transitions',
    'contextual_promotions',
    'information_architecture'
  ];
  
  allFeatures.forEach(feature => {
    if (isV2FeatureEnabled(feature)) {
      enabledFeatures.push(feature);
    }
  });
  
  const sessionData: Record<string, string | null> = {};
  Object.values(V2_SESSION_KEYS).forEach(key => {
    try {
      sessionData[key] = sessionStorage.getItem(key);
    } catch (error) {
      sessionData[key] = null;
    }
  });
  
  return {
    isV2Enabled: isV2Enabled(),
    killSwitchActive,
    enabledFeatures,
    sessionData
  };
}

/**
 * Hook for React components to use V2 flags
 */
export function useV2Flag(feature?: V2FeatureFlag): boolean {
  if (feature) {
    return isV2FeatureEnabled(feature);
  }
  return isV2Enabled();
}

/**
 * Higher-order component for V2 feature gating with ErrorBoundary
 */
export function withV2Protection<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  fallbackComponent?: React.ComponentType<P>,
  feature?: V2FeatureFlag
) {
  return function V2ProtectedComponent(props: P) {
    const isEnabled = feature ? isV2FeatureEnabled(feature) : isV2Enabled();
    
    if (!isEnabled) {
      const FallbackComp = fallbackComponent;
      return FallbackComp ? React.createElement(FallbackComp, props) : null;
    }
    
    return React.createElement(
      ErrorBoundary,
      {
        fallback: React.createElement(
          'div',
          { className: "p-4 text-center" },
          React.createElement(
            'p',
            { className: "text-red-600 dark:text-red-400 mb-2" },
            'V2 Feature Error - Falling back to legacy'
          ),
          fallbackComponent && React.createElement(fallbackComponent, props)
        ),
        children: React.createElement(WrappedComponent, props)
      }
    );
  };
}

// Development utilities
export const V2_DEV_UTILS = {
  enable: enableV2,
  disable: disableV2,
  enableFeature: enableV2Feature,
  disableFeature: disableV2Feature,
  killSwitch: activateKillSwitch,
  revive: deactivateKillSwitch,
  reset: resetV2Flags,
  status: getV2Status
};

// Make dev utils available globally in development
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  (window as any).v2 = V2_DEV_UTILS;
  console.log('🛠️ V2 Dev Utils available as window.v2');
}