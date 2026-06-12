// Seller Tier Detection and Management System

export type TechComfort = 'traditional' | 'comfortable' | 'power';
export type SellerTier = 'red' | 'yellow' | 'green';

export interface SellerTierProfile {
  userId: number;
  currentTier: SellerTier;
  techComfort: TechComfort;
  directMessagingEnabled: boolean;
  ambassadorAssigned?: number;
  preferredContactMethod: 'phone' | 'app' | 'whatsapp';
  successfulOrders: number;
  totalSalesVolume: number;
  lastTechComfortAssessment?: string;
}

export class SellerTierSystem {
  // Automatically detect tech comfort level based on behavior
  static detectTechComfort(sellerData: {
    appLoginFrequency: number; // Logins per week
    messageResponseTime: number; // Average response time in minutes
    featureUsage: string[]; // Which app features they use
    appVersionPreference: 'simple' | 'full';
    hasOptedIntoDirectMessaging: boolean;
    ageRange?: 'under_30' | '30_45' | '45_60' | 'over_60';
  }): TechComfort {
    
    let score = 0;
    
    // Frequency of app usage
    if (sellerData.appLoginFrequency >= 14) score += 3; // Daily use
    else if (sellerData.appLoginFrequency >= 7) score += 2; // Weekly use
    else if (sellerData.appLoginFrequency >= 3) score += 1; // Few times a week
    
    // Response time to messages (if any)
    if (sellerData.messageResponseTime <= 30) score += 3; // Very responsive
    else if (sellerData.messageResponseTime <= 120) score += 2; // Responsive
    else if (sellerData.messageResponseTime <= 480) score += 1; // Slow but responds
    
    // Feature usage sophistication
    const advancedFeatures = ['bulk_pricing', 'inventory_management', 'analytics_viewing', 'customer_segmentation'];
    const usesAdvanced = sellerData.featureUsage.some(feature => advancedFeatures.includes(feature));
    if (usesAdvanced) score += 3;
    else if (sellerData.featureUsage.length >= 3) score += 2;
    else if (sellerData.featureUsage.length >= 1) score += 1;
    
    // Direct messaging preference
    if (sellerData.hasOptedIntoDirectMessaging) score += 2;
    
    // Age consideration (younger generally more tech-comfortable)
    if (sellerData.ageRange === 'under_30') score += 2;
    else if (sellerData.ageRange === '30_45') score += 1;
    else if (sellerData.ageRange === 'over_60') score -= 1;
    
    // Determine tier based on score
    if (score >= 8) return 'power';
    else if (score >= 4) return 'comfortable';
    else return 'traditional';
  }
  
  // Get appropriate messaging route for seller
  static getMessagingRoute(profile: SellerTierProfile): {
    routeType: 'ambassador' | 'direct' | 'hybrid';
    explanation: string;
    ambassadorRole: 'coordinator' | 'coach' | 'escalation';
  } {
    switch (profile.techComfort) {
      case 'traditional':
        return {
          routeType: 'ambassador',
          explanation: 'All buyer messages route through Fatima for coordination',
          ambassadorRole: 'coordinator'
        };
      
      case 'comfortable':
        return {
          routeType: profile.directMessagingEnabled ? 'hybrid' : 'ambassador',
          explanation: profile.directMessagingEnabled 
            ? 'Direct messaging with Fatima as backup and coach'
            : 'Ambassador coordination with option to upgrade to direct',
          ambassadorRole: 'coach'
        };
      
      case 'power':
        return {
          routeType: 'direct',
          explanation: 'Direct buyer messaging with smart templates and Fatima for escalation',
          ambassadorRole: 'escalation'
        };
    }
  }
  
  // Generate tier-appropriate dashboard interface
  static getDashboardConfig(profile: SellerTierProfile) {
    const base = {
      showAnalytics: false,
      showInventoryManagement: false,
      showBulkActions: false,
      showAdvancedMessaging: false,
      showCustomerSegmentation: false,
      messagingInterface: 'none' as 'none' | 'simple' | 'smart' | 'advanced'
    };
    
    switch (profile.techComfort) {
      case 'traditional':
        return {
          ...base,
          messagingInterface: 'none', // Jennifer handles everything
          primaryActions: ['view_sales', 'contact_ambassador', 'view_orders'],
          complexity: 'minimal' as const
        };
      
      case 'comfortable':
        return {
          ...base,
          showAnalytics: true,
          messagingInterface: profile.directMessagingEnabled ? 'simple' : 'none',
          primaryActions: ['view_sales', 'manage_messages', 'view_analytics', 'contact_ambassador'],
          complexity: 'moderate' as const
        };
      
      case 'power':
        return {
          ...base,
          showAnalytics: true,
          showInventoryManagement: true,
          showBulkActions: true,
          showAdvancedMessaging: true,
          showCustomerSegmentation: true,
          messagingInterface: 'advanced',
          primaryActions: ['advanced_analytics', 'bulk_actions', 'customer_management', 'inventory'],
          complexity: 'full' as const
        };
    }
  }
  
  // Upgrade path suggestions
  static getUpgradePath(profile: SellerTierProfile): {
    nextLevel: TechComfort | null;
    requirements: string[];
    benefits: string[];
    suggestedActions: string[];
  } {
    switch (profile.techComfort) {
      case 'traditional':
        return {
          nextLevel: 'comfortable',
          requirements: [
            'Use app 3+ times per week for 2 weeks',
            'Complete basic messaging tutorial',
            'Handle 5 direct customer inquiries successfully'
          ],
          benefits: [
            'Faster customer responses',
            'Basic analytics to track sales patterns', 
            'Option to handle simple customer questions directly'
          ],
          suggestedActions: [
            'Ask Jennifer to show you the messaging features',
            'Try responding to one customer message per day',
            'Review your sales data weekly'
          ]
        };
      
      case 'comfortable':
        return {
          nextLevel: 'power',
          requirements: [
            'Maintain 90% customer satisfaction',
            'Handle 50+ direct conversations',
            'Use inventory tracking for 1 month'
          ],
          benefits: [
            'Advanced customer insights',
            'Bulk pricing and inventory tools',
            'Customer segmentation for better targeting'
          ],
          suggestedActions: [
            'Start using inventory tracking',
            'Try bulk actions for pricing updates',
            'Review customer analytics weekly'
          ]
        };
      
      case 'power':
        return {
          nextLevel: null,
          requirements: [],
          benefits: ['You have access to all features!'],
          suggestedActions: [
            'Consider mentoring other sellers',
            'Explore API integration for business tools',
            'Share feedback on new features'
          ]
        };
    }
  }
}

// Helper functions for UI components
export function getTierDisplayInfo(tier: SellerTier) {
  switch (tier) {
    case 'red':
      return {
        color: 'bg-red-100 text-red-700',
        label: 'New Seller',
        icon: '🔴',
        description: 'Building trust and learning the platform'
      };
    case 'yellow':
      return {
        color: 'bg-yellow-100 text-yellow-700',
        label: 'Trusted Seller',
        icon: '🟡',
        description: 'Established track record with customers'
      };
    case 'green':
      return {
        color: 'bg-green-100 text-green-700',
        label: 'Verified Seller',
        icon: '🟢',
        description: 'Fully verified with excellent reputation'
      };
  }
}

export function getTechComfortDisplayInfo(comfort: TechComfort) {
  switch (comfort) {
    case 'traditional':
      return {
        label: 'Traditional',
        icon: '👥',
        description: 'Jennifer coordinates all customer communication',
        color: 'bg-purple-100 text-purple-700'
      };
    case 'comfortable':
      return {
        label: 'App-Comfortable',
        icon: '📱',
        description: 'Can handle direct messages with Jennifer\'s support',
        color: 'bg-blue-100 text-blue-700'
      };
    case 'power':
      return {
        label: 'Tech-Savvy',
        icon: '⚡',
        description: 'Uses all platform features independently',
        color: 'bg-green-100 text-green-700'
      };
  }
}