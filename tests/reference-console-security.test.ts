// ==================================================================================
// REFERENCE CONSOLE SECURITY INTEGRATION TESTS
// Comprehensive validation of admin route security and multi-channel functionality
// ==================================================================================

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import supertest from 'supertest';
import { app } from '../server/index';
import { storage } from '../server/storage';

const request = supertest(app);

describe('Reference Console - Security & Integration Tests', () => {
  
  // Test user setup for different authorization levels
  const testUsers = {
    unauthorized: { id: 1, capabilities: [] },
    referenceAdmin: { 
      id: 2, 
      capabilities: ['reference_console_admin', 'reference_campaign_management'] 
    },
    analyticsAdmin: { 
      id: 3, 
      capabilities: ['reference_analytics_access', 'reference_campaign_management'] 
    },
    superAdmin: { 
      id: 4, 
      capabilities: ['reference_console_admin', 'reference_analytics_access', 'reference_campaign_management'] 
    }
  };

  beforeEach(async () => {
    // Setup test environment
    await storage.clearAll?.();
  });

  afterEach(async () => {
    // Cleanup test data
    await storage.clearAll?.();
  });

  // ================================================================================
  // SECURITY TESTS - UNAUTHORIZED ACCESS (401/403)
  // ================================================================================
  
  describe('🔒 Security: Unauthorized Access Prevention', () => {
    
    it('should return 401 for unauthenticated requests to admin reference campaigns', async () => {
      const response = await request
        .get('/api/admin/reference-campaigns')
        .expect(401);
      
      expect(response.body).toMatchObject({
        error: 'Unauthorized access',
        code: 'AUTHENTICATION_REQUIRED'
      });
    });

    it('should return 401 for unauthenticated requests to admin reference analytics', async () => {
      const response = await request
        .get('/api/admin/reference-analytics')
        .expect(401);
      
      expect(response.body).toMatchObject({
        error: 'Unauthorized access', 
        code: 'AUTHENTICATION_REQUIRED'
      });
    });

    it('should return 403 for users without reference_console_admin capability', async () => {
      // Mock session without required capability
      const mockSession = {
        user: testUsers.unauthorized,
        capabilities: testUsers.unauthorized.capabilities
      };

      const response = await request
        .get('/api/admin/reference-campaigns')
        .set('mock-session', JSON.stringify(mockSession))
        .expect(403);
      
      expect(response.body).toMatchObject({
        error: 'Insufficient permissions',
        code: 'CAPABILITY_REQUIRED',
        requiredCapability: 'reference_console_admin'
      });
    });

    it('should return 403 for users without reference_analytics_access capability', async () => {
      const mockSession = {
        user: testUsers.unauthorized,
        capabilities: testUsers.unauthorized.capabilities
      };

      const response = await request
        .get('/api/admin/reference-analytics')
        .set('mock-session', JSON.stringify(mockSession))
        .expect(403);
      
      expect(response.body).toMatchObject({
        error: 'Insufficient permissions',
        code: 'CAPABILITY_REQUIRED',
        requiredCapability: 'reference_analytics_access'
      });
    });

    it('should reject POST/PUT/DELETE operations for unauthorized users', async () => {
      const testCampaign = {
        name: 'Test Campaign',
        description: 'Test Description',
        channels: ['SMS'],
        startDate: new Date().toISOString()
      };

      // Test POST
      await request
        .post('/api/admin/reference-campaigns')
        .send(testCampaign)
        .expect(401);

      // Test PUT (assuming we have an ID)
      await request
        .put('/api/admin/reference-campaigns/test-id')
        .send(testCampaign)
        .expect(401);

      // Test DELETE
      await request
        .delete('/api/admin/reference-campaigns/test-id')
        .expect(401);
    });
  });

  // ================================================================================
  // SECURITY TESTS - AUTHORIZED ACCESS (200)
  // ================================================================================
  
  describe('✅ Security: Authorized Access Success', () => {
    
    it('should allow access to reference campaigns for users with reference_console_admin', async () => {
      const mockSession = {
        user: testUsers.referenceAdmin,
        capabilities: testUsers.referenceAdmin.capabilities
      };

      const response = await request
        .get('/api/admin/reference-campaigns')
        .set('mock-session', JSON.stringify(mockSession))
        .expect(200);
      
      expect(response.body).toHaveProperty('data');
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should allow access to reference analytics for users with reference_analytics_access', async () => {
      const mockSession = {
        user: testUsers.analyticsAdmin,
        capabilities: testUsers.analyticsAdmin.capabilities
      };

      const response = await request
        .get('/api/admin/reference-analytics')
        .set('mock-session', JSON.stringify(mockSession))
        .expect(200);
      
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveProperty('totalCampaigns');
      expect(response.body.data).toHaveProperty('channelPerformance');
    });

    it('should allow super admin access to all reference console endpoints', async () => {
      const mockSession = {
        user: testUsers.superAdmin,
        capabilities: testUsers.superAdmin.capabilities
      };

      // Test campaigns endpoint
      const campaignsResponse = await request
        .get('/api/admin/reference-campaigns')
        .set('mock-session', JSON.stringify(mockSession))
        .expect(200);
      
      expect(campaignsResponse.body).toHaveProperty('data');

      // Test analytics endpoint
      const analyticsResponse = await request
        .get('/api/admin/reference-analytics')
        .set('mock-session', JSON.stringify(mockSession))
        .expect(200);
      
      expect(analyticsResponse.body).toHaveProperty('data');
    });
  });

  // ================================================================================
  // FUNCTIONALITY TESTS - MULTI-CHANNEL CAMPAIGNS
  // ================================================================================
  
  describe('📱 Functionality: Multi-Channel Campaign Management', () => {
    
    const mockAuthorizedSession = {
      user: testUsers.superAdmin,
      capabilities: testUsers.superAdmin.capabilities
    };

    it('should create multi-channel reference campaign successfully', async () => {
      const campaignData = {
        name: 'Multi-Channel Harvest Promo',
        description: 'Harvest season promotion across all channels',
        channels: ['SMS', 'WhatsApp', 'Voice', 'USSD'],
        type: 'promotional',
        targetingType: 'all_users',
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        codePrefix: 'HARVEST',
        codeLength: 8,
        incentiveType: 'discount',
        incentiveValue: 15.0,
        smsTemplate: 'Use code {code} for 15% off harvest products!',
        whatsappTemplate: '🌾 Harvest savings! Use code *{code}* for 15% off',
        voiceTemplate: 'Hello! Your harvest discount code is {code}',
        ussdTemplate: 'Harvest Code: {code}. 15% discount available.'
      };

      const response = await request
        .post('/api/admin/reference-campaigns')
        .set('mock-session', JSON.stringify(mockAuthorizedSession))
        .send(campaignData)
        .expect(201);
      
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toMatchObject({
        name: campaignData.name,
        channels: campaignData.channels,
        type: campaignData.type,
        codePrefix: campaignData.codePrefix
      });
    });

    it('should validate JSONB fields are properly structured', async () => {
      const campaignData = {
        name: 'JSONB Test Campaign',
        description: 'Testing JSONB field validation',
        channels: ['SMS', 'WhatsApp'], // This should be stored as proper JSONB
        targetCriteria: {
          region: 'northern',
          userType: 'premium'
        },
        metadata: {
          source: 'admin_console',
          priority: 'high'
        },
        tags: ['test', 'jsonb_validation'],
        startDate: new Date().toISOString()
      };

      const response = await request
        .post('/api/admin/reference-campaigns')
        .set('mock-session', JSON.stringify(mockAuthorizedSession))
        .send(campaignData)
        .expect(201);
      
      const campaign = response.body.data;
      expect(Array.isArray(campaign.channels)).toBe(true);
      expect(campaign.channels).toEqual(['SMS', 'WhatsApp']);
      expect(typeof campaign.targetCriteria).toBe('object');
      expect(typeof campaign.metadata).toBe('object');
      expect(Array.isArray(campaign.tags)).toBe(true);
    });

    it('should retrieve campaign analytics with proper data structure', async () => {
      const response = await request
        .get('/api/admin/reference-analytics')
        .set('mock-session', JSON.stringify(mockAuthorizedSession))
        .expect(200);
      
      const analytics = response.body.data;
      expect(analytics).toHaveProperty('totalCampaigns');
      expect(analytics).toHaveProperty('activeCampaigns');
      expect(analytics).toHaveProperty('channelPerformance');
      expect(Array.isArray(analytics.channelPerformance)).toBe(true);
      
      // Verify channel performance has multi-channel data structure
      if (analytics.channelPerformance.length > 0) {
        const channelData = analytics.channelPerformance[0];
        expect(channelData).toHaveProperty('channel');
        expect(channelData).toHaveProperty('sent');
        expect(channelData).toHaveProperty('delivered');
        expect(['SMS', 'WhatsApp', 'Voice', 'USSD']).toContain(channelData.channel);
      }
    });

    it('should handle campaign execution across multiple channels', async () => {
      // Create campaign first
      const campaignData = {
        name: 'Multi-Channel Execution Test',
        description: 'Test campaign execution',
        channels: ['SMS', 'WhatsApp', 'Voice'],
        startDate: new Date().toISOString(),
        smsTemplate: 'SMS: {code}',
        whatsappTemplate: 'WhatsApp: {code}',
        voiceTemplate: 'Voice: {code}'
      };

      const createResponse = await request
        .post('/api/admin/reference-campaigns')
        .set('mock-session', JSON.stringify(mockAuthorizedSession))
        .send(campaignData)
        .expect(201);

      const campaignId = createResponse.body.data.id;

      // Test campaign execution endpoint
      const executeResponse = await request
        .post(`/api/admin/reference-campaigns/${campaignId}/execute`)
        .set('mock-session', JSON.stringify(mockAuthorizedSession))
        .send({ 
          channels: ['SMS', 'WhatsApp'],
          targetSegment: { region: 'accra' }
        })
        .expect(200);

      expect(executeResponse.body).toHaveProperty('data');
      expect(executeResponse.body.data).toHaveProperty('executionId');
      expect(executeResponse.body.data).toHaveProperty('status');
    });
  });

  // ================================================================================
  // BACKEND SERVICE INTEGRATION TESTS
  // ================================================================================
  
  describe('🔧 Backend Services: ReferenceCodeEngine & NotificationService', () => {
    
    const mockAuthorizedSession = {
      user: testUsers.superAdmin,
      capabilities: testUsers.superAdmin.capabilities
    };

    it('should integrate with ReferenceCodeEngine for code generation', async () => {
      const response = await request
        .post('/api/admin/reference-campaigns/test-code-generation')
        .set('mock-session', JSON.stringify(mockAuthorizedSession))
        .send({
          productName: 'Yam',
          context: 'price_check',
          estimatedPrice: 25.50
        })
        .expect(200);

      expect(response.body).toHaveProperty('referenceCode');
      expect(response.body.referenceCode).toMatch(/^[A-Z0-9]{6,}$/);
      expect(response.body).toHaveProperty('expiresAt');
    });

    it('should integrate with ReferenceNotificationService for multi-channel notifications', async () => {
      const response = await request
        .post('/api/admin/reference-campaigns/test-notification')
        .set('mock-session', JSON.stringify(mockAuthorizedSession))
        .send({
          referenceCode: 'TEST123',
          channels: ['SMS', 'WhatsApp'],
          recipientPhone: '+233241234567',
          notificationType: 'reference_created'
        })
        .expect(200);

      expect(response.body).toHaveProperty('notificationResults');
      expect(Array.isArray(response.body.notificationResults)).toBe(true);
      expect(response.body.notificationResults.length).toBe(2); // SMS + WhatsApp
    });
  });

  // ================================================================================
  // ERROR HANDLING & EDGE CASES
  // ================================================================================
  
  describe('⚠️ Error Handling: Edge Cases & Validation', () => {
    
    const mockAuthorizedSession = {
      user: testUsers.superAdmin,
      capabilities: testUsers.superAdmin.capabilities
    };

    it('should validate required fields for campaign creation', async () => {
      const invalidCampaignData = {
        name: '', // Empty name should fail
        channels: [] // Empty channels should fail
      };

      const response = await request
        .post('/api/admin/reference-campaigns')
        .set('mock-session', JSON.stringify(mockAuthorizedSession))
        .send(invalidCampaignData)
        .expect(400);

      expect(response.body).toHaveProperty('errors');
      expect(Array.isArray(response.body.errors)).toBe(true);
    });

    it('should handle non-existent campaign ID gracefully', async () => {
      const response = await request
        .get('/api/admin/reference-campaigns/non-existent-id')
        .set('mock-session', JSON.stringify(mockAuthorizedSession))
        .expect(404);

      expect(response.body).toMatchObject({
        error: 'Campaign not found',
        code: 'CAMPAIGN_NOT_FOUND'
      });
    });

    it('should validate channel array contains only valid channels', async () => {
      const invalidChannelData = {
        name: 'Invalid Channel Test',
        channels: ['SMS', 'InvalidChannel', 'WhatsApp'],
        startDate: new Date().toISOString()
      };

      const response = await request
        .post('/api/admin/reference-campaigns')
        .set('mock-session', JSON.stringify(mockAuthorizedSession))
        .send(invalidChannelData)
        .expect(400);

      expect(response.body.errors).toContain('Invalid channel: InvalidChannel');
    });
  });
});

// ==================================================================================
// HELPER FUNCTIONS & MOCKS
// ==================================================================================

// Mock session middleware for testing
declare global {
  namespace Express {
    interface Request {
      mockSession?: any;
    }
  }
}