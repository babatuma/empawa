import { useState, useEffect } from 'react';
import { useNetworkStatus } from './useNetworkStatus';

export interface SocialBundleDetection {
  bundleType: 'whatsapp-only' | 'social-media' | 'full-data' | 'unknown';
  confidence: number;
  estimatedDataLeft: string;
  recommendedAction: 'whatsapp-route' | 'minimal-app' | 'full-app';
  dailyBudget: 'micro' | 'small' | 'medium' | 'large';
  userBehaviorProfile: 'bundle-conscious' | 'data-savvy' | 'unlimited';
}

interface DataUsagePattern {
  hourlyUsage: number[];
  peakHours: number[];
  bundleRefillPattern: string[];
  appUsageSplit: {
    whatsapp: number;
    facebook: number;
    web: number;
    empawa: number;
  };
}

// Ghana Social Media Bundle Intelligence
export function useSocialBundleStrategy() {
  const networkStatus = useNetworkStatus();
  const [bundleDetection, setBundleDetection] = useState<SocialBundleDetection>({
    bundleType: 'unknown',
    confidence: 0,
    estimatedDataLeft: 'unknown',
    recommendedAction: 'minimal-app',
    dailyBudget: 'small',
    userBehaviorProfile: 'bundle-conscious'
  });

  const [dataUsage, setDataUsage] = useState<DataUsagePattern>({
    hourlyUsage: Array(24).fill(0),
    peakHours: [],
    bundleRefillPattern: [],
    appUsageSplit: { whatsapp: 0, facebook: 0, web: 0, empawa: 0 }
  });

  // Ghana Bundle Detection Heuristics
  useEffect(() => {
    detectBundleType();
  }, [networkStatus]);

  const detectBundleType = () => {
    const indicators = {
      // Network behavior patterns
      speedConsistency: calculateSpeedConsistency(),
      dataUsagePattern: analyzeUsagePattern(),
      timeBasedAccess: detectTimeBasedRestrictions(),
      socialMediaActivity: measureSocialActivity()
    };

    const detection = analyzeBundleIndicators(indicators);
    setBundleDetection(detection);
  };

  const calculateSpeedConsistency = (): number => {
    // Analyze if speed is consistent (full data) or restricted (social bundle)
    if (networkStatus.dataMode === 'emergency') return 0.9; // Likely social bundle
    if (networkStatus.downlink > 2 && networkStatus.rtt < 300) return 0.1; // Likely full data
    return 0.5; // Uncertain
  };

  const analyzeUsagePattern = (): number => {
    // Check localStorage for usage patterns
    try {
      const usage = localStorage.getItem('empawa_data_usage');
      if (!usage) return 0.5;
      
      const parsed = JSON.parse(usage);
      // If most usage is during specific hours, likely social bundle
      const peakRatio = Math.max(...parsed.hourlyUsage) / (parsed.hourlyUsage.reduce((a: number, b: number) => a + b, 0) / 24);
      return peakRatio > 3 ? 0.8 : 0.2;
    } catch {
      return 0.5;
    }
  };

  const detectTimeBasedRestrictions = (): number => {
    // Some bundles have time restrictions (night bundles, etc.)
    const hour = new Date().getHours();
    const savedPreference = localStorage.getItem('empawa_bundle_preference');
    
    if (savedPreference === 'night-bundle' && (hour < 6 || hour > 23)) {
      return 0.9; // High confidence in time-based bundle
    }
    return 0.1;
  };

  const measureSocialActivity = (): number => {
    // Check if user primarily accesses social features
    const socialFeatures = ['chat', 'whatsapp', 'messenger'];
    const currentPath = window.location.pathname;
    
    return socialFeatures.some(feature => currentPath.includes(feature)) ? 0.7 : 0.3;
  };

  const analyzeBundleIndicators = (indicators: any): SocialBundleDetection => {
    const scores = {
      whatsappOnly: indicators.speedConsistency * 0.4 + indicators.timeBasedAccess * 0.3 + indicators.socialMediaActivity * 0.3,
      socialMedia: indicators.speedConsistency * 0.3 + indicators.dataUsagePattern * 0.4 + indicators.socialMediaActivity * 0.3,
      fullData: (1 - indicators.speedConsistency) * 0.5 + (1 - indicators.dataUsagePattern) * 0.3 + (1 - indicators.timeBasedAccess) * 0.2
    };

    const maxScore = Math.max(scores.whatsappOnly, scores.socialMedia, scores.fullData);
    let bundleType: SocialBundleDetection['bundleType'] = 'unknown';
    let recommendedAction: SocialBundleDetection['recommendedAction'] = 'minimal-app';

    if (scores.whatsappOnly === maxScore) {
      bundleType = 'whatsapp-only';
      recommendedAction = 'whatsapp-route';
    } else if (scores.socialMedia === maxScore) {
      bundleType = 'social-media';
      recommendedAction = 'minimal-app';
    } else if (scores.fullData === maxScore) {
      bundleType = 'full-data';
      recommendedAction = 'full-app';
    }

    return {
      bundleType,
      confidence: maxScore,
      estimatedDataLeft: estimateDataRemaining(),
      recommendedAction,
      dailyBudget: calculateDailyBudget(),
      userBehaviorProfile: determineUserProfile(indicators)
    };
  };

  const estimateDataRemaining = (): string => {
    // Smart estimation based on usage patterns and time of day
    const hour = new Date().getHours();
    const usage = localStorage.getItem('empawa_daily_usage');
    
    if (!usage) return 'unknown';
    
    try {
      const parsed = JSON.parse(usage);
      const avgHourlyUsage = parsed.total / 24;
      const remainingHours = 24 - hour;
      const estimated = Math.max(0, parsed.budget - (avgHourlyUsage * hour));
      
      if (estimated > 100) return 'plenty';
      if (estimated > 20) return 'moderate';
      if (estimated > 5) return 'low';
      return 'critical';
    } catch {
      return 'unknown';
    }
  };

  const calculateDailyBudget = (): SocialBundleDetection['dailyBudget'] => {
    const bundlePreference = localStorage.getItem('empawa_bundle_preference');
    
    switch (bundlePreference) {
      case 'micro-daily': return 'micro';  // GH₵2-5 daily
      case 'weekly-small': return 'small'; // GH₵10-20 weekly  
      case 'monthly-medium': return 'medium'; // GH₵50-100 monthly
      case 'unlimited': return 'large';    // GH₵200+ unlimited
      default: return 'small';
    }
  };

  const determineUserProfile = (indicators: any): SocialBundleDetection['userBehaviorProfile'] => {
    const savingsBehavior = indicators.dataUsagePattern + indicators.timeBasedAccess;
    
    if (savingsBehavior > 1.2) return 'bundle-conscious';
    if (savingsBehavior < 0.5) return 'unlimited';
    return 'data-savvy';
  };

  // Ghana Bundle Optimization Strategies
  const getOptimizationStrategy = () => {
    switch (bundleDetection.bundleType) {
      case 'whatsapp-only':
        return {
          route: 'whatsapp',
          features: ['price-check', 'seller-contact', 'basic-browse'],
          disabled: ['images', 'videos', 'maps'],
          message: 'Using WhatsApp mode - unlimited usage on your social bundle! 🇬🇭'
        };
      
      case 'social-media':
        return {
          route: 'minimal-app',
          features: ['price-check', 'seller-contact', 'compressed-images'],
          disabled: ['videos', 'maps', 'large-images'],
          message: 'Data saver mode - optimized for social media bundles 💰'
        };
      
      case 'full-data':
        return {
          route: 'full-app',
          features: ['all'],
          disabled: [],
          message: 'Full experience enabled - enjoy all features! ⚡'
        };
      
      default:
        return {
          route: 'minimal-app',
          features: ['price-check', 'basic-browse'],
          disabled: ['videos', 'maps'],
          message: 'Smart mode - detecting your bundle type... 🔍'
        };
    }
  };

  const trackDataUsage = (feature: string, bytesUsed: number) => {
    const usage = dataUsage.appUsageSplit;
    usage.empawa += bytesUsed;
    
    // Store for learning
    localStorage.setItem('empawa_data_usage', JSON.stringify({
      ...dataUsage,
      appUsageSplit: usage,
      lastUpdate: new Date().toISOString()
    }));
  };

  return {
    bundleDetection,
    dataUsage,
    getOptimizationStrategy,
    trackDataUsage,
    // Action methods
    setBundlePreference: (type: string) => localStorage.setItem('empawa_bundle_preference', type),
    getCurrentStrategy: getOptimizationStrategy,
    
    // Ghana-specific helpers
    isWhatsAppOptimal: bundleDetection.bundleType === 'whatsapp-only',
    shouldCompress: bundleDetection.bundleType !== 'full-data',
    canShowVideos: bundleDetection.bundleType === 'full-data',
    recommendWhatsApp: bundleDetection.recommendedAction === 'whatsapp-route'
  };
}