import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { 
  ChevronDown, 
  ChevronUp, 
  Info, 
  BarChart3, 
  Settings, 
  Users,
  Target,
  Lock,
  CheckCircle,
  Star,
  Zap
} from "lucide-react";
import { cn } from "@/lib/utils";

// Progressive disclosure wrapper
interface ProgressiveDisclosureProps {
  children: React.ReactNode;
  title: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  description?: string;
  isUnlocked?: boolean;
  unlockCriteria?: string;
  defaultOpen?: boolean;
  preview?: React.ReactNode;
}

export function ProgressiveDisclosure({
  children,
  title,
  level,
  description,
  isUnlocked = true,
  unlockCriteria,
  defaultOpen = false,
  preview
}: ProgressiveDisclosureProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  const levelConfig = {
    beginner: { color: 'green', icon: <CheckCircle className="w-4 h-4" />, label: 'Essential' },
    intermediate: { color: 'blue', icon: <Star className="w-4 h-4" />, label: 'Helpful' },
    advanced: { color: 'purple', icon: <Zap className="w-4 h-4" />, label: 'Pro' }
  };

  const config = levelConfig[level];

  if (!isUnlocked) {
    return (
      <Card className="border-dashed border-gray-300 bg-gray-50 dark:bg-gray-800/50">
        <CardContent className="p-4 text-center">
          <Lock className="w-8 h-8 text-gray-400 mx-auto mb-2" />
          <h3 className="font-semibold text-gray-600 dark:text-gray-300">{title}</h3>
          {description && (
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{description}</p>
          )}
          {unlockCriteria && (
            <p className="text-xs text-gray-400 mt-2">
              🔓 Unlock: {unlockCriteria}
            </p>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-l-4" style={{ borderLeftColor: `var(--${config.color}-500)` }}>
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <CardHeader className="pb-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className={cn(
                  "p-1 rounded-full",
                  `bg-${config.color}-100 text-${config.color}-600 dark:bg-${config.color}-900/20 dark:text-${config.color}-400`
                )}>
                  {config.icon}
                </div>
                <div>
                  <CardTitle className="text-base">{title}</CardTitle>
                  {description && (
                    <p className="text-sm text-muted-foreground">{description}</p>
                  )}
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Badge 
                  variant="outline" 
                  className={`text-${config.color}-600 border-${config.color}-200`}
                >
                  {config.label}
                </Badge>
                {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </div>
            </div>
          </CardHeader>
        </CollapsibleTrigger>
        
        {/* Preview when collapsed */}
        {!isOpen && preview && (
          <CardContent className="pt-0 pb-4">
            <div className="text-sm text-muted-foreground border-l-2 border-gray-200 pl-3">
              {preview}
            </div>
          </CardContent>
        )}
        
        {/* Full content when expanded */}
        <CollapsibleContent>
          <CardContent className="pt-0">
            {children}
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}

// User level detection hook
export function useUserLevel() {
  const [userLevel, setUserLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  
  useEffect(() => {
    // Calculate user level based on usage metrics
    const calculateLevel = () => {
      const userData = JSON.parse(localStorage.getItem('userData') || '{}');
      const salesCount = userData.totalSales || 0;
      const daysActive = userData.daysActive || 0;
      const featuresUsed = userData.featuresUsed || [];
      
      if (salesCount >= 50 || daysActive >= 14 || featuresUsed.length >= 5) {
        return 'advanced';
      } else if (salesCount >= 10 || daysActive >= 7 || featuresUsed.length >= 3) {
        return 'intermediate';
      }
      return 'beginner';
    };
    
    setUserLevel(calculateLevel());
  }, []);
  
  return userLevel;
}

// Smart feature suggestions based on user behavior
interface FeatureSuggestionProps {
  feature: {
    name: string;
    description: string;
    benefit: string;
    icon: React.ReactNode;
    action: () => void;
  };
  trigger?: 'usage' | 'time' | 'achievement';
  isVisible: boolean;
  onDismiss: () => void;
}

export function FeatureSuggestion({ feature, isVisible, onDismiss }: FeatureSuggestionProps) {
  if (!isVisible) return null;

  return (
    <div className="fixed bottom-24 right-4 left-4 md:left-auto md:w-80 z-40 animate-in slide-in-from-bottom-4 duration-300">
      <Card className="border-blue-200 bg-blue-50 dark:bg-blue-900/20">
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-2">
            <div className="flex items-center space-x-2">
              <div className="p-1 bg-blue-500 rounded-full text-white">
                {feature.icon}
              </div>
              <span className="text-sm font-medium text-blue-800 dark:text-blue-200">
                💡 Suggestion
              </span>
            </div>
            <button
              onClick={onDismiss}
              className="text-blue-600 hover:text-blue-800 text-sm"
            >
              ×
            </button>
          </div>
          
          <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-1">
            {feature.name}
          </h4>
          <p className="text-sm text-blue-700 dark:text-blue-300 mb-2">
            {feature.description}
          </p>
          <p className="text-xs text-blue-600 dark:text-blue-400 mb-3">
            ✨ {feature.benefit}
          </p>
          
          <div className="flex space-x-2">
            <Button
              size="sm"
              onClick={() => {
                feature.action();
                onDismiss();
              }}
              className="bg-blue-500 hover:bg-blue-600 text-white text-xs"
            >
              Try it now
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={onDismiss}
              className="text-blue-600 hover:text-blue-800 text-xs"
            >
              Maybe later
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Adaptive UI based on user experience
interface AdaptiveUIProps {
  children: React.ReactNode;
  userLevel: 'beginner' | 'intermediate' | 'advanced';
  feature: string;
}

export function AdaptiveUI({ children, userLevel, feature }: AdaptiveUIProps) {
  // Track feature usage
  useEffect(() => {
    const featuresUsed = JSON.parse(localStorage.getItem('featuresUsed') || '[]');
    if (!featuresUsed.includes(feature)) {
      featuresUsed.push(feature);
      localStorage.setItem('featuresUsed', JSON.stringify(featuresUsed));
    }
  }, [feature]);

  // Beginner mode: Show with helpful hints
  if (userLevel === 'beginner') {
    return (
      <div className="relative">
        {children}
        <div className="absolute top-2 right-2">
          <Info className="w-4 h-4 text-blue-500" />
        </div>
      </div>
    );
  }

  // Advanced mode: Compact view
  if (userLevel === 'advanced') {
    return (
      <div className="compact-view">
        {children}
      </div>
    );
  }

  // Intermediate: Standard view
  return <>{children}</>;
}

// Hook for managing progressive features
export function useProgressiveFeatures() {
  const userLevel = useUserLevel();
  const [unlockedFeatures, setUnlockedFeatures] = useState<string[]>([]);
  
  useEffect(() => {
    // Load unlocked features from storage
    const unlocked = JSON.parse(localStorage.getItem('unlockedFeatures') || '[]');
    setUnlockedFeatures(unlocked);
  }, []);

  const unlockFeature = (featureId: string) => {
    const updated = [...unlockedFeatures, featureId];
    setUnlockedFeatures(updated);
    localStorage.setItem('unlockedFeatures', JSON.stringify(updated));
  };

  const isFeatureUnlocked = (featureId: string) => {
    return unlockedFeatures.includes(featureId);
  };

  return {
    userLevel,
    unlockedFeatures,
    unlockFeature,
    isFeatureUnlocked
  };
}