import { Router } from 'express';
import { z } from 'zod';
import { storage } from '../storage';
import jwt from 'jsonwebtoken';

const router = Router();

// Middleware for authentication - adapted from main routes.ts
async function requireAuth(req: any, res: any, next: any) {
  try {
    // Support both Bearer token and auth-token cookie
    let token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      token = req.cookies?.['auth-token'];
    }
    
    if (!token) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret') as any;
      req.userId = decoded.userId;
      req.userRole = decoded.role;
      next();
    } catch (error) {
      return res.status(401).json({ message: 'Invalid token' });
    }
  } catch (error) {
    console.error('❌ Auth error:', error);
    return res.status(500).json({ message: 'Authentication error' });
  }
}

interface SellerSetupProgress {
  sellerId: string;
  sellerName: string;
  phone: string;
  businessType: string;
  region: string;
  registeredAt: string;
  lastActiveAt: string;
  setupProgress: {
    overall: number;
    identify: { completed: boolean; progress: number };
    payments: { completed: boolean; progress: number };
    catalog: { completed: boolean; progress: number };
    growth: { completed: boolean; progress: number };
  };
  intelligenceInsights: {
    successProbability: number;
    completionPrediction: number;
    blockers: string[];
    recommendations: string[];
  };
  ambassadorNotes: string;
  needsAssistance: boolean;
  lastContactedAt?: string;
  contactAttempts: number;
}

interface OnBehalfAction {
  id: string;
  sellerId: string;
  sellerName: string;
  ambassadorId: string;
  ambassadorName: string;
  actionType: string;
  actionDescription: string;
  consentStatus: 'pending' | 'approved' | 'denied' | 'expired';
  requestedAt: string;
  respondedAt?: string;
  completedAt?: string;
  auditTrail: Array<{
    timestamp: string;
    action: string;
    details: string;
  }>;
}

interface SetupOversightSettings {
  autoAssistance: {
    enabled: boolean;
    timeThreshold: number;
    completionThreshold: number;
  };
  notifications: {
    slackWebhook?: string;
    emailAlerts: boolean;
    smsAlerts: boolean;
  };
  consentSettings: {
    defaultConsentText: string;
    requireExplicitConsent: boolean;
    auditRetentionDays: number;
  };
  ambassadorRoles: {
    canEditBusinessInfo: boolean;
    canSetupPayments: boolean;
    canAddProducts: boolean;
    canConfigureSettings: boolean;
  };
}

// Default oversight settings
const defaultOversightSettings: SetupOversightSettings = {
  autoAssistance: {
    enabled: true,
    timeThreshold: 3, // days
    completionThreshold: 25 // %
  },
  notifications: {
    emailAlerts: true,
    smsAlerts: false,
  },
  consentSettings: {
    defaultConsentText: "I consent to allow my ambassador to assist with my business setup on Empawa. I understand they will only access the information needed to complete the requested action.",
    requireExplicitConsent: true,
    auditRetentionDays: 90
  },
  ambassadorRoles: {
    canEditBusinessInfo: true,
    canSetupPayments: true,
    canAddProducts: true,
    canConfigureSettings: false
  }
};

// Mock data generators for demo purposes
const generateMockSellerProgress = (): SellerSetupProgress[] => {
  const businessTypes = ['restaurant', 'retail', 'market_vendor', 'services'];
  const regions = ['greater-accra', 'ashanti', 'northern', 'western', 'eastern'];
  const sellers: SellerSetupProgress[] = [];
  
  for (let i = 1; i <= 25; i++) {
    const businessType = businessTypes[Math.floor(Math.random() * businessTypes.length)];
    const region = regions[Math.floor(Math.random() * regions.length)];
    const overallProgress = Math.floor(Math.random() * 100);
    const needsAssistance = overallProgress < 50 && Math.random() < 0.3;
    
    sellers.push({
      sellerId: `seller-${i}`,
      sellerName: `Seller ${i}`,
      phone: `+233${Math.floor(200000000 + Math.random() * 100000000)}`,
      businessType,
      region,
      registeredAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      lastActiveAt: new Date(Date.now() - Math.random() * 5 * 24 * 60 * 60 * 1000).toISOString(),
      setupProgress: {
        overall: overallProgress,
        identify: { 
          completed: overallProgress > 25, 
          progress: Math.min(100, overallProgress + Math.floor(Math.random() * 30))
        },
        payments: { 
          completed: overallProgress > 50, 
          progress: Math.max(0, overallProgress - Math.floor(Math.random() * 30))
        },
        catalog: { 
          completed: overallProgress > 75, 
          progress: Math.max(0, overallProgress - Math.floor(Math.random() * 40))
        },
        growth: { 
          completed: overallProgress === 100, 
          progress: Math.max(0, overallProgress - Math.floor(Math.random() * 50))
        }
      },
      intelligenceInsights: {
        successProbability: Math.floor(50 + (overallProgress * 0.5)),
        completionPrediction: Math.floor(1 + ((100 - overallProgress) / 25)),
        blockers: needsAssistance ? ['Missing business verification', 'Payment setup incomplete'] : [],
        recommendations: [
          'Complete business identity verification',
          'Set up MTN Mobile Money',
          'Add popular products for your region'
        ].slice(0, Math.floor(Math.random() * 3) + 1)
      },
      ambassadorNotes: needsAssistance ? 'Seller struggling with payment setup - needs assistance' : '',
      needsAssistance,
      lastContactedAt: needsAssistance && Math.random() < 0.5 ? 
        new Date(Date.now() - Math.random() * 2 * 24 * 60 * 60 * 1000).toISOString() : 
        undefined,
      contactAttempts: Math.floor(Math.random() * 3)
    });
  }
  
  return sellers;
};

const generateMockOnBehalfActions = (): OnBehalfAction[] => {
  const actionTypes = [
    'complete-business-identity',
    'setup-mobile-money', 
    'add-products',
    'generate-qr-codes',
    'configure-notifications'
  ];
  
  const actions: OnBehalfAction[] = [];
  
  for (let i = 1; i <= 12; i++) {
    const actionType = actionTypes[Math.floor(Math.random() * actionTypes.length)];
    const isPending = i <= 4; // First 4 are pending
    
    actions.push({
      id: `action-${i}`,
      sellerId: `seller-${Math.floor(Math.random() * 25) + 1}`,
      sellerName: `Seller ${Math.floor(Math.random() * 25) + 1}`,
      ambassadorId: `ambassador-${Math.floor(Math.random() * 5) + 1}`,
      ambassadorName: `Ambassador ${Math.floor(Math.random() * 5) + 1}`,
      actionType,
      actionDescription: `Request to ${actionType.replace('-', ' ')} for improved seller onboarding experience`,
      consentStatus: isPending ? 'pending' : (Math.random() < 0.8 ? 'approved' : 'denied'),
      requestedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
      respondedAt: !isPending ? 
        new Date(Date.now() - Math.random() * 5 * 24 * 60 * 60 * 1000).toISOString() : 
        undefined,
      completedAt: !isPending && Math.random() < 0.7 ? 
        new Date(Date.now() - Math.random() * 3 * 24 * 60 * 60 * 1000).toISOString() : 
        undefined,
      auditTrail: [
        {
          timestamp: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
          action: 'Action requested',
          details: `Ambassador requested permission to ${actionType.replace('-', ' ')}`
        },
        ...(isPending ? [] : [{
          timestamp: new Date(Date.now() - Math.random() * 5 * 24 * 60 * 60 * 1000).toISOString(),
          action: 'Action approved',
          details: 'Admin approved the assistance request'
        }])
      ]
    });
  }
  
  return actions;
};

// Ambassador Dashboard: Get sellers with setup progress
router.get('/ambassador/sellers-progress', requireAuth, async (req, res) => {
  try {
    console.log('📊 Fetching seller setup progress for ambassador dashboard');
    
    // In a real implementation, this would query the database
    const sellersProgress = generateMockSellerProgress();
    
    res.json(sellersProgress);
  } catch (error) {
    console.error('❌ Error fetching sellers progress:', error);
    res.status(500).json({ error: 'Failed to fetch sellers progress' });
  }
});

// Ambassador Dashboard: Get ambassador stats
router.get('/ambassador/stats', requireAuth, async (req, res) => {
  try {
    console.log('📊 Fetching ambassador dashboard stats');
    
    const stats = {
      totalSellers: 25,
      activelySetupToday: Math.floor(Math.random() * 8) + 2,
      completedSetupToday: Math.floor(Math.random() * 5) + 1,
      needingAssistance: Math.floor(Math.random() * 6) + 2,
      avgCompletionTime: Math.floor(Math.random() * 3) + 2,
      successRate: Math.floor(Math.random() * 20) + 75
    };
    
    res.json(stats);
  } catch (error) {
    console.error('❌ Error fetching ambassador stats:', error);
    res.status(500).json({ error: 'Failed to fetch ambassador stats' });
  }
});

// Ambassador: Provide assistance to seller
router.post('/ambassador/provide-assistance', requireAuth, async (req, res) => {
  try {
    const { sellerId, action, notes } = req.body;
    
    console.log(`🤝 Ambassador providing assistance: ${action} for seller ${sellerId}`);
    
    // In a real implementation, this would:
    // 1. Create an on-behalf action request
    // 2. Send notification to seller for consent
    // 3. Create audit trail entry
    
    res.json({ 
      success: true, 
      message: 'Assistance request created and sent to seller for consent' 
    });
  } catch (error) {
    console.error('❌ Error providing assistance:', error);
    res.status(500).json({ error: 'Failed to provide assistance' });
  }
});

// Ambassador: Contact seller
router.post('/ambassador/contact-seller', requireAuth, async (req, res) => {
  try {
    const { sellerId, method, message } = req.body;
    
    console.log(`📞 Ambassador contacting seller ${sellerId} via ${method}`);
    
    // In a real implementation, this would:
    // 1. Send SMS/WhatsApp/make call to seller
    // 2. Update contact attempt counter
    // 3. Log the communication
    
    res.json({ 
      success: true, 
      message: `${method.toUpperCase()} sent successfully` 
    });
  } catch (error) {
    console.error('❌ Error contacting seller:', error);
    res.status(500).json({ error: 'Failed to contact seller' });
  }
});

// Admin Setup Oversight: Get oversight settings
router.get('/admin/setup-oversight/settings', requireAuth, async (req, res) => {
  try {
    console.log('⚙️ Fetching setup oversight settings');
    
    // In a real implementation, this would be stored in database
    res.json(defaultOversightSettings);
  } catch (error) {
    console.error('❌ Error fetching oversight settings:', error);
    res.status(500).json({ error: 'Failed to fetch oversight settings' });
  }
});

// Admin Setup Oversight: Update oversight settings
router.put('/admin/setup-oversight/settings', requireAuth, async (req, res) => {
  try {
    const settings: SetupOversightSettings = req.body;
    
    console.log('⚙️ Updating setup oversight settings:', settings);
    
    // In a real implementation, this would update the database
    // For demo, we just return the settings back
    res.json(settings);
  } catch (error) {
    console.error('❌ Error updating oversight settings:', error);
    res.status(500).json({ error: 'Failed to update oversight settings' });
  }
});

// Admin Setup Oversight: Get on-behalf actions
router.get('/admin/setup-oversight/on-behalf-actions', requireAuth, async (req, res) => {
  try {
    console.log('📋 Fetching on-behalf actions');
    
    const actions = generateMockOnBehalfActions();
    res.json(actions);
  } catch (error) {
    console.error('❌ Error fetching on-behalf actions:', error);
    res.status(500).json({ error: 'Failed to fetch on-behalf actions' });
  }
});

// Admin Setup Oversight: Respond to on-behalf action (approve/deny)
router.post('/admin/setup-oversight/on-behalf-actions/:actionId/respond', requireAuth, async (req, res) => {
  try {
    const { actionId } = req.params;
    const { response, notes } = req.body;
    
    console.log(`📝 Responding to on-behalf action ${actionId}: ${response}`);
    
    // In a real implementation, this would:
    // 1. Update the action status in database
    // 2. Notify the ambassador of the decision
    // 3. If approved, allow the ambassador to proceed
    // 4. Add audit trail entry
    
    res.json({ 
      success: true, 
      message: `Action ${response}d successfully` 
    });
  } catch (error) {
    console.error('❌ Error responding to on-behalf action:', error);
    res.status(500).json({ error: 'Failed to respond to action' });
  }
});

// Admin Setup Oversight: Get analytics
router.get('/admin/setup-oversight/analytics', requireAuth, async (req, res) => {
  try {
    console.log('📈 Fetching setup oversight analytics');
    
    const analytics = {
      completionRates: {
        overall: Math.floor(Math.random() * 20) + 70,
        byBusinessType: {
          restaurant: Math.floor(Math.random() * 20) + 75,
          retail: Math.floor(Math.random() * 20) + 68,
          market_vendor: Math.floor(Math.random() * 20) + 82,
          services: Math.floor(Math.random() * 20) + 71
        },
        byRegion: {
          'greater-accra': Math.floor(Math.random() * 20) + 78,
          'ashanti': Math.floor(Math.random() * 20) + 73,
          'northern': Math.floor(Math.random() * 20) + 65,
          'western': Math.floor(Math.random() * 20) + 70,
          'eastern': Math.floor(Math.random() * 20) + 69
        },
        byAmbassador: {
          'ambassador-1': Math.floor(Math.random() * 20) + 80,
          'ambassador-2': Math.floor(Math.random() * 20) + 75,
          'ambassador-3': Math.floor(Math.random() * 20) + 85
        }
      },
      timeToComplete: {
        average: Math.floor(Math.random() * 3) + 2,
        byCapability: {
          identify: 1.2,
          payments: 2.1,
          catalog: 1.8,
          growth: 0.9
        },
        trends: Array.from({ length: 7 }, (_, i) => ({
          date: new Date(Date.now() - (6 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          avgTime: Math.floor(Math.random() * 2) + 2
        }))
      },
      assistanceEffectiveness: {
        successRateWithHelp: Math.floor(Math.random() * 15) + 85,
        successRateWithoutHelp: Math.floor(Math.random() * 20) + 60,
        avgTimeReduction: Math.floor(Math.random() * 30) + 40,
        mostEffectiveActions: [
          'complete-business-identity',
          'setup-mobile-money',
          'add-products'
        ]
      },
      ambassadorPerformance: [
        {
          ambassadorId: 'ambassador-1',
          ambassadorName: 'Kwame Asante',
          sellersAssisted: Math.floor(Math.random() * 15) + 10,
          completionRate: Math.floor(Math.random() * 20) + 75,
          avgResponseTime: Math.floor(Math.random() * 4) + 1,
          satisfaction: 4.2 + (Math.random() * 0.7)
        },
        {
          ambassadorId: 'ambassador-2',
          ambassadorName: 'Akosua Frimpong',
          sellersAssisted: Math.floor(Math.random() * 12) + 8,
          completionRate: Math.floor(Math.random() * 20) + 78,
          avgResponseTime: Math.floor(Math.random() * 3) + 1,
          satisfaction: 4.5 + (Math.random() * 0.5)
        },
        {
          ambassadorId: 'ambassador-3',
          ambassadorName: 'Yaw Osei',
          sellersAssisted: Math.floor(Math.random() * 18) + 12,
          completionRate: Math.floor(Math.random() * 15) + 82,
          avgResponseTime: Math.floor(Math.random() * 2) + 1,
          satisfaction: 4.6 + (Math.random() * 0.4)
        }
      ]
    };
    
    res.json(analytics);
  } catch (error) {
    console.error('❌ Error fetching oversight analytics:', error);
    res.status(500).json({ error: 'Failed to fetch oversight analytics' });
  }
});

export default router;