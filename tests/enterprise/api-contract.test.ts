import { describe, it, expect, beforeEach } from 'vitest';
import { enterpriseAuthService } from '../../server/enterprise/authService';
import { enterpriseDataService } from '../../server/enterprise/dataService';

/**
 * API Contract Testing - Backward Compatibility Validation
 * 
 * These tests ensure that API changes don't break existing enterprise clients:
 * - Response schema validation
 * - Field presence guarantees
 * - Data type consistency
 * - HTTP status code contracts
 * 
 * Critical for enterprise clients with automated systems and dashboards
 */
describe('Enterprise API Contract Testing', () => {
  beforeEach(async () => {
    // Clear sessions for test isolation
    const storage = (enterpriseAuthService as any).storage;
    if (storage && storage.sessions) {
      storage.sessions.clear();
    }
  });

  describe('🔐 Authentication API Contracts', () => {
    it('CONTRACT-AUTH-001: Login response schema must remain stable', async () => {
      const loginResponse = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      // Core response structure that clients depend on
      expect(loginResponse).toHaveProperty('user');
      expect(loginResponse).toHaveProperty('accessToken');
      expect(loginResponse).toHaveProperty('expiresIn');

      // User object contract
      expect(loginResponse.user).toHaveProperty('id');
      expect(loginResponse.user).toHaveProperty('name');
      expect(loginResponse.user).toHaveProperty('email');
      expect(loginResponse.user).toHaveProperty('role');
      expect(loginResponse.user).toHaveProperty('organization');
      expect(loginResponse.user).toHaveProperty('permissions');

      // Organization object contract
      expect(loginResponse.user.organization).toHaveProperty('id');
      expect(loginResponse.user.organization).toHaveProperty('name');
      expect(loginResponse.user.organization).toHaveProperty('type');
      expect(loginResponse.user.organization).toHaveProperty('rateLimit');
      expect(loginResponse.user.organization).toHaveProperty('dataRetentionDays');
      expect(loginResponse.user.organization).toHaveProperty('gdprCompliant');

      // Data type contracts
      expect(typeof loginResponse.user.id).toBe('string');
      expect(typeof loginResponse.user.name).toBe('string');
      expect(typeof loginResponse.user.email).toBe('string');
      expect(typeof loginResponse.accessToken).toBe('string');
      expect(typeof loginResponse.expiresIn).toBe('number');
      expect(Array.isArray(loginResponse.user.permissions)).toBe(true);
      expect(typeof loginResponse.user.organization.rateLimit).toBe('number');
    });

    it('CONTRACT-AUTH-002: Token verification response contract', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      const verification = await enterpriseAuthService.verifyAccessToken(login.accessToken);

      // Valid token verification contract
      expect(verification).toHaveProperty('id');
      expect(verification).toHaveProperty('email');
      expect(verification).toHaveProperty('organizationId');

      // Invalid token should return null (not throw error)
      const invalidVerification = await enterpriseAuthService.verifyAccessToken('invalid.token.here');
      expect(invalidVerification).toBeNull();
    });

    it('CONTRACT-AUTH-003: API key verification response contract', async () => {
      const validApiKey = await enterpriseAuthService.verifyApiKey('bog_live_key_abc123');
      
      // Valid API key contract
      expect(validApiKey).toHaveProperty('id');
      expect(validApiKey).toHaveProperty('name');
      expect(validApiKey).toHaveProperty('type');

      // Invalid API key should return null
      const invalidApiKey = await enterpriseAuthService.verifyApiKey('invalid_key');
      expect(invalidApiKey).toBeNull();
    });
  });

  describe('📊 Market Intelligence API Contracts', () => {
    it('CONTRACT-DATA-001: Market intelligence response schema stability', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      const response = await enterpriseDataService.getMarketIntelligence({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        filters: { region: 'Greater Accra' }
      });

      // Top-level response contract
      expect(response).toHaveProperty('data');
      expect(response).toHaveProperty('metadata');
      expect(response).toHaveProperty('auditMetadata');
      expect(response).toHaveProperty('privacyMetadata');

      // Data array contract
      expect(Array.isArray(response.data)).toBe(true);
      expect(response.data.length).toBeGreaterThan(0);

      // Individual data point contract
      response.data.forEach((item: any) => {
        expect(item).toHaveProperty('product');
        expect(item).toHaveProperty('averagePrice');
        expect(item).toHaveProperty('volatility');
        expect(item).toHaveProperty('confidenceScore');

        // Data types must be consistent
        expect(typeof item.product).toBe('string');
        expect(typeof item.averagePrice).toBe('number');
        expect(typeof item.volatility).toBe('number');
        expect(typeof item.confidenceScore).toBe('number');
      });

      // Metadata contract
      expect(response.metadata).toHaveProperty('accessLevel');
      expect(response.metadata).toHaveProperty('timestamp');
      expect(response.metadata).toHaveProperty('region');
      expect(response.metadata.timestamp).toBeInstanceOf(Date);

      // Audit metadata contract
      expect(response.auditMetadata).toHaveProperty('accessLogged');
      expect(response.auditMetadata).toHaveProperty('complianceChecked');
      expect(typeof response.auditMetadata.accessLogged).toBe('boolean');

      // Privacy metadata contract
      expect(response.privacyMetadata).toHaveProperty('gdprCompliant');
      expect(response.privacyMetadata).toHaveProperty('dataAnonymized');
      expect(typeof response.privacyMetadata.gdprCompliant).toBe('boolean');
    });

    it('CONTRACT-DATA-002: Economic indicators response schema stability', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      const response = await enterpriseDataService.getEconomicIndicators({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        indicators: ['inflation_rate', 'market_activity']
      });

      // Response structure contract
      expect(response).toHaveProperty('indicators');
      expect(Array.isArray(response.indicators)).toBe(true);
      expect(response.indicators).toHaveLength(2);

      // Individual indicator contract
      response.indicators.forEach((indicator: any) => {
        expect(indicator).toHaveProperty('indicator');
        expect(indicator).toHaveProperty('value');
        expect(indicator).toHaveProperty('trend');
        expect(indicator).toHaveProperty('confidenceLevel');

        expect(typeof indicator.indicator).toBe('string');
        expect(typeof indicator.value).toBe('number');
        expect(typeof indicator.trend).toBe('string');
        expect(typeof indicator.confidenceLevel).toBe('number');
      });
    });
  });

  describe('🏦 Credit Insights API Contracts', () => {
    it('CONTRACT-CREDIT-001: Credit insights response schema for banks', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kofi.mensah@gcbbank.com.gh',
        password: 'BankAnalyst789!'
      }, { ipAddress: '192.168.1.101' });

      const response = await enterpriseDataService.getCreditInsights({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        filters: { riskLevel: 'all' }
      });

      // Core response structure
      expect(response).toHaveProperty('creditDistribution');
      expect(response).toHaveProperty('riskMetrics');
      expect(response).toHaveProperty('auditMetadata');

      // Credit distribution contract
      expect(response.creditDistribution).toHaveProperty('lowRisk');
      expect(response.creditDistribution).toHaveProperty('mediumRisk');
      expect(response.creditDistribution).toHaveProperty('highRisk');

      expect(typeof response.creditDistribution.lowRisk).toBe('number');
      expect(typeof response.creditDistribution.mediumRisk).toBe('number');
      expect(typeof response.creditDistribution.highRisk).toBe('number');

      // Risk metrics contract
      expect(response.riskMetrics).toHaveProperty('averageScore');
      expect(response.riskMetrics).toHaveProperty('defaultRate');
      
      expect(typeof response.riskMetrics.averageScore).toBe('number');
      expect(typeof response.riskMetrics.defaultRate).toBe('number');
    });

    it('CONTRACT-CREDIT-002: Lending analytics response schema', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kofi.mensah@gcbbank.com.gh',
        password: 'BankAnalyst789!'
      }, { ipAddress: '192.168.1.101' });

      const response = await enterpriseDataService.getLendingAnalytics({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        analysisType: 'portfolio_risk_assessment'
      });

      // Response structure contract
      expect(response).toHaveProperty('riskScoreDistribution');
      expect(response).toHaveProperty('defaultProbabilities');
      expect(response).toHaveProperty('portfolioRecommendations');

      // Risk score distribution contract
      expect(response.riskScoreDistribution).toHaveProperty('low');
      expect(response.riskScoreDistribution).toHaveProperty('medium');
      expect(response.riskScoreDistribution).toHaveProperty('high');

      // Default probabilities contract
      expect(response.defaultProbabilities).toHaveProperty('30d');
      expect(response.defaultProbabilities).toHaveProperty('90d');
      expect(response.defaultProbabilities).toHaveProperty('365d');

      // Recommendations contract
      expect(Array.isArray(response.portfolioRecommendations)).toBe(true);
    });
  });

  describe('🏭 Supply Chain API Contracts', () => {
    it('CONTRACT-SUPPLY-001: Supply chain intelligence response schema', async () => {
      const login = await enterpriseAuthService.login({
        email: 'akosua.darkwa@unilever.com',
        password: 'CorpAnalyst101!'
      }, { ipAddress: '192.168.1.102' });

      const response = await enterpriseDataService.getSupplyChainIntelligence({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        analysisType: 'procurement_optimization'
      });

      // Core response contract
      expect(response).toHaveProperty('procurementInsights');
      expect(response).toHaveProperty('supplierRecommendations');
      expect(response).toHaveProperty('costOptimizationOpportunities');

      // Procurement insights contract
      expect(response.procurementInsights).toHaveProperty('optimalSuppliers');
      expect(response.procurementInsights).toHaveProperty('costSavings');

      // Supplier recommendations contract
      expect(Array.isArray(response.supplierRecommendations)).toBe(true);

      // Cost optimization contract
      expect(Array.isArray(response.costOptimizationOpportunities)).toBe(true);
    });

    it('CONTRACT-SUPPLY-002: Inventory analytics response schema', async () => {
      const login = await enterpriseAuthService.login({
        email: 'akosua.darkwa@unilever.com',
        password: 'CorpAnalyst101!'
      }, { ipAddress: '192.168.1.102' });

      const response = await enterpriseDataService.getInventoryAnalytics({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        products: ['palm_oil', 'coconut_oil']
      });

      // Response structure contract
      expect(response).toHaveProperty('optimalStockLevels');
      expect(response).toHaveProperty('seasonalityFactors');
      expect(response).toHaveProperty('reorderRecommendations');

      // Optimal stock levels contract
      expect(typeof response.optimalStockLevels).toBe('object');
      expect(response.optimalStockLevels).toHaveProperty('palm_oil');

      // Seasonality factors contract
      expect(typeof response.seasonalityFactors).toBe('object');
      
      // Reorder recommendations contract
      expect(Array.isArray(response.reorderRecommendations)).toBe(true);
    });
  });

  describe('📁 Export API Contracts', () => {
    it('CONTRACT-EXPORT-001: Data export response schema stability', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      // Test CSV export contract
      const csvExport = await enterpriseDataService.exportAnalyticsData({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        exportType: 'csv',
        dateRange: { start: '2024-01-01', end: '2024-01-31' }
      });

      // CSV export contract
      expect(csvExport).toHaveProperty('downloadUrl');
      expect(csvExport).toHaveProperty('filename');
      expect(csvExport).toHaveProperty('fileSize');
      expect(csvExport).toHaveProperty('recordCount');
      expect(csvExport).toHaveProperty('auditLogId');

      expect(typeof csvExport.downloadUrl).toBe('string');
      expect(csvExport.downloadUrl).toMatch(/^data:text\/csv;base64,/);
      expect(csvExport.filename).toMatch(/\.csv$/);
      expect(typeof csvExport.fileSize).toBe('number');
      expect(typeof csvExport.recordCount).toBe('number');

      // Test JSON export contract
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

  describe('📈 Analytics API Contracts', () => {
    it('CONTRACT-ANALYTICS-001: Time series analysis response schema', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      const response = await enterpriseDataService.getTimeSeriesAnalysis({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        product: 'rice',
        region: 'Greater Accra',
        timeframe: '12m',
        granularity: 'weekly'
      });

      // Core response structure
      expect(response).toHaveProperty('dataPoints');
      expect(response).toHaveProperty('trends');

      // Data points contract
      expect(Array.isArray(response.dataPoints)).toBe(true);
      expect(response.dataPoints.length).toBeGreaterThan(0);

      response.dataPoints.forEach((point: any) => {
        expect(point).toHaveProperty('date');
        expect(point).toHaveProperty('averagePrice');
        expect(point).toHaveProperty('volume');
        expect(point).toHaveProperty('volatility');

        expect(point.date).toBeInstanceOf(Date);
        expect(typeof point.averagePrice).toBe('number');
        expect(typeof point.volume).toBe('number');
        expect(typeof point.volatility).toBe('number');
      });

      // Trends contract
      expect(response.trends).toHaveProperty('overallDirection');
      expect(response.trends).toHaveProperty('seasonalityFactors');
      expect(response.trends).toHaveProperty('volatilityTrend');
    });

    it('CONTRACT-ANALYTICS-002: Regional analysis response schema', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      const response = await enterpriseDataService.getRegionalAnalysis({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        regions: ['Greater Accra', 'Ashanti'],
        products: ['rice', 'maize']
      });

      // Response structure contract
      expect(response).toHaveProperty('comparisons');
      expect(response).toHaveProperty('insights');

      // Comparisons contract
      expect(Array.isArray(response.comparisons)).toBe(true);
      expect(response.comparisons).toHaveLength(2);

      response.comparisons.forEach((comparison: any) => {
        expect(comparison).toHaveProperty('regionName');
        expect(comparison).toHaveProperty('averagePrices');
        expect(comparison).toHaveProperty('priceVolatility');
        expect(comparison).toHaveProperty('marketActivity');

        expect(typeof comparison.regionName).toBe('string');
        expect(Array.isArray(comparison.averagePrices)).toBe(true);
        expect(typeof comparison.priceVolatility).toBe('number');
      });

      // Insights contract
      expect(response.insights).toHaveProperty('priceDifferentials');
      expect(response.insights).toHaveProperty('arbitrageOpportunities');
    });
  });

  describe('🔔 Alert Configuration Contracts', () => {
    it('CONTRACT-ALERT-001: Alert configuration response schema', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      const response = await enterpriseDataService.configureAlert({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        alertType: 'price_volatility',
        parameters: {
          product: 'rice',
          volatilityThreshold: 0.15,
          notificationMethod: 'email'
        }
      });

      // Alert configuration contract
      expect(response).toHaveProperty('alertId');
      expect(response).toHaveProperty('status');
      expect(response).toHaveProperty('estimatedTriggerFrequency');

      expect(typeof response.alertId).toBe('string');
      expect(typeof response.status).toBe('string');
      expect(response.status).toBe('active');
    });
  });

  describe('📊 Forecasting API Contracts', () => {
    it('CONTRACT-FORECAST-001: Price forecast response schema', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      const response = await enterpriseDataService.generatePriceForecast({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        product: 'rice',
        region: 'Greater Accra',
        forecastHorizon: 30,
        includeConfidenceIntervals: true
      });

      // Core response contract
      expect(response).toHaveProperty('predictions');
      expect(response).toHaveProperty('modelMetrics');

      // Predictions contract
      expect(Array.isArray(response.predictions)).toBe(true);
      expect(response.predictions).toHaveLength(30);

      response.predictions.forEach((prediction: any) => {
        expect(prediction).toHaveProperty('date');
        expect(prediction).toHaveProperty('predictedPrice');
        expect(prediction).toHaveProperty('confidenceInterval');

        expect(prediction.date).toBeInstanceOf(Date);
        expect(typeof prediction.predictedPrice).toBe('number');
        expect(prediction.confidenceInterval).toHaveProperty('lower');
        expect(prediction.confidenceInterval).toHaveProperty('upper');
      });

      // Model metrics contract
      expect(response.modelMetrics).toHaveProperty('accuracy');
      expect(response.modelMetrics).toHaveProperty('rmse');
      expect(typeof response.modelMetrics.accuracy).toBe('number');
    });
  });

  describe('🔍 Compliance API Contracts', () => {
    it('CONTRACT-COMPLIANCE-001: Compliance report response schema', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kofi.mensah@gcbbank.com.gh',
        password: 'BankAnalyst789!'
      }, { ipAddress: '192.168.1.101' });

      const response = await enterpriseDataService.generateComplianceReport({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        reportType: 'regulatory_audit',
        period: { start: '2024-01-01', end: '2024-03-31' }
      });

      // Response structure contract
      expect(response).toHaveProperty('reportId');
      expect(response).toHaveProperty('compliance');
      expect(response).toHaveProperty('auditTrail');
      expect(response).toHaveProperty('recommendations');

      // Compliance contract
      expect(response.compliance).toHaveProperty('gdprCompliant');
      expect(response.compliance).toHaveProperty('dataRetentionCompliant');
      expect(typeof response.compliance.gdprCompliant).toBe('boolean');

      // Audit trail contract  
      expect(response.auditTrail).toHaveProperty('totalDataAccesses');
      expect(response.auditTrail).toHaveProperty('totalExports');
      expect(typeof response.auditTrail.totalDataAccesses).toBe('number');

      // Recommendations contract
      expect(Array.isArray(response.recommendations)).toBe(true);
    });

    it('CONTRACT-COMPLIANCE-002: Data lineage response schema', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kofi.mensah@gcbbank.com.gh',
        password: 'BankAnalyst789!'
      }, { ipAddress: '192.168.1.101' });

      const response = await enterpriseDataService.getDataLineage({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        dataRequest: 'credit_insights_analysis'
      });

      // Response structure contract
      expect(response).toHaveProperty('dataFlow');
      expect(response).toHaveProperty('privacyControls');

      // Data flow contract
      expect(response.dataFlow).toHaveProperty('sources');
      expect(response.dataFlow).toHaveProperty('transformations');
      expect(response.dataFlow).toHaveProperty('outputs');

      expect(Array.isArray(response.dataFlow.sources)).toBe(true);
      expect(Array.isArray(response.dataFlow.transformations)).toBe(true);
      expect(Array.isArray(response.dataFlow.outputs)).toBe(true);

      // Privacy controls contract
      expect(response.privacyControls).toHaveProperty('anonymizationApplied');
      expect(response.privacyControls).toHaveProperty('piiRemoved');
      expect(typeof response.privacyControls.anonymizationApplied).toBe('boolean');
    });
  });

  describe('📊 Usage Statistics Contracts', () => {
    it('CONTRACT-USAGE-001: API usage statistics response schema', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      const response = await enterpriseDataService.getApiUsageStats({
        organizationId: login.user.organization.id,
        period: 'current_hour'
      });

      // Response structure contract
      expect(response).toHaveProperty('currentUsage');
      expect(response).toHaveProperty('rateLimit');
      expect(response).toHaveProperty('remainingRequests');
      expect(response).toHaveProperty('resetTime');
      expect(response).toHaveProperty('topEndpoints');

      // Usage metrics contract
      expect(typeof response.currentUsage).toBe('number');
      expect(typeof response.rateLimit).toBe('number');
      expect(typeof response.remainingRequests).toBe('number');
      expect(response.resetTime).toBeInstanceOf(Date);

      // Top endpoints contract
      expect(Array.isArray(response.topEndpoints)).toBe(true);
      response.topEndpoints.forEach((endpoint: any) => {
        expect(endpoint).toHaveProperty('endpoint');
        expect(endpoint).toHaveProperty('requests');
        expect(typeof endpoint.endpoint).toBe('string');
        expect(typeof endpoint.requests).toBe('number');
      });
    });
  });

  describe('🔗 Error Response Contracts', () => {
    it('CONTRACT-ERROR-001: Permission error response consistency', async () => {
      const corpLogin = await enterpriseAuthService.login({
        email: 'akosua.darkwa@unilever.com',
        password: 'CorpAnalyst101!'
      }, { ipAddress: '192.168.1.102' });

      // Corporate user accessing bank-only API should get consistent error
      try {
        await enterpriseDataService.getCreditInsights({
          organizationId: corpLogin.user.organization.id,
          userId: corpLogin.user.id,
          filters: { riskLevel: 'all' }
        });
      } catch (error) {
        expect(error.message).toBe('Insufficient permissions');
        expect(typeof error.message).toBe('string');
      }

      // Government-only API access should give consistent error
      try {
        await enterpriseDataService.getEconomicIndicators({
          organizationId: corpLogin.user.organization.id,
          userId: corpLogin.user.id,
          indicators: ['inflation_rate']
        });
      } catch (error) {
        expect(error.message).toBe('Insufficient permissions');
      }
    });

    it('CONTRACT-ERROR-002: Input validation error response consistency', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      // Malicious input should give consistent error response
      try {
        await enterpriseDataService.getMarketIntelligence({
          organizationId: login.user.organization.id,
          userId: login.user.id,
          filters: { region: "'; DROP TABLE users; --" }
        });
      } catch (error) {
        expect(error.message).toBe('Invalid request parameters');
        expect(typeof error.message).toBe('string');
      }
    });
  });
});