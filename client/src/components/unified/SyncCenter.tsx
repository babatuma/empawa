import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { 
  Wifi, 
  WifiOff, 
  RefreshCw, 
  CheckCircle, 
  AlertCircle, 
  Clock, 
  Trash2,
  X,
  Signal,
  Smartphone
} from "lucide-react";

interface SyncOperation {
  id: string;
  type: 'profile_update' | 'payment_settings' | 'product_upload' | 'order_sync' | 'analytics_event';
  description: string;
  timestamp: Date;
  status: 'pending' | 'syncing' | 'completed' | 'failed';
  retryCount: number;
  maxRetries: number;
  errorMessage?: string;
  dataSize?: string;
}

interface SyncCenterProps {
  isOpen: boolean;
  onClose: () => void;
  testId?: string;
}

// Mock sync operations for demonstration
const createMockOperations = (): SyncOperation[] => [
  {
    id: 'op_1',
    type: 'profile_update',
    description: 'Update business profile with Ghana Card info',
    timestamp: new Date(Date.now() - 2 * 60000), // 2 minutes ago
    status: 'completed',
    retryCount: 0,
    maxRetries: 3,
    dataSize: '2.1 KB'
  },
  {
    id: 'op_2', 
    type: 'payment_settings',
    description: 'Save MTN MoMo payment details',
    timestamp: new Date(Date.now() - 5 * 60000), // 5 minutes ago
    status: 'pending',
    retryCount: 1,
    maxRetries: 3,
    dataSize: '0.8 KB',
    errorMessage: 'Network timeout - will retry'
  },
  {
    id: 'op_3',
    type: 'analytics_event', 
    description: 'Track settings page visit',
    timestamp: new Date(Date.now() - 30000), // 30 seconds ago
    status: 'syncing',
    retryCount: 0,
    maxRetries: 3,
    dataSize: '0.3 KB'
  }
];

export function SyncCenter({ isOpen, onClose, testId = "sync-center" }: SyncCenterProps) {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [operations, setOperations] = useState<SyncOperation[]>(createMockOperations());
  const [isRetrying, setIsRetrying] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(new Date());

  // Monitor network status
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setLastSyncTime(new Date());
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Auto-retry failed operations when back online
  useEffect(() => {
    if (isOnline && !isRetrying) {
      const failedOps = operations.filter(op => op.status === 'failed' && op.retryCount < op.maxRetries);
      if (failedOps.length > 0) {
        retryFailedOperations();
      }
    }
  }, [isOnline]);

  const retryFailedOperations = async () => {
    if (isRetrying) return;
    
    setIsRetrying(true);
    
    // Simulate retry process
    const updatedOps = operations.map(op => {
      if (op.status === 'failed' && op.retryCount < op.maxRetries) {
        return {
          ...op,
          status: 'syncing' as const,
          retryCount: op.retryCount + 1,
          errorMessage: undefined
        };
      }
      return op;
    });
    
    setOperations(updatedOps);
    
    // Simulate async retry results
    setTimeout(() => {
      setOperations(prev => prev.map(op => {
        if (op.status === 'syncing') {
          // 80% success rate for retries
          const success = Math.random() > 0.2;
          return {
            ...op,
            status: success ? 'completed' : 'failed',
            errorMessage: success ? undefined : 'Retry failed - network unstable'
          };
        }
        return op;
      }));
      setIsRetrying(false);
      setLastSyncTime(new Date());
    }, 2000);
  };

  const manualRetry = (operationId: string) => {
    setOperations(prev => prev.map(op => {
      if (op.id === operationId && op.retryCount < op.maxRetries) {
        return {
          ...op,
          status: 'syncing',
          retryCount: op.retryCount + 1,
          errorMessage: undefined
        };
      }
      return op;
    }));

    // Simulate manual retry
    setTimeout(() => {
      setOperations(prev => prev.map(op => {
        if (op.id === operationId && op.status === 'syncing') {
          const success = Math.random() > 0.3;
          return {
            ...op,
            status: success ? 'completed' : 'failed',
            errorMessage: success ? undefined : 'Manual retry failed'
          };
        }
        return op;
      }));
    }, 1500);
  };

  const clearCompleted = () => {
    setOperations(prev => prev.filter(op => op.status !== 'completed'));
  };

  const deleteOperation = (operationId: string) => {
    setOperations(prev => prev.filter(op => op.id !== operationId));
  };

  const getStatusIcon = (status: SyncOperation['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'syncing':
        return <RefreshCw className="h-4 w-4 text-blue-500 animate-spin" />;
      case 'failed':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
    }
  };

  const getStatusColor = (status: SyncOperation['status']) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'syncing':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'failed':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
    }
  };

  const getTypeLabel = (type: SyncOperation['type']) => {
    switch (type) {
      case 'profile_update':
        return 'Profile';
      case 'payment_settings':
        return 'Payment';
      case 'product_upload':
        return 'Product';
      case 'order_sync':
        return 'Order';
      case 'analytics_event':
        return 'Analytics';
    }
  };

  const pendingCount = operations.filter(op => op.status === 'pending' || op.status === 'failed').length;
  const completedCount = operations.filter(op => op.status === 'completed').length;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-gray-900 border-gray-800 text-white max-w-lg max-h-[80vh]" data-testid={testId}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              {isOnline ? (
                <Wifi className="h-5 w-5 text-green-500" />
              ) : (
                <WifiOff className="h-5 w-5 text-red-500" />
              )}
              <Smartphone className="h-5 w-5 text-blue-400" />
            </div>
            <span>Data Sync Center</span>
          </DialogTitle>
          <div className="text-sm text-gray-400">
            Manage your data when network is unstable
          </div>
        </DialogHeader>

        <div className="space-y-4">
          {/* Network Status Card */}
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    {isOnline ? (
                      <>
                        <Signal className="h-4 w-4 text-green-500" />
                        <span className="text-green-400 font-medium">Online</span>
                      </>
                    ) : (
                      <>
                        <WifiOff className="h-4 w-4 text-red-500" />
                        <span className="text-red-400 font-medium">Offline</span>
                      </>
                    )}
                  </div>
                  {lastSyncTime && (
                    <span className="text-gray-400 text-sm">
                      Last sync: {lastSyncTime.toLocaleTimeString()}
                    </span>
                  )}
                </div>
                
                <div className="flex gap-2">
                  {pendingCount > 0 && (
                    <Badge variant="outline" className="text-yellow-400 border-yellow-400">
                      {pendingCount} pending
                    </Badge>
                  )}
                  {completedCount > 0 && (
                    <Badge variant="outline" className="text-green-400 border-green-400">
                      {completedCount} done
                    </Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-2">
            <Button
              onClick={retryFailedOperations}
              disabled={!isOnline || isRetrying || operations.filter(op => op.status === 'failed').length === 0}
              className="flex-1 bg-blue-600 hover:bg-blue-700"
              data-testid="retry-all-button"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isRetrying ? 'animate-spin' : ''}`} />
              {isRetrying ? 'Syncing...' : 'Retry All'}
            </Button>
            
            <Button
              onClick={clearCompleted}
              variant="outline"
              disabled={completedCount === 0}
              className="border-gray-600 text-gray-400 hover:bg-gray-800"
              data-testid="clear-completed-button"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Clear Done
            </Button>
          </div>

          {/* Operations List */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium text-white">Sync Operations</h3>
              <span className="text-sm text-gray-400">{operations.length} total</span>
            </div>
            
            <ScrollArea className="h-64">
              <div className="space-y-2">
                {operations.length === 0 ? (
                  <div className="text-center py-8 text-gray-400">
                    <Smartphone className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>No sync operations</p>
                    <p className="text-sm">Your data is up to date</p>
                  </div>
                ) : (
                  operations.map((operation) => (
                    <Card key={operation.id} className="bg-gray-800 border-gray-700">
                      <CardContent className="p-3">
                        <div className="flex items-start justify-between">
                          <div className="flex gap-3 flex-1">
                            {getStatusIcon(operation.status)}
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <Badge 
                                  variant="outline" 
                                  className={`text-xs ${getStatusColor(operation.status)}`}
                                >
                                  {getTypeLabel(operation.type)}
                                </Badge>
                                {operation.dataSize && (
                                  <span className="text-xs text-gray-500">{operation.dataSize}</span>
                                )}
                              </div>
                              <p className="text-sm text-white mb-1">{operation.description}</p>
                              <p className="text-xs text-gray-400">
                                {operation.timestamp.toLocaleTimeString()}
                                {operation.retryCount > 0 && (
                                  <span className="ml-2">• Retry {operation.retryCount}/{operation.maxRetries}</span>
                                )}
                              </p>
                              {operation.errorMessage && (
                                <p className="text-xs text-red-400 mt-1">{operation.errorMessage}</p>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex gap-1 ml-2">
                            {operation.status === 'failed' && operation.retryCount < operation.maxRetries && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => manualRetry(operation.id)}
                                className="h-6 w-6 p-0 text-blue-400 hover:bg-blue-900"
                                data-testid={`retry-${operation.id}`}
                              >
                                <RefreshCw className="h-3 w-3" />
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => deleteOperation(operation.id)}
                              className="h-6 w-6 p-0 text-gray-400 hover:bg-red-900 hover:text-red-400"
                              data-testid={`delete-${operation.id}`}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </ScrollArea>
          </div>

          {/* Ghana-Specific Help Text */}
          <div className="bg-blue-900/20 border border-blue-800 rounded-lg p-3">
            <div className="flex gap-2">
              <Smartphone className="h-4 w-4 text-blue-400 mt-0.5 flex-shrink-0" />
              <div className="text-sm">
                <p className="text-blue-200 font-medium mb-1">Ghana Mobile Tips:</p>
                <p className="text-blue-300 text-xs leading-relaxed">
                  Your data is saved offline and will sync when your network improves. 
                  Works with MTN, Vodafone, and AirtelTigo connections.
                </p>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}