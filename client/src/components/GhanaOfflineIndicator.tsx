import { WifiOff, Database, RotateCcw, CheckCircle, Clock } from 'lucide-react';
import { useGhanaOffline, GhanaOfflineUtils } from '@/hooks/useGhanaOffline';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

export function GhanaOfflineIndicator() {
  const { 
    isOfflineMode, 
    pendingActions, 
    getOfflineStatus, 
    syncPendingActions,
    hasRecentData 
  } = useGhanaOffline();

  const status = getOfflineStatus();

  if (!isOfflineMode && pendingActions.length === 0) {
    return null; // No need to show when online and synced
  }

  return (
    <div className="fixed bottom-20 left-4 right-4 z-50 sm:left-auto sm:right-4 sm:w-80">
      <Card className="bg-orange-50 dark:bg-orange-900/30 border-orange-200 dark:border-orange-700">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2 text-orange-800 dark:text-orange-200">
            {isOfflineMode ? (
              <>
                <WifiOff className="w-4 h-4" />
                Ghana Offline Mode
              </>
            ) : (
              <>
                <RotateCcw className="w-4 h-4" />
                Syncing Data
              </>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          {isOfflineMode ? (
            <div className="space-y-2">
              <p className="text-xs text-orange-700 dark:text-orange-300">
                Working offline like WhatsApp! Your actions are saved and will sync when back online.
              </p>
              
              {hasRecentData() && (
                <div className="flex items-center gap-1 text-xs text-orange-600 dark:text-orange-400">
                  <Database className="w-3 h-3" />
                  <span>Offline data available for browsing</span>
                </div>
              )}
              
              {pendingActions.length > 0 && (
                <div className="flex items-center gap-1 text-xs text-orange-600 dark:text-orange-400">
                  <Clock className="w-3 h-3" />
                  <span>{pendingActions.length} actions waiting to sync</span>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-orange-700 dark:text-orange-300">
                  Syncing {pendingActions.length} actions...
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={syncPendingActions}
                  className="h-6 px-2 text-xs border-orange-300"
                >
                  Sync Now
                </Button>
              </div>
              
              <div className="text-xs text-orange-600 dark:text-orange-400">
                Data saved: {GhanaOfflineUtils.getDataSavings(pendingActions.length)}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// Full offline mode overlay for when completely disconnected
export function GhanaOfflineOverlay() {
  const { isOfflineMode, hasRecentData } = useGhanaOffline();

  if (!isOfflineMode) return null;

  const features = {
    'browsing': 'Browse cached products and sellers',
    'transactions': 'Process sales (sync when online)',
    'messages': 'Send messages (queue for delivery)',
    'data': 'View recent market data'
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-white dark:bg-gray-800">
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mb-3">
            <WifiOff className="w-6 h-6 text-orange-600" />
          </div>
          <CardTitle className="text-lg">Ghana Offline Mode</CardTitle>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            No internet connection detected. You can still use many features offline!
          </p>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3">
            <h4 className="font-medium text-green-800 dark:text-green-200 text-sm mb-2">
              ✅ Available Offline:
            </h4>
            <ul className="text-xs space-y-1 text-green-700 dark:text-green-300">
              {Object.entries(features).map(([key, description]) => (
                <li key={key}>• {description as string}</li>
              ))}
            </ul>
          </div>

          {hasRecentData() && (
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3">
              <div className="flex items-center gap-2 text-blue-800 dark:text-blue-200 text-sm">
                <Database className="w-4 h-4" />
                <span>Recent data cached for offline browsing</span>
              </div>
            </div>
          )}

          <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-3">
            <p className="text-xs text-gray-600 dark:text-gray-400">
              💡 Just like WhatsApp, your messages and actions are saved locally. 
              Everything will sync automatically when you're back online.
            </p>
          </div>

          <Button 
            className="w-full" 
            onClick={() => window.location.reload()}
            data-testid="button-retry-connection"
          >
            Try Again
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}