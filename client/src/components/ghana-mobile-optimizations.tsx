// Ghana Mobile Optimizations - Bundle-aware data management and connectivity handling
import React, { createContext, useContext, useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

interface GhanaBundleContext {
  bundleType: 'full' | 'social' | 'whatsapp' | 'limited' | 'unknown';
  dataConservationMode: boolean;
  connectionQuality: 'excellent' | 'good' | 'poor' | 'offline';
  optimizeForBundle: (feature: string) => boolean;
}

const GhanaBundleContext = createContext<GhanaBundleContext>({
  bundleType: 'unknown',
  dataConservationMode: false,
  connectionQuality: 'good',
  optimizeForBundle: () => false
});

export const GhanaBundleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [bundleType, setBundleType] = useState<GhanaBundleContext['bundleType']>('unknown');
  const [dataConservationMode, setDataConservationMode] = useState(false);
  const [connectionQuality, setConnectionQuality] = useState<GhanaBundleContext['connectionQuality']>('good');
  const { toast } = useToast();

  // Detect bundle type based on network behavior and user preferences
  useEffect(() => {
    const detectBundleType = () => {
      // Check for bundle detection hints
      const savedBundle = localStorage.getItem('ghana-bundle-preference');
      if (savedBundle) {
        setBundleType(savedBundle as GhanaBundleContext['bundleType']);
      }

      // Enable data conservation for common limited bundles
      const conservationMode = savedBundle === 'social' || savedBundle === 'whatsapp' || savedBundle === 'limited';
      setDataConservationMode(conservationMode);
      
      if (conservationMode) {
        toast({
          title: "Data Conservation Mode",
          description: "Optimizing for your bundle type to save data",
          duration: 3000,
        });
      }
    };

    detectBundleType();

    // Connection quality monitoring
    const updateConnection = () => {
      if ('connection' in navigator && (navigator as any).connection) {
        const connection = (navigator as any).connection;
        const effectiveType = connection.effectiveType;
        
        if (effectiveType === '4g') setConnectionQuality('excellent');
        else if (effectiveType === '3g') setConnectionQuality('good');
        else setConnectionQuality('poor');
      }
    };

    updateConnection();
    if ('connection' in navigator) {
      (navigator as any).connection?.addEventListener('change', updateConnection);
    }

    return () => {
      if ('connection' in navigator) {
        (navigator as any).connection?.removeEventListener('change', updateConnection);
      }
    };
  }, [toast]);

  // Feature optimization based on bundle type
  const optimizeForBundle = (feature: string): boolean => {
    switch (bundleType) {
      case 'whatsapp':
        return ['messaging', 'notifications', 'text-only'].includes(feature);
      case 'social':
        return ['messaging', 'feed', 'price-check', 'text-heavy'].includes(feature);
      case 'limited':
        return ['price-check', 'messaging', 'critical-only'].includes(feature);
      case 'full':
        return true;
      default:
        return connectionQuality !== 'poor'; // Conservative approach
    }
  };

  return (
    <GhanaBundleContext.Provider value={{
      bundleType,
      dataConservationMode,
      connectionQuality,
      optimizeForBundle
    }}>
      {children}
    </GhanaBundleContext.Provider>
  );
};

export const useGhanaBundleOptimization = () => useContext(GhanaBundleContext);

// Bundle Selection Component for user preference
export const GhanaBundleSelector: React.FC = () => {
  const { bundleType } = useGhanaBundleOptimization();
  const { toast } = useToast();

  const handleBundleSelect = (bundle: string) => {
    localStorage.setItem('ghana-bundle-preference', bundle);
    toast({
      title: "Bundle Updated",
      description: `Optimizing experience for your ${bundle} bundle`,
      duration: 2000,
    });
    window.location.reload(); // Refresh to apply optimization
  };

  return (
    <div className="p-4 bg-yellow-50 dark:bg-yellow-950 rounded-lg border border-yellow-200 dark:border-yellow-800">
      <h3 className="font-semibold mb-2">📱 Ghana Bundle Optimization</h3>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
        Select your data bundle type to optimize your experience:
      </p>
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => handleBundleSelect('full')}
          className={`p-2 text-xs rounded ${bundleType === 'full' ? 'bg-green-500 text-white' : 'bg-gray-200'}`}
        >
          📶 Full Data
        </button>
        <button
          onClick={() => handleBundleSelect('social')}
          className={`p-2 text-xs rounded ${bundleType === 'social' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
        >
          💬 Social Bundle
        </button>
        <button
          onClick={() => handleBundleSelect('whatsapp')}
          className={`p-2 text-xs rounded ${bundleType === 'whatsapp' ? 'bg-green-600 text-white' : 'bg-gray-200'}`}
        >
          📱 WhatsApp Only
        </button>
        <button
          onClick={() => handleBundleSelect('limited')}
          className={`p-2 text-xs rounded ${bundleType === 'limited' ? 'bg-orange-500 text-white' : 'bg-gray-200'}`}
        >
          ⚡ Limited Data
        </button>
      </div>
    </div>
  );
};

// Optimized Loading Component for Ghana connectivity
export const GhanaOptimizedLoader: React.FC<{ 
  feature: string;
  fallback?: React.ReactNode;
  children: React.ReactNode;
}> = ({ feature, fallback, children }) => {
  const { optimizeForBundle, connectionQuality } = useGhanaBundleOptimization();
  const shouldLoad = optimizeForBundle(feature);

  if (!shouldLoad && fallback) {
    return <>{fallback}</>;
  }

  if (connectionQuality === 'poor' && fallback) {
    return (
      <div className="text-center p-4">
        <p className="text-sm text-gray-500">💫 Optimizing for your connection...</p>
        {fallback}
      </div>
    );
  }

  return <>{children}</>;
};