/**
 * Feature Flag Provider for React Native
 * Connects to Admin Command Center feature flag controls
 * Same flags as web app, platform-targeted for mobile
 */

import React, {createContext, useContext, ReactNode, useState, useEffect} from 'react';
import {useApi} from './ApiProvider';

interface FeatureFlags {
  // Core Features (controlled by admin)
  FF_PRICE_HOME: boolean;
  FF_CONVERSION_ENFORCE: boolean;
  FF_ALERT_NOTIFICATIONS: boolean;
  FF_SMS_PROVIDER_LIVE: boolean;
  FF_STAND_POLISH: boolean;
  FF_OPS_CONSOLE: boolean;
  FF_AMBASSADOR_MODE: boolean;

  // Mobile-specific features (admin can target mobile only)
  FF_MOBILE_CAMERA_SCAN: boolean;
  FF_MOBILE_PUSH_NOTIFICATIONS: boolean;
  FF_MOBILE_LOCATION_SERVICES: boolean;
  FF_MOBILE_OFFLINE_MODE: boolean;

  // Social Commerce Features
  FF_CHANNELS_CORE: boolean;
  FF_CHANNELS_FEED: boolean;
  FF_CHANNELS_SHARING: boolean;
  FF_CHANNELS_GAMIFY: boolean;

  // Payment Features
  FF_MOMO_LIVE: boolean;
}

interface FeatureFlagContextType {
  flags: FeatureFlags;
  isEnabled: (flag: keyof FeatureFlags) => boolean;
  refreshFlags: () => Promise<void>;
}

const FeatureFlagContext = createContext<FeatureFlagContextType | undefined>(undefined);

export const useFeatureFlags = (): FeatureFlagContextType => {
  const context = useContext(FeatureFlagContext);
  if (!context) {
    throw new Error('useFeatureFlags must be used within a FeatureFlagProvider');
  }
  return context;
};

interface FeatureFlagProviderProps {
  children: ReactNode;
}

export const FeatureFlagProvider: React.FC<FeatureFlagProviderProps> = ({children}) => {
  const {apiRequest} = useApi();
  
  // Default flags (fallback if API fails)
  const [flags, setFlags] = useState<FeatureFlags>({
    // Core Features (enabled by default)
    FF_PRICE_HOME: true,
    FF_CONVERSION_ENFORCE: true,
    FF_ALERT_NOTIFICATIONS: true,
    FF_SMS_PROVIDER_LIVE: true,
    FF_STAND_POLISH: true,
    FF_OPS_CONSOLE: false, // Admin feature, disabled for mobile
    FF_AMBASSADOR_MODE: true,

    // Mobile-specific features
    FF_MOBILE_CAMERA_SCAN: true,
    FF_MOBILE_PUSH_NOTIFICATIONS: true,
    FF_MOBILE_LOCATION_SERVICES: true,
    FF_MOBILE_OFFLINE_MODE: true,

    // Social Commerce
    FF_CHANNELS_CORE: true,
    FF_CHANNELS_FEED: true,
    FF_CHANNELS_SHARING: true,
    FF_CHANNELS_GAMIFY: true,

    // Payment
    FF_MOMO_LIVE: true,
  });

  const refreshFlags = async () => {
    try {
      // Fetch feature flags from client-safe endpoint (not admin-protected)
      const params = new URLSearchParams({
        platform: 'mobile',
        appVersion: '1.0.0',
        tenant: 'default_tenant'
      });
      
      const response = await apiRequest(`/mobile/feature-flags?${params}`);
      const flagData = await response.json();
      
      // Check for emergency controls first
      if (flagData.emergencyControl?.killSwitch) {
        // TODO: Implement kill switch UI
        console.error('🚨 App disabled by admin kill switch');
        return;
      }
      
      if (flagData.emergencyControl?.maintenanceMode) {
        // TODO: Show maintenance screen
        console.warn('🔧 App in maintenance mode');
      }
      
      // Update flags based on admin settings
      setFlags(prevFlags => ({
        ...prevFlags,
        ...flagData.flags,
      }));
      
      console.log('📱 Feature flags updated from admin controls:', flagData.flags);
    } catch (error) {
      console.warn('⚠️ Failed to fetch feature flags, using defaults:', error);
      // Continue with default flags if admin API is unavailable
    }
  };

  const isEnabled = (flag: keyof FeatureFlags): boolean => {
    return flags[flag] === true;
  };

  useEffect(() => {
    // Initial flag fetch
    refreshFlags();
    
    // Set up periodic refresh (every 5 minutes)
    // This allows real-time admin control over mobile features
    const interval = setInterval(refreshFlags, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, []);

  return (
    <FeatureFlagContext.Provider value={{flags, isEnabled, refreshFlags}}>
      {children}
    </FeatureFlagContext.Provider>
  );
};