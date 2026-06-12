import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

interface MilestoneData {
  dailySales: number;
  totalRevenue: number;
  customerCount: number;
  lastMilestoneDate: string;
}

interface CelebrationTrigger {
  type: 'daily_sales' | 'revenue_milestone' | 'customer_milestone' | 'streak';
  message: string;
  emoji: string;
  showAnimation?: boolean;
}

export function useCelebrationMoments() {
  const [milestones, setMilestones] = useState<MilestoneData>({
    dailySales: 0,
    totalRevenue: 0,
    customerCount: 0,
    lastMilestoneDate: new Date().toDateString()
  });
  
  const { toast } = useToast();

  // Load milestones from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('empawa-milestones');
      if (stored) {
        const data = JSON.parse(stored);
        // Reset daily sales if it's a new day
        const today = new Date().toDateString();
        if (data.lastMilestoneDate !== today) {
          data.dailySales = 0;
          data.lastMilestoneDate = today;
        }
        setMilestones(data);
      }
    } catch (error) {
      console.log('Failed to load milestones:', error);
    }
  }, []);

  // Save milestones to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('empawa-milestones', JSON.stringify(milestones));
    } catch (error) {
      console.log('Failed to save milestones:', error);
    }
  }, [milestones]);

  const checkForCelebration = (amount: number, isNewCustomer: boolean = false): CelebrationTrigger | null => {
    const newDailySales = milestones.dailySales + 1;
    const newRevenue = milestones.totalRevenue + amount;
    const newCustomerCount = milestones.customerCount + (isNewCustomer ? 1 : 0);

    // Daily sales milestones
    if (newDailySales === 1) {
      return {
        type: 'daily_sales',
        message: 'First sale of the day! 🌅',
        emoji: '🌅',
        showAnimation: true
      };
    } else if (newDailySales === 5) {
      return {
        type: 'daily_sales',
        message: '5 sales today! You\'re on fire! 🔥',
        emoji: '🔥'
      };
    } else if (newDailySales === 10) {
      return {
        type: 'daily_sales',
        message: '10 sales milestone reached! 🎯',
        emoji: '🎯',
        showAnimation: true
      };
    } else if (newDailySales % 25 === 0) {
      return {
        type: 'daily_sales',
        message: `${newDailySales} sales today! Amazing progress! 🚀`,
        emoji: '🚀',
        showAnimation: true
      };
    }

    // Revenue milestones (Ghana-specific amounts)
    const revenueCheckpoints = [100, 500, 1000, 2500, 5000];
    const crossedCheckpoint = revenueCheckpoints.find(
      checkpoint => milestones.totalRevenue < checkpoint && newRevenue >= checkpoint
    );
    
    if (crossedCheckpoint) {
      return {
        type: 'revenue_milestone',
        message: `GHS ${crossedCheckpoint} revenue milestone! 💰`,
        emoji: '💰',
        showAnimation: true
      };
    }

    // Customer milestones
    if (isNewCustomer) {
      if (newCustomerCount === 1) {
        return {
          type: 'customer_milestone',
          message: 'Welcome your first customer! 👋',
          emoji: '👋'
        };
      } else if (newCustomerCount % 10 === 0) {
        return {
          type: 'customer_milestone',
          message: `${newCustomerCount} customers served! Growing strong! 📈`,
          emoji: '📈',
          showAnimation: true
        };
      }
    }

    return null;
  };

  const recordSale = (amount: number, isNewCustomer: boolean = false) => {
    const celebration = checkForCelebration(amount, isNewCustomer);
    
    // Update milestones
    setMilestones(prev => ({
      ...prev,
      dailySales: prev.dailySales + 1,
      totalRevenue: prev.totalRevenue + amount,
      customerCount: prev.customerCount + (isNewCustomer ? 1 : 0),
      lastMilestoneDate: new Date().toDateString()
    }));

    // Show celebration if applicable
    if (celebration) {
      toast({
        title: celebration.message,
        description: celebration.type === 'daily_sales' ? 
          'Keep up the excellent work!' : 
          celebration.type === 'revenue_milestone' ?
          'Your business is thriving!' :
          'Building a loyal customer base!',
        duration: 4000
      });

      return celebration;
    }

    return null;
  };

  const getDailyProgress = () => {
    const nextMilestone = milestones.dailySales < 5 ? 5 : 
                         milestones.dailySales < 10 ? 10 :
                         Math.ceil((milestones.dailySales + 1) / 25) * 25;
    
    return {
      current: milestones.dailySales,
      next: nextMilestone,
      percentage: Math.min((milestones.dailySales / nextMilestone) * 100, 100)
    };
  };

  return {
    milestones,
    recordSale,
    getDailyProgress,
    resetDaily: () => setMilestones(prev => ({ ...prev, dailySales: 0, lastMilestoneDate: new Date().toDateString() }))
  };
}