import { Wifi, WifiOff, Zap, AlertTriangle, Smartphone } from 'lucide-react';
import { useNetworkStatus, GhanaNetworkOptimizer } from '@/hooks/useNetworkStatus';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

// WhatsApp-style minimal indicator - only shows offline state  
export function NetworkStatusIndicator() {
  const networkStatus = useNetworkStatus();
  
  // WhatsApp approach: silent optimization, only show when offline
  if (networkStatus.isOnline) {
    return null; // No indicator when online - optimization happens silently
  }

  return (
    <div className="flex items-center gap-1 text-xs text-muted-foreground" data-testid="network-status-indicator">
      <WifiOff className="w-3 h-3" />
      <span>Offline</span>
    </div>
  );
}

// WhatsApp-style: NO banners, completely silent optimization
export function GhanaNetworkBanner() {
  // Always return null - WhatsApp/TikTok never show network banners
  // All optimization happens silently in the background
  return null;
}