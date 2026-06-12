/**
 * EMPAWA FREEMIUM + DAILY PASS API ROUTES
 * Ghana-optimized subscription endpoints with MoMo integration
 */

import { Router } from 'express';
import { z } from 'zod';
import { EntitlementsService } from '../services/EntitlementsService';
import { requireAuth } from '../auth/authMiddleware';

const router = Router();

// Initialize entitlements service (will be injected with storage)
let entitlementsService: EntitlementsService;

export function initializeEntitlementsRoutes(service: EntitlementsService) {
  entitlementsService = service;
  return router;
}

// Check feature access schema
const checkFeatureAccessSchema = z.object({
  featureName: z.string().min(1),
});

// Purchase daily pass schema
const purchaseDailyPassSchema = z.object({
  amount: z.number().min(1).max(10), // GHS 1-10 range
  paymentMethod: z.enum(['mtn_momo', 'vodafone_cash']),
  momoPhoneNumber: z.string().regex(/^233\d{9}$/, 'Invalid Ghana phone number'),
});

/**
 * Check if user has access to a specific feature
 * GET /api/entitlements/check/:featureName
 */
router.get('/check/:featureName', requireAuth, async (req, res) => {
  try {
    const { featureName } = req.params;
    const userId = req.user!.id;

    const access = await entitlementsService.checkFeatureAccess(userId, featureName);
    
    res.json({
      hasAccess: access.hasAccess,
      reason: access.reason,
      upgradeRequired: access.upgradeRequired,
      trialAvailable: access.trialAvailable,
      usageRemaining: access.usageRemaining,
    });
  } catch (error) {
    console.error('Error checking feature access:', error);
    res.status(500).json({ error: 'Failed to check feature access' });
  }
});

/**
 * Record feature usage
 * POST /api/entitlements/usage/:featureName
 */
router.post('/usage/:featureName', requireAuth, async (req, res) => {
  try {
    const { featureName } = req.params;
    const userId = req.user!.id;

    await entitlementsService.recordFeatureUsage(userId, featureName);
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error recording feature usage:', error);
    res.status(500).json({ error: 'Failed to record usage' });
  }
});

/**
 * Purchase daily pass via MoMo
 * POST /api/entitlements/purchase/daily-pass
 */
router.post('/purchase/daily-pass', requireAuth, async (req, res) => {
  try {
    const validation = purchaseDailyPassSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        error: 'Invalid request data',
        details: validation.error.errors,
      });
    }

    const { amount, paymentMethod, momoPhoneNumber } = validation.data;
    const userId = req.user!.id;

    const result = await entitlementsService.purchaseDailyPass(
      userId,
      amount,
      paymentMethod,
      momoPhoneNumber
    );

    if (result.success) {
      res.json({
        success: true,
        paymentId: result.paymentId,
        message: 'Daily pass purchased successfully! Features unlocked for 24 hours.',
      });
    } else {
      res.status(400).json({
        success: false,
        error: result.error,
      });
    }
  } catch (error) {
    console.error('Error purchasing daily pass:', error);
    res.status(500).json({ error: 'Payment processing failed' });
  }
});

/**
 * Get upgrade suggestions
 * GET /api/entitlements/upgrade-suggestions
 */
router.get('/upgrade-suggestions', requireAuth, async (req, res) => {
  try {
    const userId = req.user!.id;
    const suggestions = await entitlementsService.getUpgradeSuggestions(userId);
    
    res.json(suggestions);
  } catch (error) {
    console.error('Error getting upgrade suggestions:', error);
    res.status(500).json({ error: 'Failed to get upgrade suggestions' });
  }
});

/**
 * Get current subscription status
 * GET /api/entitlements/status
 */
router.get('/status', requireAuth, async (req, res) => {
  try {
    const userId = req.user!.id;
    
    // Check multiple key features
    const features = [
      'queue_management',
      'whatsapp_ordering',
      'qr_ordering',
      'advanced_analytics',
      'inventory_tracking'
    ];

    const featureAccess = {};
    for (const feature of features) {
      featureAccess[feature] = await entitlementsService.checkFeatureAccess(userId, feature);
    }

    const upgradeSuggestions = await entitlementsService.getUpgradeSuggestions(userId);

    res.json({
      featureAccess,
      upgradeSuggestions,
    });
  } catch (error) {
    console.error('Error getting entitlements status:', error);
    res.status(500).json({ error: 'Failed to get status' });
  }
});

/**
 * Ghana-specific pricing endpoint
 * GET /api/entitlements/pricing
 */
router.get('/pricing', async (req, res) => {
  try {
    res.json({
      currency: 'GHS',
      tiers: {
        free: {
          name: 'Free',
          price: 0,
          description: 'Perfect for starting your business',
          features: [
            'Up to 20 orders per day',
            'Basic customer management',
            'SMS notifications',
            'Community support',
          ],
          limits: {
            daily_orders: 20,
            customers: 50,
            analytics_views: 10,
          }
        },
        daily_pass: {
          name: 'Daily Boost',
          price: 3,
          description: 'Unlock all features for busy days',
          features: [
            'Unlimited daily orders',
            'Advanced queue management',
            'Customer analytics',
            'WhatsApp integration',
            'Priority support',
          ],
          valid_hours: 24,
        },
        weekly_pass: {
          name: 'Weekly Pro',
          price: 15,
          description: 'Perfect for consistent growth',
          features: [
            'All Daily Boost features',
            'Multi-location management',
            'Inventory tracking',
            'Advanced reporting',
          ],
          valid_days: 7,
        },
        monthly_pro: {
          name: 'Monthly Pro',
          price: 30,
          description: 'Full business management suite',
          features: [
            'All Weekly Pro features',
            'QR code ordering system',
            'Customer loyalty programs',
            'Advanced analytics dashboard',
            'API access for integrations',
          ],
          valid_days: 30,
        },
      },
      payment_methods: [
        {
          type: 'mtn_momo',
          name: 'MTN Mobile Money',
          supported: true,
        },
        {
          type: 'vodafone_cash',
          name: 'Vodafone Cash',
          supported: true,
        },
        {
          type: 'airteltigo_money',
          name: 'AirtelTigo Money',
          supported: false,
          coming_soon: true,
        },
      ]
    });
  } catch (error) {
    console.error('Error getting pricing:', error);
    res.status(500).json({ error: 'Failed to get pricing' });
  }
});

export default router;