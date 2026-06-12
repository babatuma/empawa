import { describe, it, expect, beforeEach } from 'vitest';
import { enterpriseAuthService } from '../../server/enterprise/authService';
import { enterpriseDataService } from '../../server/enterprise/dataService';

describe('Enterprise Functional Testing', () => {
  beforeEach(async () => {
    // Clear sessions for test isolation
    const storage = (enterpriseAuthService as any).storage;
    if (storage && storage.sessions) {
      storage.sessions.clear();
    }
  });

  describe('User Role Functionality', () => {
    it('should provide government analysts with full economic data access', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      // Government analyst should have comprehensive permissions
      expect(login.user.permissions).toContain('price_trends');
      expect(login.user.permissions).toContain('economic_trends');
      expect(login.user.permissions).toContain('inflation_indicators');
      expect(login.user.permissions).toContain('bulk_analytics_export');

      // Should access economic indicators
      const economicData = await enterpriseDataService.getEconomicIndicators({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        indicators: ['inflation_rate', 'price_volatility_index', 'market_activity']
      });

      expect(economicData.indicators).toHaveLength(3);
      expect(economicData.indicators[0]).toHaveProperty('indicator');
      expect(economicData.indicators[0]).toHaveProperty('value');
      expect(economicData.indicators[0]).toHaveProperty('trend');
      expect(economicData.indicators[0]).toHaveProperty('confidenceLevel');

      // Should access market intelligence with government-level detail
      const marketData = await enterpriseDataService.getMarketIntelligence({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        filters: { region: 'all', includeGovernmentMetrics: true }
      });

      expect(marketData.data).toBeDefined();
      expect(marketData.metadata.accessLevel).toBe('government_wide');
      expect(marketData.governmentMetrics).toBeDefined();
    });

    it('should provide bank analysts with specialized financial insights', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kofi.mensah@gcbbank.com.gh',
        password: 'BankAnalyst789!'
      }, { ipAddress: '192.168.1.101' });

      // Bank analyst should have financial-specific permissions
      expect(login.user.permissions).toContain('credit_insights');
      expect(login.user.permissions).toContain('lending_analytics');
      expect(login.user.permissions).toContain('financial_inclusion_metrics');

      // Should access credit insights
      const creditData = await enterpriseDataService.getCreditInsights({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        filters: { 
          riskLevel: 'all',
          includeIndustryBenchmarks: true
        }
      });

      expect(creditData.creditDistribution).toBeDefined();
      expect(creditData.riskMetrics).toBeDefined();
      expect(creditData.industryBenchmarks).toBeDefined();
      expect(creditData.recommendedActions).toBeDefined();

      // Should access lending analytics
      const lendingData = await enterpriseDataService.getLendingAnalytics({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        analysisType: 'portfolio_risk_assessment'
      });

      expect(lendingData.riskScoreDistribution).toBeDefined();
      expect(lendingData.defaultProbabilities).toBeDefined();
      expect(lendingData.portfolioRecommendations).toBeDefined();
    });

    it('should provide corporate analysts with supply chain optimization', async () => {
      const login = await enterpriseAuthService.login({
        email: 'akosua.darkwa@unilever.com',
        password: 'CorpAnalyst101!'
      }, { ipAddress: '192.168.1.102' });

      // Corporate analyst should have supply chain permissions
      expect(login.user.permissions).toContain('supply_chain_flows');
      expect(login.user.permissions).toContain('inventory_analytics');
      expect(login.user.permissions).toContain('procurement_intelligence');

      // Should access supply chain intelligence
      const supplyChainData = await enterpriseDataService.getSupplyChainIntelligence({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        analysisType: 'end_to_end_optimization'
      });

      expect(supplyChainData.procurementInsights).toBeDefined();
      expect(supplyChainData.supplierRecommendations).toBeDefined();
      expect(supplyChainData.costOptimizationOpportunities).toBeDefined();

      // Should access inventory analytics
      const inventoryData = await enterpriseDataService.getInventoryAnalytics({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        products: ['palm_oil', 'coconut_oil', 'shea_butter', 'cocoa_butter']
      });

      expect(inventoryData.optimalStockLevels).toBeDefined();
      expect(inventoryData.seasonalityFactors).toBeDefined();
      expect(inventoryData.reorderRecommendations).toBeDefined();
    });
  });

  describe('Data Export Functionality', () => {
    it('should generate CSV exports with proper formatting', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      const exportData = await enterpriseDataService.exportAnalyticsData({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        exportType: 'csv',
        dateRange: { start: '2024-01-01', end: '2024-01-31' },
        includeMetadata: true
      });

      expect(exportData.downloadUrl).toMatch(/^data:text\/csv;base64,/);
      expect(exportData.filename).toMatch(/\.csv$/);
      expect(exportData.fileSize).toBeGreaterThan(0);
      expect(exportData.recordCount).toBeGreaterThan(0);

      // Decode and verify CSV structure
      const csvContent = Buffer.from(
        exportData.downloadUrl.split(',')[1], 
        'base64'
      ).toString('utf-8');
      
      const lines = csvContent.split('\n');
      expect(lines.length).toBeGreaterThan(1);
      expect(lines[0]).toContain('product'); // Header row
      expect(lines[0]).toContain('price');
      expect(lines[0]).toContain('region');
    });

    it('should generate JSON exports with structured data', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kofi.mensah@gcbbank.com.gh',
        password: 'BankAnalyst789!'
      }, { ipAddress: '192.168.1.101' });

      const exportData = await enterpriseDataService.exportAnalyticsData({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        exportType: 'json',
        dateRange: { start: '2024-01-01', end: '2024-03-31' },
        includeRawData: false // Aggregated only for banks
      });

      expect(exportData.downloadUrl).toMatch(/^data:application\/json;base64,/);
      expect(exportData.filename).toMatch(/\.json$/);

      // Decode and verify JSON structure
      const jsonContent = Buffer.from(
        exportData.downloadUrl.split(',')[1],
        'base64'
      ).toString('utf-8');

      const jsonData = JSON.parse(jsonContent);
      expect(jsonData).toHaveProperty('exportMetadata');
      expect(jsonData).toHaveProperty('data');
      expect(jsonData).toHaveProperty('summary');
      expect(Array.isArray(jsonData.data)).toBe(true);
    });

    it('should enforce export permissions based on user role', async () => {
      const corpLogin = await enterpriseAuthService.login({
        email: 'akosua.darkwa@unilever.com',
        password: 'CorpAnalyst101!'
      }, { ipAddress: '192.168.1.102' });

      // Corporate user without bulk export permission
      await expect(
        enterpriseDataService.exportAnalyticsData({
          organizationId: corpLogin.user.organization.id,
          userId: corpLogin.user.id,
          exportType: 'csv',
          dateRange: { start: '2024-01-01', end: '2024-12-31' },
          includeRawData: true // Raw data not allowed
        })
      ).rejects.toThrow('Insufficient permissions for raw data export');
    });
  });

  describe('Regional Analysis Functionality', () => {
    it('should provide accurate regional market comparisons', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      const regionalData = await enterpriseDataService.getRegionalAnalysis({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        regions: ['Greater Accra', 'Ashanti', 'Northern', 'Western'],
        products: ['rice', 'maize', 'tomatoes']
      });

      expect(regionalData.comparisons).toHaveLength(4); // 4 regions
      regionalData.comparisons.forEach(region => {
        expect(region).toHaveProperty('regionName');
        expect(region).toHaveProperty('averagePrices');
        expect(region).toHaveProperty('priceVolatility');
        expect(region).toHaveProperty('marketActivity');
        expect(Array.isArray(region.averagePrices)).toBe(true);
      });

      expect(regionalData.insights).toBeDefined();
      expect(regionalData.insights).toHaveProperty('priceDifferentials');
      expect(regionalData.insights).toHaveProperty('arbitrageOpportunities');
    });

    it('should calculate price arbitrage opportunities', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      const arbitrageData = await enterpriseDataService.getArbitrageAnalysis({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        product: 'rice',
        sourceRegions: 'all',
        profitabilityThreshold: 0.1 // 10% minimum profit margin
      });

      expect(arbitrageData.opportunities).toBeDefined();
      expect(Array.isArray(arbitrageData.opportunities)).toBe(true);
      
      if (arbitrageData.opportunities.length > 0) {
        arbitrageData.opportunities.forEach(opportunity => {
          expect(opportunity).toHaveProperty('sourceRegion');
          expect(opportunity).toHaveProperty('targetRegion');
          expect(opportunity).toHaveProperty('priceDifferential');
          expect(opportunity).toHaveProperty('profitMargin');
          expect(opportunity.profitMargin).toBeGreaterThanOrEqual(0.1);
        });
      }
    });
  });

  describe('Time Series Analysis Functionality', () => {
    it('should provide accurate temporal price trends', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      const timeSeriesData = await enterpriseDataService.getTimeSeriesAnalysis({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        product: 'tomatoes',
        region: 'Greater Accra',
        timeframe: '12m',
        granularity: 'weekly'
      });

      expect(timeSeriesData.dataPoints).toBeDefined();
      expect(Array.isArray(timeSeriesData.dataPoints)).toBe(true);
      expect(timeSeriesData.dataPoints.length).toBeGreaterThan(40); // ~52 weeks in year

      timeSeriesData.dataPoints.forEach(point => {
        expect(point).toHaveProperty('date');
        expect(point).toHaveProperty('averagePrice');
        expect(point).toHaveProperty('volume');
        expect(point).toHaveProperty('volatility');
      });

      expect(timeSeriesData.trends).toBeDefined();
      expect(timeSeriesData.trends).toHaveProperty('overallDirection');
      expect(timeSeriesData.trends).toHaveProperty('seasonalityFactors');
      expect(timeSeriesData.trends).toHaveProperty('volatilityTrend');
    });

    it('should detect seasonal patterns in price data', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      const seasonalData = await enterpriseDataService.getSeasonalityAnalysis({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        product: 'maize',
        region: 'Northern',
        analysisYears: 3
      });

      expect(seasonalData.patterns).toBeDefined();
      expect(seasonalData.patterns).toHaveProperty('harvestSeasonEffect');
      expect(seasonalData.patterns).toHaveProperty('rainySeasonImpact');
      expect(seasonalData.patterns).toHaveProperty('monthlyPatterns');

      expect(Array.isArray(seasonalData.patterns.monthlyPatterns)).toBe(true);
      expect(seasonalData.patterns.monthlyPatterns).toHaveLength(12);

      expect(seasonalData.forecasting).toBeDefined();
      expect(seasonalData.forecasting).toHaveProperty('nextSeasonPrediction');
      expect(seasonalData.forecasting).toHaveProperty('confidenceInterval');
    });
  });

  describe('Alert and Notification Functionality', () => {
    it('should configure price volatility alerts', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      const alertConfig = await enterpriseDataService.configureAlert({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        alertType: 'price_volatility',
        parameters: {
          product: 'tomatoes',
          region: 'Greater Accra',
          volatilityThreshold: 0.15, // 15% volatility threshold
          notificationMethod: 'email'
        }
      });

      expect(alertConfig.alertId).toBeDefined();
      expect(alertConfig.status).toBe('active');
      expect(alertConfig.estimatedTriggerFrequency).toBeDefined();
    });

    it('should configure economic indicator thresholds', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      const economicAlert = await enterpriseDataService.configureAlert({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        alertType: 'economic_threshold',
        parameters: {
          indicator: 'inflation_rate',
          threshold: 12.0, // 12% inflation threshold
          direction: 'exceeds',
          notificationMethod: 'webhook'
        }
      });

      expect(economicAlert.alertId).toBeDefined();
      expect(economicAlert.webhookUrl).toBeDefined();
      expect(economicAlert.testNotificationSent).toBe(true);
    });
  });

  describe('Predictive Analytics Functionality', () => {
    it('should generate price forecasts with confidence intervals', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      const forecast = await enterpriseDataService.generatePriceForecast({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        product: 'rice',
        region: 'Greater Accra',
        forecastHorizon: 90, // 90 days ahead
        includeConfidenceIntervals: true
      });

      expect(forecast.predictions).toBeDefined();
      expect(Array.isArray(forecast.predictions)).toBe(true);
      expect(forecast.predictions).toHaveLength(90);

      forecast.predictions.forEach(prediction => {
        expect(prediction).toHaveProperty('date');
        expect(prediction).toHaveProperty('predictedPrice');
        expect(prediction).toHaveProperty('confidenceInterval');
        expect(prediction.confidenceInterval).toHaveProperty('lower');
        expect(prediction.confidenceInterval).toHaveProperty('upper');
      });

      expect(forecast.modelMetrics).toBeDefined();
      expect(forecast.modelMetrics).toHaveProperty('accuracy');
      expect(forecast.modelMetrics).toHaveProperty('rmse');
      expect(forecast.modelMetrics.accuracy).toBeGreaterThan(0.6); // At least 60% accuracy
    });

    it('should analyze market sentiment indicators', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kofi.mensah@gcbbank.com.gh',
        password: 'BankAnalyst789!'
      }, { ipAddress: '192.168.1.101' });

      const sentiment = await enterpriseDataService.getMarketSentiment({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        analysisType: 'comprehensive',
        timeframe: '30d'
      });

      expect(sentiment.overallSentiment).toBeDefined();
      expect(sentiment.overallSentiment.score).toBeGreaterThanOrEqual(-1);
      expect(sentiment.overallSentiment.score).toBeLessThanOrEqual(1);

      expect(sentiment.sectorSentiments).toBeDefined();
      expect(sentiment.sectorSentiments).toHaveProperty('agriculture');
      expect(sentiment.sectorSentiments).toHaveProperty('commodities');
      expect(sentiment.sectorSentiments).toHaveProperty('retail');

      expect(sentiment.indicators).toBeDefined();
      expect(sentiment.indicators).toHaveProperty('priceOptimism');
      expect(sentiment.indicators).toHaveProperty('marketStability');
      expect(sentiment.indicators).toHaveProperty('economicConfidence');
    });
  });

  describe('Compliance Reporting Functionality', () => {
    it('should generate regulatory compliance reports', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      const complianceReport = await enterpriseDataService.generateComplianceReport({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        reportType: 'gdpr_data_processing',
        period: { start: '2024-01-01', end: '2024-03-31' }
      });

      expect(complianceReport.reportId).toBeDefined();
      expect(complianceReport.compliance).toBeDefined();
      expect(complianceReport.compliance.gdprCompliant).toBe(true);
      expect(complianceReport.compliance.dataRetentionCompliant).toBe(true);

      expect(complianceReport.auditTrail).toBeDefined();
      expect(complianceReport.auditTrail.totalDataAccesses).toBeGreaterThan(0);
      expect(complianceReport.auditTrail.totalExports).toBeGreaterThanOrEqual(0);

      expect(complianceReport.recommendations).toBeDefined();
      expect(Array.isArray(complianceReport.recommendations)).toBe(true);
    });

    it('should track data lineage for audit purposes', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kofi.mensah@gcbbank.com.gh',
        password: 'BankAnalyst789!'
      }, { ipAddress: '192.168.1.101' });

      const lineageReport = await enterpriseDataService.getDataLineage({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        dataRequest: 'credit_insights_analysis',
        includeSourceSystems: true
      });

      expect(lineageReport.dataFlow).toBeDefined();
      expect(lineageReport.dataFlow).toHaveProperty('sources');
      expect(lineageReport.dataFlow).toHaveProperty('transformations');
      expect(lineageReport.dataFlow).toHaveProperty('outputs');

      expect(Array.isArray(lineageReport.dataFlow.sources)).toBe(true);
      expect(lineageReport.dataFlow.sources.length).toBeGreaterThan(0);

      expect(lineageReport.privacyControls).toBeDefined();
      expect(lineageReport.privacyControls).toHaveProperty('anonymizationApplied');
      expect(lineageReport.privacyControls).toHaveProperty('piiRemoved');
      expect(lineageReport.privacyControls.anonymizationApplied).toBe(true);
      expect(lineageReport.privacyControls.piiRemoved).toBe(true);
    });
  });

  describe('API Integration Functionality', () => {
    it('should validate API rate limiting per organization', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      const apiUsage = await enterpriseDataService.getApiUsageStats({
        organizationId: login.user.organization.id,
        period: 'current_hour'
      });

      expect(apiUsage.currentUsage).toBeDefined();
      expect(apiUsage.rateLimit).toBe(5000); // BOG limit
      expect(apiUsage.remainingRequests).toBeLessThanOrEqual(5000);
      expect(apiUsage.resetTime).toBeInstanceOf(Date);

      expect(apiUsage.topEndpoints).toBeDefined();
      expect(Array.isArray(apiUsage.topEndpoints)).toBe(true);
    });

    it('should provide webhook notification capabilities', async () => {
      const login = await enterpriseAuthService.login({
        email: 'kwame.asante@bog.gov.gh',
        password: 'SecurePass123!'
      }, { ipAddress: '192.168.1.100' });

      const webhookConfig = await enterpriseDataService.configureWebhook({
        organizationId: login.user.organization.id,
        userId: login.user.id,
        webhookUrl: 'https://bog.gov.gh/api/webhooks/market-data',
        events: ['price_alert', 'volatility_spike', 'economic_indicator_change'],
        secret: 'webhook-secret-key'
      });

      expect(webhookConfig.webhookId).toBeDefined();
      expect(webhookConfig.status).toBe('active');
      expect(webhookConfig.testSuccessful).toBe(true);
      expect(webhookConfig.signatureMethod).toBe('HMAC-SHA256');
    });
  });
});