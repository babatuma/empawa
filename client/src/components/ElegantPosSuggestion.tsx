import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useLocation } from 'wouter';
import { 
  Sparkles, 
  Tablet, 
  Zap, 
  X, 
  ChevronRight, 
  Clock,
  TrendingUp,
  Users
} from 'lucide-react';

interface ElegantPosSuggestionProps {
  isEligible: boolean;
  screenSize: 'mobile' | 'tablet' | 'desktop';
  businessType?: string;
  onToggleMode: (mode: 'quick' | 'pos') => void;
  currentMode: 'quick' | 'pos';
  showSuggestion: boolean;
  onDismiss: () => void;
}

export function ElegantPosSuggestion({
  isEligible,
  screenSize,
  businessType,
  onToggleMode,
  currentMode,
  showSuggestion,
  onDismiss
}: ElegantPosSuggestionProps) {
  const { toast } = useToast();
  const [isAnimating, setIsAnimating] = useState(false);
  
  // Don't show on mobile or if not eligible for POS features
  if (!isEligible || screenSize === 'mobile') {
    return null;
  }

  const [, setLocation] = useLocation();
  
  const handleModeSwitch = (mode: 'quick' | 'pos') => {
    if (mode === currentMode) return;
    
    setIsAnimating(true);
    
    // Route to appropriate interface
    setTimeout(() => {
      if (mode === 'pos') {
        // Navigate to intelligent POS system (auto-detects seller type)
        setLocation('/pos');
        
        toast({
          title: "🎉 Professional POS Loading!",
          description: "Redirecting to your personalized business interface...",
          duration: 3000
        });
      } else {
        // Stay on current page for quick sale mode
        onToggleMode(mode);
        setIsAnimating(false);
        
        toast({
          title: "⚡ Quick Sale Mode",
          description: "Back to lightning-fast 10-second sales.",
          duration: 2000
        });
      }
    }, 150);
  };

  const getBenefitsForBusinessType = () => {
    switch (businessType?.toLowerCase()) {
      case 'restaurant':
      case 'food_vendor':
        return [
          { icon: <Users className="w-4 h-4" />, text: "Restaurant order system" },
          { icon: <Clock className="w-4 h-4" />, text: "Kitchen queue management" },
          { icon: <TrendingUp className="w-4 h-4" />, text: "Menu & table management" }
        ];
      case 'retail':
      case 'general_store':
        return [
          { icon: <Tablet className="w-4 h-4" />, text: "Retail POS system" },
          { icon: <Users className="w-4 h-4" />, text: "Customer & inventory tracking" },
          { icon: <TrendingUp className="w-4 h-4" />, text: "Professional retail interface" }
        ];
      case 'wholesale':
        return [
          { icon: <Users className="w-4 h-4" />, text: "Wholesale POS system" },
          { icon: <TrendingUp className="w-4 h-4" />, text: "Customer & pricing management" },
          { icon: <Tablet className="w-4 h-4" />, text: "Bulk sales interface" }
        ];
      default:
        return [
          { icon: <Tablet className="w-4 h-4" />, text: "Personalized POS system" },
          { icon: <Users className="w-4 h-4" />, text: "Smart business interface" },
          { icon: <TrendingUp className="w-4 h-4" />, text: "Auto-detects your business type" }
        ];
    }
  };

  const benefits = getBenefitsForBusinessType();

  return (
    <div className="mb-6 animate-in slide-in-from-top-2 duration-300">
      {/* Contextual Suggestion Banner - only show when suggestion is enabled */}
      {showSuggestion && currentMode === 'quick' && (
        <Card className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950 border-blue-200 dark:border-blue-800">
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-1">
                    Perfect screen size for POS Mode ✨
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                    Your {screenSize} screen is perfect for our intelligent POS system that adapts to your business type.
                  </p>
                  
                  {/* Benefits Preview */}
                  <div className="flex flex-wrap gap-2 mb-3">
                    {benefits.slice(0, 2).map((benefit, index) => (
                      <Badge key={index} variant="secondary" className="text-xs bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300">
                        {benefit.icon}
                        <span className="ml-1">{benefit.text}</span>
                      </Badge>
                    ))}
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <Button
                      onClick={() => handleModeSwitch('pos')}
                      size="sm"
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                      disabled={isAnimating}
                      data-testid="try-pos-mode"
                    >
                      <Tablet className="w-4 h-4 mr-2" />
                      Try POS Mode
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                    <Button
                      onClick={onDismiss}
                      variant="ghost"
                      size="sm"
                      className="text-gray-500 hover:text-gray-700"
                      data-testid="button-maybe-later"
                    >
                      Maybe later
                    </Button>
                  </div>
                </div>
              </div>
              <Button
                onClick={onDismiss}
                variant="ghost"
                size="sm"
                className="p-1 text-gray-400 hover:text-gray-600"
                data-testid="dismiss-pos-suggestion"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Elegant Mode Toggle */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Sales Interface:</span>
          
          {/* Toggle Chip */}
          <div className="inline-flex items-center bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
            <button
              onClick={() => handleModeSwitch('quick')}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                currentMode === 'quick'
                  ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
              disabled={isAnimating}
              data-testid="toggle-quick-sale"
            >
              <Zap className="w-4 h-4 mr-2 inline" />
              Quick Sale
            </button>
            <button
              onClick={() => handleModeSwitch('pos')}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                currentMode === 'pos'
                  ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
              disabled={isAnimating}
              data-testid="toggle-pos-mode"
            >
              <Tablet className="w-4 h-4 mr-2 inline" />
              POS Mode
              {currentMode === 'pos' && <Sparkles className="w-4 h-4 ml-2 inline text-blue-500" />}
            </button>
          </div>
        </div>

        {/* Mode Benefits Badge */}
        {currentMode === 'pos' && (
          <Badge variant="secondary" className="text-xs bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300 animate-in fade-in duration-300">
            <TrendingUp className="w-3 h-3 mr-1" />
            Enhanced for {screenSize}
          </Badge>
        )}
      </div>

      {/* Smooth transition loading state */}
      {isAnimating && (
        <div className="text-center py-4">
          <div className="inline-flex items-center space-x-2 text-sm text-gray-500">
            <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin"></div>
            <span>Switching interface...</span>
          </div>
        </div>
      )}
    </div>
  );
}