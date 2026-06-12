/**
 * ANALYTICS & REPORTING ADMIN CONSOLE API ROUTES
 * 
 * Comprehensive administrative control over analytics dashboards, business intelligence,
 * and reporting infrastructure. Integrates with existing: GhanaPriceAnalyticsAPI,
 * IngestionMonitoringService, EnterpriseDataService, ReportExportService
 */

import type { Express, Request, Response } from 'express';
import { z } from 'zod';
import crypto from 'crypto';

// Import existing services
import { GhanaPriceAnalyticsAPI } from './priceIntelligence/analyticsApi';
import { ingestionMonitoringService as IngestionMonitoringService } from './priceIntelligence/ingestionMonitoring';
import { enterpriseDataService } from './enterprise/dataService';
import { ReportExportService } from './enterprise/reportExportService';
import { EntitlementMiddleware } from '../shared/middleware/EntitlementMiddleware';
import { storage } from './storage';

// Import schema types
import {
  // Analytics & Reporting Admin Tables
  insertAnalyticsReportingAdminSettingsSchema,
  insertBusinessIntelligenceDashboardsSchema,
  insertReportSchedulingConfigurationSchema,
  insertDataVisualizationGovernanceSchema,
  insertKpiMonitoringConfigurationSchema,
  insertAnalyticsReportingAuditLogsSchema,
  
  // Types
  type AnalyticsReportingAdminSettings,
  type BusinessIntelligenceDashboards,
  type ReportSchedulingConfiguration,
  type DataVisualizationGovernance,
  type KpiMonitoringConfiguration,
  type AnalyticsReportingAuditLogs,
  
  type InsertAnalyticsReportingAdminSettings,
  type InsertBusinessIntelligenceDashboards,
  type InsertReportSchedulingConfiguration,
  type InsertDataVisualizationGovernance,
  type InsertKpiMonitoringConfiguration,
  type InsertAnalyticsReportingAuditLogs
} from '@shared/schema';

// Initialize services
const analyticsAPI = new GhanaPriceAnalyticsAPI(storage);
const ingestionMonitoring = IngestionMonitoringService; // Use the singleton instance
const reportExportService = new ReportExportService(storage);

// ===================================================================================
// ANALYTICS & REPORTING ADMIN API CAPABILITIES
// Define required capabilities for admin route protection
// ===================================================================================

const ANALYTICS_ADMIN_CAPABILITIES = {
  // Dashboard Administration
  'analytics:dashboard:read': 'View analytics dashboards and configurations',
  'analytics:dashboard:write': 'Create and modify analytics dashboards',
  'analytics:dashboard:delete': 'Delete analytics dashboards',
  'analytics:dashboard:publish': 'Publish dashboards to users',
  
  // Business Intelligence Management
  'analytics:bi:read': 'View business intelligence reports and configurations',
  'analytics:bi:write': 'Create and modify BI reports and schedules',
  'analytics:bi:execute': 'Execute and generate business intelligence reports',
  'analytics:bi:export': 'Export business intelligence data',
  
  // KPI Monitoring Administration
  'analytics:kpi:read': 'View KPI monitoring configurations and metrics',
  'analytics:kpi:write': 'Configure KPI monitoring and alerting',
  'analytics:kpi:alerts': 'Manage KPI alerts and notifications',
  
  // Data Visualization Governance
  'analytics:visualization:read': 'View visualization governance settings',
  'analytics:visualization:write': 'Configure visualization standards and policies',
  'analytics:visualization:approve': 'Approve visualization configurations',
  
  // Report Export Governance
  'analytics:export:read': 'View export configurations and policies',
  'analytics:export:write': 'Configure export formats and delivery methods',
  'analytics:export:execute': 'Execute export operations',
  
  // System Performance Administration
  'analytics:performance:read': 'View system performance metrics and monitoring',
  'analytics:performance:write': 'Configure performance monitoring and thresholds',
  'analytics:performance:alerts': 'Manage performance alerts and escalation',
  
  // Audit and Compliance
  'analytics:audit:read': 'View analytics audit logs and compliance reports',
  'analytics:audit:export': 'Export audit logs and compliance data'
};

// Helper function to log admin actions
async function logAdminAction(
  req: Request,
  action: string,
  resourceType: string,
  resourceId?: string,
  details?: any
) {
  try {
    const auditLog: InsertAnalyticsReportingAuditLogs = {
      adminUserId: (req as any).userId?.toString() || 'unknown',
      adminUserEmail: (req as any).userEmail || '',
      adminRole: (req as any).userRole || '',
      adminName: (req as any).userName || '',
      organizationId: (req as any).organizationId || '',
      tenantId: (req as any).tenantId || '',
      action: action as any,
      resourceType: resourceType,
      resourceId: resourceId || '',
      resourceName: details?.resourceName || '',
      analyticsDomain: details?.domain || 'general',
      affectedSystems: details?.affectedSystems || [],
      impactAssessment: details?.impact || 'low',
      beforeState: details?.beforeState || null,
      afterState: details?.afterState || null,
      changeDescription: details?.description || '',
      businessJustification: details?.justification || '',
      performanceImpact: details?.performanceImpact || false,
      affectedDashboards: details?.affectedDashboards || [],
      affectedReports: details?.affectedReports || [],
      ipAddress: req.ip || '',
      userAgent: req.get('User-Agent') || '',
      sessionId: (req as any).sessionId || '',
      apiEndpoint: req.path,
      requestMethod: req.method,
      requestPayload: req.body,
      operationSuccess: true,
      metadata: details?.metadata || {}
    };

    await storage.createAnalyticsReportingAuditLog(auditLog);
  } catch (error) {
    console.error('Failed to log analytics admin action:', error);
  }
}

// ===================================================================================
// ANALYTICS DASHBOARD ADMINISTRATION ROUTES
// ===================================================================================

/**
 * GET /api/admin/analytics/dashboards
 * Retrieve all analytics dashboard configurations
 */
async function getAnalyticsDashboards(req: Request, res: Response) {
  try {
    const { organizationId, tenantId, dashboardType, isPublished } = req.query;
    
    const dashboards = await storage.getBusinessIntelligenceDashboards({
      organizationId: organizationId as string,
      tenantId: tenantId as string,
      dashboardType: dashboardType as any,
      isPublished: isPublished === 'true' ? true : undefined
    });
    
    await logAdminAction(req, 'dashboard_read', 'dashboard_list', undefined, {
      domain: 'dashboard_administration',
      description: 'Retrieved analytics dashboards list'
    });
    
    res.json({
      success: true,
      data: dashboards,
      count: dashboards.length
    });
  } catch (error) {
    console.error('Error retrieving analytics dashboards:', error);
    res.status(500).json({
      error: 'Failed to retrieve analytics dashboards',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

/**
 * POST /api/admin/analytics/dashboards
 * Create new analytics dashboard configuration
 */
async function createAnalyticsDashboard(req: Request, res: Response) {
  try {
    const dashboardData = insertBusinessIntelligenceDashboardsSchema.parse({
      ...req.body,
      createdBy: (req as any).userId?.toString() || 'admin'
    });
    
    const dashboard = await storage.createBusinessIntelligenceDashboard(dashboardData);
    
    await logAdminAction(req, 'dashboard_created', 'dashboard', dashboard.id, {
      domain: 'dashboard_administration',
      description: `Created analytics dashboard: ${dashboard.dashboardName}`,
      afterState: dashboard,
      affectedSystems: ['analytics_dashboards', 'business_intelligence']
    });
    
    res.status(201).json({
      success: true,
      data: dashboard,
      message: 'Analytics dashboard created successfully'
    });
  } catch (error) {
    console.error('Error creating analytics dashboard:', error);
    res.status(400).json({
      error: 'Failed to create analytics dashboard',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

/**
 * PUT /api/admin/analytics/dashboards/:id
 * Update analytics dashboard configuration
 */
async function updateAnalyticsDashboard(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const existing = await storage.getBusinessIntelligenceDashboard(id);
    
    if (!existing) {
      return res.status(404).json({ error: 'Dashboard not found' });
    }
    
    const updateData = insertBusinessIntelligenceDashboardsSchema.partial().parse({
      ...req.body,
      updatedBy: (req as any).userId?.toString() || 'admin'
    });
    
    const updated = await storage.updateBusinessIntelligenceDashboard(id, updateData);
    
    await logAdminAction(req, 'dashboard_updated', 'dashboard', id, {
      domain: 'dashboard_administration',
      description: `Updated analytics dashboard: ${existing.dashboardName}`,
      beforeState: existing,
      afterState: updated,
      affectedSystems: ['analytics_dashboards', 'business_intelligence']
    });
    
    res.json({
      success: true,
      data: updated,
      message: 'Dashboard updated successfully'
    });
  } catch (error) {
    console.error('Error updating analytics dashboard:', error);
    res.status(400).json({
      error: 'Failed to update analytics dashboard',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

/**
 * DELETE /api/admin/analytics/dashboards/:id
 * Delete analytics dashboard
 */
async function deleteAnalyticsDashboard(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const existing = await storage.getBusinessIntelligenceDashboard(id);
    
    if (!existing) {
      return res.status(404).json({ error: 'Dashboard not found' });
    }
    
    await storage.deleteBusinessIntelligenceDashboard(id);
    
    await logAdminAction(req, 'dashboard_deleted', 'dashboard', id, {
      domain: 'dashboard_administration',
      description: `Deleted analytics dashboard: ${existing.dashboardName}`,
      beforeState: existing,
      affectedSystems: ['analytics_dashboards', 'business_intelligence'],
      impact: 'medium'
    });
    
    res.json({
      success: true,
      message: 'Dashboard deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting analytics dashboard:', error);
    res.status(500).json({
      error: 'Failed to delete analytics dashboard',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

// ===================================================================================
// KPI MONITORING ADMINISTRATION ROUTES
// ===================================================================================

/**
 * GET /api/admin/analytics/kpis
 * Retrieve all KPI monitoring configurations
 */
async function getKPIConfigurations(req: Request, res: Response) {
  try {
    const { organizationId, tenantId, kpiCategory, isActive } = req.query;
    
    const kpis = await storage.getKpiMonitoringConfigurations({
      organizationId: organizationId as string,
      tenantId: tenantId as string,
      kpiCategory: kpiCategory as any,
      isActive: isActive === 'true' ? true : undefined
    });
    
    await logAdminAction(req, 'kpi_read', 'kpi_list', undefined, {
      domain: 'kpi_monitoring',
      description: 'Retrieved KPI monitoring configurations'
    });
    
    res.json({
      success: true,
      data: kpis,
      count: kpis.length
    });
  } catch (error) {
    console.error('Error retrieving KPI configurations:', error);
    res.status(500).json({
      error: 'Failed to retrieve KPI configurations',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

/**
 * POST /api/admin/analytics/kpis
 * Create new KPI monitoring configuration
 */
async function createKPIConfiguration(req: Request, res: Response) {
  try {
    const kpiData = insertKpiMonitoringConfigurationSchema.parse({
      ...req.body,
      createdBy: (req as any).userId?.toString() || 'admin'
    });
    
    const kpi = await storage.createKpiMonitoringConfiguration(kpiData);
    
    await logAdminAction(req, 'kpi_created', 'kpi', kpi.id, {
      domain: 'kpi_monitoring',
      description: `Created KPI monitoring: ${kpi.kpiName}`,
      afterState: kpi,
      affectedSystems: ['kpi_monitoring', 'alerting_system']
    });
    
    res.status(201).json({
      success: true,
      data: kpi,
      message: 'KPI configuration created successfully'
    });
  } catch (error) {
    console.error('Error creating KPI configuration:', error);
    res.status(400).json({
      error: 'Failed to create KPI configuration',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

// ===================================================================================
// REPORT SCHEDULING ADMINISTRATION ROUTES
// ===================================================================================

/**
 * GET /api/admin/analytics/reports/schedules
 * Retrieve all report scheduling configurations
 */
async function getReportSchedules(req: Request, res: Response) {
  try {
    const { organizationId, tenantId, scheduleFrequency, isActive } = req.query;
    
    const schedules = await storage.getReportSchedulingConfigurations({
      organizationId: organizationId as string,
      tenantId: tenantId as string,
      scheduleFrequency: scheduleFrequency as any,
      isActive: isActive === 'true' ? true : undefined
    });
    
    await logAdminAction(req, 'report_schedule_read', 'report_schedule_list', undefined, {
      domain: 'report_scheduling',
      description: 'Retrieved report scheduling configurations'
    });
    
    res.json({
      success: true,
      data: schedules,
      count: schedules.length
    });
  } catch (error) {
    console.error('Error retrieving report schedules:', error);
    res.status(500).json({
      error: 'Failed to retrieve report schedules',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

/**
 * POST /api/admin/analytics/reports/schedules
 * Create new report scheduling configuration
 */
async function createReportSchedule(req: Request, res: Response) {
  try {
    const scheduleData = insertReportSchedulingConfigurationSchema.parse({
      ...req.body,
      createdBy: (req as any).userId?.toString() || 'admin'
    });
    
    const schedule = await storage.createReportSchedulingConfiguration(scheduleData);
    
    await logAdminAction(req, 'report_scheduled', 'report_schedule', schedule.id, {
      domain: 'report_scheduling',
      description: `Created report schedule: ${schedule.reportName}`,
      afterState: schedule,
      affectedSystems: ['report_scheduling', 'export_service']
    });
    
    res.status(201).json({
      success: true,
      data: schedule,
      message: 'Report schedule created successfully'
    });
  } catch (error) {
    console.error('Error creating report schedule:', error);
    res.status(400).json({
      error: 'Failed to create report schedule',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

// ===================================================================================
// DATA VISUALIZATION GOVERNANCE ROUTES
// ===================================================================================

/**
 * GET /api/admin/analytics/visualizations
 * Retrieve visualization governance configurations
 */
async function getVisualizationGovernance(req: Request, res: Response) {
  try {
    const { organizationId, tenantId, visualizationType, isApproved } = req.query;
    
    const visualizations = await storage.getDataVisualizationGovernance({
      organizationId: organizationId as string,
      tenantId: tenantId as string,
      visualizationType: visualizationType as any,
      isApproved: isApproved === 'true' ? true : undefined
    });
    
    await logAdminAction(req, 'visualization_read', 'visualization_list', undefined, {
      domain: 'visualization_governance',
      description: 'Retrieved visualization governance configurations'
    });
    
    res.json({
      success: true,
      data: visualizations,
      count: visualizations.length
    });
  } catch (error) {
    console.error('Error retrieving visualization governance:', error);
    res.status(500).json({
      error: 'Failed to retrieve visualization governance',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

/**
 * POST /api/admin/analytics/visualizations
 * Create new visualization governance configuration
 */
async function createVisualizationGovernance(req: Request, res: Response) {
  try {
    const visualizationData = insertDataVisualizationGovernanceSchema.parse({
      ...req.body,
      createdBy: (req as any).userId?.toString() || 'admin'
    });
    
    const visualization = await storage.createDataVisualizationGovernance(visualizationData);
    
    await logAdminAction(req, 'visualization_created', 'visualization', visualization.id, {
      domain: 'visualization_governance',
      description: `Created visualization governance: ${visualization.visualizationName}`,
      afterState: visualization,
      affectedSystems: ['visualization_governance', 'chart_standards']
    });
    
    res.status(201).json({
      success: true,
      data: visualization,
      message: 'Visualization governance created successfully'
    });
  } catch (error) {
    console.error('Error creating visualization governance:', error);
    res.status(400).json({
      error: 'Failed to create visualization governance',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

// ===================================================================================
// ANALYTICS PERFORMANCE MONITORING ROUTES
// ===================================================================================

/**
 * GET /api/admin/analytics/performance/dashboard
 * Get comprehensive analytics performance dashboard data
 */
async function getAnalyticsPerformanceDashboard(req: Request, res: Response) {
  try {
    // Get system metrics from ingestion monitoring
    const systemMetrics = await ingestionMonitoring.getSystemMetrics();
    
    // Get analytics API performance metrics
    const apiMetrics = await analyticsAPI.getPerformanceMetrics();
    
    // Get report export service metrics
    const exportMetrics = await reportExportService.getMetrics();
    
    // Get overall system health
    const systemHealth = await ingestionMonitoring.getSystemHealth();
    
    await logAdminAction(req, 'performance_dashboard_read', 'performance_metrics', undefined, {
      domain: 'performance_monitoring',
      description: 'Retrieved analytics performance dashboard'
    });
    
    res.json({
      success: true,
      data: {
        systemMetrics,
        apiMetrics,
        exportMetrics,
        systemHealth,
        lastUpdated: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error retrieving analytics performance dashboard:', error);
    res.status(500).json({
      error: 'Failed to retrieve performance dashboard',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

/**
 * GET /api/admin/analytics/performance/alerts
 * Get current performance alerts and thresholds
 */
async function getPerformanceAlerts(req: Request, res: Response) {
  try {
    const alerts = await ingestionMonitoring.getCurrentAlerts();
    
    await logAdminAction(req, 'performance_alerts_read', 'performance_alerts', undefined, {
      domain: 'performance_monitoring',
      description: 'Retrieved performance alerts'
    });
    
    res.json({
      success: true,
      data: alerts,
      count: alerts.length
    });
  } catch (error) {
    console.error('Error retrieving performance alerts:', error);
    res.status(500).json({
      error: 'Failed to retrieve performance alerts',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

// ===================================================================================
// ANALYTICS ADMIN CONFIGURATION ROUTES
// ===================================================================================

/**
 * GET /api/admin/analytics/settings
 * Retrieve analytics admin settings
 */
async function getAnalyticsAdminSettings(req: Request, res: Response) {
  try {
    const { organizationId, tenantId, configType } = req.query;
    
    const settings = await storage.getAnalyticsReportingAdminSettings({
      organizationId: organizationId as string,
      tenantId: tenantId as string,
      configType: configType as any
    });
    
    await logAdminAction(req, 'config_read', 'admin_settings', undefined, {
      domain: 'admin_configuration',
      description: 'Retrieved analytics admin settings'
    });
    
    res.json({
      success: true,
      data: settings,
      count: settings.length
    });
  } catch (error) {
    console.error('Error retrieving analytics admin settings:', error);
    res.status(500).json({
      error: 'Failed to retrieve admin settings',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

/**
 * PUT /api/admin/analytics/settings/:configKey
 * Update analytics admin setting
 */
async function updateAnalyticsAdminSetting(req: Request, res: Response) {
  try {
    const { configKey } = req.params;
    const updateData = insertAnalyticsReportingAdminSettingsSchema.partial().parse({
      ...req.body,
      updatedBy: (req as any).userId?.toString() || 'admin'
    });
    
    const updated = await storage.updateAnalyticsReportingAdminSetting(configKey, updateData);
    
    await logAdminAction(req, 'config_changed', 'admin_setting', configKey, {
      domain: 'admin_configuration',
      description: `Updated analytics admin setting: ${configKey}`,
      afterState: updated,
      affectedSystems: ['admin_configuration']
    });
    
    res.json({
      success: true,
      data: updated,
      message: 'Admin setting updated successfully'
    });
  } catch (error) {
    console.error('Error updating analytics admin setting:', error);
    res.status(400).json({
      error: 'Failed to update admin setting',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

// ===================================================================================
// REGISTER ANALYTICS & REPORTING ADMIN ROUTES
// ===================================================================================

export function registerAnalyticsReportingAdminRoutes(app: Express): void {
  console.log('🔧 Registering Analytics & Reporting Admin Routes...');
  
  // Analytics Dashboard Administration Routes
  app.get('/api/admin/analytics/dashboards',
    EntitlementMiddleware.protect({ requiredCapability: 'analytics:dashboard:read' }),
    getAnalyticsDashboards
  );
  
  app.post('/api/admin/analytics/dashboards',
    EntitlementMiddleware.protect({ requiredCapability: 'analytics:dashboard:write' }),
    createAnalyticsDashboard
  );
  
  app.put('/api/admin/analytics/dashboards/:id',
    EntitlementMiddleware.protect({ requiredCapability: 'analytics:dashboard:write' }),
    updateAnalyticsDashboard
  );
  
  app.delete('/api/admin/analytics/dashboards/:id',
    EntitlementMiddleware.protect({ requiredCapability: 'analytics:dashboard:delete' }),
    deleteAnalyticsDashboard
  );
  
  // KPI Monitoring Administration Routes
  app.get('/api/admin/analytics/kpis',
    EntitlementMiddleware.protect({ requiredCapability: 'analytics:kpi:read' }),
    getKPIConfigurations
  );
  
  app.post('/api/admin/analytics/kpis',
    EntitlementMiddleware.protect({ requiredCapability: 'analytics:kpi:write' }),
    createKPIConfiguration
  );
  
  // Report Scheduling Administration Routes
  app.get('/api/admin/analytics/reports/schedules',
    EntitlementMiddleware.protect({ requiredCapability: 'analytics:bi:read' }),
    getReportSchedules
  );
  
  app.post('/api/admin/analytics/reports/schedules',
    EntitlementMiddleware.protect({ requiredCapability: 'analytics:bi:write' }),
    createReportSchedule
  );
  
  // Data Visualization Governance Routes
  app.get('/api/admin/analytics/visualizations',
    EntitlementMiddleware.protect({ requiredCapability: 'analytics:visualization:read' }),
    getVisualizationGovernance
  );
  
  app.post('/api/admin/analytics/visualizations',
    EntitlementMiddleware.protect({ requiredCapability: 'analytics:visualization:write' }),
    createVisualizationGovernance
  );
  
  // Analytics Performance Monitoring Routes
  app.get('/api/admin/analytics/performance/dashboard',
    EntitlementMiddleware.protect({ requiredCapability: 'analytics:performance:read' }),
    getAnalyticsPerformanceDashboard
  );
  
  app.get('/api/admin/analytics/performance/alerts',
    EntitlementMiddleware.protect({ requiredCapability: 'analytics:performance:read' }),
    getPerformanceAlerts
  );
  
  // Analytics Admin Configuration Routes
  app.get('/api/admin/analytics/settings',
    EntitlementMiddleware.protect({ requiredCapability: 'analytics:dashboard:read' }),
    getAnalyticsAdminSettings
  );
  
  app.put('/api/admin/analytics/settings/:configKey',
    EntitlementMiddleware.protect({ requiredCapability: 'analytics:dashboard:write' }),
    updateAnalyticsAdminSetting
  );
  
  console.log('✅ Analytics & Reporting Admin Routes registered successfully');
}