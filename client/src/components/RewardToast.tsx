import { useEffect } from "react";
// Note: Using console.log for now, would use proper toast library in production
import { Trophy, Star, DollarSign, Target } from "lucide-react";
import { isFeatureEnabled } from "@shared/featureFlags";

interface RewardToastProps {
  trigger: boolean;
  rewardType: 'payment_collected' | 'trust_score_up' | 'milestone_reached' | 'referral_bonus';
  amount?: number;
  message?: string;
  onComplete?: () => void;
}

export function RewardToast({ 
  trigger, 
  rewardType, 
  amount, 
  message, 
  onComplete 
}: RewardToastProps) {
  // Feature flag check
  if (!isFeatureEnabled('FF_REWARD_TOASTS')) {
    return null;
  }

  useEffect(() => {
    if (!trigger) return;

    const getRewardConfig = () => {
      switch (rewardType) {
        case 'payment_collected':
          return {
            icon: <DollarSign className="h-4 w-4 text-green-600" />,
            title: "Payment Collected! 🎉",
            description: amount 
              ? `GH₵${amount.toFixed(2)} added to your earnings`
              : "Another payment successfully collected",
            duration: 4000
          };
        case 'trust_score_up':
          return {
            icon: <Star className="h-4 w-4 text-yellow-500" />,
            title: "Trust Score Improved! ⭐",
            description: message || "Your reliability score just went up!",
            duration: 5000
          };
        case 'milestone_reached':
          return {
            icon: <Trophy className="h-4 w-4 text-ghana-gold" />,
            title: "Milestone Achieved! 🏆",
            description: message || "You've reached a new business milestone!",
            duration: 6000
          };
        case 'referral_bonus':
          return {
            icon: <Target className="h-4 w-4 text-ghana-green" />,
            title: "Referral Bonus! 💰",
            description: amount 
              ? `Earned GH₵${amount.toFixed(2)} for bringing a friend`
              : "Thanks for growing the Empawa community!",
            duration: 5000
          };
        default:
          return {
            icon: <Trophy className="h-4 w-4" />,
            title: "Great job!",
            description: message || "Keep up the excellent work!",
            duration: 3000
          };
      }
    };

    const config = getRewardConfig();
    
    // Would use proper toast library in production
    console.log('Reward notification:', config.title, config.description);

    // Analytics tracking
    console.log('reward_toast_shown', {
      rewardType,
      amount,
      timestamp: new Date().toISOString()
    });

    onComplete?.();
  }, [trigger, rewardType, amount, message, onComplete]);

  return null;
}

// Hook for easy reward triggering
export function useRewardTrigger() {
  const triggerReward = (
    type: 'payment_collected' | 'trust_score_up' | 'milestone_reached' | 'referral_bonus',
    options?: { amount?: number; message?: string }
  ) => {
    // Create a temporary component to trigger the toast
    const tempDiv = document.createElement('div');
    document.body.appendChild(tempDiv);
    
    // Would render RewardToast here in a real React context
    // For now, directly trigger the toast
    if (isFeatureEnabled('FF_REWARD_TOASTS')) {
      const config = getRewardConfig(type, options);
      // Would use proper toast library in production
      console.log('Reward notification:', config.title, config.description);
    }
    
    // Cleanup
    setTimeout(() => document.body.removeChild(tempDiv), 100);
  };

  return { triggerReward };
}

function getRewardConfig(
  type: string,
  options?: { amount?: number; message?: string }
) {
  switch (type) {
    case 'payment_collected':
      return {
        icon: <DollarSign className="h-4 w-4 text-green-600" />,
        title: "Payment Collected! 🎉",
        description: options?.amount 
          ? `GH₵${options.amount.toFixed(2)} added to your earnings`
          : "Another payment successfully collected",
        duration: 4000
      };
    case 'trust_score_up':
      return {
        icon: <Star className="h-4 w-4 text-yellow-500" />,
        title: "Trust Score Improved! ⭐",
        description: options?.message || "Your reliability score just went up!",
        duration: 5000
      };
    case 'milestone_reached':
      return {
        icon: <Trophy className="h-4 w-4 text-ghana-gold" />,
        title: "Milestone Achieved! 🏆",
        description: options?.message || "You've reached a new business milestone!",
        duration: 6000
      };
    case 'referral_bonus':
      return {
        icon: <Target className="h-4 w-4 text-ghana-green" />,
        title: "Referral Bonus! 💰",
        description: options?.amount 
          ? `Earned GH₵${options.amount.toFixed(2)} for bringing a friend`
          : "Thanks for growing the Empawa community!",
        duration: 5000
      };
    default:
      return {
        icon: <Trophy className="h-4 w-4" />,
        title: "Great job!",
        description: options?.message || "Keep up the excellent work!",
        duration: 3000
      };
  }
}