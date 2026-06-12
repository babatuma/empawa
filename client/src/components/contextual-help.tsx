import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  HelpCircle, 
  X, 
  Lightbulb, 
  CheckCircle, 
  ArrowRight,
  Target,
  Zap,
  Star,
  TrendingUp,
  Users
} from "lucide-react";

interface ContextualHelpProps {
  context: 'dashboard' | 'record-sale' | 'receivables' | 'onboarding';
  trigger?: 'auto' | 'manual';
  onDismiss?: () => void;
}

const helpContent = {
  dashboard: {
    title: "Your Seller Dashboard",
    tips: [
      {
        icon: <Target className="w-4 h-4" />,
        title: "Quick Actions",
        description: "The big buttons are your most important actions - record sales and check who owes you.",
        priority: "high"
      },
      {
        icon: <TrendingUp className="w-4 h-4" />,
        title: "Today's Performance",
        description: "See how much you've made today and track your progress toward your goals.",
        priority: "medium"
      },
      {
        icon: <Star className="w-4 h-4" />,
        title: "Trust Score",
        description: "Your trust score helps customers feel confident buying from you. Higher scores = more sales!",
        priority: "high"
      }
    ],
    nextStep: "Try recording your first sale to see how easy it is!"
  },
  'record-sale': {
    title: "Recording Sales",
    tips: [
      {
        icon: <Zap className="w-4 h-4" />,
        title: "Cash vs Credit",
        description: "Cash sales are instant, credit sales help you build customer relationships and track what's owed.",
        priority: "high"
      },
      {
        icon: <Users className="w-4 h-4" />,
        title: "Customer Info",
        description: "Adding customer phone numbers helps you send payment reminders and build trust scores.",
        priority: "medium"
      },
      {
        icon: <CheckCircle className="w-4 h-4" />,
        title: "Auto-Save Feature",
        description: "15% of cash sales are automatically saved to your digital safe - building your financial security!",
        priority: "high"
      }
    ],
    nextStep: "Complete this sale to see your dashboard update in real-time!"
  },
  receivables: {
    title: "Managing Credit Sales",
    tips: [
      {
        icon: <Target className="w-4 h-4" />,
        title: "Color Coding",
        description: "Green = paid on time, Yellow = slightly late, Red = significantly overdue. Focus on red ones first!",
        priority: "high"
      },
      {
        icon: <Star className="w-4 h-4" />,
        title: "Trust Scores",
        description: "Customer trust scores help you decide who to give credit to. 80+ = safe, 60+ = okay, below 60 = be careful.",
        priority: "medium"
      },
      {
        icon: <Zap className="w-4 h-4" />,
        title: "Quick Actions",
        description: "Send reminders with one tap, or mark as paid when customers pay you back.",
        priority: "high"
      }
    ],
    nextStep: "Try sending a reminder to see how easy customer follow-up can be!"
  },
  onboarding: {
    title: "Welcome to Your Success Journey",
    tips: [
      {
        icon: <Target className="w-4 h-4" />,
        title: "Start Simple",
        description: "Focus on recording sales first - everything else builds from there.",
        priority: "high"
      },
      {
        icon: <TrendingUp className="w-4 h-4" />,
        title: "Build Gradually",
        description: "As you use the app more, you'll unlock advanced features like detailed analytics and customer insights.",
        priority: "medium"
      },
      {
        icon: <Star className="w-4 h-4" />,
        title: "Your Success Matters",
        description: "Every sale you record helps build your credit profile - opening doors to loans and business opportunities.",
        priority: "high"
      }
    ],
    nextStep: "Ready to make your first sale entry?"
  }
};

export default function ContextualHelp({ context, trigger = 'manual', onDismiss }: ContextualHelpProps) {
  const [isVisible, setIsVisible] = useState(trigger === 'auto');
  const [currentTip, setCurrentTip] = useState(0);
  
  const content = helpContent[context];
  const highPriorityTips = content.tips.filter(tip => tip.priority === 'high');
  const tips = trigger === 'auto' ? highPriorityTips : content.tips;

  if (!isVisible && trigger === 'manual') {
    return (
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsVisible(true)}
        className="fixed bottom-20 right-4 z-50 bg-purple-500 text-white hover:bg-purple-600 rounded-full w-12 h-12 shadow-lg"
        data-testid="help-trigger"
      >
        <HelpCircle className="w-5 h-5" />
      </Button>
    );
  }

  if (!isVisible) return null;

  const handleDismiss = () => {
    setIsVisible(false);
    onDismiss?.();
  };

  const nextTip = () => {
    if (currentTip < tips.length - 1) {
      setCurrentTip(currentTip + 1);
    } else {
      handleDismiss();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-sm">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Lightbulb className="w-5 h-5 text-yellow-500" />
              <span className="font-medium text-sm">Quick Tip</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDismiss}
              className="h-6 w-6 p-0"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

          <div className="space-y-4">
            <h3 className="font-bold text-lg">{content.title}</h3>
            
            <div className="space-y-3">
              <div className="flex items-start space-x-3 p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                <div className="text-purple-600 mt-1">
                  {tips[currentTip].icon}
                </div>
                <div>
                  <div className="font-medium text-sm">{tips[currentTip].title}</div>
                  <div className="text-sm text-muted-foreground mt-1">
                    {tips[currentTip].description}
                  </div>
                </div>
              </div>
              
              {tips[currentTip].priority === 'high' && (
                <Badge variant="secondary" className="bg-green-100 text-green-800">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Important
                </Badge>
              )}
            </div>

            {currentTip === tips.length - 1 && (
              <div className="bg-gradient-to-r from-green-500 to-blue-500 p-3 rounded-lg text-white text-sm">
                <div className="flex items-center space-x-2">
                  <Target className="w-4 h-4" />
                  <span className="font-medium">Next Step:</span>
                </div>
                <div className="mt-1 opacity-90">
                  {content.nextStep}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between">
              <div className="text-xs text-muted-foreground">
                {currentTip + 1} of {tips.length}
              </div>
              <div className="flex space-x-2">
                {currentTip > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentTip(currentTip - 1)}
                  >
                    Back
                  </Button>
                )}
                <Button
                  size="sm"
                  onClick={nextTip}
                  className="bg-purple-500 hover:bg-purple-600"
                >
                  {currentTip === tips.length - 1 ? (
                    <div className="flex items-center space-x-1">
                      <span>Got it!</span>
                      <CheckCircle className="w-3 h-3" />
                    </div>
                  ) : (
                    <div className="flex items-center space-x-1">
                      <span>Next</span>
                      <ArrowRight className="w-3 h-3" />
                    </div>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Hook for managing contextual help
export function useContextualHelp() {
  const [activeContext, setActiveContext] = useState<string | null>(null);
  
  const showHelp = (context: string) => {
    // Check if user has seen this help before
    const seenHelp = JSON.parse(localStorage.getItem('seenHelp') || '[]');
    if (!seenHelp.includes(context)) {
      setActiveContext(context);
    }
  };
  
  const hideHelp = () => {
    if (activeContext) {
      // Mark as seen
      const seenHelp = JSON.parse(localStorage.getItem('seenHelp') || '[]');
      seenHelp.push(activeContext);
      localStorage.setItem('seenHelp', JSON.stringify(seenHelp));
    }
    setActiveContext(null);
  };
  
  return { activeContext, showHelp, hideHelp };
}