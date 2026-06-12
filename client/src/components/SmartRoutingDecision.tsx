import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  MessageSquare, 
  Smartphone, 
  ArrowRight, 
  Zap, 
  DollarSign,
  Clock,
  CheckCircle
} from 'lucide-react';
import { useSocialBundleStrategy } from '@/hooks/useSocialBundleStrategy';
import { motion } from 'framer-motion';

interface SmartRoutingDecisionProps {
  userAction: 'price-check' | 'product-browse' | 'seller-contact' | 'purchase';
  onRouteDecision: (route: 'whatsapp' | 'app', reason: string) => void;
}

export function SmartRoutingDecision({ userAction, onRouteDecision }: SmartRoutingDecisionProps) {
  const { bundleDetection, getCurrentStrategy, isWhatsAppOptimal, recommendWhatsApp } = useSocialBundleStrategy();
  const [countdown, setCountdown] = useState(5);
  const [showDecision, setShowDecision] = useState(false);
  
  const strategy = getCurrentStrategy();

  useEffect(() => {
    // Auto-route based on bundle detection
    const timer = setTimeout(() => {
      if (recommendWhatsApp && userAction !== 'purchase') {
        onRouteDecision('whatsapp', 'Optimal for your social bundle');
      } else if (strategy.route === 'full-app') {
        onRouteDecision('app', 'Full experience available');
      } else {
        setShowDecision(true);
      }
    }, 2000);

    // Countdown timer
    const countdownTimer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(countdownTimer);
          // Default to WhatsApp for Ghana market
          onRouteDecision('whatsapp', 'Auto-selected for data savings');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearTimeout(timer);
      clearInterval(countdownTimer);
    };
  }, [userAction, recommendWhatsApp, strategy.route, onRouteDecision]);

  const getActionDescription = () => {
    switch (userAction) {
      case 'price-check':
        return 'Compare prices across sellers';
      case 'product-browse':
        return 'Browse products and reviews';
      case 'seller-contact':
        return 'Contact seller directly';
      case 'purchase':
        return 'Complete your purchase';
      default:
        return 'Continue with action';
    }
  };

  const getWhatsAppBenefit = () => {
    switch (bundleDetection.bundleType) {
      case 'whatsapp-only':
        return 'Uses no extra data - included in your WhatsApp bundle';
      case 'social-media':
        return 'Minimal data usage - perfect for social bundles';
      default:
        return 'Data-efficient option for price checking';
    }
  };

  const getAppBenefit = () => {
    if (strategy.route === 'full-app') {
      return 'Full visual experience with photos and videos';
    }
    return 'Rich interface with compressed images';
  };

  if (!showDecision) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white dark:bg-gray-900 rounded-2xl p-6 max-w-sm w-full shadow-2xl"
        >
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-blue-600 rounded-full mx-auto flex items-center justify-center">
              <Zap className="w-8 h-8 text-white" />
            </div>
            
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Smart Routing Active
              </h3>
              <p className="text-sm text-muted-foreground">
                Analyzing your data plan for the best experience...
              </p>
            </div>

            <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Bundle Detected:</span>
                <Badge className={bundleDetection.bundleType === 'whatsapp-only' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}>
                  {bundleDetection.bundleType.replace('-', ' ')}
                </Badge>
              </div>
              <div className="text-xs text-muted-foreground">
                {strategy.message}
              </div>
            </div>

            <div className="flex items-center justify-center gap-2">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                Auto-selecting in {countdown}s...
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white dark:bg-gray-900 rounded-2xl p-6 max-w-md w-full shadow-2xl"
      >
        <div className="space-y-4">
          {/* Header */}
          <div className="text-center">
            <h3 className="text-lg font-semibold text-foreground mb-2">
              Choose Your Experience
            </h3>
            <p className="text-sm text-muted-foreground">
              {getActionDescription()}
            </p>
          </div>

          {/* Bundle Status */}
          <div className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-950 dark:to-blue-950 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Your Bundle:</span>
              <Badge className="bg-green-100 text-green-800">
                {bundleDetection.bundleType.replace('-', ' ')}
              </Badge>
            </div>
            {bundleDetection.estimatedDataLeft !== 'unknown' && (
              <div className="text-xs text-muted-foreground mt-1">
                Data remaining: {bundleDetection.estimatedDataLeft}
              </div>
            )}
          </div>

          {/* Routing Options */}
          <div className="space-y-3">
            {/* WhatsApp Option */}
            <Card className={`cursor-pointer border-2 transition-all ${recommendWhatsApp ? 'border-green-500 bg-green-50 dark:bg-green-950' : 'border-gray-200 dark:border-gray-700'}`}>
              <CardContent className="p-4" onClick={() => onRouteDecision('whatsapp', 'User selected WhatsApp')}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                      <MessageSquare className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <div className="font-medium text-foreground">WhatsApp Experience</div>
                      <div className="text-xs text-muted-foreground">
                        {getWhatsAppBenefit()}
                      </div>
                    </div>
                  </div>
                  {recommendWhatsApp && (
                    <Badge className="bg-green-100 text-green-800">
                      Recommended
                    </Badge>
                  )}
                </div>
                
                <div className="mt-3 flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-green-600" />
                  <span className="text-xs text-green-700 dark:text-green-300">
                    Free with social bundles • Zero extra cost
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* App Option */}
            <Card className="cursor-pointer border-2 border-gray-200 dark:border-gray-700 hover:border-blue-500 transition-all">
              <CardContent className="p-4" onClick={() => onRouteDecision('app', 'User selected app')}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                      <Smartphone className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <div className="font-medium text-foreground">Full App Experience</div>
                      <div className="text-xs text-muted-foreground">
                        {getAppBenefit()}
                      </div>
                    </div>
                  </div>
                  {strategy.route === 'full-app' && (
                    <Badge className="bg-blue-100 text-blue-800">
                      Available
                    </Badge>
                  )}
                </div>
                
                <div className="mt-3 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-blue-600" />
                  <span className="text-xs text-blue-700 dark:text-blue-300">
                    {strategy.route === 'full-app' ? 'Full features • Rich visuals' : 'Data-optimized • Compressed media'}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Auto-select countdown */}
          <div className="text-center">
            <div className="text-xs text-muted-foreground mb-2">
              Auto-selecting WhatsApp in {countdown}s
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setCountdown(30)}
              className="text-xs"
              data-testid="button-extend-time"
            >
              Need more time?
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// Smart routing hook for automatic decisions
export function useSmartRouting() {
  const { bundleDetection, recommendWhatsApp, getCurrentStrategy } = useSocialBundleStrategy();
  
  const getAutoRoute = (action: string) => {
    // Purchase actions always use app for security
    if (action === 'purchase') {
      return { route: 'app', reason: 'Secure payment processing' };
    }

    // WhatsApp-only bundles route to WhatsApp
    if (bundleDetection.bundleType === 'whatsapp-only') {
      return { route: 'whatsapp', reason: 'Included in your WhatsApp bundle' };
    }

    // Data-critical users on social bundles
    if (recommendWhatsApp && bundleDetection.estimatedDataLeft === 'critical') {
      return { route: 'whatsapp', reason: 'Conserving remaining data' };
    }

    // Full data users get app experience
    if (bundleDetection.bundleType === 'full-data') {
      return { route: 'app', reason: 'Full experience available' };
    }

    // Default to asking user
    return null;
  };

  return {
    getAutoRoute,
    bundleDetection,
    recommendWhatsApp
  };
}