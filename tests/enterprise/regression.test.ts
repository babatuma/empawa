import { describe, it, expect, beforeEach, beforeAll } from 'vitest';
import { enterpriseAuthService } from '../../server/enterprise/authService';
import { enterpriseDataService } from '../../server/enterprise/dataService';

describe('Enterprise Regression Testing', () => {
  // Baseline data for regression comparison
  let baselineUsers: any[];
  let baselineApiResponses: Map<string, any>;

  beforeAll(async () => {
    // Establish baseline functionality before any changes
    baselineUsers = [
      { email: 'kwame.asante@bog.gov.gh', orgId: 'bog-001', expectedPermissions: 4 },
      { email: 'kofi.mensah@gcbbank.com.gh', orgId: 'gcb-001', expectedPermissions: 3 },
      { email: 'akosua.darkwa@unilever.com', orgId: 'unilever-gh-001', expectedPermissions: 3 }
    ];

    baselineApiResponses = new Map();
  });

  beforeEach(async () => {
    // Clear sessions for test isolation
    const storage = (enterpriseAuthService as any).storage;
    if (storage && storage.sessions) {
      storage.sessions.clear();
    }
  });

  describe('Authentication Regression', () => {
    it('should maintain backward compatibility for all existing login flows', async () => {
      // Test that all existing institutional users can still login with same credentials
      for (const user of baselineUsers) {
        const password = user.email.includes('bog') ? 'SecurePass123!' :
                        user.email.includes('gcb') ? 'BankAnalyst789!' : 'CorpAnalyst101!';
        
        const loginResult = await enterpriseAuthService.login({
          email: user.email,
          password: password
        }, { ipAddress: '192.168.1.100' });

        // Verify user structure hasn't changed
        expect(loginResult.user).toHaveProperty('id');
        expect(loginResult.user).toHaveProperty('name');
        expect(loginResult.user).toHaveProperty('email');
        expect(loginResult.user).toHaveProperty('organization');
        expect(loginResult.user).toHaveProperty('permissions');
        expect(loginResult.user.email).toBe(user.email);
        expect(loginResult.user.organization.id).toBe(user.orgId);
        expect(loginResult.user.permissions.length).toBe(user.expectedPermissions);

        // Verify token structure consistency
        expect(loginResult).toHaveProperty('accessToken');
        expect(loginResult).toHaveProperty('expiresIn');
        expect(loginResult.expiresIn).toBe(3600); // 1 hour expiry unchanged
        expect(typeof loginResult.accessToken).toBe('string');
        expect(loginResult.accessToken.split('.')).toHaveLength(3); // JWT structure
      }
    });

    it('should maintain consistent API key validation behavior', async () => {
      const apiKeys = [
        { key: 'bog_live_key_abc123', expectedOrg: 'Bank of Ghana' },
        { key: 'gcb_api_key_def456', expectedOrg: 'GCB Bank Limited' },
        { key: 'unilever_key_ghi789', expectedOrg: 'Unilever Ghana Limited' }
      ];

      for (const { key, expectedOrg } of apiKeys) {
        const org = await enterpriseAuthService.verifyApiKey(key);
        expect(org).toBeDefined();
        expect(org!.name).toBe(expectedOrg);
      }

      // Invalid keys should still be rejected
      const invalidOrg = await enterpriseAuthService.verifyApiKey('invalid_key_123');
      expect(invalidOrg).toBeNull();
    });

    it('should preserve existing permission validation logic', async () => {
      const testCases = [
        {
          email: 'kwame.asante@bog.gov.gh',
          password: 'SecurePass123!',
          expectedPermissions: ['price_trends', 'economic_trends', 'inflation_indicators', 'bulk_analytics_export'],
          canAccessFinancialData: false // Government doesn't have direct financial data access
        },
        {
          email: 'kofi.mensah@gcbbank.com.gh', 
          password: 'BankAnalyst789!',
          expectedPermissions: ['credit_insights', 'lending_analytics', 'financial_inclusion_metrics'],
          canAccessFinancialData: true
        },
        {
          email: 'akosua.darkwa@unilever.com',
          password: 'CorpAnalyst101!',
          expectedPermissions: ['supply_chain_flows', 'inventory_analytics', 'procurement_intelligence'],
          canAccessFinancialData: false
        }
      ];

      for (const testCase of testCases) {
        const login = await enterpriseAuthService.login({
          email: testCase.email,
          password: testCase.password
        }, { ipAddress: '192.168.1.100' });

        // Verify permissions haven't changed
        testCase.expectedPermissions.forEach(permission => {
          expect(login.user.permissions).toContain(permission);
        });

        // Verify financial data access rules unchanged
        const hasFinancialAccess = enterpriseAuthService.canAccessFinancialData(login.user);
        expect(hasFinancialAccess).toBe(testCase.canAccessFinancialData);
      }
    });
  });

  describe('Data Service API Regression', () => {
    it('should maintain consistent market intelligence API response structure', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      const response = await enterpriseDataService.getMarketIntelligence({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        filters: { region: 'Greater Accra' }
      });

      // Verify API response structure hasn't changed
      expect(response).toHaveProperty('data');
      expect(response).toHaveProperty('metadata');
      expect(response).toHaveProperty('auditMetadata');
      expect(response).toHaveProperty('privacyMetadata');
      
      expect(Array.isArray(response.data)).toBe(true);
      expect(response.data.length).toBeGreaterThan(0);
      
      // Verify data point structure consistency
      response.data.forEach((item: any) => {
        expect(item).toHaveProperty('product');
        expect(item).toHaveProperty('averagePrice');
        expect(item).toHaveProperty('volatility');
        expect(item).toHaveProperty('confidenceScore');
      });

      // Verify metadata consistency
      expect(response.metadata).toHaveProperty('accessLevel');
      expect(response.metadata).toHaveProperty('timestamp');
      expect(response.metadata.accessLevel).toBe('government_wide');
    });

    it('should maintain consistent credit insights API for banks', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kofi.mensah@gcbbank.com.gh',
        password: 'BankAnalyst789!'
      }, { ipAddress: '192.168.1.101' });

      const response = await enterpriseDataService.getCreditInsights({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        filters: { riskLevel: 'all' }
      });

      // Verify API response structure unchanged
      expect(response).toHaveProperty('creditDistribution');
      expect(response).toHaveProperty('riskMetrics');
      expect(response).toHaveProperty('auditMetadata');
      
      expect(response.creditDistribution).toHaveProperty('lowRisk');
      expect(response.creditDistribution).toHaveProperty('mediumRisk');
      expect(response.creditDistribution).toHaveProperty('highRisk');
      
      expect(response.riskMetrics).toHaveProperty('averageScore');
      expect(response.riskMetrics).toHaveProperty('defaultRate');
    });

    it('should maintain export functionality with consistent file formats', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      // Test CSV export
      const csvExport = await enterpriseDataService.exportAnalyticsData({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        exportType: 'csv',
        dateRange: { start: '2024-01-01', end: '2024-01-31' }
      });

      expect(csvExport).toHaveProperty('downloadUrl');
      expect(csvExport).toHaveProperty('filename');
      expect(csvExport).toHaveProperty('fileSize');
      expect(csvExport.downloadUrl).toMatch(/^data:text\/csv;base64,/);
      expect(csvExport.filename).toMatch(/\.csv$/);

      // Test JSON export
      const jsonExport = await enterpriseDataService.exportAnalyticsData({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        exportType: 'json',
        dateRange: { start: '2024-01-01', end: '2024-01-31' }
      });

      expect(jsonExport.downloadUrl).toMatch(/^data:application\/json;base64,/);
      expect(jsonExport.filename).toMatch(/\.json$/);
    });
  });

  describe('Organization Access Control Regression', () => {
    it('should maintain strict data isolation between organizations', async () => {
      const bogLogin = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      // BOG should NOT access bank-specific APIs
      await expect(
        enterpriseDataService.getCreditInsights({
          organizationId: bogLogin.user.organization.id,
          userId: bogLogin.user.id,
          filters: { riskLevel: 'all' }
        })
      ).rejects.toThrow('Insufficient permissions');

      const gcbLogin = await enterpriseAuthService.login({
        email: 'kofi.mensah@gcbbank.com.gh',
        password: 'BankAnalyst789!'
      }, { ipAddress: '192.168.1.101' });

      // GCB should NOT access government-only APIs
      await expect(
        enterpriseDataService.getEconomicIndicators({
          organizationId: gcbLogin.user.organization.id,
          userId: gcbLogin.user.id,
          indicators: ['monetary_policy_rates']
        })
      ).rejects.toThrow('Insufficient permissions');

      // Cross-organization data access should be blocked
      await expect(
        enterpriseDataService.getMarketIntelligence({
          organizationId: 'wrong-org-id',
          userId: bogLogin.user.id,
          filters: { region: 'all' }
        })
      ).rejects.toThrow('Organization access denied');
    });
  });

  describe('Security Controls Regression', () => {
    it('should maintain input validation and sanitization', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      // SQL injection attempts should still be blocked
      const maliciousInputs = [
        "'; DROP TABLE users; --",
        "1' OR '1'='1",
        "<script>alert('xss')</script>",
        "../../etc/passwd"
      ];

      for (const maliciousInput of maliciousInputs) {
        await expect(
          enterpriseDataService.getMarketIntelligence({
            organizationId: login.user.organization.id,
            userId: login.user.id,
            filters: { region: maliciousInput }
          })
        ).rejects.toThrow('Invalid request parameters');
      }
    });

    it('should maintain audit logging for all sensitive operations', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kofi.mensah@gcbbank.com.gh',
        password: 'BankAnalyst789!'
      }, { ipAddress: '192.168.1.101' });

      const response = await enterpriseDataService.getCreditInsights({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        filters: { riskLevel: 'high' }
      });

      // Audit metadata should still be included
      expect(response.auditMetadata).toBeDefined();
      expect(response.auditMetadata.accessLogged).toBe(true);
      expect(response.auditMetadata.complianceChecked).toBe(true);
    });
  });

  describe('Rate Limiting Regression', () => {
    it('should maintain organization-specific rate limits', async () => {
      const testCases = [
        { email: 'kwame.asante@bog.gov.gh', password: 'SecurePass123!', expectedLimit: 5000 },
        { email: 'kofi.mensah@gcbbank.com.gh', password: 'BankAnalyst789!', expectedLimit: 2500 },
        { email: 'akosua.darkwa@unilever.com', password: 'CorpAnalyst101!', expectedLimit: 1000 }
      ];

      for (const testCase of testCases) {
        const login = await enterpriseAuthService.login({
          email: testCase.email,
          password: testCase.password
        }, { ipAddress: '192.168.1.100' });

        expect(login.user.organization.rateLimit).toBe(testCase.expectedLimit);
      }
    });
  });

  describe('Data Privacy and GDPR Regression', () => {
    it('should maintain GDPR compliance flags in all data responses', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      const response = await enterpriseDataService.getMarketIntelligence({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        filters: { region: 'all' }
      });

      // GDPR compliance metadata must be present
      expect(response.privacyMetadata).toBeDefined();
      expect(response.privacyMetadata.gdprCompliant).toBe(true);
      expect(response.privacyMetadata.dataAnonymized).toBe(true);

      // No PII should be present in any response
      const responseString = JSON.stringify(response);
      expect(responseString).not.toMatch(/\b\d{10}\b/); // Phone numbers
      expect(responseString).not.toMatch(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/); // Emails
      expect(responseString).not.toMatch(/\bGHA-\d{9}-\d\b/); // Ghana Card numbers
    });
  });

  describe('API Version Compatibility Regression', () => {
    it('should maintain backward compatibility with existing API contracts', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      // Test all major API endpoints still return expected structures
      const endpoints = [
        {
          method: 'getMarketIntelligence',
          params: {
            organizationId: login.user.organization.id,
            userId: login.user.id,
            filters: { region: 'all' }
          },
          expectedKeys: ['data', 'metadata', 'auditMetadata', 'privacyMetadata']
        }
      ];

      for (const endpoint of endpoints) {
        const response = await (enterpriseDataService as any)[endpoint.method](endpoint.params);
        
        endpoint.expectedKeys.forEach(key => {
          expect(response).toHaveProperty(key);
        });
      }
    });
  });

  describe('Performance Regression', () => {
    it('should maintain acceptable response times for all API endpoints', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      // Market intelligence should respond within acceptable time
      const startTime = Date.now();
      await enterpriseDataService.getMarketIntelligence({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        filters: { region: 'Greater Accra' }
      });
      const responseTime = Date.now() - startTime;

      // Should complete within 2 seconds (regression baseline)
      expect(responseTime).toBeLessThan(2000);
    });

    it('should handle concurrent requests without performance degradation', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      const startTime = Date.now();
      
      // 10 concurrent requests
      const requests = Array.from({ length: 10 }, () =>
        enterpriseDataService.getMarketIntelligence({
          organizationId: login.user.organization.id,
          userId: login.user.id,
          filters: { region: 'Greater Accra' }
        })
      );

      const responses = await Promise.all(requests);
      const totalTime = Date.now() - startTime;

      expect(responses).toHaveLength(10);
      expect(totalTime).toBeLessThan(5000); // Should handle concurrent load efficiently
    });
  });
});