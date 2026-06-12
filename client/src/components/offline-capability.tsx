import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  WifiOff, 
  Wifi, 
  Upload, 
  Download,
  CheckCircle,
  Clock,
  AlertTriangle
} from 'lucide-react';

// Offline data structure
interface OfflineAction {
  id: string;
  type: 'sale' | 'payment' | 'customer_update';
  data: any;
  timestamp: string;
  status: 'pending' | 'syncing' | 'synced' | 'failed';
}

// Network status hook
export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [lastOnline, setLastOnline] = useState<Date | null>(null);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setLastOnline(new Date());
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return { isOnline, lastOnline };
}

// Offline storage hook
export function useOfflineStorage() {
  const [pendingActions, setPendingActions] = useState<OfflineAction[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    // Load pending actions from localStorage
    const stored = localStorage.getItem('pendingOfflineActions');
    if (stored) {
      setPendingActions(JSON.parse(stored));
    }
  }, []);

  const addOfflineAction = (type: OfflineAction['type'], data: any): string => {
    const action: OfflineAction = {
      id: `offline_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      data,
      timestamp: new Date().toISOString(),
      status: 'pending'
    };

    const updated = [...pendingActions, action];
    setPendingActions(updated);
    localStorage.setItem('pendingOfflineActions', JSON.stringify(updated));

    toast({
      title: "Saved Offline",
      description: "Your action will sync when you're back online.",
      variant: "default",
    });

    return action.id;
  };

  const syncPendingActions = async () => {
    const pending = pendingActions.filter(action => action.status === 'pending');
    
    for (const action of pending) {
      try {
        // Update status to syncing
        updateActionStatus(action.id, 'syncing');
        
        // Sync based on action type
        switch (action.type) {
          case 'sale':
            await syncSale(action.data);
            break;
          case 'payment':
            await syncPayment(action.data);
            break;
          case 'customer_update':
            await syncCustomerUpdate(action.data);
            break;
        }
        
        // Mark as synced
        updateActionStatus(action.id, 'synced');
        
        toast({
          title: "Synced Successfully",
          description: `${action.type} from ${new Date(action.timestamp).toLocaleTimeString()} synced.`,
        });
        
      } catch (error) {
        updateActionStatus(action.id, 'failed');
        
        toast({
          title: "Sync Failed",
          description: `Failed to sync ${action.type}. Will retry later.`,
          variant: "destructive",
        });
      }
    }
  };

  const updateActionStatus = (id: string, status: OfflineAction['status']) => {
    const updated = pendingActions.map(action => 
      action.id === id ? { ...action, status } : action
    );
    setPendingActions(updated);
    localStorage.setItem('pendingOfflineActions', JSON.stringify(updated));
  };

  const clearSyncedActions = () => {
    const unsynced = pendingActions.filter(action => action.status !== 'synced');
    setPendingActions(unsynced);
    localStorage.setItem('pendingOfflineActions', JSON.stringify(unsynced));
  };

  // Sync functions
  const syncSale = async (saleData: any) => {
    const response = await fetch('/api/seller/record-sale', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(saleData)
    });
    
    if (!response.ok) {
      throw new Error('Failed to sync sale');
    }
    
    return response.json();
  };

  const syncPayment = async (paymentData: any) => {
    const response = await fetch('/api/payments/record', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(paymentData)
    });
    
    if (!response.ok) {
      throw new Error('Failed to sync payment');
    }
    
    return response.json();
  };

  const syncCustomerUpdate = async (customerData: any) => {
    const response = await fetch('/api/customers/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(customerData)
    });
    
    if (!response.ok) {
      throw new Error('Failed to sync customer update');
    }
    
    return response.json();
  };

  return {
    pendingActions,
    addOfflineAction,
    syncPendingActions,
    clearSyncedActions
  };
}

// Offline indicator component
export function OfflineIndicator() {
  const { isOnline, lastOnline } = useNetworkStatus();
  const { pendingActions, syncPendingActions } = useOfflineStorage();

  if (isOnline && pendingActions.length === 0) {
    return null;
  }

  return (
    <div className="fixed top-4 left-4 right-4 z-50 md:left-auto md:right-4 md:w-80">
      <Card className={`${isOnline ? 'bg-blue-50 border-blue-200' : 'bg-orange-50 border-orange-200'}`}>
        <CardContent className="p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {isOnline ? (
                <Wifi className="w-4 h-4 text-blue-600" />
              ) : (
                <WifiOff className="w-4 h-4 text-orange-600" />
              )}
              <div>
                <div className="text-sm font-medium">
                  {isOnline ? 'Back Online' : 'Offline Mode'}
                </div>
                {!isOnline && (
                  <div className="text-xs text-muted-foreground">
                    Core features still work
                  </div>
                )}
              </div>
            </div>

            {pendingActions.length > 0 && (
              <div className="flex items-center space-x-2">
                <Badge variant="outline" className="text-xs">
                  {pendingActions.length} pending
                </Badge>
                {isOnline && (
                  <Button
                    size="sm"
                    onClick={syncPendingActions}
                    className="h-6 px-2 text-xs"
                  >
                    <Upload className="w-3 h-3 mr-1" />
                    Sync
                  </Button>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Offline-first sale recording
export function OfflineSaleForm({ onSave }: { onSave: (data: any) => void }) {
  const { isOnline } = useNetworkStatus();
  const { addOfflineAction } = useOfflineStorage();
  const [saleData, setSaleData] = useState({
    productName: '',
    amount: 0,
    customerName: '',
    paymentType: 'cash'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const saleRecord = {
      ...saleData,
      timestamp: new Date().toISOString(),
      offline: !isOnline
    };

    if (isOnline) {
      // Save normally
      onSave(saleRecord);
    } else {
      // Save for offline sync
      addOfflineAction('sale', saleRecord);
      onSave(saleRecord);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {!isOnline && (
        <div className="flex items-center space-x-2 p-2 bg-orange-50 rounded-lg border border-orange-200">
          <WifiOff className="w-4 h-4 text-orange-600" />
          <span className="text-sm text-orange-800">
            Offline mode - will sync when connected
          </span>
        </div>
      )}
      
      {/* Form fields would go here */}
      <Button type="submit" className="w-full">
        {isOnline ? 'Record Sale' : 'Save Offline'}
      </Button>
    </form>
  );
}

// Pending actions list
export function PendingActionsList() {
  const { pendingActions, syncPendingActions, clearSyncedActions } = useOfflineStorage();
  const { isOnline } = useNetworkStatus();

  const pendingCount = pendingActions.filter(a => a.status === 'pending').length;
  const syncedCount = pendingActions.filter(a => a.status === 'synced').length;

  if (pendingActions.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-medium">Offline Actions</h3>
          <div className="flex space-x-2">
            {isOnline && pendingCount > 0 && (
              <Button size="sm" onClick={syncPendingActions}>
                <Upload className="w-4 h-4 mr-1" />
                Sync All
              </Button>
            )}
            {syncedCount > 0 && (
              <Button size="sm" variant="outline" onClick={clearSyncedActions}>
                Clear Synced
              </Button>
            )}
          </div>
        </div>

        <div className="space-y-2">
          {pendingActions.map((action) => (
            <div key={action.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
              <div className="flex items-center space-x-2">
                {action.status === 'pending' && <Clock className="w-4 h-4 text-orange-500" />}
                {action.status === 'syncing' && <Upload className="w-4 h-4 text-blue-500 animate-spin" />}
                {action.status === 'synced' && <CheckCircle className="w-4 h-4 text-green-500" />}
                {action.status === 'failed' && <AlertTriangle className="w-4 h-4 text-red-500" />}
                
                <div>
                  <div className="text-sm font-medium capitalize">{action.type.replace('_', ' ')}</div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(action.timestamp).toLocaleString()}
                  </div>
                </div>
              </div>
              
              <Badge variant={
                action.status === 'synced' ? 'default' :
                action.status === 'failed' ? 'destructive' :
                'secondary'
              }>
                {action.status}
              </Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// Auto-sync when coming back online
export function OfflineAutoSync() {
  const { isOnline } = useNetworkStatus();
  const { pendingActions, syncPendingActions } = useOfflineStorage();
  const { toast } = useToast();

  useEffect(() => {
    if (isOnline && pendingActions.some(a => a.status === 'pending')) {
      toast({
        title: "Connection Restored",
        description: "Syncing your offline actions...",
      });
      
      setTimeout(() => {
        syncPendingActions();
      }, 1000);
    }
  }, [isOnline, pendingActions.length]);

  return null;
}