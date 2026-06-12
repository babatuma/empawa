import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';

interface CustomerIntelligence {
  creditRisk: 'low' | 'medium' | 'high';
  loyaltyLevel: 'new' | 'regular' | 'vip';
  suggestedDiscount?: number;
  overdueDays?: number;
  preferredAmount?: number;
  lastPurchaseDays?: number;
  totalDebt?: number;
}

interface InventoryAlert {
  product: string;
  status: 'low' | 'out' | 'trending';
  message: string;
  priority: 'low' | 'medium' | 'high';
}

export function useBackgroundIntelligence(customerPhone?: string) {
  const [alerts, setAlerts] = useState<InventoryAlert[]>([]);

  // Customer intelligence query
  const { data: customerIntel } = useQuery({
    queryKey: ['/api/customer-intelligence', customerPhone],
    queryFn: async (): Promise<CustomerIntelligence | null> => {
      if (!customerPhone || customerPhone.length < 8) return null;
      
      try {
        const res = await fetch(`/api/customer-intelligence?phone=${encodeURIComponent(customerPhone)}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('auth-token') || sessionStorage.getItem('sessionId') || ''}`
          }
        });
        
        if (!res.ok) return null;
        return res.json();
      } catch (error) {
        console.log('Customer intelligence lookup failed:', error);
        return null;
      }
    },
    enabled: !!customerPhone && customerPhone.length >= 8,
    retry: false,
    refetchOnWindowFocus: false,
    staleTime: 10 * 60 * 1000 // 10 minutes
  });

  // Mock inventory intelligence (would connect to real inventory system)
  useEffect(() => {
    const generateInventoryAlerts = () => {
      const mockAlerts: InventoryAlert[] = [];
      
      // Simulate low stock alerts based on common Ghana products
      const products = ['Rice', 'Tomato', 'Onion', 'Yam', 'Plantain'];
      const randomProduct = products[Math.floor(Math.random() * products.length)];
      
      if (Math.random() > 0.7) { // 30% chance of alert
        mockAlerts.push({
          product: randomProduct,
          status: 'low',
          message: `${randomProduct} stock running low`,
          priority: 'medium'
        });
      }
      
      setAlerts(mockAlerts);
    };

    // Generate alerts periodically
    generateInventoryAlerts();
    const interval = setInterval(generateInventoryAlerts, 5 * 60 * 1000); // Every 5 minutes
    
    return () => clearInterval(interval);
  }, []);

  // Credit risk assessment
  const getCreditRiskIndicator = () => {
    if (!customerIntel) return null;
    
    const { creditRisk, overdueDays, totalDebt } = customerIntel;
    
    switch (creditRisk) {
      case 'high':
        return {
          icon: '⚠️',
          message: overdueDays ? 
            `Payment overdue by ${overdueDays} days` : 
            'High credit risk customer',
          color: 'text-red-500',
          priority: 'high' as const
        };
      case 'medium':
        return {
          icon: '⚡',
          message: totalDebt ? 
            `Outstanding debt: GHS ${totalDebt.toFixed(2)}` : 
            'Monitor payment behavior',
          color: 'text-yellow-500',
          priority: 'medium' as const
        };
      default:
        return null;
    }
  };

  // Loyalty rewards calculation
  const getLoyaltyReward = () => {
    if (!customerIntel) return null;
    
    const { loyaltyLevel, suggestedDiscount } = customerIntel;
    
    if (loyaltyLevel === 'vip' && suggestedDiscount) {
      return {
        icon: '👑',
        message: `VIP Customer - ${suggestedDiscount}% discount available`,
        color: 'text-purple-500',
        discount: suggestedDiscount
      };
    }
    
    if (loyaltyLevel === 'regular') {
      return {
        icon: '⭐',
        message: 'Regular customer - consider loyalty reward',
        color: 'text-blue-500'
      };
    }
    
    return null;
  };

  // Smart amount suggestion
  const getAmountSuggestion = () => {
    if (!customerIntel?.preferredAmount) return null;
    
    return {
      amount: customerIntel.preferredAmount,
      message: `Usually buys: GHS ${customerIntel.preferredAmount.toFixed(2)}`,
      confidence: 'high' as const
    };
  };

  // Engagement insights
  const getEngagementInsight = () => {
    if (!customerIntel?.lastPurchaseDays) return null;
    
    if (customerIntel.lastPurchaseDays > 30) {
      return {
        icon: '📅',
        message: `Haven't seen them for ${customerIntel.lastPurchaseDays} days`,
        suggestion: 'Consider offering a welcome-back discount',
        color: 'text-orange-500'
      };
    }
    
    if (customerIntel.lastPurchaseDays <= 7) {
      return {
        icon: '🔥',
        message: 'Frequent customer',
        suggestion: 'Great relationship!',
        color: 'text-green-500'
      };
    }
    
    return null;
  };

  // Combined intelligence summary
  const getIntelligenceSummary = () => {
    if (!customerIntel) return null;
    
    return {
      creditRisk: getCreditRiskIndicator(),
      loyaltyReward: getLoyaltyReward(),
      amountSuggestion: getAmountSuggestion(),
      engagement: getEngagementInsight(),
      inventoryAlerts: alerts
    };
  };

  // Dismiss alert
  const dismissAlert = (product: string) => {
    setAlerts(prev => prev.filter(alert => alert.product !== product));
  };

  return {
    customerIntel,
    getCreditRiskIndicator,
    getLoyaltyReward,
    getAmountSuggestion,
    getEngagementInsight,
    getIntelligenceSummary,
    inventoryAlerts: alerts,
    dismissAlert
  };
}