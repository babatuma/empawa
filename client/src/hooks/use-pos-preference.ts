import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useScreenSize } from '@/hooks/use-screen-size';
import { useFeatureFlag } from '@/lib/feature-flags';

export type SalesMode = 'quick' | 'pos';

interface PosPreferenceState {
  currentMode: SalesMode;
  hasSeenSuggestion: boolean;
  hasDismissedSuggestion: boolean;
  preferredMode: SalesMode | 'auto';
  lastSuggestionDismissed: number | null;
}

interface PosPreferenceHook {
  currentMode: SalesMode;
  shouldShowSuggestion: boolean;
  isEligibleForPOS: boolean;
  switchMode: (mode: SalesMode) => void;
  dismissSuggestion: () => void;
  resetPreference: () => void;
}

const STORAGE_KEY_PREFIX = 'empawa_pos_preference';
const SUGGESTION_DISMISS_COOLDOWN = 24 * 60 * 60 * 1000; // 24 hours

export function usePosPreference(sellerId?: number): PosPreferenceHook {
  const { user } = useAuth();
  const screenSize = useScreenSize();
  const posEnabled = useFeatureFlag('FF_POS_INTERFACE');
  const tabletLayoutEnabled = useFeatureFlag('FF_TABLET_LAYOUT');
  
  // Create unique storage key per user/seller
  const storageKey = `${STORAGE_KEY_PREFIX}_${user?.id || 'guest'}_${sellerId || 'default'}`;
  
  // Initialize state from localStorage
  const [preferenceState, setPreferenceState] = useState<PosPreferenceState>(() => {
    if (typeof window === 'undefined') {
      return {
        currentMode: 'quick',
        hasSeenSuggestion: false,
        hasDismissedSuggestion: false,
        preferredMode: 'auto',
        lastSuggestionDismissed: null
      };
    }

    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.warn('Failed to load POS preferences:', error);
    }

    return {
      currentMode: 'quick',
      hasSeenSuggestion: false,
      hasDismissedSuggestion: false,
      preferredMode: 'auto',
      lastSuggestionDismissed: null
    };
  });

  // Determine if user is eligible for POS features
  const isEligibleForPOS = posEnabled && 
                           tabletLayoutEnabled && 
                           (screenSize.isTablet || screenSize.isDesktop);

  // Persist preferences to localStorage
  const persistPreferences = useCallback((newState: PosPreferenceState) => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(newState));
    } catch (error) {
      console.warn('Failed to save POS preferences:', error);
    }
  }, [storageKey]);

  // Determine current mode based on preference and eligibility
  const getCurrentMode = useCallback((): SalesMode => {
    if (!isEligibleForPOS) return 'quick';
    
    // Always respect explicit user preference - no auto-switching
    if (preferenceState.preferredMode === 'quick' || preferenceState.preferredMode === 'pos') {
      return preferenceState.preferredMode;
    }
    
    // Default to quick mode when no explicit preference (auto mode)
    return 'quick';
  }, [isEligibleForPOS, preferenceState.preferredMode]);

  // Determine if we should show the suggestion with proper cooldown logic
  const shouldShowSuggestion = isEligibleForPOS &&
                               preferenceState.currentMode === 'quick' &&
                               preferenceState.preferredMode === 'auto' &&
                               (
                                 !preferenceState.lastSuggestionDismissed ||
                                 Date.now() - preferenceState.lastSuggestionDismissed > SUGGESTION_DISMISS_COOLDOWN
                               );

  // Switch sales mode
  const switchMode = useCallback((mode: SalesMode) => {
    const newState = {
      ...preferenceState,
      currentMode: mode,
      preferredMode: mode, // Set explicit preference when user chooses
      hasSeenSuggestion: true
    };
    
    setPreferenceState(newState);
    persistPreferences(newState);
    
    // Track usage analytics
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'sales_mode_switch', {
        'from_mode': preferenceState.currentMode,
        'to_mode': mode,
        'screen_size': screenSize.isTablet ? 'tablet' : screenSize.isDesktop ? 'desktop' : 'mobile',
        'user_initiated': true
      });
    }
  }, [preferenceState, persistPreferences, screenSize]);

  // Dismiss suggestion - only set cooldown, don't permanently dismiss
  const dismissSuggestion = useCallback(() => {
    const newState = {
      ...preferenceState,
      hasSeenSuggestion: true,
      lastSuggestionDismissed: Date.now()
    };
    
    setPreferenceState(newState);
    persistPreferences(newState);
    
    // Track dismissal analytics
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'pos_suggestion_dismissed', {
        'screen_size': screenSize.isTablet ? 'tablet' : 'desktop',
        'dismissal_count': 1 // Could track multiple dismissals
      });
    }
  }, [preferenceState, persistPreferences, screenSize]);

  // Reset all preferences (for settings page)
  const resetPreference = useCallback(() => {
    const newState = {
      currentMode: 'quick' as SalesMode,
      hasSeenSuggestion: false,
      hasDismissedSuggestion: false,
      preferredMode: 'auto' as const,
      lastSuggestionDismissed: null
    };
    
    setPreferenceState(newState);
    persistPreferences(newState);
  }, [persistPreferences]);

  // Update current mode only when preference changes (no auto-switching)
  useEffect(() => {
    const idealMode = getCurrentMode();
    if (idealMode !== preferenceState.currentMode && preferenceState.preferredMode !== 'auto') {
      const newState = {
        ...preferenceState,
        currentMode: idealMode
      };
      setPreferenceState(newState);
      persistPreferences(newState);
    }
  }, [getCurrentMode, preferenceState, persistPreferences]);

  return {
    currentMode: preferenceState.currentMode,
    shouldShowSuggestion,
    isEligibleForPOS,
    switchMode,
    dismissSuggestion,
    resetPreference
  };
}