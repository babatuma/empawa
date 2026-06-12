import React, { useEffect, useState } from 'react';
import { MilestoneCelebration, useCelebration, SuccessAnimation } from '@/components/micro-interactions';
import { FeatureSuggestion } from '@/components/progressive-disclosure';
import { useToast } from '@/hooks/use-toast';
import { 
  Trophy, 
  Target, 
  Star, 
  TrendingUp, 
  Users, 
  Gift,
  CheckCircle,
  Zap,
  BarChart3
} from 'lucide-react';

// Milestone definitions for sellers
const SELLER_MILESTONES = {
  firstSale: {
    title: "First Sale Recorded!",
    description: "You've taken the first step to building your digital business profile.",
    icon: <CheckCircle className="w-8 h-8 text-white" />,
    reward: "Trust score boost: +5 points",
    level: 1
  },
  fiveSales: {
    title: "5 Sales Milestone!",
    description: "You're getting the hang of digital sales tracking!",
    icon: <Target className="w-8 h-8 text-white" />,
    reward: "Empawa Coins: +50",
    level: 2
  },
  firstCreditSale: {
    title: "Credit Sales Unlocked!",
    description: "You're building customer relationships through credit tracking.",
    icon: <Users className="w-8 h-8 text-white" />,
    reward: "Advanced analytics unlocked",
    level: 2
  },
  twentySales: {
    title: "Power Seller Status!",
    description: "20 sales! You're building a solid business foundation.",
    icon: <Trophy className="w-8 h-8 text-white" />,
    reward: "Priority customer support",
    level: 3
  },
  firstWeekStreak: {
    title: "Weekly Warrior!",
    description: "7 days of consistent sales tracking - building great habits!",
    icon: <Zap className="w-8 h-8 text-white" />,
    reward: "Double savings rate: 30% for 1 week",
    level: 2
  },
  hundredGhana: {
    title: "GH₵100 Milestone!",
    description: "You've tracked over GH₵100 in sales! Your business is growing.",
    icon: <TrendingUp className="w-8 h-8 text-white" />,
    reward: "Loan eligibility assessment unlocked",
    level: 3
  }
};

// Smart feature suggestions based on user behavior
const FEATURE_SUGGESTIONS = {
  digitalSafe: {
    name: "Digital Safe",
    description: "15% of your cash sales can be automatically saved",
    benefit: "Build financial security while you sell",
    icon: <Gift className="w-4 h-4" />,
    action: () => window.location.href = '/money/digital-safe'
  },
  customerInsights: {
    name: "Customer Analytics", 
    description: "See which customers buy most and pay on time",
    benefit: "Make smarter credit decisions",
    icon: <BarChart3 className="w-4 h-4" />,
    action: () => window.location.href = '/seller/analytics'
  },
  priceOptimization: {
    name: "Price Check Hub",
    description: "Compare your prices with nearby sellers",
    benefit: "Stay competitive and maximize profits",
    icon: <TrendingUp className="w-4 h-4" />,
    action: () => window.location.href = '/price-check-hub'
  }
};

// Hook for managing UX enhancements
export function useUXEnhancements() {
  const { activeCelebration, celebrate, clearCelebration } = useCelebration();
  const { toast } = useToast();
  const [showSuggestion, setShowSuggestion] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  // Check for milestone achievements
  const checkMilestones = (salesCount: number, totalRevenue: number, streakDays: number, hasCreditSales: boolean) => {
    const completedMilestones = JSON.parse(localStorage.getItem('completedMilestones') || '[]');
    
    // First sale
    if (salesCount === 1 && !completedMilestones.includes('firstSale')) {
      completedMilestones.push('firstSale');
      localStorage.setItem('completedMilestones', JSON.stringify(completedMilestones));
      celebrate('milestone', SELLER_MILESTONES.firstSale);
    }
    
    // Five sales
    if (salesCount === 5 && !completedMilestones.includes('fiveSales')) {
      completedMilestones.push('fiveSales');
      localStorage.setItem('completedMilestones', JSON.stringify(completedMilestones));
      celebrate('milestone', SELLER_MILESTONES.fiveSales);
    }
    
    // First credit sale
    if (hasCreditSales && !completedMilestones.includes('firstCreditSale')) {
      completedMilestones.push('firstCreditSale');
      localStorage.setItem('completedMilestones', JSON.stringify(completedMilestones));
      celebrate('milestone', SELLER_MILESTONES.firstCreditSale);
    }
    
    // Twenty sales
    if (salesCount === 20 && !completedMilestones.includes('twentySales')) {
      completedMilestones.push('twentySales');
      localStorage.setItem('completedMilestones', JSON.stringify(completedMilestones));
      celebrate('milestone', SELLER_MILESTONES.twentySales);
    }
    
    // Revenue milestone
    if (totalRevenue >= 100 && !completedMilestones.includes('hundredGhana')) {
      completedMilestones.push('hundredGhana');
      localStorage.setItem('completedMilestones', JSON.stringify(completedMilestones));
      celebrate('milestone', SELLER_MILESTONES.hundredGhana);
    }
    
    // Weekly streak
    if (streakDays >= 7 && !completedMilestones.includes('firstWeekStreak')) {
      completedMilestones.push('firstWeekStreak');
      localStorage.setItem('completedMilestones', JSON.stringify(completedMilestones));
      celebrate('milestone', SELLER_MILESTONES.firstWeekStreak);
    }
  };

  // Smart feature suggestions
  const suggestFeatures = (salesCount: number, cashSalesCount: number, creditSalesCount: number) => {
    const dismissedSuggestions = JSON.parse(localStorage.getItem('dismissedSuggestions') || '[]');
    
    // Digital safe suggestion after 3 cash sales
    if (cashSalesCount >= 3 && !dismissedSuggestions.includes('digitalSafe')) {
      setShowSuggestion('digitalSafe');
    }
    
    // Customer analytics after 5 credit sales
    if (creditSalesCount >= 5 && !dismissedSuggestions.includes('customerInsights')) {
      setShowSuggestion('customerInsights');
    }
    
    // Price optimization after 10 sales
    if (salesCount >= 10 && !dismissedSuggestions.includes('priceOptimization')) {
      setShowSuggestion('priceOptimization');
    }
  };

  const dismissSuggestion = (suggestionId: string) => {
    const dismissed = JSON.parse(localStorage.getItem('dismissedSuggestions') || '[]');
    dismissed.push(suggestionId);
    localStorage.setItem('dismissedSuggestions', JSON.stringify(dismissed));
    setShowSuggestion(null);
  };

  const showSuccessAnimation = () => {
    setShowSuccess(true);
  };

  return {
    activeCelebration,
    celebrate,
    clearCelebration,
    checkMilestones,
    suggestFeatures,
    showSuggestion,
    dismissSuggestion,
    showSuccess,
    showSuccessAnimation,
    setShowSuccess
  };
}

// Integrated UX Enhancement Component
interface UXEnhancementProviderProps {
  children: React.ReactNode;
}

export function UXEnhancementProvider({ children }: UXEnhancementProviderProps) {
  const {
    activeCelebration,
    clearCelebration,
    showSuggestion,
    dismissSuggestion,
    showSuccess,
    setShowSuccess
  } = useUXEnhancements();

  return (
    <>
      {children}
      
      {/* Milestone Celebrations */}
      {activeCelebration?.type === 'milestone' && (
        <MilestoneCelebration
          isOpen={true}
          milestone={activeCelebration.data}
          onClose={clearCelebration}
        />
      )}
      
      {/* Success Animations */}
      <SuccessAnimation 
        isVisible={showSuccess} 
        onComplete={() => setShowSuccess(false)} 
      />
      
      {/* Smart Feature Suggestions */}
      {showSuggestion && FEATURE_SUGGESTIONS[showSuggestion as keyof typeof FEATURE_SUGGESTIONS] && (
        <FeatureSuggestion
          feature={FEATURE_SUGGESTIONS[showSuggestion as keyof typeof FEATURE_SUGGESTIONS]}
          isVisible={true}
          onDismiss={() => dismissSuggestion(showSuggestion)}
        />
      )}
    </>
  );
}

// Success feedback for completed actions
export function triggerSuccess(message: string, duration: number = 2000) {
  // Create and show success toast
  const toast = document.createElement('div');
  toast.className = `fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50 animate-in slide-in-from-top-4 duration-300`;
  toast.innerHTML = `
    <div class="flex items-center space-x-2">
      <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
        <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
      </svg>
      <span>${message}</span>
    </div>
  `;
  
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.remove();
  }, duration);
}

// Track user engagement for analytics
export function trackUserEngagement(action: string, context: string, metadata?: any) {
  const engagement = JSON.parse(localStorage.getItem('userEngagement') || '{}');
  const today = new Date().toISOString().split('T')[0];
  
  if (!engagement[today]) {
    engagement[today] = [];
  }
  
  engagement[today].push({
    action,
    context,
    metadata,
    timestamp: new Date().toISOString()
  });
  
  localStorage.setItem('userEngagement', JSON.stringify(engagement));
}