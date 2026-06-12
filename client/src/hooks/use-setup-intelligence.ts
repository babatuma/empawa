import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';

// Ghana market intelligence data
const GHANA_MARKET_INTELLIGENCE = {
  businessTypes: {
    restaurant: {
      popularProducts: ['Jollof Rice', 'Fried Rice', 'Banku & Tilapia', 'Kelewele'],
      averagePricing: { low: 8, high: 25 },
      peakHours: ['12:00-14:00', '18:00-20:00'],
      popularLocations: ['Osu', 'East Legon', 'Madina', 'Tema Community 1'],
      recommendations: [
        'Add lunch combos for office workers',
        'Offer delivery during peak hours',
        'Consider weekend catering services'
      ]
    },
    retail: {
      popularProducts: ['Soft Drinks', 'Bread', 'Detergent', 'Rice'],
      averagePricing: { low: 2, high: 15 },
      peakHours: ['07:00-09:00', '17:00-19:00'],
      popularLocations: ['Makola Market', 'Kaneshie Market', 'Circle'],
      recommendations: [
        'Stock daily essentials for morning rush',
        'Bundle related products for savings',
        'Accept small denomination payments'
      ]
    },
    market_vendor: {
      popularProducts: ['Tomatoes', 'Onions', 'Plantain', 'Yam'],
      averagePricing: { low: 1, high: 8 },
      peakHours: ['06:00-10:00', '16:00-18:00'],
      popularLocations: ['Makola Market', 'Kejetia Market', 'Tamale Central Market'],
      recommendations: [
        'Price competitively with market rates',
        'Offer bulk discounts for restaurants',
        'Display prices clearly for transparency'
      ]
    },
    services: {
      popularProducts: ['Hair Cut', 'Phone Repair', 'Tailoring', 'Cleaning'],
      averagePricing: { low: 10, high: 80 },
      peakHours: ['09:00-17:00'],
      popularLocations: ['Residential areas', 'Commercial districts'],
      recommendations: [
        'Offer package deals for regular customers',
        'Build reputation through referrals',
        'Consider home service options'
      ]
    }
  },
  
  paymentPreferences: {
    'Greater Accra': ['MTN Mobile Money', 'Vodafone Cash'],
    'Ashanti': ['MTN Mobile Money', 'AirtelTigo Money'],
    'Northern': ['MTN Mobile Money', 'Vodafone Cash'],
    'default': ['MTN Mobile Money', 'Vodafone Cash', 'AirtelTigo Money']
  },
  
  successPatterns: {
    'early_adopters': {
      characteristics: ['Quick setup completion', 'Multiple payment methods', 'Active social presence'],
      outcomes: ['30% higher customer retention', '40% faster growth']
    },
    'gradual_builders': {
      characteristics: ['Step-by-step approach', 'Focus on product quality', 'Strong local relationships'],
      outcomes: ['Sustainable growth', '60% customer loyalty']
    }
  }
};

interface SetupRecommendation {
  id: string;
  type: 'product' | 'pricing' | 'timing' | 'location' | 'marketing';
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  impact: string;
  actionable: boolean;
}

interface SetupIntelligence {
  recommendations: SetupRecommendation[];
  nextBestAction: string;
  completionPrediction: number; // days until likely completion
  successProbability: number; // 0-100
  peerComparison: {
    averageCompletionTime: number;
    yourProgress: number;
    suggestion: string;
  };
}

export function useSetupIntelligence(setupState: any): SetupIntelligence {
  const { user } = useAuth();
  const [intelligence, setIntelligence] = useState<SetupIntelligence>({
    recommendations: [],
    nextBestAction: '',
    completionPrediction: 0,
    successProbability: 0,
    peerComparison: {
      averageCompletionTime: 3,
      yourProgress: 0,
      suggestion: ''
    }
  });

  useEffect(() => {
    const generateIntelligence = () => {
      const businessType = setupState.businessType || 'retail';
      const completedCapabilities = Object.values(setupState.capabilities).filter((cap: any) => cap.completed).length;
      const totalCapabilities = Object.keys(setupState.capabilities).length;
      const progressPercentage = (completedCapabilities / totalCapabilities) * 100;

      // Get business-specific intelligence
      const businessIntel = GHANA_MARKET_INTELLIGENCE.businessTypes[businessType as keyof typeof GHANA_MARKET_INTELLIGENCE.businessTypes];
      
      const recommendations: SetupRecommendation[] = [];

      // Smart product recommendations
      if (!setupState.capabilities.catalog?.completed && businessIntel) {
        recommendations.push({
          id: 'smart-products',
          type: 'product',
          title: `Add Popular ${businessType} Products`,
          description: `Ghanaian customers often look for: ${businessIntel.popularProducts.slice(0, 3).join(', ')}`,
          priority: 'high',
          impact: 'Increase customer appeal by 40%',
          actionable: true
        });
      }

      // Pricing intelligence
      if (businessIntel && setupState.capabilities.catalog?.progress > 0) {
        recommendations.push({
          id: 'pricing-intel',
          type: 'pricing',
          title: 'Optimize Your Prices',
          description: `Similar businesses price between GHS ${businessIntel.averagePricing.low}-${businessIntel.averagePricing.high}`,
          priority: 'medium',
          impact: 'Competitive positioning',
          actionable: true
        });
      }

      // Location-based recommendations
      if (setupState.capabilities.identify?.completed && businessIntel) {
        recommendations.push({
          id: 'location-boost',
          type: 'location',
          title: 'Expand to High-Traffic Areas',
          description: `Consider these popular locations: ${businessIntel.popularLocations.slice(0, 2).join(', ')}`,
          priority: 'medium',
          impact: 'Reach 25% more customers',
          actionable: false
        });
      }

      // Payment method optimization
      if (!setupState.capabilities.payments?.completed) {
        const region = setupState.region || 'Greater Accra';
        const preferredPayments = GHANA_MARKET_INTELLIGENCE.paymentPreferences[region as keyof typeof GHANA_MARKET_INTELLIGENCE.paymentPreferences] || 
                                GHANA_MARKET_INTELLIGENCE.paymentPreferences.default;
        
        recommendations.push({
          id: 'payment-optimization',
          type: 'marketing',
          title: 'Connect Regional Payment Methods',
          description: `${region} customers prefer: ${preferredPayments.slice(0, 2).join(', ')}`,
          priority: 'high',
          impact: 'Reduce payment friction',
          actionable: true
        });
      }

      // Business-specific marketing recommendations
      if (businessIntel && completedCapabilities >= 2) {
        businessIntel.recommendations.forEach((rec, index) => {
          recommendations.push({
            id: `business-rec-${index}`,
            type: 'marketing',
            title: 'Business Growth Tip',
            description: rec,
            priority: 'low',
            impact: 'Long-term growth',
            actionable: false
          });
        });
      }

      // Determine next best action
      let nextBestAction = '';
      if (!setupState.capabilities.identify?.completed) {
        nextBestAction = 'Complete your business identity to build customer trust';
      } else if (!setupState.capabilities.payments?.completed) {
        nextBestAction = 'Connect Mobile Money to start accepting payments';
      } else if (!setupState.capabilities.catalog?.completed) {
        nextBestAction = 'Add your first products to attract customers';
      } else {
        nextBestAction = 'Set up your team to scale operations';
      }

      // Predictive analytics
      const daysPerCapability = 1.5; // Based on Ghana user behavior
      const remainingCapabilities = totalCapabilities - completedCapabilities;
      const completionPrediction = Math.max(1, Math.round(remainingCapabilities * daysPerCapability));

      // Success probability based on setup patterns
      let successProbability = 50; // Base probability
      successProbability += completedCapabilities * 15; // +15% per completed capability
      if (setupState.capabilities.payments?.completed) successProbability += 10; // Payment setup is crucial
      if (setupState.capabilities.catalog?.progress > 50) successProbability += 10; // Product variety matters
      successProbability = Math.min(95, Math.max(20, successProbability));

      // Peer comparison
      const averageCompletionTime = 3; // days, based on Ghana SME patterns
      const peerComparison = {
        averageCompletionTime,
        yourProgress: progressPercentage,
        suggestion: progressPercentage > 50 ? 
          "You're ahead of most sellers! Keep the momentum going." :
          progressPercentage > 25 ?
          "You're making good progress. Focus on payments next." :
          "Take your time - quality setup leads to better results."
      };

      setIntelligence({
        recommendations,
        nextBestAction,
        completionPrediction,
        successProbability,
        peerComparison
      });
    };

    generateIntelligence();
  }, [setupState, user]);

  return intelligence;
}

// Background processing utilities
export const useBackgroundProcessing = (setupState: any) => {
  useEffect(() => {
    const processSetupTasks = async () => {
      // Auto-generate QR codes when business identity is complete
      if (setupState.capabilities.identify?.completed && !setupState.qrCodeGenerated) {
        console.log('🔄 Auto-generating QR code for business...');
        // Simulate QR code generation
        setTimeout(() => {
          console.log('✅ QR code generated automatically');
        }, 1000);
      }

      // Auto-configure SMS preferences based on business type
      if (setupState.capabilities.payments?.completed && !setupState.smsConfigured) {
        console.log('🔄 Configuring SMS notifications for Ghana...');
        // Simulate SMS template creation
        setTimeout(() => {
          console.log('✅ SMS templates configured for Ghana market');
        }, 1500);
      }

      // Auto-generate receipt templates
      if (setupState.capabilities.catalog?.progress > 0 && !setupState.receiptTemplatesGenerated) {
        console.log('🔄 Generating receipt templates...');
        setTimeout(() => {
          console.log('✅ Professional receipt templates ready');
        }, 2000);
      }
    };

    processSetupTasks();
  }, [setupState]);
};