/**
 * App Configuration for Empawa Mobile
 * Centralized configuration managed by Admin Command Center
 */

import {Platform} from 'react-native';

// App Version Configuration
export const APP_CONFIG = {
  APP_NAME: 'Empawa Ghana',
  APP_VERSION: '1.0.0',
  BUILD_NUMBER: '1',
  BUNDLE_ID: 'com.empawa.ghana',
  
  // Admin Command Center Configuration
  ADMIN_CONTROLLED: true,
  FEATURE_FLAG_REFRESH_INTERVAL: 5 * 60 * 1000, // 5 minutes
  EMERGENCY_POLL_INTERVAL: 30 * 1000, // 30 seconds
  
  // Ghana-specific Configuration
  DEFAULT_COUNTRY: 'GH',
  DEFAULT_CURRENCY: 'GHS',
  DEFAULT_LANGUAGE: 'en-GH',
  SUPPORTED_LANGUAGES: ['en-GH', 'tw-GH', 'ha-GH'],
  
  // Feature Configuration
  FEATURES: {
    PRICE_CHECK: true,
    QR_SCANNING: true,
    PUSH_NOTIFICATIONS: true,
    LOCATION_SERVICES: true,
    CAMERA_ACCESS: true,
    SOCIAL_COMMERCE: true,
    MOBILE_MONEY: true,
  }
};

// API Configuration - dynamically configured
export const getApiConfig = () => {
  const isDev = __DEV__;
  
  if (isDev) {
    // Development environment
    return {
      BASE_URL: Platform.OS === 'android' 
        ? 'http://10.0.2.2:5000/api'
        : 'http://localhost:5000/api',
      TIMEOUT: 10000,
      RETRY_ATTEMPTS: 3,
    };
  }
  
  // Production environment - URL controlled by Admin Command Center
  return {
    BASE_URL: 'https://84936735-220f-468d-8d9e-cd2643ef38f7-00-1y4umnwm5sgpj.worf.replit.dev/api',
    TIMEOUT: 15000,
    RETRY_ATTEMPTS: 2,
  };
};

// Feature Flag Endpoints
export const FEATURE_FLAG_CONFIG = {
  ENDPOINT: '/admin/mobile-app/feature-flags',
  PARAMS: {
    platform: 'mobile',
    appVersion: APP_CONFIG.APP_VERSION,
    buildNumber: APP_CONFIG.BUILD_NUMBER,
  }
};

// Emergency Control Configuration
export const EMERGENCY_CONFIG = {
  KILL_SWITCH_CHECK: '/admin/mobile-app/emergency-controls',
  MAINTENANCE_CHECK: '/admin/mobile-app/emergency-controls',
  FORCED_UPDATE_CHECK: '/admin/mobile-app/emergency-controls',
};

// Ghana Market Configuration
export const GHANA_CONFIG = {
  MAJOR_MARKETS: [
    'Makola Market',
    'Kaneshie Market',
    'Kejetia Market',
    'Tamale Central Market',
    'Tema Community 1 Market',
    'Kumasi Central Market'
  ],
  REGIONS: [
    'Greater Accra',
    'Ashanti',
    'Northern',
    'Western',
    'Central',
    'Eastern',
    'Volta',
    'Brong Ahafo',
    'Upper East',
    'Upper West'
  ],
  MAJOR_COMMODITIES: [
    'Rice', 'Maize', 'Gari', 'Yam', 'Cassava',
    'Tomato', 'Onion', 'Pepper', 'Plantain', 'Cocoyam'
  ]
};

// Analytics Configuration
export const ANALYTICS_CONFIG = {
  ENABLED: true,
  EVENT_BUFFER_SIZE: 50,
  FLUSH_INTERVAL: 60000, // 1 minute
  ENDPOINTS: {
    EVENTS: '/analytics/mobile-events',
    CRASHES: '/analytics/mobile-crashes',
    PERFORMANCE: '/analytics/mobile-performance',
  }
};