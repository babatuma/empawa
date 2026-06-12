import type { Express, Request, Response } from 'express';
import { apiKeyService } from './apiKeyService';
import { storage } from '../storage';
import { z } from 'zod';

/**
 * Enterprise API Management Routes
 * Following EODHD's professional API management patterns
 */

// Request validation schemas
const createApiKeySchema = z.object({
  keyName: z.string().min(1).max(100),
  subscriptionTier: z.enum(['free', 'professional', 'enterprise']).optional(),
  environment: z.enum(['live', 'test']).optional(),
});

const regenerateApiKeySchema = z.object({
  apiKeyId: z.string(),
});

// Middleware for authenticated API management requests
const requireAuth = (req: Request, res: Response, next: any) => {
  // For now, we'll use a simple user ID in development
  // In production, this would integrate with proper authentication
  if (process.env.NODE_ENV === 'development') {
    (req as any).userId = 1; // Mock user ID for development
    return next();
  }
  
  // Production auth would go here
  if (!(req as any).user || !(req as any).user.id) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  
  (req as any).userId = (req as any).user.id;
  next();
};

export function registerApiManagementRoutes(app: Express) {
  console.log('🔑 Registering Enterprise API Management routes...');

  // =============================================
  // API KEY MANAGEMENT ENDPOINTS
  // =============================================

  /**
   * GET /api/management/keys - Get user's API keys
   */
  app.get('/api/management/keys', requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = (req as any).userId;
      const apiKeys = await apiKeyService.getUserApiKeys(userId);
      res.json({ apiKeys });
    } catch (error) {
      console.error('Error fetching API keys:', error);
      res.status(500).json({ error: 'Failed to fetch API keys' });
    }
  });

  /**
   * POST /api/management/keys - Create new API key
   */
  app.post('/api/management/keys', requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = (req as any).userId;
      const validation = createApiKeySchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({ 
          error: 'Invalid request data', 
          details: validation.error.errors 
        });
      }

      const { keyName, subscriptionTier = 'free', environment = 'live' } = validation.data;
      
      // Check if user already has maximum keys for their tier
      const existingKeys = await apiKeyService.getUserApiKeys(userId);
      const maxKeysPerTier = { free: 2, professional: 10, enterprise: 50 };
      
      if (existingKeys.length >= maxKeysPerTier[subscriptionTier]) {
        return res.status(400).json({
          error: `Maximum API keys reached for ${subscriptionTier} tier`,
          limit: maxKeysPerTier[subscriptionTier]
        });
      }

      const result = await apiKeyService.createApiKey({
        userId,
        keyName,
        subscriptionTier,
        environment,
      });

      res.status(201).json({
        message: 'API key created successfully',
        keyData: result.keyData,
        // Only return the full key once during creation
        apiKey: result.apiKey,
        warning: 'Store this API key securely. It will not be shown again.'
      });
      
    } catch (error) {
      console.error('Error creating API key:', error);
      res.status(500).json({ error: 'Failed to create API key' });
    }
  });

  /**
   * POST /api/management/keys/regenerate - Regenerate API key
   */
  app.post('/api/management/keys/regenerate', requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = (req as any).userId;
      const validation = regenerateApiKeySchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({ 
          error: 'Invalid request data', 
          details: validation.error.errors 
        });
      }

      const { apiKeyId } = validation.data;
      const result = await apiKeyService.regenerateApiKey(apiKeyId, userId);

      res.json({
        message: 'API key regenerated successfully',
        keyData: result.keyData,
        apiKey: result.apiKey,
        warning: 'Store this new API key securely. The old key is now invalid.'
      });
      
    } catch (error) {
      console.error('Error regenerating API key:', error);
      if (error instanceof Error && error.message.includes('not found')) {
        return res.status(404).json({ error: 'API key not found' });
      }
      res.status(500).json({ error: 'Failed to regenerate API key' });
    }
  });

  /**
   * DELETE /api/management/keys/:keyId - Delete API key
   */
  app.delete('/api/management/keys/:keyId', requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = (req as any).userId;
      const { keyId } = req.params;

      const success = await apiKeyService.deleteApiKey(keyId, userId);
      
      if (!success) {
        return res.status(404).json({ error: 'API key not found' });
      }

      res.json({ message: 'API key deleted successfully' });
      
    } catch (error) {
      console.error('Error deleting API key:', error);
      res.status(500).json({ error: 'Failed to delete API key' });
    }
  });

  // =============================================
  // USAGE ANALYTICS ENDPOINTS
  // =============================================

  /**
   * GET /api/management/keys/:keyId/usage - Get API key usage statistics
   */
  app.get('/api/management/keys/:keyId/usage', requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = (req as any).userId;
      const { keyId } = req.params;
      const days = parseInt(req.query.days as string) || 30;

      const usage = await apiKeyService.getUsageStats(keyId, userId, days);
      res.json(usage);
      
    } catch (error) {
      console.error('Error fetching usage stats:', error);
      if (error instanceof Error && error.message.includes('not found')) {
        return res.status(404).json({ error: 'API key not found' });
      }
      res.status(500).json({ error: 'Failed to fetch usage statistics' });
    }
  });

  // =============================================
  // SUBSCRIPTION MANAGEMENT ENDPOINTS
  // =============================================

  /**
   * GET /api/management/subscription - Get user's subscription details
   */
  app.get('/api/management/subscription', requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = (req as any).userId;
      const subscription = await apiKeyService.getSubscriptionDetails(userId);
      res.json(subscription);
    } catch (error) {
      console.error('Error fetching subscription:', error);
      res.status(500).json({ error: 'Failed to fetch subscription details' });
    }
  });

  // =============================================
  // DEVELOPER PORTAL ENDPOINTS
  // =============================================

  /**
   * GET /api/management/pricing - Get pricing tiers and features
   */
  app.get('/api/management/pricing', async (req: Request, res: Response) => {
    const pricingTiers = [
      {
        tier: 'free',
        name: 'Free Starter',
        monthlyPrice: 0,
        annualPrice: 0,
        description: 'For testing and small projects',
        features: {
          dailyApiLimit: 1000,
          minuteApiLimit: 60,
          historicalDataAccess: false,
          realTimeStreaming: false,
          customAlerts: false,
          prioritySupport: false,
          webhookSupport: false,
          bulkDownloads: false,
        },
        limitations: [
          'Limited to 1,000 API calls per day',
          'Basic Ghana market data only',
          'Community support via documentation'
        ]
      },
      {
        tier: 'professional',
        name: 'Professional',
        monthlyPrice: 150,
        annualPrice: 1500, // 17% discount ($125/month)
        description: 'For growing businesses and financial firms',
        features: {
          dailyApiLimit: 100000,
          minuteApiLimit: 1000,
          historicalDataAccess: true,
          realTimeStreaming: true,
          customAlerts: true,
          prioritySupport: true,
          webhookSupport: true,
          bulkDownloads: true,
        },
        benefits: [
          '100,000 API calls per day',
          'Full historical data access (5+ years)',
          'Real-time price streaming via WebSocket',
          'Custom price alerts and notifications',
          'Priority email support (24h response)',
          'Webhook integrations',
          'Bulk data export capabilities'
        ]
      },
      {
        tier: 'enterprise',
        name: 'Enterprise',
        monthlyPrice: 400,
        annualPrice: 4000, // 17% discount ($333/month)
        description: 'For large corporations and institutions',
        features: {
          dailyApiLimit: 1000000,
          minuteApiLimit: 5000,
          historicalDataAccess: true,
          realTimeStreaming: true,
          customAlerts: true,
          prioritySupport: true,
          webhookSupport: true,
          bulkDownloads: true,
          slaGuarantee: '99.95%',
          customEndpoints: true,
          dedicatedSupport: true,
        },
        benefits: [
          '1,000,000 API calls per day',
          'Complete Ghana Price Intelligence dataset',
          'Dedicated account manager',
          '99.95% uptime SLA guarantee',
          'Custom API endpoints and integrations',
          'White-label solutions available',
          'On-premise deployment options',
          'Direct phone support',
          'Custom reporting and analytics'
        ]
      }
    ];

    res.json({ pricingTiers });
  });

  /**
   * GET /api/management/documentation - Get API documentation structure
   */
  app.get('/api/management/documentation', async (req: Request, res: Response) => {
    const documentation = {
      sections: [
        {
          title: 'Quick Start Guide',
          slug: 'quickstart',
          description: 'Get up and running with Ghana Price Intelligence API in minutes',
          endpoints: [
            { method: 'GET', path: '/api/pi/coverage', description: 'Get market coverage overview' },
            { method: 'GET', path: '/api/pi/analytics/price-changes', description: 'Get latest price changes' }
          ]
        },
        {
          title: 'Authentication',
          slug: 'authentication',
          description: 'Learn how to authenticate your API requests',
          codeExamples: {
            curl: 'curl -H "X-API-Key: your_api_key_here" https://your-domain.replit.app/api/pi/coverage',
            javascript: 'fetch("/api/pi/coverage", { headers: { "X-API-Key": "your_api_key_here" } })',
            python: 'import requests\\nresponse = requests.get("/api/pi/coverage", headers={"X-API-Key": "your_api_key_here"})'
          }
        },
        {
          title: 'Rate Limits',
          slug: 'rate-limits',
          description: 'Understanding API rate limits and best practices',
          limits: {
            free: { daily: 1000, minute: 60 },
            professional: { daily: 100000, minute: 1000 },
            enterprise: { daily: 1000000, minute: 5000 }
          }
        },
        {
          title: 'Market Data',
          slug: 'market-data',
          description: 'Access comprehensive Ghana market pricing data',
          endpoints: [
            { method: 'GET', path: '/api/pi/markets', description: 'List all markets' },
            { method: 'GET', path: '/api/pi/commodities', description: 'List all commodities' },
            { method: 'GET', path: '/api/pi/prices', description: 'Get price observations' }
          ]
        },
        {
          title: 'Analytics & Intelligence',
          slug: 'analytics',
          description: 'Advanced market analytics and insights',
          endpoints: [
            { method: 'GET', path: '/api/pi/analytics/price-changes', description: 'Price change analytics' },
            { method: 'GET', path: '/api/pi/analytics/volatility', description: 'Market volatility analysis' },
            { method: 'GET', path: '/api/pi/analytics/trends', description: 'Market trend analysis' }
          ]
        },
        {
          title: 'WebSocket Streaming (Professional+)',
          slug: 'websocket',
          description: 'Real-time price updates via WebSocket',
          isProtected: true
        },
        {
          title: 'Webhooks (Professional+)',
          slug: 'webhooks',
          description: 'Receive price alerts via HTTP webhooks',
          isProtected: true
        }
      ]
    };

    res.json(documentation);
  });

  console.log('✅ Enterprise API Management routes registered');
}