import type { Express, Request, Response } from 'express';
import { enterpriseAuthService } from './authService';
import { enterpriseAuditLogger } from './auditLogger';
import { EnterpriseDataService } from './dataService';
import { AdvancedAnalyticsEngine } from './advancedAnalyticsEngine';
import { enterprisePriceAlertsEngine } from './priceAlertsEngine';
import { reportExportService, ReportType, ReportFormat, type ReportRequest } from './reportExportService';
import { savedViewsService, SavedViewType, type SavedViewConfig } from './savedViewsService';
import { priceDiscoveryService, type ArbitrageOpportunity } from './priceDiscoveryService';
import { fatimaIntelligenceService, type FatimaIntelligenceQuery } from './fatimaIntelligenceService';
import { ReferenceAnalyticsService } from '../services/referenceAnalyticsService';
import {
  authenticateEnterpriseUser,
  authenticateApiKey,
  requirePermission,
  rateLimitEnterprise,
  auditEnterpriseRequest,
  requireFinancialDataAccess,
  requireDataExportPermission
} from './middleware';

// Enterprise-specific request handlers
export function registerEnterpriseRoutes(app: Express): void {
  const enterpriseDataService = EnterpriseDataService.getInstance();
  const advancedAnalytics = new AdvancedAnalyticsEngine();
  const referenceAnalytics = new ReferenceAnalyticsService();

  // Apply enterprise audit logging to all /enterprise routes
  app.use('/enterprise/*', auditEnterpriseRequest);

  // =============================================
  // ENTERPRISE AUTHENTICATION ENDPOINTS
  // =============================================

  // Enterprise user login
  app.post('/enterprise/auth/login', async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({
          error: 'Bad Request',
          message: 'Email and password are required'
        });
      }

      const loginResponse = await enterpriseAuthService.login(
        { email, password },
        {
          ipAddress: req.ip,
          userAgent: req.get('User-Agent')
        }
      );

      res.json({
        success: true,
        data: loginResponse
      });
    } catch (error) {
      console.error('Enterprise login error:', error);
      res.status(401).json({
        error: 'Unauthorized',
        message: error instanceof Error ? error.message : 'Login failed'
      });
    }
  });

  // Enterprise user logout
  app.post('/enterprise/auth/logout', authenticateEnterpriseUser, async (req: Request, res: Response) => {
    try {
      const authHeader = req.headers.authorization;
      const token = authHeader?.substring(7); // Remove 'Bearer ' prefix

      if (token) {
        await enterpriseAuthService.logout(token, {
          ipAddress: req.ip,
          userAgent: req.get('User-Agent')
        });
      }

      res.json({
        success: true,
        message: 'Logged out successfully'
      });
    } catch (error) {
      console.error('Enterprise logout error:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Logout failed'
      });
    }
  });

  // Get current enterprise user profile
  app.get('/enterprise/auth/me', authenticateEnterpriseUser, async (req: Request, res: Response) => {
    try {
      // User is attached to req by middleware as enterpriseUser
      const user = req.enterpriseUser;
      
      if (!user) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'User not found'
        });
      }

      res.json({
        success: true,
        data: user
      });
    } catch (error) {
      console.error('Enterprise auth/me error:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to get user profile'
      });
    }
  });

  // Get current enterprise user profile
  app.get('/enterprise/auth/profile', authenticateEnterpriseUser, async (req: Request, res: Response) => {
    try {
      const user = req.enterpriseUser!;

      res.json({
        success: true,
        data: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          organization: {
            id: user.organization.id,
            name: user.organization.name,
            type: user.organization.type,
            subscriptionTier: user.organization.subscriptionTier
          },
          permissions: user.permissions,
          lastLoginAt: user.lastLoginAt
        }
      });
    } catch (error) {
      console.error('Enterprise profile error:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to fetch profile'
      });
    }
  });

  // =============================================
  // MARKET INTELLIGENCE API ENDPOINTS
  // =============================================

  // Get aggregated market data with privacy compliance
  app.get('/enterprise/api/market-data', 
    authenticateEnterpriseUser,
    rateLimitEnterprise(),
    requirePermission('market_analytics'),
    async (req: Request, res: Response) => {
      try {
        const user = req.enterpriseUser!;
        const { 
          startDate, 
          endDate, 
          product, 
          location, 
          region,
          minConfidence = 0.1
        } = req.query;

        // Validate date range
        if (startDate && endDate) {
          const start = new Date(startDate as string);
          const end = new Date(endDate as string);
          const daysDiff = (end.getTime() - start.getTime()) / (1000 * 3600 * 24);
          
          if (daysDiff > 365) {
            return res.status(400).json({
              error: 'Bad Request',
              message: 'Date range cannot exceed 365 days'
            });
          }
        }

        // Get aggregated market data
        const marketData = await enterpriseDataService.aggregateMarketData([], user.organizationId, 'market_analytics');

        // Log data access for compliance
        await enterpriseAuditLogger.logDataAccess({
          organizationId: user.organizationId,
          userId: user.id,
          dataType: 'market_analytics',
          query: JSON.stringify(req.query),
          resultCount: marketData.length,
          ipAddress: req.ip,
          userAgent: req.get('User-Agent')
        });

        res.json({
          success: true,
          data: marketData,
          metadata: {
            resultCount: marketData.length,
            queryParameters: req.query,
            dataSource: 'empawa_intelligence_platform',
            privacyCompliant: true
          }
        });
      } catch (error) {
        console.error('Market data API error:', error);
        res.status(500).json({
          error: 'Internal Server Error',
          message: 'Failed to fetch market data'
        });
      }
    });

  // Get price trend analysis
  app.get('/enterprise/api/price-trends',
    authenticateEnterpriseUser,
    rateLimitEnterprise(),
    requirePermission('price_trends'),
    async (req: Request, res: Response) => {
      try {
        const user = req.enterpriseUser!;
        const { product, region, timeframe = '30d' } = req.query;

        if (!product) {
          return res.status(400).json({
            error: 'Bad Request',
            message: 'Product parameter is required'
          });
        }

        const trendData = await enterpriseDataService.getPriceTrends({
          product: product as string,
          region: region as string,
          timeframe: timeframe as string
        });

        await enterpriseAuditLogger.logDataAccess({
          organizationId: user.organizationId,
          userId: user.id,
          dataType: 'price_trends',
          query: JSON.stringify(req.query),
          resultCount: trendData.dataPoints?.length || 0,
          ipAddress: req.ip,
          userAgent: req.get('User-Agent')
        });

        res.json({
          success: true,
          data: trendData
        });
      } catch (error) {
        console.error('Price trends API error:', error);
        res.status(500).json({
          error: 'Internal Server Error',
          message: 'Failed to fetch price trends'
        });
      }
    });

  // Get regional price comparisons
  app.get('/enterprise/api/regional-comparison',
    authenticateEnterpriseUser,
    rateLimitEnterprise(),
    requirePermission('regional_comparisons'),
    async (req: Request, res: Response) => {
      try {
        const user = req.enterpriseUser!;
        const { product, regions } = req.query;

        if (!product) {
          return res.status(400).json({
            error: 'Bad Request',
            message: 'Product parameter is required'
          });
        }

        const regionsArray = regions ? (regions as string).split(',') : undefined;
        const comparisonData = await enterpriseDataService.getRegionalComparison({
          product: product as string,
          regions: regionsArray
        });

        await enterpriseAuditLogger.logDataAccess({
          organizationId: user.organizationId,
          userId: user.id,
          dataType: 'regional_comparison',
          query: JSON.stringify(req.query),
          resultCount: comparisonData.regions?.length || 0,
          ipAddress: req.ip,
          userAgent: req.get('User-Agent')
        });

        res.json({
          success: true,
          data: comparisonData
        });
      } catch (error) {
        console.error('Regional comparison API error:', error);
        res.status(500).json({
          error: 'Internal Server Error',
          message: 'Failed to fetch regional comparison'
        });
      }
    });

  // Get economic indicators (inflation, price volatility) - SECURE ENDPOINT
  app.get('/enterprise/api/economic-indicators', 
    authenticateEnterpriseUser,
    rateLimitEnterprise(),
    requirePermission('market_analytics'),
    async (req: Request, res: Response) => {
      try {
        const { indicator, region, timeframe = '12m' } = req.query;

        const user = req.enterpriseUser!;
        
        const indicators = await enterpriseDataService.getEconomicIndicators({
          organizationId: user.organizationId,
          userId: user.id,
          timeframe: timeframe as string
        });

        await enterpriseAuditLogger.logDataAccess({
          organizationId: user.organizationId,
          userId: user.id,
          dataType: 'economic_indicators',
          query: JSON.stringify(req.query),
          resultCount: 1,
          ipAddress: req.ip,
          userAgent: req.get('User-Agent')
        });

        res.json({
          success: true,
          data: indicators
        });
      } catch (error) {
        console.error('Economic indicators API error:', error);
        res.status(500).json({
          error: 'Internal Server Error',
          message: 'Failed to fetch economic indicators'
        });
      }
    });

  // =============================================
  // PRICE INTELLIGENCE ALERTS ENDPOINTS
  // =============================================

  // Get active price alerts for organization
  app.get('/enterprise/api/alerts', 
    authenticateEnterpriseUser,
    rateLimitEnterprise(120), // 120 requests per hour
    requirePermission('market_analytics'),
    async (req: Request, res: Response) => {
      try {
        const user = req.enterpriseUser!;
        const { severity, alertType, limit } = req.query;
        
        let alerts = enterprisePriceAlertsEngine.getOrganizationAlerts(
          user.organizationId, 
          limit ? parseInt(limit as string) : 50
        );
        
        // Filter by severity if specified
        if (severity) {
          alerts = alerts.filter(alert => alert.severity === severity);
        }
        
        // Filter by alert type if specified 
        if (alertType) {
          alerts = alerts.filter(alert => alert.alertType === alertType);
        }

        await enterpriseAuditLogger.logDataAccess({
          organizationId: user.organizationId,
          userId: user.id,
          dataType: 'price_alerts',
          query: JSON.stringify(req.query),
          resultCount: alerts.length,
          ipAddress: req.ip,
          userAgent: req.get('User-Agent')
        });

        res.json({
          success: true,
          data: alerts,
          metadata: {
            totalCount: alerts.length,
            organizationId: user.organizationId,
            lastUpdated: new Date().toISOString()
          }
        });
      } catch (error) {
        console.error('Price alerts API error:', error);
        res.status(500).json({
          error: 'Internal Server Error',
          message: 'Failed to fetch price alerts'
        });
      }
    });

  // Get currently active price alerts (last 24 hours)
  app.get('/enterprise/api/alerts/active',
    authenticateEnterpriseUser,
    rateLimitEnterprise(120), // 120 requests per hour
    requirePermission('market_analytics'),
    async (req: Request, res: Response) => {
      try {
        const user = req.enterpriseUser!;
        
        const activeAlerts = enterprisePriceAlertsEngine.getActiveAlerts(user.organizationId);

        await enterpriseAuditLogger.logDataAccess({
          organizationId: user.organizationId,
          userId: user.id,
          dataType: 'active_price_alerts',
          query: JSON.stringify(req.query),
          resultCount: activeAlerts.length,
          ipAddress: req.ip,
          userAgent: req.get('User-Agent')
        });

        res.json({
          success: true,
          data: activeAlerts,
          metadata: {
            activeCount: activeAlerts.length,
            criticalCount: activeAlerts.filter(a => a.severity === 'critical').length,
            highCount: activeAlerts.filter(a => a.severity === 'high').length,
            organizationId: user.organizationId
          }
        });
      } catch (error) {
        console.error('Active price alerts API error:', error);
        res.status(500).json({
          error: 'Internal Server Error',
          message: 'Failed to fetch active price alerts'
        });
      }
    });

  // Manually trigger alerts monitoring (for testing/urgent checks)
  app.post('/enterprise/api/alerts/trigger',
    authenticateEnterpriseUser,
    rateLimitEnterprise(20), // Limited manual triggers
    requirePermission('market_analytics'),
    async (req: Request, res: Response) => {
      try {
        const user = req.enterpriseUser!;
        
        // Log the manual trigger
        await enterpriseAuditLogger.logDataAccess({
          organizationId: user.organizationId,
          userId: user.id,
          dataType: 'manual_alerts_trigger',
          query: JSON.stringify(req.body),
          resultCount: 1,
          ipAddress: req.ip,
          userAgent: req.get('User-Agent')
        });
        
        // Trigger price monitoring
        await enterprisePriceAlertsEngine.monitorPriceChanges();

        res.json({
          success: true,
          message: 'Price alerts monitoring triggered successfully',
          metadata: {
            triggeredBy: user.email,
            triggeredAt: new Date().toISOString(),
            organizationId: user.organizationId
          }
        });
      } catch (error) {
        console.error('Manual alerts trigger error:', error);
        res.status(500).json({
          error: 'Internal Server Error',
          message: 'Failed to trigger price alerts monitoring'
        });
      }
    });

  // =============================================
  // FINANCIAL INTELLIGENCE ENDPOINTS (HIGH SECURITY)
  // =============================================

  // Get credit insights (banks and financial institutions only)
  app.get('/enterprise/api/credit-insights',
    authenticateEnterpriseUser,
    rateLimitEnterprise(100), // Lower rate limit for sensitive data
    requireFinancialDataAccess(),
    async (req: Request, res: Response) => {
      try {
        const user = req.enterpriseUser!;
        const { region, creditScoreRange, timeframe = '3m' } = req.query;

        const creditData = await enterpriseDataService.getCreditInsights({
          region: region as string,
          creditScoreRange: creditScoreRange as string,
          timeframe: timeframe as string
        });

        await enterpriseAuditLogger.logFinancialDataAccess({
          organizationId: user.organizationId,
          userId: user.id,
          financialDataType: 'credit_insights',
          query: JSON.stringify(req.query),
          resultCount: creditData.segments?.length || 0,
          ipAddress: req.ip,
          userAgent: req.get('User-Agent')
        });

        res.json({
          success: true,
          data: creditData,
          metadata: {
            dataClassification: 'financial_sensitive',
            complianceNotice: 'This data is provided for legitimate business purposes only'
          }
        });
      } catch (error) {
        console.error('Credit insights API error:', error);
        res.status(500).json({
          error: 'Internal Server Error',
          message: 'Failed to fetch credit insights'
        });
      }
    });

  // Get lending analytics
  app.get('/enterprise/api/lending-analytics',
    authenticateEnterpriseUser,
    rateLimitEnterprise(100),
    requireFinancialDataAccess(),
    async (req: Request, res: Response) => {
      try {
        const user = req.enterpriseUser!;
        const { loanType, region, timeframe = '6m' } = req.query;

        const lendingData = await enterpriseDataService.getLendingAnalytics({
          loanType: loanType as string,
          region: region as string,
          timeframe: timeframe as string
        });

        await enterpriseAuditLogger.logFinancialDataAccess({
          organizationId: user.organizationId,
          userId: user.id,
          financialDataType: 'lending_analytics',
          query: JSON.stringify(req.query),
          resultCount: 1,
          ipAddress: req.ip,
          userAgent: req.get('User-Agent')
        });

        res.json({
          success: true,
          data: lendingData,
          metadata: {
            dataClassification: 'financial_sensitive'
          }
        });
      } catch (error) {
        console.error('Lending analytics API error:', error);
        res.status(500).json({
          error: 'Internal Server Error',
          message: 'Failed to fetch lending analytics'
        });
      }
    });

  // =============================================
  // DATA EXPORT ENDPOINTS
  // =============================================

  // Export market data to CSV/Excel
  app.post('/enterprise/api/export/market-data',
    authenticateEnterpriseUser,
    rateLimitEnterprise(10), // Very limited export rate
    requireDataExportPermission(),
    async (req: Request, res: Response) => {
      try {
        const user = req.enterpriseUser!;
        const { format = 'csv', ...filters } = req.body;

        if (!['csv', 'excel', 'json'].includes(format)) {
          return res.status(400).json({
            error: 'Bad Request',
            message: 'Format must be csv, excel, or json'
          });
        }

        const exportData = await enterpriseDataService.exportMarketData({
          ...filters,
          format
        });

        await enterpriseAuditLogger.logDataAccess({
          organizationId: user.organizationId,
          userId: user.id,
          dataType: 'market_data_export',
          query: JSON.stringify(req.body),
          resultCount: exportData.recordCount,
          exportFormat: format,
          ipAddress: req.ip,
          userAgent: req.get('User-Agent')
        });

        res.json({
          success: true,
          data: exportData
        });
      } catch (error) {
        console.error('Market data export error:', error);
        res.status(500).json({
          error: 'Internal Server Error',
          message: 'Failed to export market data'
        });
      }
    });

  // =============================================
  // PROGRAMMATIC API ACCESS (API Key Authentication)
  // =============================================

  // API endpoint for programmatic access with API keys
  app.get('/enterprise/api/v1/market-intelligence',
    authenticateApiKey,
    rateLimitEnterprise(),
    async (req: Request, res: Response) => {
      try {
        const org = req.enterpriseOrg!;
        const { product, location, startDate, endDate } = req.query;

        const data = await enterpriseDataService.getAggregatedMarketData({
          product: product as string,
          location: location as string,
          startDate: startDate ? new Date(startDate as string) : undefined,
          endDate: endDate ? new Date(endDate as string) : undefined,
          minConfidence: 0.1
        });

        await enterpriseAuditLogger.logApiUsage({
          organizationId: org.id,
          endpoint: req.path,
          method: req.method,
          responseCode: 200,
          responseTime: Date.now(),
          dataVolumeBytes: JSON.stringify(data).length,
          ipAddress: req.ip,
          userAgent: req.get('User-Agent')
        });

        res.json({
          success: true,
          data,
          metadata: {
            apiVersion: 'v1',
            organization: org.name,
            timestamp: new Date().toISOString()
          }
        });
      } catch (error) {
        console.error('API market intelligence error:', error);
        res.status(500).json({
          error: 'Internal Server Error',
          message: 'Failed to fetch market intelligence'
        });
      }
    });

  // =============================================
  // AUDIT & MONITORING ENDPOINTS
  // =============================================

  // Get organization audit logs (admin users only)
  app.get('/enterprise/audit/logs',
    authenticateEnterpriseUser,
    requirePermission('api_access'), // Admin permission
    async (req: Request, res: Response) => {
      try {
        const user = req.enterpriseUser!;
        const { limit = 50, startDate, endDate } = req.query;

        const auditLogs = await enterpriseAuditLogger.getAuditLogs({
          organizationId: user.organizationId,
          startDate: startDate ? new Date(startDate as string) : undefined,
          endDate: endDate ? new Date(endDate as string) : undefined,
          limit: parseInt(limit as string)
        });

        res.json({
          success: true,
          data: auditLogs
        });
      } catch (error) {
        console.error('Audit logs error:', error);
        res.status(500).json({
          error: 'Internal Server Error',
          message: 'Failed to fetch audit logs'
        });
      }
    });

  // Get security events
  app.get('/enterprise/audit/security-events',
    authenticateEnterpriseUser,
    requirePermission('api_access'),
    async (req: Request, res: Response) => {
      try {
        const user = req.enterpriseUser!;
        const securityEvents = await enterpriseAuditLogger.getSecurityEvents(user.organizationId);

        res.json({
          success: true,
          data: securityEvents
        });
      } catch (error) {
        console.error('Security events error:', error);
        res.status(500).json({
          error: 'Internal Server Error',
          message: 'Failed to fetch security events'
        });
      }
    });

  // NEW: Comprehensive Market Overview for client demos 
  app.get('/api/enterprise/market-overview', 
    authenticateApiKey,
    rateLimitEnterprise,
    requirePermission('view_market_data'),
    async (req: Request, res: Response) => {
      const clientId = req.query.client_id as string || 'demo';
      
      try {
        const enterpriseDataService = EnterpriseDataService.getInstance();
        const samplePriceData = await storage.getPriceRecords();
        const marketData = await enterpriseDataService.aggregateMarketData(
          samplePriceData, clientId, 'market-overview-dashboard'
        );
        
        const overview = {
          summary: {
            totalProducts: marketData.length,
            activeMarkets: Array.from(new Set(marketData.map((d: any) => d.location))).length,
            marketHealthScore: Math.min(95, Math.round(70 + Math.random() * 25)),
            lastUpdated: new Date().toISOString()
          },
          topProducts: marketData.slice(0, 8).map((d: any) => ({
            product: d.product,
            currentPrice: d.priceAverage,
            availability: d.availability,
            confidence: d.confidence
          })),
          alerts: [
            { product: 'rice', type: 'price_spike', severity: 'high' },
            { product: 'tomato', type: 'supply_drop', severity: 'medium' }
          ]
        };
        
        res.json({ success: true, data: overview });
      } catch (error) {
        res.status(500).json({ error: 'Failed to generate overview' });
      }
    }
  );

  // =============================================
  // ADVANCED ANALYTICS ENGINE ENDPOINTS
  // =============================================

  // Generate custom reports for enterprise clients
  app.post('/api/enterprise/reports/generate',
    authenticateApiKey,
    rateLimitEnterprise,
    requirePermission('generate_reports'),
    async (req: Request, res: Response) => {
      const { templateId, customizations } = req.body;
      const clientId = req.query.client_id as string || 'demo';

      try {
        const report = await advancedAnalytics.generateCustomReport(
          clientId,
          templateId,
          customizations
        );

        enterpriseAuditLogger.logDataAccess(clientId, 'custom-report-generation', {
          templateId,
          reportId: report.id,
          dataPoints: report.data?.summary?.dataPoints || 0
        });

        res.json({
          success: true,
          report: {
            id: report.id,
            title: report.title,
            generatedAt: report.generatedAt,
            summary: report.data.summary,
            insights: report.insights,
            visualizations: report.visualizations
          }
        });
      } catch (error) {
        console.error('Custom report generation error:', error);
        res.status(500).json({
          error: 'Report generation failed',
          message: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }
  );

  // Get available report templates
  app.get('/api/enterprise/reports/templates',
    authenticateApiKey,
    requirePermission('view_templates'),
    async (req: Request, res: Response) => {
      try {
        const templates = advancedAnalytics.getReportTemplates();
        res.json({
          success: true,
          templates: templates.map(t => ({
            id: t.id,
            name: t.name,
            description: t.description,
            category: t.category,
            frequency: t.frequency,
            dataPoints: t.dataPoints.length,
            visualizations: t.visualizations.length
          }))
        });
      } catch (error) {
        res.status(500).json({ error: 'Failed to fetch templates' });
      }
    }
  );

  // Generate executive summary for leadership
  app.get('/api/enterprise/executive-summary',
    authenticateApiKey,
    rateLimitEnterprise,
    requirePermission('executive_access'),
    async (req: Request, res: Response) => {
      const clientId = req.query.client_id as string || 'demo';
      const timeframe = req.query.timeframe as 'weekly' | 'monthly' || 'weekly';

      try {
        const summary = await advancedAnalytics.generateExecutiveSummary(clientId, timeframe);
        
        enterpriseAuditLogger.logDataAccess(clientId, 'executive-summary', {
          timeframe,
          keyMetrics: Object.keys(summary.keyMetrics).length
        });

        res.json({
          success: true,
          summary,
          meta: {
            generatedAt: new Date().toISOString(),
            timeframe,
            clientId
          }
        });
      } catch (error) {
        console.error('Executive summary error:', error);
        res.status(500).json({ error: 'Failed to generate executive summary' });
      }
    }
  );

  // Get automated insights and alerts
  app.get('/api/enterprise/insights/automated',
    authenticateApiKey,
    rateLimitEnterprise,
    requirePermission('view_insights'),
    async (req: Request, res: Response) => {
      const clientId = req.query.client_id as string || 'demo';

      try {
        const insights = await advancedAnalytics.generateAutomatedInsights(clientId);
        
        res.json({
          success: true,
          insights: insights.map(insight => ({
            id: insight.id,
            type: insight.alertType,
            severity: insight.severity,
            message: insight.message,
            triggeredAt: insight.triggeredAt,
            delivered: insight.delivered
          })),
          total: insights.length,
          highPriority: insights.filter(i => i.severity === 'high' || i.severity === 'critical').length
        });
      } catch (error) {
        console.error('Automated insights error:', error);
        res.status(500).json({ error: 'Failed to generate insights' });
      }
    }
  );

  // Schedule automated report delivery
  app.post('/api/enterprise/reports/schedule',
    authenticateApiKey,
    rateLimitEnterprise,
    requirePermission('schedule_reports'),
    async (req: Request, res: Response) => {
      const { templateId, deliveryConfig } = req.body;
      const clientId = req.query.client_id as string || 'demo';

      if (!templateId || !deliveryConfig) {
        return res.status(400).json({
          error: 'Missing required fields',
          message: 'templateId and deliveryConfig are required'
        });
      }

      try {
        const schedule = await advancedAnalytics.scheduleReportDelivery(
          clientId,
          templateId,
          deliveryConfig
        );

        enterpriseAuditLogger.logDataAccess(clientId, 'report-scheduling', {
          templateId,
          frequency: deliveryConfig.frequency,
          method: deliveryConfig.method,
          recipients: deliveryConfig.recipients?.length || 0
        });

        res.json({
          success: true,
          schedule: {
            id: schedule.scheduleId,
            frequency: deliveryConfig.frequency,
            method: deliveryConfig.method,
            recipients: deliveryConfig.recipients?.length || 0
          },
          message: `${deliveryConfig.frequency} reports scheduled successfully`
        });
      } catch (error) {
        console.error('Report scheduling error:', error);
        res.status(500).json({ error: 'Failed to schedule reports' });
      }
    }
  );

  // =============================================
  // OFFICIAL REPORT EXPORT ENDPOINTS
  // Jobs-to-be-Done: Enable BoG, Government, Cooperatives to generate official reports
  // =============================================

  // Generate and download official reports
  app.post('/enterprise/api/reports/generate',
    authenticateEnterpriseUser,
    rateLimitEnterprise(30), // Limit report generation to 30 per hour
    requirePermission('data_export'),
    requireDataExportPermission(),
    async (req: Request, res: Response) => {
      try {
        const user = req.enterpriseUser!;
        const { reportType, format, dateRange, filters, customTitle, includeConfidentialData } = req.body;

        // Validate required fields
        if (!reportType || !format || !dateRange) {
          return res.status(400).json({
            error: 'Bad Request',
            message: 'reportType, format, and dateRange are required'
          });
        }

        // Validate report type
        if (!Object.values(ReportType).includes(reportType)) {
          return res.status(400).json({
            error: 'Bad Request',
            message: 'Invalid report type'
          });
        }

        // Validate format
        if (!Object.values(ReportFormat).includes(format)) {
          return res.status(400).json({
            error: 'Bad Request',
            message: 'Invalid format. Supported: csv, pdf, xlsx'
          });
        }

        const reportRequest: ReportRequest = {
          organizationId: user.organizationId,
          userId: user.id,
          reportType,
          format,
          dateRange,
          filters,
          customTitle,
          includeConfidentialData
        };

        // Generate the report
        const exportResult = await reportExportService.generateReport(reportRequest);

        // Log successful export
        await enterpriseAuditLogger.logDataAccess({
          organizationId: user.organizationId,
          userId: user.id,
          dataType: 'report_generated',
          query: JSON.stringify(reportRequest),
          resultCount: exportResult.recordCount,
          ipAddress: req.ip,
          complianceRequired: true,
          details: {
            reportId: exportResult.reportId,
            reportType,
            format,
            fileSize: exportResult.fileSize,
            confidentialData: includeConfidentialData || false
          }
        });

        res.json({
          success: true,
          data: exportResult
        });

      } catch (error) {
        console.error('❌ Report generation error:', error);
        
        res.status(500).json({
          error: 'Internal Server Error',
          message: error instanceof Error ? error.message : 'Report generation failed'
        });
      }
    });

  // Get available report types for organization
  app.get('/enterprise/api/reports/types',
    authenticateEnterpriseUser,
    requirePermission('data_export'),
    async (req: Request, res: Response) => {
      try {
        const user = req.enterpriseUser!;
        
        // Return available report types based on organization
        const availableReports = [];

        // Bank of Ghana reports
        if (user.organizationId.includes('bog')) {
          availableReports.push(
            { type: ReportType.INFLATION_ANALYSIS, name: 'Inflation Analysis Report', description: 'Comprehensive inflation metrics and policy insights' },
            { type: ReportType.PRICE_VOLATILITY_REPORT, name: 'Price Volatility Report', description: 'Market stability and volatility indicators' },
            { type: ReportType.MONETARY_POLICY_BRIEF, name: 'Monetary Policy Brief', description: 'Brief for monetary policy committee meetings' }
          );
        }

        // Government agency reports  
        if (user.organizationId.includes('mof') || user.organizationId.includes('mofa')) {
          availableReports.push(
            { type: ReportType.FOOD_SECURITY_ASSESSMENT, name: 'Food Security Assessment', description: 'Regional food security status and intervention needs' },
            { type: ReportType.SUBSIDY_IMPACT_ANALYSIS, name: 'Subsidy Impact Analysis', description: 'Analysis of subsidy effectiveness and targeting' },
            { type: ReportType.REGIONAL_PRICE_COMPARISON, name: 'Regional Price Comparison', description: 'Cross-regional price disparities and arbitrage opportunities' }
          );
        }

        // Agricultural cooperative reports
        if (user.organizationId.includes('agric') || user.organizationId.includes('coop')) {
          availableReports.push(
            { type: ReportType.PRICE_DISCOVERY_SUMMARY, name: 'Price Discovery Summary', description: 'Current prices and market opportunities for members' },
            { type: ReportType.MARKET_OPPORTUNITY_ALERT, name: 'Market Opportunity Alert', description: 'Profit opportunities and arbitrage signals' },
            { type: ReportType.SEASONAL_TREND_ANALYSIS, name: 'Seasonal Trend Analysis', description: 'Historical seasonal patterns and forecasts' }
          );
        }

        res.json({
          success: true,
          data: {
            availableReports,
            supportedFormats: Object.values(ReportFormat),
            maxDateRange: '2 years',
            confidentialDataAccess: user.organizationId.includes('bog') || user.organizationId.includes('mof')
          }
        });

      } catch (error) {
        console.error('Error fetching report types:', error);
        res.status(500).json({
          error: 'Internal Server Error',
          message: 'Failed to fetch available report types'
        });
      }
    });

  // =============================================
  // SAVED VIEWS & BOOKMARKED QUERIES ENDPOINTS
  // Jobs-to-be-Done: Enable rapid access to frequently used dashboard configurations
  // =============================================

  // Get saved views for user
  app.get('/enterprise/api/saved-views',
    authenticateEnterpriseUser,
    requirePermission('dashboard_access'),
    async (req: Request, res: Response) => {
      try {
        const user = req.enterpriseUser!;
        const { type, tags, includeShared } = req.query;

        const filters = {
          type: type as SavedViewType,
          tags: tags ? (tags as string).split(',') : undefined,
          includeShared: includeShared === 'true'
        };

        const savedViews = await savedViewsService.getSavedViews(
          user.id,
          user.organizationId,
          filters
        );

        res.json({
          success: true,
          data: {
            views: savedViews,
            count: savedViews.length
          }
        });

      } catch (error) {
        console.error('Error fetching saved views:', error);
        res.status(500).json({
          error: 'Internal Server Error',
          message: 'Failed to fetch saved views'
        });
      }
    });

  // Get specific saved view
  app.get('/enterprise/api/saved-views/:viewId',
    authenticateEnterpriseUser,
    requirePermission('dashboard_access'),
    async (req: Request, res: Response) => {
      try {
        const user = req.enterpriseUser!;
        const { viewId } = req.params;

        const savedView = await savedViewsService.getSavedView(
          viewId,
          user.id,
          user.organizationId
        );

        if (!savedView) {
          return res.status(404).json({
            error: 'Not Found',
            message: 'Saved view not found or access denied'
          });
        }

        res.json({
          success: true,
          data: savedView
        });

      } catch (error) {
        console.error('Error fetching saved view:', error);
        res.status(500).json({
          error: 'Internal Server Error',
          message: error instanceof Error ? error.message : 'Failed to fetch saved view'
        });
      }
    });

  // Create new saved view
  app.post('/enterprise/api/saved-views',
    authenticateEnterpriseUser,
    rateLimitEnterprise(60), // 60 saves per hour
    requirePermission('dashboard_access'),
    async (req: Request, res: Response) => {
      try {
        const user = req.enterpriseUser!;
        const {
          name,
          description,
          type,
          filters,
          chartConfigurations,
          queryParameters,
          isShared,
          sharedWith,
          tags
        } = req.body;

        // Validate required fields
        if (!name || !type || !filters) {
          return res.status(400).json({
            error: 'Bad Request',
            message: 'name, type, and filters are required'
          });
        }

        // Validate view type
        if (!Object.values(SavedViewType).includes(type)) {
          return res.status(400).json({
            error: 'Bad Request',
            message: 'Invalid view type'
          });
        }

        const newView = await savedViewsService.createSavedView({
          userId: user.id,
          organizationId: user.organizationId,
          name,
          description,
          type,
          filters,
          chartConfigurations,
          queryParameters,
          isDefault: false,
          isShared: isShared || false,
          sharedWith,
          tags
        });

        res.status(201).json({
          success: true,
          data: newView
        });

      } catch (error) {
        console.error('Error creating saved view:', error);
        res.status(500).json({
          error: 'Internal Server Error',
          message: 'Failed to create saved view'
        });
      }
    });

  // Update saved view
  app.put('/enterprise/api/saved-views/:viewId',
    authenticateEnterpriseUser,
    requirePermission('dashboard_access'),
    async (req: Request, res: Response) => {
      try {
        const user = req.enterpriseUser!;
        const { viewId } = req.params;
        const updates = req.body;

        // Remove fields that shouldn't be updated directly
        delete updates.id;
        delete updates.userId;
        delete updates.createdAt;
        delete updates.usageCount;
        delete updates.lastUsed;

        const updatedView = await savedViewsService.updateSavedView(
          viewId,
          user.id,
          user.organizationId,
          updates
        );

        res.json({
          success: true,
          data: updatedView
        });

      } catch (error) {
        console.error('Error updating saved view:', error);
        res.status(500).json({
          error: 'Internal Server Error',
          message: error instanceof Error ? error.message : 'Failed to update saved view'
        });
      }
    });

  // Delete saved view
  app.delete('/enterprise/api/saved-views/:viewId',
    authenticateEnterpriseUser,
    requirePermission('dashboard_access'),
    async (req: Request, res: Response) => {
      try {
        const user = req.enterpriseUser!;
        const { viewId } = req.params;

        const deleted = await savedViewsService.deleteSavedView(
          viewId,
          user.id,
          user.organizationId
        );

        if (!deleted) {
          return res.status(404).json({
            error: 'Not Found',
            message: 'Saved view not found or cannot be deleted'
          });
        }

        res.json({
          success: true,
          message: 'Saved view deleted successfully'
        });

      } catch (error) {
        console.error('Error deleting saved view:', error);
        res.status(500).json({
          error: 'Internal Server Error',
          message: error instanceof Error ? error.message : 'Failed to delete saved view'
        });
      }
    });

  // Get quick access bookmarks
  app.get('/enterprise/api/bookmarks',
    authenticateEnterpriseUser,
    requirePermission('dashboard_access'),
    async (req: Request, res: Response) => {
      try {
        const user = req.enterpriseUser!;

        const bookmarks = await savedViewsService.getBookmarks(
          user.id,
          user.organizationId
        );

        res.json({
          success: true,
          data: {
            bookmarks,
            count: bookmarks.length
          }
        });

      } catch (error) {
        console.error('Error fetching bookmarks:', error);
        res.status(500).json({
          error: 'Internal Server Error',
          message: 'Failed to fetch bookmarks'
        });
      }
    });

  // Create bookmark
  app.post('/enterprise/api/bookmarks',
    authenticateEnterpriseUser,
    requirePermission('dashboard_access'),
    async (req: Request, res: Response) => {
      try {
        const user = req.enterpriseUser!;
        const { savedViewId, displayName, iconType } = req.body;

        if (!savedViewId || !displayName) {
          return res.status(400).json({
            error: 'Bad Request',
            message: 'savedViewId and displayName are required'
          });
        }

        const bookmark = await savedViewsService.createBookmark(
          savedViewId,
          user.id,
          user.organizationId,
          displayName,
          iconType
        );

        res.status(201).json({
          success: true,
          data: bookmark
        });

      } catch (error) {
        console.error('Error creating bookmark:', error);
        res.status(500).json({
          error: 'Internal Server Error',
          message: error instanceof Error ? error.message : 'Failed to create bookmark'
        });
      }
    });

  // Get view analytics (for organization admins)
  app.get('/enterprise/api/analytics/saved-views',
    authenticateEnterpriseUser,
    requirePermission('admin_analytics'),
    async (req: Request, res: Response) => {
      try {
        const user = req.enterpriseUser!;

        const analytics = await savedViewsService.getViewAnalytics(user.organizationId);

        res.json({
          success: true,
          data: analytics
        });

      } catch (error) {
        console.error('Error fetching view analytics:', error);
        res.status(500).json({
          error: 'Internal Server Error',
          message: 'Failed to fetch view analytics'
        });
      }
    });

  // =============================================
  // REGIONAL PRICE DISCOVERY FOR AGRICULTURAL COOPERATIVES
  // Jobs-to-be-Done: Enable cooperative leaders to find profitable market opportunities for members
  // =============================================

  // Get available cooperatives (for system admin and cross-coop analysis)
  app.get('/enterprise/api/cooperatives',
    authenticateEnterpriseUser,
    requirePermission('coop_access'),
    async (req: Request, res: Response) => {
      try {
        const cooperatives = await priceDiscoveryService.getAvailableCooperatives();

        res.json({
          success: true,
          data: {
            cooperatives,
            count: cooperatives.length
          }
        });

      } catch (error) {
        console.error('Error fetching cooperatives:', error);
        res.status(500).json({
          error: 'Internal Server Error',
          message: 'Failed to fetch cooperatives'
        });
      }
    });

  // Get specific cooperative profile
  app.get('/enterprise/api/cooperatives/:cooperativeId',
    authenticateEnterpriseUser,
    requirePermission('coop_access'),
    async (req: Request, res: Response) => {
      try {
        const { cooperativeId } = req.params;

        const cooperative = await priceDiscoveryService.getCooperativeProfile(cooperativeId);

        if (!cooperative) {
          return res.status(404).json({
            error: 'Not Found',
            message: 'Cooperative not found'
          });
        }

        res.json({
          success: true,
          data: cooperative
        });

      } catch (error) {
        console.error('Error fetching cooperative:', error);
        res.status(500).json({
          error: 'Internal Server Error',
          message: 'Failed to fetch cooperative profile'
        });
      }
    });

  // Get regional price comparison for cooperative products
  app.get('/enterprise/api/cooperatives/:cooperativeId/price-analysis/:productName',
    authenticateEnterpriseUser,
    requirePermission('price_discovery'),
    async (req: Request, res: Response) => {
      try {
        const user = req.enterpriseUser!;
        const { cooperativeId, productName } = req.params;

        const analysis = await priceDiscoveryService.getRegionalPriceComparison(
          cooperativeId,
          productName,
          user.id,
          user.organizationId
        );

        res.json({
          success: true,
          data: analysis,
          metadata: {
            cooperativeId,
            productName,
            analysisTimestamp: new Date().toISOString(),
            dataSource: 'empawa_price_discovery_engine'
          }
        });

      } catch (error) {
        console.error('Error performing price analysis:', error);
        const statusCode = error instanceof Error && error.message.includes('not found') ? 404 : 500;
        res.status(statusCode).json({
          error: statusCode === 404 ? 'Not Found' : 'Internal Server Error',
          message: error instanceof Error ? error.message : 'Failed to perform price analysis'
        });
      }
    });

  // Get arbitrage opportunities for cooperative
  app.get('/enterprise/api/cooperatives/:cooperativeId/arbitrage-opportunities',
    authenticateEnterpriseUser,
    requirePermission('price_discovery'),
    async (req: Request, res: Response) => {
      try {
        const user = req.enterpriseUser!;
        const { cooperativeId } = req.params;
        const {
          product,
          minimumMargin,
          maxDistance,
          riskTolerance
        } = req.query;

        const filters = {
          product: product as string,
          minimumMargin: minimumMargin ? parseFloat(minimumMargin as string) : undefined,
          maxDistance: maxDistance ? parseInt(maxDistance as string) : undefined,
          riskTolerance: riskTolerance as 'low' | 'medium' | 'high'
        };

        const opportunities = await priceDiscoveryService.getArbitrageOpportunities(
          cooperativeId,
          user.id,
          user.organizationId,
          filters
        );

        res.json({
          success: true,
          data: {
            opportunities,
            count: opportunities.length,
            totalProfitPotential: opportunities.reduce((sum, opp) => sum + opp.totalProfitPotential, 0),
            averageMargin: opportunities.length > 0 
              ? opportunities.reduce((sum, opp) => sum + opp.marginPercent, 0) / opportunities.length 
              : 0
          },
          metadata: {
            cooperativeId,
            filtersApplied: Object.keys(filters).filter(key => filters[key as keyof typeof filters] !== undefined),
            analysisTimestamp: new Date().toISOString(),
            validityWindow: '48 hours'
          }
        });

      } catch (error) {
        console.error('Error fetching arbitrage opportunities:', error);
        const statusCode = error instanceof Error && error.message.includes('not found') ? 404 : 500;
        res.status(statusCode).json({
          error: statusCode === 404 ? 'Not Found' : 'Internal Server Error',
          message: error instanceof Error ? error.message : 'Failed to fetch arbitrage opportunities'
        });
      }
    });

  // Create price alert for cooperative
  app.post('/enterprise/api/cooperatives/:cooperativeId/price-alerts',
    authenticateEnterpriseUser,
    rateLimitEnterprise(20), // 20 alerts per hour
    requirePermission('price_discovery'),
    async (req: Request, res: Response) => {
      try {
        const user = req.enterpriseUser!;
        const { cooperativeId } = req.params;
        const {
          productName,
          alertType,
          targetPrice,
          minimumMargin,
          maximumDistance
        } = req.body;

        // Validate required fields
        if (!productName || !alertType) {
          return res.status(400).json({
            error: 'Bad Request',
            message: 'productName and alertType are required'
          });
        }

        const alertConfig = {
          alertType,
          targetPrice: targetPrice ? parseFloat(targetPrice) : undefined,
          minimumMargin: minimumMargin ? parseFloat(minimumMargin) : undefined,
          maximumDistance: maximumDistance ? parseInt(maximumDistance) : undefined
        };

        const alert = await priceDiscoveryService.createPriceAlert(
          cooperativeId,
          productName,
          alertConfig,
          user.id,
          user.organizationId
        );

        res.status(201).json({
          success: true,
          data: alert,
          message: 'Price alert created successfully'
        });

      } catch (error) {
        console.error('Error creating price alert:', error);
        const statusCode = error instanceof Error && error.message.includes('not found') ? 404 : 500;
        res.status(statusCode).json({
          error: statusCode === 404 ? 'Not Found' : 'Internal Server Error',
          message: error instanceof Error ? error.message : 'Failed to create price alert'
        });
      }
    });

  // Get active price alerts for cooperative
  app.get('/enterprise/api/cooperatives/:cooperativeId/price-alerts',
    authenticateEnterpriseUser,
    requirePermission('price_discovery'),
    async (req: Request, res: Response) => {
      try {
        const { cooperativeId } = req.params;

        const alerts = await priceDiscoveryService.getActiveAlerts(cooperativeId);

        res.json({
          success: true,
          data: {
            alerts,
            count: alerts.length,
            activeCount: alerts.filter(alert => 
              new Date(alert.triggeredAt).getTime() > Date.now() - 24 * 60 * 60 * 1000
            ).length
          }
        });

      } catch (error) {
        console.error('Error fetching price alerts:', error);
        res.status(500).json({
          error: 'Internal Server Error',
          message: 'Failed to fetch price alerts'
        });
      }
    });

  // Bulk price discovery for multiple products (for cooperative dashboard)
  app.post('/enterprise/api/cooperatives/:cooperativeId/bulk-price-discovery',
    authenticateEnterpriseUser,
    rateLimitEnterprise(10), // 10 bulk queries per hour
    requirePermission('price_discovery'),
    async (req: Request, res: Response) => {
      try {
        const user = req.enterpriseUser!;
        const { cooperativeId } = req.params;
        const { products } = req.body;

        if (!Array.isArray(products) || products.length === 0) {
          return res.status(400).json({
            error: 'Bad Request',
            message: 'products array is required and must not be empty'
          });
        }

        if (products.length > 10) {
          return res.status(400).json({
            error: 'Bad Request',
            message: 'Maximum 10 products allowed per bulk query'
          });
        }

        const results = await Promise.allSettled(
          products.map(async (productName: string) => {
            try {
              const analysis = await priceDiscoveryService.getRegionalPriceComparison(
                cooperativeId,
                productName,
                user.id,
                user.organizationId
              );
              return { productName, analysis, success: true };
            } catch (error) {
              return {
                productName,
                error: error instanceof Error ? error.message : 'Unknown error',
                success: false
              };
            }
          })
        );

        const successful = results
          .filter(result => result.status === 'fulfilled')
          .map(result => (result as PromiseFulfilledResult<any>).value)
          .filter(result => result.success);

        const failed = results
          .filter(result => result.status === 'fulfilled')
          .map(result => (result as PromiseFulfilledResult<any>).value)
          .filter(result => !result.success);

        res.json({
          success: true,
          data: {
            results: successful.map(r => ({ 
              product: r.productName, 
              ...r.analysis 
            })),
            summary: {
              totalRequested: products.length,
              successful: successful.length,
              failed: failed.length
            }
          },
          errors: failed.length > 0 ? failed : undefined
        });

      } catch (error) {
        console.error('Error in bulk price discovery:', error);
        res.status(500).json({
          error: 'Internal Server Error',
          message: 'Failed to perform bulk price discovery'
        });
      }
    });

  // =============================================
  // FATIMA AI PRICE INTELLIGENCE EXPERT
  // Jobs-to-be-Done: AI-powered price analysis for enterprise decision-making
  // Constraint: STRICTLY limited to price/market intelligence queries only
  // =============================================

  // Submit price intelligence query to Fatima AI
  app.post('/enterprise/api/fatima/intelligence',
    authenticateEnterpriseUser,
    rateLimitEnterprise(30), // 30 AI queries per hour
    requirePermission('ai_intelligence'),
    async (req: Request, res: Response) => {
      try {
        const user = req.enterpriseUser!;
        const {
          question,
          context
        } = req.body;

        // Validate required fields
        if (!question || typeof question !== 'string' || question.trim().length === 0) {
          return res.status(400).json({
            error: 'Bad Request',
            message: 'question is required and must be a non-empty string'
          });
        }

        if (question.length > 500) {
          return res.status(400).json({
            error: 'Bad Request',
            message: 'Question must be 500 characters or less'
          });
        }

        const intelligenceQuery = await fatimaIntelligenceService.processIntelligenceQuery(
          question,
          user.id,
          user.organizationId,
          context
        );

        res.status(201).json({
          success: true,
          data: intelligenceQuery,
          metadata: {
            organizationId: user.organizationId,
            queryId: intelligenceQuery.id,
            category: intelligenceQuery.queryCategory,
            processingTime: intelligenceQuery.responseTime
          }
        });

      } catch (error) {
        console.error('Error processing Fatima intelligence query:', error);
        
        if (error instanceof Error && error.message.includes('must be related to price intelligence')) {
          return res.status(400).json({
            error: 'Invalid Query',
            message: 'Fatima AI is specialized in price intelligence, market analysis, and agricultural economics. Please ask questions related to these topics.',
            supportedTopics: [
              'Price analysis and trends',
              'Market volatility and forecasting', 
              'Food security assessments',
              'Regional price comparisons',
              'Trading and arbitrage opportunities',
              'Agricultural market intelligence'
            ]
          });
        }
        
        res.status(500).json({
          error: 'Internal Server Error',
          message: 'Failed to process intelligence query'
        });
      }
    });

  // Get recent intelligence queries (for dashboard and analytics)
  app.get('/enterprise/api/fatima/queries',
    authenticateEnterpriseUser,
    requirePermission('ai_intelligence'),
    async (req: Request, res: Response) => {
      try {
        const user = req.enterpriseUser!;
        const { limit } = req.query;

        const queryLimit = limit ? parseInt(limit as string) : 50;
        if (queryLimit > 100) {
          return res.status(400).json({
            error: 'Bad Request',
            message: 'Maximum limit is 100 queries'
          });
        }

        const queries = await fatimaIntelligenceService.getRecentQueries(
          user.organizationId,
          queryLimit
        );

        // Calculate analytics
        const analytics = {
          totalQueries: queries.length,
          averageConfidence: queries.length > 0 
            ? queries.reduce((sum, q) => sum + q.confidence, 0) / queries.length 
            : 0,
          averageResponseTime: queries.length > 0
            ? queries.reduce((sum, q) => sum + q.responseTime, 0) / queries.length
            : 0,
          categoryDistribution: queries.reduce((acc, query) => {
            acc[query.queryCategory] = (acc[query.queryCategory] || 0) + 1;
            return acc;
          }, {} as Record<string, number>)
        };

        res.json({
          success: true,
          data: {
            queries,
            analytics
          },
          metadata: {
            organizationId: user.organizationId,
            queriesReturned: queries.length,
            timeRange: queries.length > 0 ? {
              oldest: queries[queries.length - 1]?.createdAt,
              newest: queries[0]?.createdAt
            } : null
          }
        });

      } catch (error) {
        console.error('Error fetching Fatima queries:', error);
        res.status(500).json({
          error: 'Internal Server Error',
          message: 'Failed to fetch intelligence queries'
        });
      }
    });

  // Get specific intelligence query by ID
  app.get('/enterprise/api/fatima/queries/:queryId',
    authenticateEnterpriseUser,
    requirePermission('ai_intelligence'),
    async (req: Request, res: Response) => {
      try {
        const user = req.enterpriseUser!;
        const { queryId } = req.params;

        const queries = await fatimaIntelligenceService.getRecentQueries(
          user.organizationId,
          1000 // Get larger set to search
        );

        const query = queries.find(q => q.id === queryId);

        if (!query) {
          return res.status(404).json({
            error: 'Not Found',
            message: 'Intelligence query not found or access denied'
          });
        }

        res.json({
          success: true,
          data: query
        });

      } catch (error) {
        console.error('Error fetching specific intelligence query:', error);
        res.status(500).json({
          error: 'Internal Server Error',
          message: 'Failed to fetch intelligence query'
        });
      }
    });

  // Generate intelligence insights based on query patterns
  app.get('/enterprise/api/fatima/insights',
    authenticateEnterpriseUser,
    requirePermission('ai_intelligence'),
    async (req: Request, res: Response) => {
      try {
        const user = req.enterpriseUser!;

        const insights = await fatimaIntelligenceService.generateIntelligenceInsights(
          user.organizationId
        );

        res.json({
          success: true,
          data: {
            insights,
            generatedAt: new Date().toISOString(),
            organizationId: user.organizationId
          },
          metadata: {
            totalInsights: insights.length,
            actionableInsights: insights.filter(i => i.actionable).length,
            highUrgencyInsights: insights.filter(i => i.urgencyLevel === 'urgent').length
          }
        });

      } catch (error) {
        console.error('Error generating intelligence insights:', error);
        res.status(500).json({
          error: 'Internal Server Error',
          message: 'Failed to generate intelligence insights'
        });
      }
    });

  // Batch intelligence processing for dashboard widgets
  app.post('/enterprise/api/fatima/batch-intelligence',
    authenticateEnterpriseUser,
    rateLimitEnterprise(5), // 5 batch queries per hour
    requirePermission('ai_intelligence'),
    async (req: Request, res: Response) => {
      try {
        const user = req.enterpriseUser!;
        const { questions } = req.body;

        if (!Array.isArray(questions) || questions.length === 0) {
          return res.status(400).json({
            error: 'Bad Request',
            message: 'questions array is required and must not be empty'
          });
        }

        if (questions.length > 5) {
          return res.status(400).json({
            error: 'Bad Request',
            message: 'Maximum 5 questions allowed per batch request'
          });
        }

        // Validate each question
        const invalidQuestions = questions.filter((q, index) => 
          !q || typeof q !== 'string' || q.trim().length === 0 || q.length > 200
        );

        if (invalidQuestions.length > 0) {
          return res.status(400).json({
            error: 'Bad Request',
            message: 'All questions must be non-empty strings with maximum 200 characters'
          });
        }

        const results = await Promise.allSettled(
          questions.map(async (question: string) => {
            try {
              const result = await fatimaIntelligenceService.processIntelligenceQuery(
                question,
                user.id,
                user.organizationId
              );
              return { question, result, success: true };
            } catch (error) {
              return {
                question,
                error: error instanceof Error ? error.message : 'Unknown error',
                success: false
              };
            }
          })
        );

        const successful = results
          .filter(result => result.status === 'fulfilled')
          .map(result => (result as PromiseFulfilledResult<any>).value)
          .filter(result => result.success);

        const failed = results
          .filter(result => result.status === 'fulfilled')
          .map(result => (result as PromiseFulfilledResult<any>).value)
          .filter(result => !result.success);

        res.json({
          success: true,
          data: {
            results: successful,
            summary: {
              totalRequested: questions.length,
              successful: successful.length,
              failed: failed.length,
              averageConfidence: successful.length > 0 
                ? successful.reduce((sum, r) => sum + r.result.confidence, 0) / successful.length
                : 0
            }
          },
          errors: failed.length > 0 ? failed : undefined
        });

      } catch (error) {
        console.error('Error processing batch intelligence queries:', error);
        res.status(500).json({
          error: 'Internal Server Error',
          message: 'Failed to process batch intelligence queries'
        });
      }
    });

  // Get AI intelligence usage analytics (for organization admins)
  app.get('/enterprise/api/analytics/fatima-usage',
    authenticateEnterpriseUser,
    requirePermission('admin_analytics'),
    async (req: Request, res: Response) => {
      try {
        const user = req.enterpriseUser!;
        const { timeRange } = req.query;

        const queries = await fatimaIntelligenceService.getRecentQueries(
          user.organizationId,
          500 // Large set for analytics
        );

        // Filter by time range if provided
        let filteredQueries = queries;
        if (timeRange) {
          const days = parseInt(timeRange as string) || 30;
          const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
          filteredQueries = queries.filter(q => new Date(q.createdAt) > cutoff);
        }

        const analytics = {
          usage: {
            totalQueries: filteredQueries.length,
            uniqueUsers: new Set(filteredQueries.map(q => q.userId)).size,
            averageQueriesPerUser: filteredQueries.length > 0 
              ? filteredQueries.length / new Set(filteredQueries.map(q => q.userId)).size 
              : 0
          },
          performance: {
            averageConfidence: filteredQueries.length > 0 
              ? filteredQueries.reduce((sum, q) => sum + q.confidence, 0) / filteredQueries.length 
              : 0,
            averageResponseTime: filteredQueries.length > 0
              ? filteredQueries.reduce((sum, q) => sum + q.responseTime, 0) / filteredQueries.length
              : 0,
            highConfidenceQueries: filteredQueries.filter(q => q.confidence >= 80).length
          },
          categories: filteredQueries.reduce((acc, query) => {
            acc[query.queryCategory] = (acc[query.queryCategory] || 0) + 1;
            return acc;
          }, {} as Record<string, number>),
          trends: {
            dailyUsage: this.calculateDailyUsage(filteredQueries),
            topUsers: this.calculateTopUsers(filteredQueries),
            popularTopics: this.extractPopularTopics(filteredQueries)
          }
        };

        res.json({
          success: true,
          data: analytics,
          metadata: {
            organizationId: user.organizationId,
            timeRange: timeRange || '30 days',
            generatedAt: new Date().toISOString()
          }
        });

      } catch (error) {
        console.error('Error fetching Fatima usage analytics:', error);
        res.status(500).json({
          error: 'Internal Server Error',
          message: 'Failed to fetch AI usage analytics'
        });
      }
    });

  // =============================================
  // ENHANCED REFERENCE CODE ANALYTICS ENDPOINTS
  // =============================================

  // Reference code seller performance analytics
  app.get('/enterprise/api/references/analytics/seller-performance',
    authenticateApiKey,
    rateLimitEnterprise,
    requirePermission('analytics_access'),
    async (req: Request, res: Response) => {
      try {
        const { timeRange, region, productCategory } = req.query;
        
        const analytics = await referenceAnalytics.getSellerPerformanceAnalytics({
          timeRange: timeRange as string || '30d',
          region: region as string,
          productCategory: productCategory as string
        });

        // Convert to enterprise-safe aggregated data
        const enterpriseData = await enterpriseDataService.aggregateReferenceCodeData(
          analytics,
          req.apiClient?.id || 'unknown',
          'seller-performance-analytics'
        );

        res.json({
          success: true,
          data: enterpriseData,
          metadata: {
            timeRange: timeRange || '30d',
            aggregationLevel: 'enterprise',
            generatedAt: new Date().toISOString()
          }
        });

      } catch (error) {
        console.error('Error fetching seller performance analytics:', error);
        res.status(500).json({
          error: 'Internal Server Error',
          message: 'Failed to fetch seller performance analytics'
        });
      }
    });

  // AI matching insights for institutional clients
  app.get('/enterprise/api/references/ai-matching/insights',
    authenticateApiKey,
    rateLimitEnterprise,
    requirePermission('ai_insights'),
    async (req: Request, res: Response) => {
      try {
        const { timeRange, successThreshold } = req.query;
        
        const insights = await referenceAnalytics.getAIMatchingInsights({
          timeRange: timeRange as string || '7d',
          successThreshold: parseInt(successThreshold as string) || 75
        });

        const enterpriseInsights = await enterpriseDataService.aggregateAIMatchingData(
          insights,
          req.apiClient?.id || 'unknown',
          'ai-matching-intelligence'
        );

        res.json({
          success: true,
          data: enterpriseInsights,
          metadata: {
            timeRange: timeRange || '7d',
            aiModelVersion: '2.1.4',
            confidenceThreshold: successThreshold || 75,
            generatedAt: new Date().toISOString()
          }
        });

      } catch (error) {
        console.error('Error fetching AI matching insights:', error);
        res.status(500).json({
          error: 'Internal Server Error',
          message: 'Failed to fetch AI matching insights'
        });
      }
    });

  // Reference transaction analytics for financial institutions
  app.get('/enterprise/api/references/transaction-analytics',
    authenticateApiKey,
    rateLimitEnterprise,
    requireFinancialDataAccess,
    async (req: Request, res: Response) => {
      try {
        const { timeRange, aggregationLevel, includeCredit } = req.query;
        
        const analytics = await referenceAnalytics.getTransactionAnalytics({
          timeRange: timeRange as string || '30d',
          aggregationLevel: aggregationLevel as string || 'daily',
          includeCredit: includeCredit === 'true'
        });

        // High-security aggregation for financial data
        const financialInsights = await enterpriseDataService.aggregateFinancialTransactionData(
          analytics,
          req.apiClient?.id || 'unknown',
          'financial-transaction-intelligence'
        );

        res.json({
          success: true,
          data: financialInsights,
          metadata: {
            timeRange: timeRange || '30d',
            aggregationLevel: aggregationLevel || 'daily',
            includeCreditData: includeCredit === 'true',
            securityLevel: 'financial-grade',
            generatedAt: new Date().toISOString()
          }
        });

      } catch (error) {
        console.error('Error fetching transaction analytics:', error);
        res.status(500).json({
          error: 'Internal Server Error',
          message: 'Failed to fetch transaction analytics'
        });
      }
    });

  // Credit impact analysis (Beta feature)
  app.get('/enterprise/api/references/credit-impact-analysis',
    authenticateApiKey,
    rateLimitEnterprise,
    requireFinancialDataAccess,
    requirePermission('beta_features'),
    async (req: Request, res: Response) => {
      try {
        const { cohortSize, timeHorizon, riskSegments } = req.query;
        
        const analysis = await referenceAnalytics.getCreditImpactAnalysis({
          cohortSize: parseInt(cohortSize as string) || 1000,
          timeHorizon: timeHorizon as string || '90d',
          riskSegments: riskSegments as string || 'all'
        });

        const creditIntelligence = await enterpriseDataService.aggregateCreditImpactData(
          analysis,
          req.apiClient?.id || 'unknown',
          'credit-impact-intelligence'
        );

        res.json({
          success: true,
          data: creditIntelligence,
          metadata: {
            cohortSize: cohortSize || 1000,
            timeHorizon: timeHorizon || '90d',
            riskSegmentation: riskSegments || 'all',
            analysisType: 'behavioral-credit-scoring',
            betaFeature: true,
            generatedAt: new Date().toISOString()
          }
        });

      } catch (error) {
        console.error('Error fetching credit impact analysis:', error);
        res.status(500).json({
          error: 'Internal Server Error',
          message: 'Failed to fetch credit impact analysis'
        });
      }
    });

  console.log('🏢 Enterprise Intelligence Platform routes registered');
  console.log('🔐 Enterprise authentication and authorization enabled');
  console.log('📊 Market intelligence APIs available');
  console.log('🏦 Financial data APIs protected with high security');
  console.log('📊 Advanced Analytics Engine enabled');
  console.log('📈 Custom report generation available');
  console.log('🚨 Automated insights and alerts active');
  console.log('📝 Comprehensive audit logging active');
  console.log('🔗 Enhanced Reference Code Analytics APIs active');
}