import { useState, useEffect } from 'react';
import { useNetworkStatus } from './useNetworkStatus';

interface OfflineCache {
  sellers: any[];
  products: any[];
  conversations: any[];
  priceAlerts: any[];
  lastSync: string;
}

interface OfflineAction {
  id: string;
  type: 'message' | 'price_check' | 'product_view' | 'seller_contact';
  data: any;
  timestamp: string;
  synced: boolean;
}

export function useGhanaOffline() {
  const networkStatus = useNetworkStatus();
  const [offlineData, setOfflineData] = useState<OfflineCache | null>(null);
  const [pendingActions, setPendingActions] = useState<OfflineAction[]>([]);
  const [isOfflineMode, setIsOfflineMode] = useState(false);

  useEffect(() => {
    // Load offline data from localStorage on mount
    loadOfflineData();
    loadPendingActions();
  }, []);

  useEffect(() => {
    // Auto-sync when network comes back online
    if (networkStatus.isOnline && pendingActions.length > 0) {
      syncPendingActions();
    }
  }, [networkStatus.isOnline]);

  const loadOfflineData = () => {
    try {
      const cached = localStorage.getItem('empawa_offline_cache');
      if (cached) {
        setOfflineData(JSON.parse(cached));
      }
    } catch (error) {
      console.error('Failed to load offline data:', error);
    }
  };

  const loadPendingActions = () => {
    try {
      const pending = localStorage.getItem('empawa_pending_actions');
      if (pending) {
        setPendingActions(JSON.parse(pending));
      }
    } catch (error) {
      console.error('Failed to load pending actions:', error);
    }
  };

  const saveOfflineData = (data: OfflineCache) => {
    try {
      localStorage.setItem('empawa_offline_cache', JSON.stringify(data));
      setOfflineData(data);
    } catch (error) {
      console.error('Failed to save offline data:', error);
    }
  };

  const savePendingAction = (action: Omit<OfflineAction, 'id' | 'timestamp' | 'synced'>) => {
    const newAction: OfflineAction = {
      ...action,
      id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      synced: false
    };

    const updated = [...pendingActions, newAction];
    setPendingActions(updated);
    
    try {
      localStorage.setItem('empawa_pending_actions', JSON.stringify(updated));
    } catch (error) {
      console.error('Failed to save pending action:', error);
    }
  };

  const syncPendingActions = async () => {
    if (!networkStatus.isOnline) return;

    console.log('🔄 Syncing pending offline actions:', pendingActions.length);

    for (const action of pendingActions.filter(a => !a.synced)) {
      try {
        await syncSingleAction(action);
        
        // Mark as synced
        const updated = pendingActions.map(a => 
          a.id === action.id ? { ...a, synced: true } : a
        );
        setPendingActions(updated);
        localStorage.setItem('empawa_pending_actions', JSON.stringify(updated));
        
      } catch (error) {
        console.error('Failed to sync action:', action, error);
      }
    }

    // Clean up synced actions older than 24 hours
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const cleaned = pendingActions.filter(action => 
      !action.synced || new Date(action.timestamp) > oneDayAgo
    );
    
    if (cleaned.length !== pendingActions.length) {
      setPendingActions(cleaned);
      localStorage.setItem('empawa_pending_actions', JSON.stringify(cleaned));
    }
  };

  const syncSingleAction = async (action: OfflineAction) => {
    switch (action.type) {
      case 'message':
        // Sync offline messages
        await fetch('/api/messages/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(action.data)
        });
        break;
        
      case 'price_check':
        // Sync price check requests
        await fetch('/api/price-check/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(action.data)
        });
        break;
        
      case 'product_view':
        // Sync product view analytics
        await fetch('/api/analytics/product-view', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(action.data)
        });
        break;
        
      case 'seller_contact':
        // Sync seller contact attempts
        await fetch('/api/sellers/contact-attempt', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(action.data)
        });
        break;
    }
  };

  // Ghana-specific offline features
  const ghanaOfflineFeatures = {
    // Cache essential data for offline use
    cacheEssentialData: async (data: Partial<OfflineCache>) => {
      const existing = offlineData || {
        sellers: [],
        products: [],
        conversations: [],
        priceAlerts: [],
        lastSync: new Date().toISOString()
      };

      const updated = {
        ...existing,
        ...data,
        lastSync: new Date().toISOString()
      };

      saveOfflineData(updated);
    },

    // Get offline sellers (for when network is down)
    getOfflineSellers: () => {
      return offlineData?.sellers || [];
    },

    // Get offline products (for browsing without internet)
    getOfflineProducts: () => {
      return offlineData?.products || [];
    },

    // Get cached conversations
    getOfflineConversations: () => {
      return offlineData?.conversations || [];
    },

    // Record action for later sync (like WhatsApp does)
    recordOfflineAction: (type: OfflineAction['type'], data: any) => {
      savePendingAction({ type, data });
    },

    // Check if we have recent offline data
    hasRecentData: () => {
      if (!offlineData?.lastSync) return false;
      const lastSync = new Date(offlineData.lastSync);
      const sixHoursAgo = new Date(Date.now() - 6 * 60 * 60 * 1000);
      return lastSync > sixHoursAgo;
    },

    // Get offline status summary
    getOfflineStatus: () => {
      return {
        isOffline: !networkStatus.isOnline,
        hasOfflineData: !!offlineData,
        pendingActionsCount: pendingActions.filter(a => !a.synced).length,
        lastSync: offlineData?.lastSync || null,
        canBrowseOffline: !!offlineData && offlineData.products.length > 0
      };
    }
  };

  return {
    networkStatus,
    offlineData,
    pendingActions: pendingActions.filter(a => !a.synced),
    isOfflineMode: !networkStatus.isOnline,
    syncPendingActions,
    ...ghanaOfflineFeatures
  };
}

// Ghana-specific offline utilities
export const GhanaOfflineUtils = {
  // Messages that work offline (like WhatsApp)
  getOfflineCapableMessage: () => {
    return "📱 This message will be sent when you're back online, just like WhatsApp!";
  },

  // Determine what features work offline
  getOfflineFeatures: () => {
    return {
      browsing: 'Browse saved products and sellers',
      messaging: 'Compose messages (sent when online)',
      priceCheck: 'View saved price comparisons',
      favorites: 'Access your saved items',
      profile: 'View and edit your profile'
    };
  },

  // Get data usage savings from offline mode
  getDataSavings: (offlineActions: number) => {
    // Rough estimate: each offline action saves ~500KB of data requests
    const savedKB = offlineActions * 500;
    const savedMB = savedKB / 1024;
    
    if (savedMB > 1) {
      return `${savedMB.toFixed(1)}MB saved`;
    }
    return `${savedKB}KB saved`;
  }
};