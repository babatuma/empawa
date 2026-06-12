import { describe, it, expect, beforeEach } from 'vitest';
import { enterpriseAuthService } from '../../server/enterprise/authService';
import { enterpriseDataService } from '../../server/enterprise/dataService';

/**
 * Smoke Tests - Critical Path Validation
 * 
 * These tests validate that core system functionality works after:
 * - New deployments
 * - System updates
 * - Configuration changes
 * - Infrastructure changes
 * 
 * Should run quickly (< 30 seconds) and cover happy path scenarios
 */
describe('Enterprise Smoke Tests', () => {
  beforeEach(async () => {
    // Clear sessions for test isolation
    const storage = (enterpriseAuthService as any).storage;
    if (storage && storage.sessions) {
      storage.sessions.clear();
    }
  });

  describe('🚨 Critical System Health', () => {
    it('should verify all institutional users can login successfully', async () => {
      const criticalUsers = [
        { email: 'kwame.asante@bog.gov.gh', password: 'SecurePass123!', org: 'bog' },
        { email: 'kofi.mensah@gcbbank.com.gh', password: 'BankAnalyst789!', org: 'gcb' },
        { email: 'akosua.darkwa@unilever.com', password: 'CorpAnalyst101!', org: 'unilever' }
      ];

      for (const user of criticalUsers) {
        const login = await enterpriseAuthService.login({
          email: user.email,
          password: user.password
        }, { ipAddress: '192.168.1.100' });

        expect(login.user).toBeDefined();
        expect(login.accessToken).toBeDefined();
        expect(login.user.email).toBe(user.email);
      }
    });

    it('should verify API key authentication works for all organizations', async () => {
      const apiKeys = [
        'bog_live_key_abc123',
        'gcb_api_key_def456', 
        'unilever_key_ghi789'
      ];

      for (const key of apiKeys) {
        const org = await enterpriseAuthService.verifyApiKey(key);
        expect(org).toBeDefined();
        expect(org!.name).toBeTruthy();
      }
    });
  });

  describe('🔐 Core Authentication Health', () => {
    it('should verify token generation and validation works', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      // Token should be valid immediately after login
      const verification = await enterpriseAuthService.verifyAccessToken(login.accessToken);
      expect(verification).toBeDefined();
      expect(verification!.email).toBe('kwame.asante@bog.gov.gh');
    });

    it('should verify logout functionality works', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      await enterpriseAuthService.logout(login.accessToken, { ipAddress: '192.168.1.100' });
      await new Promise(resolve => setTimeout(resolve, 10)); // Allow async completion

      const verification = await enterpriseAuthService.verifyAccessToken(login.accessToken);
      expect(verification).toBeNull();
    });
  });

  describe('📊 Core Data Service Health', () => {
    it('should verify market intelligence API works for government users', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      const response = await enterpriseDataService.getMarketIntelligence({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        filters: { region: 'Greater Accra' }
      });

      expect(response.data).toBeDefined();
      expect(Array.isArray(response.data)).toBe(true);
      expect(response.data.length).toBeGreaterThan(0);
    });

    it('should verify credit insights API works for bank users', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kofi.mensah@gcbbank.com.gh',
        password: 'BankAnalyst789!'
      }, { ipAddress: '192.168.1.101' });

      const response = await enterpriseDataService.getCreditInsights({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        filters: { riskLevel: 'all' }
      });

      expect(response.creditDistribution).toBeDefined();
      expect(response.riskMetrics).toBeDefined();
    });

    it('should verify supply chain API works for corporate users', async () => {
      const login = await enterpriseAuthService.login({
        email: 'akosua.darkwa@unilever.com',
        password: 'CorpAnalyst101!'
      }, { ipAddress: '192.168.1.102' });

      const response = await enterpriseDataService.getSupplyChainIntelligence({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        analysisType: 'procurement_optimization'
      });

      expect(response.procurementInsights).toBeDefined();
      expect(response.supplierRecommendations).toBeDefined();
    });
  });

  describe('🛡️ Security Controls Health', () => {
    it('should verify access control blocks unauthorized access', async () => {
      const corpLogin = await enterpriseAuthService.login({
        email: 'akosua.darkwa@unilever.com',
        password: 'CorpAnalyst101!'
      }, { ipAddress: '192.168.1.102' });

      // Corporate user should NOT access bank-only credit insights
      await expect(
        enterpriseDataService.getCreditInsights({
          organizationId: corpLogin.user.organization.id,
          userId: corpLogin.user.id,
          filters: { riskLevel: 'all' }
        })
      ).rejects.toThrow('Insufficient permissions');

      // Corporate user should NOT access government-only economic indicators
      await expect(
        enterpriseDataService.getEconomicIndicators({
          organizationId: corpLogin.user.organization.id,
          userId: corpLogin.user.id,
          indicators: ['monetary_policy_rates']
        })
      ).rejects.toThrow('Insufficient permissions');
    });

    it('should verify invalid credentials are rejected', async () => {
      await expect(
        enterpriseAuthService.login({
          email: 'kwame.asante@bog.gov.gh',
          password: 'WrongPassword123!'
        }, { ipAddress: '192.168.1.100' })
      ).rejects.toThrow('Invalid credentials');

      await expect(
        enterpriseAuthService.login({
          email: 'nonexistent@example.com',
          password: 'AnyPassword123!'
        }, { ipAddress: '192.168.1.100' })
      ).rejects.toThrow('Invalid credentials');
    });
  });

  describe('📁 Data Export Health', () => {
    it('should verify CSV export functionality works', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      const exportData = await enterpriseDataService.exportAnalyticsData({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        exportType: 'csv',
        dateRange: { start: '2024-01-01', end: '2024-01-31' }
      });

      expect(exportData.downloadUrl).toMatch(/^data:text\/csv;base64,/);
      expect(exportData.filename).toMatch(/\.csv$/);
      expect(exportData.fileSize).toBeGreaterThan(0);
    });

    it('should verify JSON export functionality works', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      const exportData = await enterpriseDataService.exportAnalyticsData({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        exportType: 'json',
        dateRange: { start: '2024-01-01', end: '2024-01-31' }
      });

      expect(exportData.downloadUrl).toMatch(/^data:application\/json;base64,/);
      expect(exportData.filename).toMatch(/\.json$/);
      expect(exportData.fileSize).toBeGreaterThan(0);
    });
  });

  describe('⚡ Performance Health Checks', () => {
    it('should verify API response times are acceptable', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      const startTime = Date.now();
      await enterpriseDataService.getMarketIntelligence({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        filters: { region: 'Greater Accra' }
      });
      const responseTime = Date.now() - startTime;

      // Critical APIs should respond within 1 second for smoke tests
      expect(responseTime).toBeLessThan(1000);
    });

    it('should verify system handles basic concurrent load', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      const startTime = Date.now();
      
      // 5 concurrent requests for smoke test
      const requests = Array.from({ length: 5 }, () =>
        enterpriseDataService.getMarketIntelligence({
          organizationId: login.user.organization.id,
          userId: login.user.id,
          filters: { region: 'Greater Accra' }
        })
      );

      const responses = await Promise.all(requests);
      const totalTime = Date.now() - startTime;

      expect(responses).toHaveLength(5);
      expect(totalTime).toBeLessThan(2000); // Should handle light concurrent load quickly
    });
  });

  describe('🔍 Audit and Compliance Health', () => {
    it('should verify audit logging is working', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kofi.mensah@gcbbank.com.gh',
        password: 'BankAnalyst789!'
      }, { ipAddress: '192.168.1.101' });

      const response = await enterpriseDataService.getCreditInsights({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        filters: { riskLevel: 'high' }
      });

      // Audit metadata should be present in all sensitive data access
      expect(response.auditMetadata).toBeDefined();
      expect(response.auditMetadata.accessLogged).toBe(true);
      expect(response.auditMetadata.complianceChecked).toBe(true);
    });

    it('should verify GDPR compliance metadata is present', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      const response = await enterpriseDataService.getMarketIntelligence({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        filters: { region: 'all' }
      });

      // GDPR compliance should be validated and flagged
      expect(response.privacyMetadata).toBeDefined();
      expect(response.privacyMetadata.gdprCompliant).toBe(true);
      expect(response.privacyMetadata.dataAnonymized).toBe(true);
    });
  });

  describe('🌍 Multi-Organization Health', () => {
    it('should verify all organization types can access their respective APIs', async () => {
      // Government - Economic indicators access
      const govLogin = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      const economicData = await enterpriseDataService.getEconomicIndicators({
        organizationId: govLogin.user.organization.id,
        userId: govLogin.user.id,
        indicators: ['inflation_rate']
      });
      expect(economicData.indicators).toBeDefined();

      // Bank - Credit insights access
      const bankLogin = await enterpriseAuthService.login({
        email: 'kofi.mensah@gcbbank.com.gh',
        password: 'BankAnalyst789!'
      }, { ipAddress: '192.168.1.101' });

      const creditData = await enterpriseDataService.getCreditInsights({
        organizationId: bankLogin.user.organization.id,
        userId: bankLogin.user.id,
        filters: { riskLevel: 'all' }
      });
      expect(creditData.creditDistribution).toBeDefined();

      // Corporate - Supply chain access
      const corpLogin = await enterpriseAuthService.login({
        email: 'akosua.darkwa@unilever.com',
        password: 'CorpAnalyst101!'
      }, { ipAddress: '192.168.1.102' });

      const supplyData = await enterpriseDataService.getSupplyChainIntelligence({
        organizationId: corpLogin.user.organization.id,
        userId: corpLogin.user.id,
        analysisType: 'procurement_optimization'
      });
      expect(supplyData.procurementInsights).toBeDefined();
    });
  });

  describe('🚦 System Configuration Health', () => {
    it('should verify rate limiting configuration is active', async () => {
      const testUsers = [
        { email: 'kwame.asante@bog.gov.gh', password: 'SecurePass123!', expectedLimit: 5000 },
        { email: 'kofi.mensah@gcbbank.com.gh', password: 'BankAnalyst789!', expectedLimit: 2500 },
        { email: 'akosua.darkwa@unilever.com', password: 'CorpAnalyst101!', expectedLimit: 1000 }
      ];

      for (const user of testUsers) {
        const login = await enterpriseAuthService.login({
          email: user.email,
          password: user.password
        }, { ipAddress: '192.168.1.100' });

        expect(login.user.organization.rateLimit).toBe(user.expectedLimit);
      }
    });

    it('should verify data retention policies are configured', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      expect(login.user.organization.dataRetentionDays).toBe(365); // BOG 365-day retention
      expect(login.user.organization.gdprCompliant).toBe(true);
    });
  });

  describe('💾 Data Validation Health', () => {
    it('should verify no PII is exposed in any API response', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      const response = await enterpriseDataService.getMarketIntelligence({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        filters: { region: 'all' }
      });

      const responseString = JSON.stringify(response);
      
      // Should not contain any PII patterns
      expect(responseString).not.toMatch(/\b\d{10}\b/); // Phone numbers
      expect(responseString).not.toMatch(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/); // Emails
      expect(responseString).not.toMatch(/\bGHA-\d{9}-\d\b/); // Ghana Card numbers
    });
  });
});