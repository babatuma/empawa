import { useState, useEffect } from 'react';

type NetworkQuality = 'fast' | 'moderate' | 'slow' | 'offline';
type DataMode = 'full' | 'optimized' | 'minimal';

interface NetworkState {
  quality: NetworkQuality;
  dataMode: DataMode;
  isOnline: boolean;
  effectiveType?: string;
}

export function useNetworkOptimization() {
  const [networkState, setNetworkState] = useState<NetworkState>({
    quality: 'moderate',
    dataMode: 'full',
    isOnline: navigator.onLine
  });

  const [dataSaverMode, setDataSaverMode] = useState(false);

  // Load data saver preference
  useEffect(() => {
    const saved = localStorage.getItem('empawa-data-saver');
    if (saved) {
      setDataSaverMode(JSON.parse(saved));
    }
  }, []);

  // Save data saver preference
  useEffect(() => {
    localStorage.setItem('empawa-data-saver', JSON.stringify(dataSaverMode));
  }, [dataSaverMode]);

  // Network quality detection
  useEffect(() => {
    const updateNetworkState = () => {
      const connection = (navigator as any).connection;
      let quality: NetworkQuality = 'moderate';
      let dataMode: DataMode = dataSaverMode ? 'minimal' : 'full';

      if (!navigator.onLine) {
        quality = 'offline';
        dataMode = 'minimal';
      } else if (connection) {
        // Use Network Information API when available
        const effectiveType = connection.effectiveType;
        
        switch (effectiveType) {
          case '4g':
            quality = 'fast';
            break;
          case '3g':
            quality = 'moderate';
            break;
          case '2g':
          case 'slow-2g':
            quality = 'slow';
            dataMode = 'optimized';
            break;
          default:
            quality = 'moderate';
        }

        // Override with user preference
        if (dataSaverMode) {
          dataMode = 'minimal';
        }

        setNetworkState({
          quality,
          dataMode,
          isOnline: navigator.onLine,
          effectiveType
        });
      } else {
        // Fallback: Estimate based on online status
        setNetworkState({
          quality: navigator.onLine ? 'moderate' : 'offline',
          dataMode,
          isOnline: navigator.onLine
        });
      }
    };

    // Initial check
    updateNetworkState();

    // Listen for network changes
    window.addEventListener('online', updateNetworkState);
    window.addEventListener('offline', updateNetworkState);

    // Listen for connection changes (if supported)
    const connection = (navigator as any).connection;
    if (connection) {
      connection.addEventListener('change', updateNetworkState);
    }

    return () => {
      window.removeEventListener('online', updateNetworkState);
      window.removeEventListener('offline', updateNetworkState);
      if (connection) {
        connection.removeEventListener('change', updateNetworkState);
      }
    };
  }, [dataSaverMode]);

  const shouldLoadImages = () => {
    return networkState.dataMode === 'full' || 
           (networkState.dataMode === 'optimized' && networkState.quality !== 'slow');
  };

  const shouldUseAnimations = () => {
    return networkState.dataMode !== 'minimal' && networkState.quality !== 'slow';
  };

  const getOptimizedQuerySettings = () => {
    const baseSettings = {
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
    };

    switch (networkState.dataMode) {
      case 'minimal':
        return {
          ...baseSettings,
          staleTime: 15 * 60 * 1000, // 15 minutes
          cacheTime: 60 * 60 * 1000, // 1 hour
          retry: 1
        };
      case 'optimized':
        return {
          ...baseSettings,
          staleTime: 10 * 60 * 1000, // 10 minutes
          retry: 2
        };
      default:
        return {
          ...baseSettings,
          retry: 3
        };
    }
  };

  const toggleDataSaver = () => {
    setDataSaverMode(!dataSaverMode);
  };

  const getNetworkIndicator = () => {
    if (!networkState.isOnline) {
      return { icon: '📡', text: 'Offline', color: 'text-red-500' };
    }
    
    switch (networkState.quality) {
      case 'fast':
        return { icon: '🚀', text: '4G Fast', color: 'text-green-500' };
      case 'moderate':
        return { icon: '📶', text: '3G Good', color: 'text-yellow-500' };
      case 'slow':
        return { icon: '📱', text: '2G Slow', color: 'text-orange-500' };
      default:
        return { icon: '📡', text: 'Unknown', color: 'text-gray-500' };
    }
  };

  return {
    networkState,
    dataSaverMode,
    toggleDataSaver,
    shouldLoadImages,
    shouldUseAnimations,
    getOptimizedQuerySettings,
    getNetworkIndicator
  };
}