import { useState, useEffect } from 'react';

export interface NetworkStatus {
  isOnline: boolean;
  connectionType: 'slow-2g' | '2g' | '3g' | '4g' | 'wifi' | 'unknown';
  effectiveType: 'slow-2g' | '2g' | '3g' | '4g';
  downlink: number;
  rtt: number;
  saveData: boolean;
  isSlowConnection: boolean;
  dataMode: 'full' | 'data-saver' | 'emergency';
}

// Ghana-specific network thresholds based on local conditions
const GHANA_NETWORK_THRESHOLDS = {
  SLOW_RTT: 800, // Common in rural Ghana
  FAST_RTT: 200,
  SLOW_DOWNLINK: 0.5, // Mbps
  FAST_DOWNLINK: 2.0,
  DATA_SAVER_RTT: 600,
  EMERGENCY_RTT: 1200
};

export function useNetworkStatus(): NetworkStatus {
  const [networkStatus, setNetworkStatus] = useState<NetworkStatus>({
    isOnline: navigator.onLine,
    connectionType: 'unknown',
    effectiveType: '4g',
    downlink: 0,
    rtt: 0,
    saveData: false,
    isSlowConnection: false,
    dataMode: 'full'
  });

  useEffect(() => {
    const updateNetworkStatus = () => {
      const connection = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
      
      let connectionType: NetworkStatus['connectionType'] = 'unknown';
      let effectiveType: NetworkStatus['effectiveType'] = '4g';
      let downlink = 0;
      let rtt = 0;
      let saveData = false;

      if (connection) {
        connectionType = connection.type || connection.effectiveType || 'unknown';
        effectiveType = connection.effectiveType || '4g';
        downlink = connection.downlink || 0;
        rtt = connection.rtt || 0;
        saveData = connection.saveData || false;
      }

      // Ghana-specific slow connection detection
      const isSlowConnection = 
        rtt > GHANA_NETWORK_THRESHOLDS.SLOW_RTT || 
        downlink < GHANA_NETWORK_THRESHOLDS.SLOW_DOWNLINK ||
        effectiveType === 'slow-2g' || 
        effectiveType === '2g';

      // Determine data mode based on Ghana network conditions
      let dataMode: NetworkStatus['dataMode'] = 'full';
      if (saveData || rtt > GHANA_NETWORK_THRESHOLDS.EMERGENCY_RTT) {
        dataMode = 'emergency';
      } else if (isSlowConnection || rtt > GHANA_NETWORK_THRESHOLDS.DATA_SAVER_RTT) {
        dataMode = 'data-saver';
      }

      setNetworkStatus({
        isOnline: navigator.onLine,
        connectionType,
        effectiveType,
        downlink,
        rtt,
        saveData,
        isSlowConnection,
        dataMode
      });
    };

    // Initial check
    updateNetworkStatus();

    // Listen for network changes
    window.addEventListener('online', updateNetworkStatus);
    window.addEventListener('offline', updateNetworkStatus);

    // Listen for connection changes (if supported)
    const connection = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
    if (connection) {
      connection.addEventListener('change', updateNetworkStatus);
    }

    return () => {
      window.removeEventListener('online', updateNetworkStatus);
      window.removeEventListener('offline', updateNetworkStatus);
      if (connection) {
        connection.removeEventListener('change', updateNetworkStatus);
      }
    };
  }, []);

  return networkStatus;
}

// Ghana-specific network optimization helpers
export const GhanaNetworkOptimizer = {
  // Check if we should compress images based on network
  shouldCompressImages: (networkStatus: NetworkStatus): boolean => {
    return networkStatus.dataMode !== 'full' || networkStatus.isSlowConnection;
  },

  // Get appropriate image quality based on network
  getImageQuality: (networkStatus: NetworkStatus): 'low' | 'medium' | 'high' => {
    if (networkStatus.dataMode === 'emergency') return 'low';
    if (networkStatus.dataMode === 'data-saver') return 'medium';
    return 'high';
  },

  // Check if we should preload content
  shouldPreload: (networkStatus: NetworkStatus): boolean => {
    return networkStatus.dataMode === 'full' && !networkStatus.isSlowConnection;
  },

  // Get recommended message batch size for chat
  getMessageBatchSize: (networkStatus: NetworkStatus): number => {
    if (networkStatus.dataMode === 'emergency') return 5;
    if (networkStatus.dataMode === 'data-saver') return 10;
    return 20;
  },

  // Check if we should use SMS fallback
  shouldUseSMSFallback: (networkStatus: NetworkStatus): boolean => {
    return !networkStatus.isOnline || networkStatus.rtt > GHANA_NETWORK_THRESHOLDS.EMERGENCY_RTT;
  },

  // Get user-friendly network description for Ghana context
  getNetworkDescription: (networkStatus: NetworkStatus): string => {
    if (!networkStatus.isOnline) return 'No connection - Using offline mode';
    
    if (networkStatus.dataMode === 'emergency') {
      return 'Very slow connection - Emergency mode active';
    }
    
    if (networkStatus.dataMode === 'data-saver') {
      return 'Slow connection - Data saver mode active';
    }
    
    if (networkStatus.effectiveType === '4g' && networkStatus.rtt < GHANA_NETWORK_THRESHOLDS.FAST_RTT) {
      return 'Fast connection - All features available';
    }
    
    return `${networkStatus.effectiveType.toUpperCase()} connection - Good for basic features`;
  }
};