import { describe, it, expect, beforeEach } from 'vitest';
import { enterpriseAuthService } from '../../server/enterprise/authService';
import { enterpriseDataService } from '../../server/enterprise/dataService';

describe('Enterprise Performance Testing', () => {
  beforeEach(async () => {
    // Clear sessions for test isolation
    const storage = (enterpriseAuthService as any).storage;
    if (storage && storage.sessions) {
      storage.sessions.clear();
    }
  });

  describe('Authentication Performance', () => {
    it('should handle rapid login requests efficiently', async () => {
      const startTime = Date.now();
      
      // Simulate 10 concurrent login attempts
      const loginPromises = Array.from({ length: 10 }, (_, i) =>
        enterpriseAuthService.login({
          email: 'kwame.asante@bog.gov.gh',
          password: 'SecurePass123!'
        }, { 
          ipAddress: `192.168.1.${100 + i}`,
          userAgent: `TestClient-${i}`
        })
      );

      const results = await Promise.all(loginPromises);
      const endTime = Date.now();
      const totalTime = endTime - startTime;

      // All logins should succeed
      expect(results).toHaveLength(10);
      results.forEach(result => {
        expect(result.user).toBeDefined();
        expect(result.accessToken).toBeDefined();
      });

      // Should complete within reasonable time (< 2 seconds for 10 logins)
      expect(totalTime).toBeLessThan(2000);
      
      // Average time per login should be reasonable (< 200ms)
      const avgTimePerLogin = totalTime / 10;
      expect(avgTimePerLogin).toBeLessThan(200);
    });

    it('should handle token verification at scale', async () => {
      // Create multiple sessions
      const sessions = await Promise.all(
        Array.from({ length: 20 }, (_, i) =>
          enterpriseAuthService.login({
            email: 'kwame.asante@bog.gov.gh',
            password: 'SecurePass123!'
          }, { ipAddress: `192.168.1.${100 + i}` })
        )
      );

      const startTime = Date.now();
      
      // Verify all tokens simultaneously
      const verificationPromises = sessions.map(session =>
        enterpriseAuthService.verifyAccessToken(session.accessToken)
      );

      const verifications = await Promise.all(verificationPromises);
      const endTime = Date.now();
      const totalTime = endTime - startTime;

      // All verifications should succeed
      expect(verifications).toHaveLength(20);
      verifications.forEach(verification => {
        expect(verification).toBeDefined();
      });

      // Should complete quickly (< 1 second for 20 verifications)
      expect(totalTime).toBeLessThan(1000);
    });
  });

  describe('Data Service Performance', () => {
    it('should handle concurrent market intelligence requests', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      const startTime = Date.now();

      // Simulate 15 concurrent data requests
      const dataRequests = Array.from({ length: 15 }, (_, i) =>
        enterpriseDataService.getMarketIntelligence({
          organizationId: login.user.organization.id,
          userId: login.user.id,
          filters: {
            region: i % 2 === 0 ? 'Greater Accra' : 'Ashanti',
            timeframe: '30d'
          }
        })
      );

      const results = await Promise.all(dataRequests);
      const endTime = Date.now();
      const totalTime = endTime - startTime;

      // All requests should succeed
      expect(results).toHaveLength(15);
      results.forEach(result => {
        expect(result.data).toBeDefined();
        expect(Array.isArray(result.data)).toBe(true);
      });

      // Should handle concurrent requests efficiently (< 3 seconds)
      expect(totalTime).toBeLessThan(3000);

      // Average time per request should be reasonable
      const avgTimePerRequest = totalTime / 15;
      expect(avgTimePerRequest).toBeLessThan(300);
    });

    it('should handle large dataset requests efficiently', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      const startTime = Date.now();

      // Request large dataset
      const largeDataRequest = await enterpriseDataService.getMarketIntelligence({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        filters: {
          region: 'all', // All regions
          timeframe: '365d', // Full year
          includeHistorical: true
        }
      });

      const endTime = Date.now();
      const requestTime = endTime - startTime;

      expect(largeDataRequest.data).toBeDefined();
      expect(largeDataRequest.data.length).toBeGreaterThan(10);

      // Even large requests should complete reasonably quickly (< 5 seconds)
      expect(requestTime).toBeLessThan(5000);
    });

    it('should handle mixed concurrent requests from different organizations', async () => {
      // Login multiple organizations
      const bogLogin = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      const gcbLogin = await enterpriseAuthService.login({
        email: 'kofi.mensah@gcbbank.com.gh',
        password: 'BankAnalyst789!'
      }, { ipAddress: '192.168.1.101' });

      const unileverLogin = await enterpriseAuthService.login({
        email: 'akosua.darkwa@unilever.com',
        password: 'CorpAnalyst101!'
      }, { ipAddress: '192.168.1.102' });

      const startTime = Date.now();

      // Mixed concurrent requests
      const mixedRequests = [
        // BOG requests
        ...Array.from({ length: 5 }, () =>
          enterpriseDataService.getMarketIntelligence({
            organizationId: bogLogin.user.organization.id,
            userId: bogLogin.user.id,
            filters: { region: 'all' }
          })
        ),
        // GCB requests
        ...Array.from({ length: 3 }, () =>
          enterpriseDataService.getCreditInsights({
            organizationId: gcbLogin.user.organization.id,
            userId: gcbLogin.user.id,
            filters: { riskLevel: 'all' }
          })
        ),
        // Unilever requests
        ...Array.from({ length: 4 }, () =>
          enterpriseDataService.getSupplyChainIntelligence({
            organizationId: unileverLogin.user.organization.id,
            userId: unileverLogin.user.id,
            analysisType: 'procurement_optimization'
          })
        )
      ];

      const results = await Promise.all(mixedRequests);
      const endTime = Date.now();
      const totalTime = endTime - startTime;

      // All requests should succeed
      expect(results).toHaveLength(12);
      results.forEach(result => {
        expect(result).toBeDefined();
      });

      // Mixed workload should be handled efficiently
      expect(totalTime).toBeLessThan(4000);
    });
  });

  describe('Session Management Performance', () => {
    it('should handle session cleanup efficiently', async () => {
      // Create multiple sessions
      const sessions = await Promise.all(
        Array.from({ length: 50 }, (_, i) =>
          enterpriseAuthService.login({
            email: 'kwame.asante@bog.gov.gh',
            password: 'SecurePass123!'
          }, { ipAddress: `192.168.1.${100 + (i % 100)}` })
        )
      );

      expect(sessions).toHaveLength(50);

      const startTime = Date.now();

      // Logout all sessions simultaneously
      const logoutPromises = sessions.map(session =>
        enterpriseAuthService.logout(session.accessToken, {
          ipAddress: '192.168.1.100'
        })
      );

      await Promise.all(logoutPromises);
      const endTime = Date.now();
      const totalTime = endTime - startTime;

      // Should handle bulk logout efficiently (< 2 seconds)
      expect(totalTime).toBeLessThan(2000);

      // Add delay for async cleanup
      await new Promise(resolve => setTimeout(resolve, 20));

      // Verify all sessions are invalidated
      const verificationPromises = sessions.map(session =>
        enterpriseAuthService.verifyAccessToken(session.accessToken)
      );

      const verifications = await Promise.all(verificationPromises);
      verifications.forEach(verification => {
        expect(verification).toBeNull();
      });
    });

    it('should maintain performance with large session counts', async () => {
      // Create many concurrent sessions
      const sessionCount = 100;
      const startTime = Date.now();

      const sessions = await Promise.all(
        Array.from({ length: sessionCount }, (_, i) =>
          enterpriseAuthService.login({
            email: 'kwame.asante@bog.gov.gh',
            password: 'SecurePass123!'
          }, { 
            ipAddress: `10.0.${Math.floor(i / 256)}.${i % 256}`,
            userAgent: `LoadTest-${i}`
          })
        )
      );

      const loginTime = Date.now() - startTime;

      expect(sessions).toHaveLength(sessionCount);

      // Should handle high session creation load (< 5 seconds for 100 sessions)
      expect(loginTime).toBeLessThan(5000);

      // Test random session verification performance
      const randomSessions = sessions
        .sort(() => 0.5 - Math.random())
        .slice(0, 20);

      const verifyStartTime = Date.now();
      const verifications = await Promise.all(
        randomSessions.map(session =>
          enterpriseAuthService.verifyAccessToken(session.accessToken)
        )
      );
      const verifyTime = Date.now() - verifyStartTime;

      // Verification should remain fast even with many sessions
      expect(verifyTime).toBeLessThan(1000);
      expect(verifications).toHaveLength(20);
      verifications.forEach(verification => {
        expect(verification).toBeDefined();
      });
    });
  });

  describe('Memory and Resource Performance', () => {
    it('should handle memory-intensive operations efficiently', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      // Get memory usage before operations
      const memBefore = process.memoryUsage();

      // Perform memory-intensive operations
      const intensiveOperations = Array.from({ length: 25 }, (_, i) =>
        enterpriseDataService.exportAnalyticsData({
          organizationId: login.user.organization.id,
          userId: login.user.id,
          exportType: 'json',
          dateRange: { 
            start: `2024-${String(i % 12 + 1).padStart(2, '0')}-01`,
            end: `2024-${String(i % 12 + 1).padStart(2, '0')}-28`
          }
        })
      );

      const results = await Promise.all(intensiveOperations);
      
      // Get memory usage after operations
      const memAfter = process.memoryUsage();

      expect(results).toHaveLength(25);
      results.forEach(result => {
        expect(result.downloadUrl).toBeDefined();
      });

      // Memory growth should be reasonable (< 50MB increase)
      const memoryIncrease = (memAfter.heapUsed - memBefore.heapUsed) / (1024 * 1024);
      expect(memoryIncrease).toBeLessThan(50);
    });

    it('should handle concurrent different user types efficiently', async () => {
      const userLogins = [
        { email: 'kwame.asante@bog.gov.gh', password: 'SecurePass123!', type: 'gov' },
        { email: 'ama.osei@bog.gov.gh', password: 'PolicyMaker456!', type: 'gov' },
        { email: 'kofi.mensah@gcbbank.com.gh', password: 'BankAnalyst789!', type: 'bank' },
        { email: 'akosua.darkwa@unilever.com', password: 'CorpAnalyst101!', type: 'corp' }
      ];

      const startTime = Date.now();

      // Login all user types simultaneously
      const logins = await Promise.all(
        userLogins.map(user =>
          enterpriseAuthService.login({
            email: user.email,
            password: user.password
          }, { ipAddress: '192.168.1.100' })
        )
      );

      // Perform type-specific operations simultaneously
      const operations = [
        // Government operations
        enterpriseDataService.getEconomicIndicators({
          organizationId: logins[0].user.organization.id,
          userId: logins[0].user.id,
          indicators: ['inflation_rate']
        }),
        enterpriseDataService.getMarketIntelligence({
          organizationId: logins[1].user.organization.id,
          userId: logins[1].user.id,
          filters: { region: 'all' }
        }),
        // Bank operations
        enterpriseDataService.getCreditInsights({
          organizationId: logins[2].user.organization.id,
          userId: logins[2].user.id,
          filters: { riskLevel: 'all' }
        }),
        // Corporate operations
        enterpriseDataService.getSupplyChainIntelligence({
          organizationId: logins[3].user.organization.id,
          userId: logins[3].user.id,
          analysisType: 'procurement_optimization'
        })
      ];

      const operationResults = await Promise.all(operations);
      const endTime = Date.now();
      const totalTime = endTime - startTime;

      expect(operationResults).toHaveLength(4);
      operationResults.forEach(result => {
        expect(result).toBeDefined();
      });

      // Multi-user, multi-type operations should complete efficiently
      expect(totalTime).toBeLessThan(3000);
    });
  });

  describe('Rate Limiting Performance', () => {
    it('should handle rate limiting gracefully under load', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      // BOG has 5000 requests/hour limit
      expect(login.user.organization.rateLimit).toBe(5000);

      const requestCount = 20;
      const startTime = Date.now();

      // Make rapid requests
      const rapidRequests = Array.from({ length: requestCount }, () =>
        enterpriseDataService.getMarketIntelligence({
          organizationId: login.user.organization.id,
          userId: login.user.id,
          filters: { region: 'Greater Accra' }
        })
      );

      const results = await Promise.all(rapidRequests);
      const endTime = Date.now();
      const totalTime = endTime - startTime;

      // All requests should succeed (under rate limit)
      expect(results).toHaveLength(requestCount);
      results.forEach(result => {
        expect(result.data).toBeDefined();
      });

      // Should handle burst traffic efficiently
      expect(totalTime).toBeLessThan(2000);
    });
  });

  describe('Database Performance Simulation', () => {
    it('should handle data aggregation operations efficiently', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      const startTime = Date.now();

      // Simulate complex aggregation operations
      const aggregationRequests = [
        enterpriseDataService.getMarketIntelligence({
          organizationId: login.user.organization.id,
          userId: login.user.id,
          filters: { region: 'all', aggregationType: 'regional_summary' }
        }),
        enterpriseDataService.getMarketIntelligence({
          organizationId: login.user.organization.id,
          userId: login.user.id,
          filters: { region: 'all', aggregationType: 'temporal_analysis' }
        }),
        enterpriseDataService.getMarketIntelligence({
          organizationId: login.user.organization.id,
          userId: login.user.id,
          filters: { region: 'all', aggregationType: 'volatility_analysis' }
        })
      ];

      const results = await Promise.all(aggregationRequests);
      const endTime = Date.now();
      const aggregationTime = endTime - startTime;

      expect(results).toHaveLength(3);
      results.forEach(result => {
        expect(result.data).toBeDefined();
        expect(result.metadata).toBeDefined();
      });

      // Complex aggregations should complete within reasonable time
      expect(aggregationTime).toBeLessThan(2000);
    });
  });
});