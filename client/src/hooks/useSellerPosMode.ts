/**
 * Seller POS Mode Hook - Intelligent UI Adaptation
 * 
 * Bridges intelligent seller detection with UI rendering by:
 * - Fetching business type detection results
 * - Computing optimal POS interface mode
 * - Handling user overrides and configuration changes
 * - Providing loading and error states
 */

import { useState, useEffect, useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';

export type SellerPosMode = 'restaurant' | 'retail' | 'wholesale' | 'mini_supermarket';

export interface BusinessTypeDetection {
  sellerId: number;
  detectedType: string;
  confidence: number;
  reasoning: string[];
  businessCharacteristics: {
    scale: 'micro' | 'small' | 'medium';
    formality: 'informal' | 'semi-formal' | 'formal';
    complexity: 'simple' | 'moderate' | 'complex';
    techSavviness: 'traditional' | 'comfortable' | 'power';
    customerBase: 'local' | 'regional' | 'mixed';
  };
  recommendedFeatures: string[];
  optimalConfiguration: {
    posMode: 'simple' | 'standard' | 'advanced';
    inventoryLevel: 'basic' | 'intermediate' | 'comprehensive';
    analyticsDepth: 'essential' | 'detailed' | 'advanced';
    supportLevel: 'self-service' | 'guided' | 'full-support';
  };
  lastDetectionAt: string;
  accuracyScore: number;
}

export interface AdaptiveConfiguration {
  id: string;
  sellerId: number;
  currentDetection: BusinessTypeDetection;
  userOverrides: {
    posMode?: SellerPosMode;
    inventoryLevel?: string;
    featurePreferences?: string[];
  };
  adaptationHistory: {
    timestamp: string;
    fromType: string;
    toType: string;
    trigger: string;
    confidence: number;
  }[];
}

export interface SellerPosModeResult {
  mode: SellerPosMode;
  confidence: number;
  isLoading: boolean;
  isError: boolean;
  detection: BusinessTypeDetection | null;
  configuration: AdaptiveConfiguration | null;
  source: 'user_override' | 'adaptive_config' | 'detection' | 'fallback';
  lastUpdated: Date | null;
  refreshDetection: () => Promise<void>;
  overrideMode: (mode: SellerPosMode) => void;
  clearOverride: () => void;
}

/**
 * Maps detected business types to UI modes
 */
function mapBusinessTypeToMode(detectedType: string): SellerPosMode {
  const typeMapping: Record<string, SellerPosMode> = {
    'restaurant': 'restaurant',
    'food_vendor': 'restaurant', 
    'food_stall': 'restaurant',
    'chop_bar': 'restaurant',
    'market_vendor': 'retail',
    'retail_shop': 'retail',
    'general_store': 'mini_supermarket',
    'mini_mart': 'mini_supermarket',
    'supermarket': 'mini_supermarket',
    'wholesale': 'wholesale',
    'distributor': 'wholesale',
    'supplier': 'wholesale'
  };

  return typeMapping[detectedType.toLowerCase()] || 'retail'; // fallback to retail
}

/**
 * Determines POS mode based on priority: user override → adaptive config → detection → fallback
 */
function computePosMode(
  detection: BusinessTypeDetection | null,
  configuration: AdaptiveConfiguration | null
): { mode: SellerPosMode; source: 'user_override' | 'adaptive_config' | 'detection' | 'fallback' } {
  
  // Priority 1: User Override
  if (configuration?.userOverrides?.posMode) {
    return { 
      mode: configuration.userOverrides.posMode, 
      source: 'user_override' 
    };
  }

  // Priority 2: Adaptive Configuration (if high confidence)
  if (configuration?.currentDetection && configuration.currentDetection.confidence >= 75) {
    const adaptiveMode = mapBusinessTypeToMode(configuration.currentDetection.detectedType);
    return { 
      mode: adaptiveMode, 
      source: 'adaptive_config' 
    };
  }

  // Priority 3: Direct Detection
  if (detection && detection.confidence >= 60) {
    const detectedMode = mapBusinessTypeToMode(detection.detectedType);
    return { 
      mode: detectedMode, 
      source: 'detection' 
    };
  }

  // Priority 4: Fallback (default to retail - most common in Ghana)
  return { 
    mode: 'retail', 
    source: 'fallback' 
  };
}

/**
 * Hook for managing seller POS mode based on intelligent detection
 */
export function useSellerPosMode(sellerId: number): SellerPosModeResult {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  // Local state for user overrides (stored in localStorage)
  const [userModeOverride, setUserModeOverride] = useState<SellerPosMode | null>(() => {
    if (typeof window === 'undefined') return null;
    const stored = localStorage.getItem(`seller_pos_mode_override_${sellerId}`);
    return stored as SellerPosMode | null;
  });

  // Fetch business type detection
  const { 
    data: detection, 
    isLoading: detectionLoading, 
    isError: detectionError,
    refetch: refetchDetection 
  } = useQuery<BusinessTypeDetection>({
    queryKey: ['/api/intelligent-detection/business-type', sellerId],
    queryFn: async () => {
      const response = await fetch(`/api/intelligent-detection/business-type/${sellerId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('sessionId') || ''}`,
        },
      });
      if (!response.ok) {
        // If detection hasn't been run yet, that's not an error
        if (response.status === 404) {
          return null;
        }
        throw new Error('Failed to fetch business type detection');
      }
      return response.json();
    },
    enabled: !!sellerId && !!user,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
  });

  // Fetch adaptive configuration
  const { 
    data: configuration, 
    isLoading: configLoading, 
    isError: configError 
  } = useQuery<AdaptiveConfiguration>({
    queryKey: ['/api/intelligent-detection/configuration', sellerId],
    queryFn: async () => {
      const response = await fetch(`/api/intelligent-detection/configuration/${sellerId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('sessionId') || ''}`,
        },
      });
      if (!response.ok) {
        if (response.status === 404) {
          return null;
        }
        throw new Error('Failed to fetch configuration');
      }
      return response.json();
    },
    enabled: !!sellerId && !!user,
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 15 * 60 * 1000, // 15 minutes
  });

  // Compute the final mode with override priority
  const computedResult = computePosMode(detection || null, configuration || null);
  const finalMode = userModeOverride || computedResult.mode;
  const finalSource = userModeOverride ? 'user_override' : computedResult.source;

  // Override mode (stores locally and invalidates queries)
  const overrideMode = useCallback((mode: SellerPosMode) => {
    setUserModeOverride(mode);
    localStorage.setItem(`seller_pos_mode_override_${sellerId}`, mode);
    
    // Trigger configuration update on server
    fetch(`/api/intelligent-detection/configure`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('sessionId') || ''}`,
      },
      body: JSON.stringify({
        sellerId,
        userOverrides: { posMode: mode }
      })
    }).catch(console.warn); // Silent fail for now
    
  }, [sellerId]);

  // Clear override
  const clearOverride = useCallback(() => {
    setUserModeOverride(null);
    localStorage.removeItem(`seller_pos_mode_override_${sellerId}`);
    
    // Update server to remove override
    fetch(`/api/intelligent-detection/configure`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('sessionId') || ''}`,
      },
      body: JSON.stringify({
        sellerId,
        userOverrides: { posMode: null }
      })
    }).catch(console.warn);
    
  }, [sellerId]);

  // Refresh detection (force recalculation)
  const refreshDetection = useCallback(async () => {
    try {
      const response = await fetch(`/api/intelligent-detection/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('sessionId') || ''}`,
        },
        body: JSON.stringify({
          sellerId,
          forceRecalculation: true
        })
      });

      if (response.ok) {
        // Invalidate relevant queries to refresh data
        queryClient.invalidateQueries({ 
          queryKey: ['/api/intelligent-detection/business-type'] 
        });
        queryClient.invalidateQueries({ 
          queryKey: ['/api/intelligent-detection/configuration'] 
        });
      }
    } catch (error) {
      console.error('Failed to refresh detection:', error);
      throw error;
    }
  }, [sellerId, queryClient]);

  const isLoading = detectionLoading || configLoading;
  const isError = detectionError || configError;
  const confidence = detection?.confidence || 0;
  const lastUpdated = detection?.lastDetectionAt ? new Date(detection.lastDetectionAt) : null;

  return {
    mode: finalMode,
    confidence,
    isLoading,
    isError,
    detection: detection || null,
    configuration: configuration || null,
    source: finalSource,
    lastUpdated,
    refreshDetection,
    overrideMode,
    clearOverride,
  };
}