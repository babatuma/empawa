import { describe, it, expect, beforeEach } from 'vitest';
import { enterpriseAuthService, type EnterpriseLoginCredentials } from '../../server/enterprise/authService';

describe('Enterprise Authentication Service', () => {
  beforeEach(async () => {
    // Clear any existing sessions to ensure test isolation
    const storage = (enterpriseAuthService as any).storage;
    if (storage && storage.sessions) {
      storage.sessions.clear();
    }
  });
  describe('User Authentication', () => {
    it('should successfully authenticate valid Bank of Ghana credentials', async () => {
      const credentials: EnterpriseLoginCredentials = {
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      };

      const result = await enterpriseAuthService.login(credentials, {
        ipAddress: '192.168.1.100',
        userAgent: 'Mozilla/5.0 (Test Browser)'
      });

      expect(result).toBeDefined();
      expect(result.user.email).toBe(credentials.email);
      expect(result.user.name).toBe('Dr. Kwame Asante');
      expect(result.user.role).toBe('gov_analyst');
      expect(result.user.organization.name).toBe('Bank of Ghana');
      expect(result.user.organization.type).toBe('government');
      expect(result.user.permissions).toContain('price_trends');
      expect(result.user.permissions).toContain('economic_trends');
      expect(result.accessToken).toBeDefined();
      expect(result.refreshToken).toBeDefined();
      expect(result.expiresIn).toBe(3600);
    });

    it('should successfully authenticate valid GCB Bank credentials', async () => {
      const credentials: EnterpriseLoginCredentials = {
        email: 'kofi.mensah@gcbbank.com.gh',
        password: 'BankAnalyst789!'
      };

      const result = await enterpriseAuthService.login(credentials, {
        ipAddress: '192.168.1.101',
        userAgent: 'Mozilla/5.0 (Test Browser)'
      });

      expect(result).toBeDefined();
      expect(result.user.email).toBe(credentials.email);
      expect(result.user.name).toBe('Kofi Mensah');
      expect(result.user.role).toBe('bank_analyst');
      expect(result.user.organization.name).toBe('GCB Bank Limited');
      expect(result.user.organization.type).toBe('bank');
      expect(result.user.permissions).toContain('credit_insights');
      expect(result.user.permissions).toContain('lending_analytics');
    });

    it('should successfully authenticate valid Unilever credentials', async () => {
      const credentials: EnterpriseLoginCredentials = {
        email: 'akosua.darkwa@unilever.com',
        password: 'CorpAnalyst101!'
      };

      const result = await enterpriseAuthService.login(credentials, {
        ipAddress: '192.168.1.102',
        userAgent: 'Mozilla/5.0 (Test Browser)'
      });

      expect(result).toBeDefined();
      expect(result.user.email).toBe(credentials.email);
      expect(result.user.name).toBe('Akosua Darkwa');
      expect(result.user.role).toBe('corp_analyst');
      expect(result.user.organization.name).toBe('Unilever Ghana Limited');
      expect(result.user.organization.type).toBe('corporation');
      expect(result.user.permissions).toContain('supply_chain_flows');
      expect(result.user.permissions).toContain('inventory_analytics');
    });

    it('should reject invalid email', async () => {
      const credentials: EnterpriseLoginCredentials = {
        email: 'nonexistent@example.com',
        password: 'SomePassword123!'
      };

      await expect(
        enterpriseAuthService.login(credentials, { ipAddress: '192.168.1.100' })
      ).rejects.toThrow('Invalid credentials');
    });

    it('should reject invalid password', async () => {
      const credentials: EnterpriseLoginCredentials = {
        email: 'kwame.asante@bog.gov.gh',
        password: 'WrongPassword123!'
      };

      await expect(
        enterpriseAuthService.login(credentials, { ipAddress: '192.168.1.100' })
      ).rejects.toThrow('Invalid credentials');
    });

    it('should handle missing email or password', async () => {
      const credentialsNoEmail: any = {
        password: 'SomePassword123!'
      };

      const credentialsNoPassword: any = {
        email: 'kwame.asante@bog.gov.gh'
      };

      // These should be caught by validation in the route handler, not the service
      // But the service should handle undefined values gracefully
      await expect(
        enterpriseAuthService.login(credentialsNoEmail, { ipAddress: '192.168.1.100' })
      ).rejects.toThrow();

      await expect(
        enterpriseAuthService.login(credentialsNoPassword, { ipAddress: '192.168.1.100' })
      ).rejects.toThrow();
    });
  });

  describe('Token Verification', () => {
    it('should verify valid access tokens', async () => {
      // First login to get a token
      const credentials: EnterpriseLoginCredentials = {
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      };

      const loginResult = await enterpriseAuthService.login(credentials, {
        ipAddress: '192.168.1.100'
      });

      // Verify the token
      const user = await enterpriseAuthService.verifyAccessToken(loginResult.accessToken);
      
      expect(user).toBeDefined();
      expect(user!.email).toBe(credentials.email);
      expect(user!.organization.name).toBe('Bank of Ghana');
      expect(user!.permissions).toBeDefined();
      expect(user!.permissions.length).toBeGreaterThan(0);
    });

    it('should reject invalid access tokens', async () => {
      const invalidToken = 'invalid.jwt.token';
      
      const user = await enterpriseAuthService.verifyAccessToken(invalidToken);
      
      expect(user).toBeNull();
    });

    it('should reject malformed tokens', async () => {
      const malformedToken = 'not-a-jwt-token';
      
      const user = await enterpriseAuthService.verifyAccessToken(malformedToken);
      
      expect(user).toBeNull();
    });
  });

  describe('API Key Verification', () => {
    it('should verify valid Bank of Ghana API key', async () => {
      const apiKey = 'bog_live_key_abc123';
      
      const org = await enterpriseAuthService.verifyApiKey(apiKey);
      
      expect(org).toBeDefined();
      expect(org!.name).toBe('Bank of Ghana');
      expect(org!.type).toBe('government');
      expect(org!.isActive).toBe(true);
      expect(org!.rateLimit).toBe(5000);
    });

    it('should verify valid GCB Bank API key', async () => {
      const apiKey = 'gcb_live_key_xyz789';
      
      const org = await enterpriseAuthService.verifyApiKey(apiKey);
      
      expect(org).toBeDefined();
      expect(org!.name).toBe('GCB Bank Limited');
      expect(org!.type).toBe('bank');
      expect(org!.isActive).toBe(true);
      expect(org!.rateLimit).toBe(2000);
    });

    it('should verify valid Unilever API key', async () => {
      const apiKey = 'unilever_live_key_def456';
      
      const org = await enterpriseAuthService.verifyApiKey(apiKey);
      
      expect(org).toBeDefined();
      expect(org!.name).toBe('Unilever Ghana Limited');
      expect(org!.type).toBe('corporation');
      expect(org!.isActive).toBe(true);
      expect(org!.rateLimit).toBe(1500);
    });

    it('should reject invalid API keys', async () => {
      const invalidApiKey = 'invalid_api_key_123';
      
      const org = await enterpriseAuthService.verifyApiKey(invalidApiKey);
      
      expect(org).toBeNull();
    });

    it('should reject empty API keys', async () => {
      const emptyApiKey = '';
      
      const org = await enterpriseAuthService.verifyApiKey(emptyApiKey);
      
      expect(org).toBeNull();
    });
  });

  describe('Permission Checks', () => {
    it('should correctly check price_trends permission', async () => {
      const credentials: EnterpriseLoginCredentials = {
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      };

      const result = await enterpriseAuthService.login(credentials, {
        ipAddress: '192.168.1.100'
      });

      const hasPriceTrends = enterpriseAuthService.hasPermission(result.user, 'price_trends');
      const hasInvalidPermission = enterpriseAuthService.hasPermission(result.user, 'invalid_permission');

      expect(hasPriceTrends).toBe(true);
      expect(hasInvalidPermission).toBe(false);
    });

    it('should correctly check financial data access permissions', async () => {
      // Bank user should have financial data access
      const bankCredentials: EnterpriseLoginCredentials = {
        email: 'kofi.mensah@gcbbank.com.gh',
        password: 'BankAnalyst789!'
      };

      const bankResult = await enterpriseAuthService.login(bankCredentials, {
        ipAddress: '192.168.1.101'
      });

      const bankCanAccessFinancial = enterpriseAuthService.canAccessFinancialData(bankResult.user);
      expect(bankCanAccessFinancial).toBe(true);

      // Corporate user should not have financial data access
      const corpCredentials: EnterpriseLoginCredentials = {
        email: 'akosua.darkwa@unilever.com',
        password: 'CorpAnalyst101!'
      };

      const corpResult = await enterpriseAuthService.login(corpCredentials, {
        ipAddress: '192.168.1.102'
      });

      const corpCanAccessFinancial = enterpriseAuthService.canAccessFinancialData(corpResult.user);
      expect(corpCanAccessFinancial).toBe(false);
    });

    it('should correctly check data export permissions', async () => {
      // Policy maker should have export permissions
      const policyCredentials: EnterpriseLoginCredentials = {
        email: 'ama.osei@bog.gov.gh',
        password: 'PolicyMaker456!'
      };

      const policyResult = await enterpriseAuthService.login(policyCredentials, {
        ipAddress: '192.168.1.100'
      });

      const canExportData = enterpriseAuthService.canExportData(policyResult.user);
      expect(canExportData).toBe(true);

      // Regular analyst may not have export permissions
      const analystCredentials: EnterpriseLoginCredentials = {
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      };

      const analystResult = await enterpriseAuthService.login(analystCredentials, {
        ipAddress: '192.168.1.100'
      });

      const analystCanExport = enterpriseAuthService.canExportData(analystResult.user);
      // This specific analyst has bulk_analytics_export permission
      expect(analystCanExport).toBe(true);
    });
  });

  describe('Session Management', () => {
    it('should handle logout correctly', async () => {
      // First login
      const credentials: EnterpriseLoginCredentials = {
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      };

      const loginResult = await enterpriseAuthService.login(credentials, {
        ipAddress: '192.168.1.100'
      });

      // Verify token works
      let user = await enterpriseAuthService.verifyAccessToken(loginResult.accessToken);
      expect(user).toBeDefined();

      // Logout
      await enterpriseAuthService.logout(loginResult.accessToken, {
        ipAddress: '192.168.1.100'
      });

      // Add a small delay to ensure async operations complete
      await new Promise(resolve => setTimeout(resolve, 10));

      // Token should no longer work
      user = await enterpriseAuthService.verifyAccessToken(loginResult.accessToken);
      expect(user).toBeNull();
    });

    it('should handle logout with invalid token gracefully', async () => {
      const invalidToken = 'invalid.jwt.token';
      
      // Should not throw error
      await expect(
        enterpriseAuthService.logout(invalidToken, { ipAddress: '192.168.1.100' })
      ).resolves.not.toThrow();
    });
  });

  describe('Edge Cases & Security', () => {
    it('should handle concurrent logins for same user', async () => {
      const credentials: EnterpriseLoginCredentials = {
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      };

      // Login twice
      const result1 = await enterpriseAuthService.login(credentials, {
        ipAddress: '192.168.1.100'
      });
      
      const result2 = await enterpriseAuthService.login(credentials, {
        ipAddress: '192.168.1.101'
      });

      // Both tokens should be valid
      const user1 = await enterpriseAuthService.verifyAccessToken(result1.accessToken);
      const user2 = await enterpriseAuthService.verifyAccessToken(result2.accessToken);

      expect(user1).toBeDefined();
      expect(user2).toBeDefined();
      expect(user1!.email).toBe(user2!.email);
    });

    it('should handle malformed authentication context', async () => {
      const credentials: EnterpriseLoginCredentials = {
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      };

      // Should handle missing context gracefully
      const result = await enterpriseAuthService.login(credentials, {});
      expect(result).toBeDefined();
      expect(result.user.email).toBe(credentials.email);
    });
  });
});