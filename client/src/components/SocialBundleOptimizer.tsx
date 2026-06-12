import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Smartphone, 
  Wifi, 
  DollarSign, 
  MessageSquare, 
  Zap,
  AlertTriangle,
  CheckCircle,
  ArrowRight,
  Settings,
  Globe
} from 'lucide-react';
import { useSocialBundleStrategy } from '@/hooks/useSocialBundleStrategy';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';

interface SocialBundleOptimizerProps {
  onStrategyChange?: (strategy: any) => void;
  showFullInterface?: boolean;
}

export function SocialBundleOptimizer({ onStrategyChange, showFullInterface = true }: SocialBundleOptimizerProps) {
  const { 
    bundleDetection, 
    getCurrentStrategy, 
    setBundlePreference,
    isWhatsAppOptimal,
    shouldCompress,
    recommendWhatsApp
  } = useSocialBundleStrategy();
  
  const networkStatus = useNetworkStatus();
  const [showSettings, setShowSettings] = useState(false);
  
  const strategy = getCurrentStrategy();
  
  const getBundleIcon = () => {
    switch (bundleDetection.bundleType) {
      case 'whatsapp-only': return <MessageSquare className="w-4 h-4" />;
      case 'social-media': return <Smartphone className="w-4 h-4" />;
      case 'full-data': return <Wifi className="w-4 h-4" />;
      default: return <Globe className="w-4 h-4" />;
    }
  };

  const getBundleColor = () => {
    switch (bundleDetection.bundleType) {
      case 'whatsapp-only': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'social-media': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'full-data': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getDataRemainingColor = () => {
    switch (bundleDetection.estimatedDataLeft) {
      case 'critical': return 'text-red-600 dark:text-red-400';
      case 'low': return 'text-orange-600 dark:text-orange-400';
      case 'moderate': return 'text-yellow-600 dark:text-yellow-400';
      case 'plenty': return 'text-green-600 dark:text-green-400';
      default: return 'text-gray-600 dark:text-gray-400';
    }
  };

  const handleBundlePreference = (preference: string) => {
    setBundlePreference(preference);
    setShowSettings(false);
    // Trigger re-detection
    window.location.reload();
  };

  if (!showFullInterface) {
    // WhatsApp-style: completely silent - no compact banner
    return null;
  }

  return (
    <Card className="border-green-200 dark:border-green-800 bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 dark:from-gray-900 dark:to-gray-800">
      <CardContent className="p-4 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
              {getBundleIcon()}
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Ghana Bundle Optimizer</h3>
              <p className="text-xs text-muted-foreground">Smart routing for your data plan</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowSettings(!showSettings)}
            data-testid="button-bundle-settings"
          >
            <Settings className="w-4 h-4" />
          </Button>
        </div>

        {/* Current Detection */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-3 space-y-2">
          <div className="flex items-center justify-between">
            <Badge className={getBundleColor()}>
              {getBundleIcon()}
              <span className="ml-1 capitalize">{bundleDetection.bundleType.replace('-', ' ')}</span>
            </Badge>
            <div className="text-right">
              <div className="text-xs text-muted-foreground">Confidence</div>
              <div className="text-sm font-medium">{Math.round(bundleDetection.confidence * 100)}%</div>
            </div>
          </div>
          
          <div className="text-sm text-muted-foreground">
            {strategy.message}
          </div>

          {bundleDetection.estimatedDataLeft !== 'unknown' && (
            <div className="flex items-center gap-2">
              <div className={`text-sm font-medium ${getDataRemainingColor()}`}>
                Data remaining: {bundleDetection.estimatedDataLeft}
              </div>
              {bundleDetection.estimatedDataLeft === 'critical' && (
                <AlertTriangle className="w-4 h-4 text-red-500" />
              )}
            </div>
          )}
        </div>

        {/* Recommendations */}
        <div className="space-y-2">
          <h4 className="text-sm font-medium">Recommended Actions:</h4>
          
          {recommendWhatsApp && (
            <div className="flex items-center gap-2 p-2 bg-green-50 dark:bg-green-950 rounded-lg">
              <MessageSquare className="w-4 h-4 text-green-600" />
              <span className="text-sm text-green-800 dark:text-green-200">
                Use WhatsApp for unlimited browsing
              </span>
              <Button size="sm" variant="outline" className="ml-auto" data-testid="button-open-whatsapp">
                <ArrowRight className="w-3 h-3" />
              </Button>
            </div>
          )}

          {shouldCompress && (
            <div className="flex items-center gap-2 p-2 bg-blue-50 dark:bg-blue-950 rounded-lg">
              <Zap className="w-4 h-4 text-blue-600" />
              <span className="text-sm text-blue-800 dark:text-blue-200">
                Images auto-compressed to save data
              </span>
              <CheckCircle className="w-4 h-4 text-blue-600 ml-auto" />
            </div>
          )}

          <div className="flex items-center gap-2 p-2 bg-purple-50 dark:bg-purple-950 rounded-lg">
            <DollarSign className="w-4 h-4 text-purple-600" />
            <span className="text-sm text-purple-800 dark:text-purple-200">
              Savings mode: {bundleDetection.dailyBudget} budget detected
            </span>
          </div>
        </div>

        {/* Bundle Settings */}
        {showSettings && (
          <div className="border-t pt-4 space-y-3">
            <h4 className="text-sm font-medium">Tell us your data plan:</h4>
            
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleBundlePreference('micro-daily')}
                className="justify-start"
                data-testid="button-bundle-micro"
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                Daily WhatsApp
                <Badge className="ml-auto text-xs">GH₵2-5</Badge>
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleBundlePreference('weekly-small')}
                className="justify-start"
                data-testid="button-bundle-weekly"
              >
                <Smartphone className="w-4 h-4 mr-2" />
                Weekly Social
                <Badge className="ml-auto text-xs">GH₵10-20</Badge>
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleBundlePreference('monthly-medium')}
                className="justify-start"
                data-testid="button-bundle-monthly"
              >
                <Wifi className="w-4 h-4 mr-2" />
                Monthly Plan
                <Badge className="ml-auto text-xs">GH₵50-100</Badge>
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleBundlePreference('unlimited')}
                className="justify-start"
                data-testid="button-bundle-unlimited"
              >
                <Globe className="w-4 h-4 mr-2" />
                Unlimited
                <Badge className="ml-auto text-xs">GH₵200+</Badge>
              </Button>
            </div>
          </div>
        )}

        {/* Network Status */}
        <div className="text-xs text-muted-foreground border-t pt-2">
          Network: {networkStatus.connectionType} • {networkStatus.dataMode} mode • 
          {networkStatus.rtt}ms • {networkStatus.downlink.toFixed(1)} Mbps
        </div>
      </CardContent>
    </Card>
  );
}

// Compact version for navigation
export function SocialBundleBanner() {
  return <SocialBundleOptimizer showFullInterface={false} />;
}