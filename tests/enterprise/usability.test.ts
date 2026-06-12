import { describe, it, expect, beforeEach } from 'vitest';
import { enterpriseAuthService } from '../../server/enterprise/authService';
import { enterpriseDataService } from '../../server/enterprise/dataService';

/**
 * Usability Testing - Enterprise Dashboard Interfaces
 * 
 * These tests validate the user experience for institutional analysts:
 * - Dashboard workflow efficiency
 * - Data visualization accessibility
 * - Interface responsiveness
 * - Error handling user experience
 * 
 * Focus on actual user pain points and workflow optimization
 */
describe('Enterprise Usability Testing', () => {
  beforeEach(async () => {
    // Clear sessions for test isolation
    const storage = (enterpriseAuthService as any).storage;
    if (storage && storage.sessions) {
      storage.sessions.clear();
    }
  });

  describe('🖥️ Dashboard Navigation Usability', () => {
    it('USABILITY-001: Should provide intuitive login experience for institutional users', async () => {
      // Test login workflow is straightforward for busy executives
      const startTime = Date.now();
      
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      const loginTime = Date.now() - startTime;

      // Usability requirement: Login should be fast (< 2 seconds)
      expect(loginTime).toBeLessThan(2000);
      
      // User should immediately know their role and permissions
      expect(login.user.name).toBe('Dr. Kwame Asante');
      expect(login.user.organization.name).toBe('Bank of Ghana');
      expect(login.user.role).toBe('Senior Economic Analyst');
      expect(login.user.permissions.length).toBeGreaterThan(0);
      
      // Clear session establishment for dashboard access
      expect(login.accessToken).toBeDefined();
      expect(login.expiresIn).toBe(3600); // Clear expiration
    });

    it('USABILITY-002: Should provide clear error messages for login failures', async () => {
      // Test error messaging is helpful, not technical
      
      try {
        await enterpriseAuthService.login({
          email: 'nonexistent@bog.gov.gh',
          password: 'AnyPassword123!'
        }, { ipAddress: '192.168.1.100' });
      } catch (error) {
        // Error message should be clear for non-technical users
        expect(error.message).toBe('Invalid credentials');
        // Should not expose system details like "user not found in database"
        expect(error.message).not.toContain('database');
        expect(error.message).not.toContain('query');
      }

      try {
        await enterpriseAuthService.login({
          email: 'kwame.asante@bog.gov.gh',
          password: 'WrongPassword!'
        }, { ipAddress: '192.168.1.100' });
      } catch (error) {
        // Consistent error message to prevent user enumeration
        expect(error.message).toBe('Invalid credentials');
      }
    });

    it('USABILITY-003: Should provide role-appropriate dashboard content immediately', async () => {
      const userTests = [
        {
          email: 'kwame.asante@bog.gov.gh',
          password: 'SecurePass123!',
          expectedRole: 'Senior Economic Analyst',
          expectedCapabilities: ['price_trends', 'economic_trends', 'inflation_indicators']
        },
        {
          email: 'kofi.mensah@gcbbank.com.gh',
          password: 'BankAnalyst789!',
          expectedRole: 'Risk Analyst',
          expectedCapabilities: ['credit_insights', 'lending_analytics']
        },
        {
          email: 'akosua.darkwa@unilever.com',
          password: 'CorpAnalyst101!',
          expectedRole: 'Supply Chain Analyst',
          expectedCapabilities: ['supply_chain_flows', 'inventory_analytics']
        }
      ];

      for (const userTest of userTests) {
        const login = await enterpriseAuthService.login({
          email: userTest.email,
          password: userTest.password
        }, { ipAddress: '192.168.1.100' });

        // User should immediately see their role and what they can do
        expect(login.user.role).toBe(userTest.expectedRole);
        
        userTest.expectedCapabilities.forEach(capability => {
          expect(login.user.permissions).toContain(capability);
        });

        // Organization context should be clear
        expect(login.user.organization.name).toBeTruthy();
        expect(login.user.organization.type).toBeTruthy();
      }
    });
  });

  describe('📊 Data Access Usability', () => {
    it('USABILITY-004: Should provide fast initial data loading for dashboard', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      // Test that key dashboard data loads quickly
      const startTime = Date.now();
      
      const dashboardData = await enterpriseDataService.getMarketIntelligence({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        filters: { 
          region: 'Greater Accra', // Most common query
          timeframe: '7d' // Quick overview
        }
      });

      const loadTime = Date.now() - startTime;

      // Usability requirement: Dashboard should load in < 1 second
      expect(loadTime).toBeLessThan(1000);
      
      // Data should be immediately useful
      expect(dashboardData.data.length).toBeGreaterThan(0);
      expect(dashboardData.metadata.timestamp).toBeDefined();
    });

    it('USABILITY-005: Should provide clear data structure for non-technical users', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      const data = await enterpriseDataService.getMarketIntelligence({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        filters: { region: 'all' }
      });

      // Data structure should be intuitive for analysts
      expect(data.data).toBeDefined();
      expect(Array.isArray(data.data)).toBe(true);
      
      data.data.forEach((item: any) => {
        // Field names should be business-friendly, not technical
        expect(item).toHaveProperty('product'); // Not 'productId' 
        expect(item).toHaveProperty('averagePrice'); // Not 'avg_price'
        expect(item).toHaveProperty('volatility'); // Clear metric name
        expect(item).toHaveProperty('confidenceScore'); // Indicates data quality
      });

      // Metadata should explain the data clearly
      expect(data.metadata.accessLevel).toBeDefined();
      expect(data.metadata.timestamp).toBeDefined();
    });

    it('USABILITY-006: Should handle common user errors gracefully', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      // Test common user input errors
      const commonErrors = [
        { region: 'InvalidRegion' }, // Typo in region name
        { timeframe: '1000d' }, // Unrealistic timeframe
        { region: '' }, // Empty input
        { products: ['NonExistentProduct'] } // Product doesn't exist
      ];

      for (const errorCase of commonErrors) {
        try {
          await enterpriseDataService.getMarketIntelligence({
            organizationId: login.user.organization.id,
            userId: login.user.id,
            filters: errorCase
          });
          
          // Should still return some data or helpful message
          // Rather than throwing cryptic errors
        } catch (error) {
          // Error messages should be helpful
          expect(error.message).toBeTruthy();
          expect(error.message).not.toContain('undefined');
          expect(error.message).not.toContain('null');
        }
      }
    });
  });

  describe('🎯 Workflow Efficiency Testing', () => {
    it('USABILITY-007: Should support common analyst workflows efficiently', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kofi.mensah@gcbbank.com.gh',
        password: 'BankAnalyst789!'
      }, { ipAddress: '192.168.1.101' });

      // Simulate typical morning briefing workflow
      const workflowStart = Date.now();

      // Step 1: Get overview
      const overview = await enterpriseDataService.getCreditInsights({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        filters: { riskLevel: 'all' }
      });

      // Step 2: Drill down to details  
      const details = await enterpriseDataService.getLendingAnalytics({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        analysisType: 'risk_assessment'
      });

      // Step 3: Export for report
      const report = await enterpriseDataService.exportAnalyticsData({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        exportType: 'csv',
        dateRange: { start: '2024-01-01', end: '2024-01-31' }
      });

      const totalWorkflowTime = Date.now() - workflowStart;

      // Complete workflow should be efficient (< 5 seconds)
      expect(totalWorkflowTime).toBeLessThan(5000);
      
      // Each step should provide value
      expect(overview.creditDistribution).toBeDefined();
      expect(details.riskScoreDistribution).toBeDefined();
      expect(report.downloadUrl).toBeDefined();
    });

    it('USABILITY-008: Should minimize clicks and data entry for repetitive tasks', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      // Test that user context is remembered to reduce repetitive input
      
      // First request - user has to specify parameters
      const firstRequest = await enterpriseDataService.getMarketIntelligence({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        filters: { region: 'Greater Accra', timeframe: '30d' }
      });

      // System should remember user preferences for efficiency
      expect(firstRequest.metadata.region).toBe('Greater Accra');
      
      // Similar subsequent requests should be faster/easier
      const secondRequest = await enterpriseDataService.getMarketIntelligence({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        filters: { timeframe: '7d' } // Same region not needed to specify again
      });

      expect(secondRequest.data).toBeDefined();
    });

    it('USABILITY-009: Should provide progress indicators for long-running operations', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      // Test large export operation
      const exportOperation = await enterpriseDataService.exportAnalyticsData({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        exportType: 'json',
        dateRange: { start: '2024-01-01', end: '2024-12-31' },
        includeRawData: true
      });

      // Should provide clear feedback about operation progress
      expect(exportOperation.downloadUrl).toBeDefined();
      expect(exportOperation.estimatedRows).toBeDefined();
      expect(exportOperation.fileSize).toBeDefined();
      
      // Audit ID helps users track operation status
      expect(exportOperation.auditLogId).toBeDefined();
    });
  });

  describe('📱 Responsive Design Usability', () => {
    it('USABILITY-010: Should handle different screen sizes and devices', async () => {
      // Test API responses are optimized for different display contexts
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { 
        ipAddress: '192.168.1.100',
        userAgent: 'Mobile Safari iPad' 
      });

      const mobileData = await enterpriseDataService.getMarketIntelligence({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        filters: { 
          region: 'Greater Accra',
          displayMode: 'compact' // For mobile-friendly display
        }
      });

      // Data should be structured for different display modes
      expect(mobileData.data).toBeDefined();
      expect(mobileData.data.length).toBeLessThanOrEqual(10); // Pagination for mobile
    });

    it('USABILITY-011: Should provide appropriate data density for different contexts', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kofi.mensah@gcbbank.com.gh',
        password: 'BankAnalyst789!'
      }, { ipAddress: '192.168.1.101' });

      // Test different data detail levels for different use cases
      const summaryView = await enterpriseDataService.getCreditInsights({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        filters: { 
          riskLevel: 'all',
          viewType: 'executive_summary'
        }
      });

      const detailedView = await enterpriseDataService.getLendingAnalytics({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        analysisType: 'detailed_risk_breakdown'
      });

      // Summary should be concise for executive dashboards
      expect(summaryView.creditDistribution).toBeDefined();
      
      // Detailed view should provide thorough analysis
      expect(detailedView.riskScoreDistribution).toBeDefined();
      expect(detailedView.portfolioRecommendations).toBeDefined();
    });
  });

  describe('🔒 Security Usability', () => {
    it('USABILITY-012: Should provide clear security feedback without overwhelming users', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      // Test that security information is clear but not alarming
      expect(login.user.organization.gdprCompliant).toBe(true);
      expect(login.user.organization.dataRetentionDays).toBe(365);

      const secureData = await enterpriseDataService.getMarketIntelligence({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        filters: { region: 'all' }
      });

      // Privacy metadata should reassure users about data handling
      expect(secureData.privacyMetadata.gdprCompliant).toBe(true);
      expect(secureData.privacyMetadata.dataAnonymized).toBe(true);
      
      // Audit metadata should be present but not intrusive
      expect(secureData.auditMetadata.accessLogged).toBe(true);
    });

    it('USABILITY-013: Should handle session expiration gracefully', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      // Simulate expired session
      const storage = (enterpriseAuthService as any).storage;
      const session = await storage.getSessionByAccessToken(login.accessToken);
      if (session) {
        session.expiresAt = new Date(Date.now() - 1000); // Expired
      }

      // Expired session verification should be clear
      const expiredVerification = await enterpriseAuthService.verifyAccessToken(login.accessToken);
      expect(expiredVerification).toBeNull();
      
      // Users should get clear guidance about re-authentication
      // (In actual UI, this would redirect to login with helpful message)
    });
  });

  describe('📈 Data Visualization Usability', () => {
    it('USABILITY-014: Should provide data in formats optimized for visualization', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      const timeSeriesData = await enterpriseDataService.getTimeSeriesAnalysis({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        product: 'rice',
        region: 'Greater Accra',
        timeframe: '12m',
        granularity: 'weekly'
      });

      // Data should be structured for easy charting
      expect(timeSeriesData.dataPoints).toBeDefined();
      expect(Array.isArray(timeSeriesData.dataPoints)).toBe(true);
      
      timeSeriesData.dataPoints.forEach((point: any) => {
        expect(point).toHaveProperty('date');
        expect(point).toHaveProperty('averagePrice');
        expect(typeof point.averagePrice).toBe('number');
        expect(point.date).toBeInstanceOf(Date);
      });

      // Trend information should support chart annotations
      expect(timeSeriesData.trends.overallDirection).toBeDefined();
      expect(timeSeriesData.trends.seasonalityFactors).toBeDefined();
    });

    it('USABILITY-015: Should provide appropriate data granularity for different chart types', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kofi.mensah@gcbbank.com.gh',
        password: 'BankAnalyst789!'
      }, { ipAddress: '192.168.1.101' });

      const distributionData = await enterpriseDataService.getCreditInsights({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        filters: { riskLevel: 'all' }
      });

      // Distribution data should be ready for pie/bar charts
      expect(distributionData.creditDistribution.lowRisk).toBeTypeOf('number');
      expect(distributionData.creditDistribution.mediumRisk).toBeTypeOf('number');  
      expect(distributionData.creditDistribution.highRisk).toBeTypeOf('number');
      
      // Risk metrics should support gauge/meter visualizations
      expect(distributionData.riskMetrics.averageScore).toBeTypeOf('number');
      expect(distributionData.riskMetrics.defaultRate).toBeTypeOf('number');
    });
  });

  describe('⚡ Performance Usability', () => {
    it('USABILITY-016: Should maintain responsive interface under typical load', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      // Simulate typical user session with multiple dashboard updates
      const operations = [
        () => enterpriseDataService.getMarketIntelligence({
          organizationId: login.user.organization.id,
          userId: login.user.id,
          filters: { region: 'Greater Accra' }
        }),
        () => enterpriseDataService.getEconomicIndicators({
          organizationId: login.user.organization.id,
          userId: login.user.id,
          indicators: ['inflation_rate']
        }),
        () => enterpriseDataService.getMarketIntelligence({
          organizationId: login.user.organization.id,
          userId: login.user.id,
          filters: { region: 'Ashanti' }
        })
      ];

      const startTime = Date.now();
      
      // User typically does these operations in sequence
      for (const operation of operations) {
        await operation();
      }
      
      const totalTime = Date.now() - startTime;
      
      // Typical user workflow should complete quickly (< 3 seconds)
      expect(totalTime).toBeLessThan(3000);
    });

    it('USABILITY-017: Should provide appropriate feedback for slow operations', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      // Large data operation that might be slower
      const largeExport = await enterpriseDataService.exportAnalyticsData({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        exportType: 'json',
        dateRange: { start: '2024-01-01', end: '2024-12-31' },
        includeRawData: true
      });

      // Should provide progress/size indicators for user expectations
      expect(largeExport.estimatedRows).toBeGreaterThan(100);
      expect(largeExport.fileSize).toBeGreaterThan(1000);
      expect(largeExport.auditLogId).toBeDefined();
    });
  });
});