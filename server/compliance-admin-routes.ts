/**
 * COMPLIANCE & AUDIT ADMIN ROUTES
 * 
 * Comprehensive administrative control over Ghana-specific compliance infrastructure
 * with EntitlementMiddleware protection and enterprise audit logging integration.
 */

import type { Express, Request, Response } from "express";
import { z } from "zod";
import { eq, desc, and, gte, lte, or, like, sql } from "drizzle-orm";
import { EntitlementMiddleware } from "../shared/middleware/EntitlementMiddleware";
import { db } from "./db";
import {
  complianceAdminSettings,
  auditLogAdministration,
  regulatoryReportingConfiguration,
  disputeManagementAdministration,
  dataRetentionPolicies,
  complianceAuditLogs,
  insertComplianceAdminSettingsSchema,
  insertAuditLogAdministrationSchema,
  insertRegulatoryReportingConfigurationSchema,
  insertDisputeManagementAdministrationSchema,
  insertDataRetentionPoliciesSchema,
  insertComplianceAuditLogsSchema,
  type ComplianceAdminSettings,
  type AuditLogAdministration,
  type RegulatoryReportingConfiguration,
  type DisputeManagementAdministration,
  type DataRetentionPolicies,
  type ComplianceAuditLogs,
} from "../shared/schema";
import { auditService } from "./audit";
import { enterpriseAuditLogger } from "./enterprise/auditLogger";
import { reportExportService } from "./enterprise/reportExportService";

// ==================================================================================
// VALIDATION SCHEMAS
// ==================================================================================

const complianceSearchSchema = z.object({
  search: z.string().optional(),
  configType: z.string().optional(),
  regulatoryAuthority: z.string().optional(),
  isActive: z.boolean().optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  limit: z.number().min(1).max(1000).default(50),
  offset: z.number().min(0).default(0),
});

const auditLogSearchSchema = z.object({
  search: z.string().optional(),
  logSource: z.string().optional(),
  adminUserId: z.string().optional(),
  action: z.string().optional(),
  complianceDomain: z.string().optional(),
  regulatoryImpact: z.boolean().optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  limit: z.number().min(1).max(1000).default(50),
  offset: z.number().min(0).default(0),
});

const reportingSearchSchema = z.object({
  search: z.string().optional(),
  regulatoryAuthority: z.string().optional(),
  reportingFrequency: z.string().optional(),
  reportingStatus: z.string().optional(),
  isActive: z.boolean().optional(),
  dueDateFrom: z.string().optional(),
  dueDateTo: z.string().optional(),
  limit: z.number().min(1).max(1000).default(50),
  offset: z.number().min(0).default(0),
});

// ==================================================================================
// COMPLIANCE ADMIN UTILITIES
// ==================================================================================

/**
 * Log compliance admin action to both audit service and compliance audit logs
 */
async function logComplianceAdminAction(
  req: Request,
  action: string,
  resourceType: string,
  resourceId: string,
  beforeState?: any,
  afterState?: any,
  complianceDomain?: string
) {
  const context = req.entitlementContext;
  const adminUserId = context?.userId?.toString() || 'unknown';
  
  try {
    // Log to audit service (existing infrastructure)
    await auditService.logAction(
      {
        userId: context?.userId || 0,
        roles: ['ops'],
        ipAddress: context?.ipAddress || req.ip,
        userAgent: req.get('User-Agent'),
      },
      action as any,
      resourceType,
      resourceId,
      { before: beforeState, after: afterState, complianceDomain }
    );
    
    // Log to compliance audit logs (new admin tracking)
    await db.insert(complianceAuditLogs).values({
      adminUserId,
      adminUserEmail: req.entitlementContext?.userId?.toString() + '@admin.empawa.io',
      adminRole: 'compliance_admin',
      action: action as any,
      resourceType,
      resourceId,
      resourceName: afterState?.configKey || afterState?.reportName || afterState?.policyName,
      complianceDomain: complianceDomain || 'general',
      beforeState: beforeState ? JSON.stringify(beforeState) : null,
      afterState: afterState ? JSON.stringify(afterState) : null,
      regulatoryImpact: complianceDomain?.includes('regulatory') || false,
      ipAddress: context?.ipAddress || req.ip,
      userAgent: req.get('User-Agent'),
      sessionId: req.sessionID || req.session?.id || context?.sessionId,
      apiEndpoint: req.path,
      requestMethod: req.method,
    });
    
    // Log to enterprise audit logger for high-level governance
    await enterpriseAuditLogger.createAuditLog({
      organizationId: context?.tenantId || 'empawa-admin',
      userId: adminUserId,
      action: action,
      resource: resourceType,
      resourceId,
      details: {
        complianceDomain: complianceDomain || 'general',
        regulatoryImpact: complianceDomain?.includes('regulatory') || false,
        beforeState,
        afterState
      },
      ipAddress: context?.ipAddress || req.ip,
      userAgent: req.get('User-Agent')
    });
  } catch (error) {
    console.error('Failed to log compliance admin action:', error);
    // Don't fail the main operation for logging errors
  }
}

export function registerComplianceAdminRoutes(app: Express): void {
  
  // ==================================================================================
  // COMPLIANCE CONFIGURATION MANAGEMENT
  // ==================================================================================

  // List compliance admin settings with search and filtering
  app.get(
    '/api/admin/compliance/settings',
    EntitlementMiddleware.requireCapability('admin.compliance.settings.read'),
    async (req, res) => {
      try {
        const query = complianceSearchSchema.parse(req.query);
        
        let dbQuery = db.select().from(complianceAdminSettings);
        
        // Apply filters
        const conditions = [];
        
        if (query.search) {
          conditions.push(
            or(
              like(complianceAdminSettings.configKey, `%${query.search}%`),
              like(complianceAdminSettings.description, `%${query.search}%`)
            )
          );
        }
        
        if (query.configType) {
          conditions.push(eq(complianceAdminSettings.configType, query.configType as any));
        }
        
        if (query.regulatoryAuthority) {
          conditions.push(eq(complianceAdminSettings.regulatoryAuthority, query.regulatoryAuthority as any));
        }
        
        if (query.isActive !== undefined) {
          conditions.push(eq(complianceAdminSettings.isActive, query.isActive));
        }
        
        if (query.dateFrom) {
          conditions.push(gte(complianceAdminSettings.effectiveDate, new Date(query.dateFrom)));
        }
        
        if (query.dateTo) {
          conditions.push(lte(complianceAdminSettings.effectiveDate, new Date(query.dateTo)));
        }
        
        if (conditions.length > 0) {
          dbQuery = dbQuery.where(and(...conditions));
        }
        
        const settings = await dbQuery
          .orderBy(desc(complianceAdminSettings.priority), desc(complianceAdminSettings.createdAt))
          .limit(query.limit)
          .offset(query.offset);
        
        // Get total count for pagination
        const [{ count }] = await db
          .select({ count: sql`count(*)`.mapWith(Number) })
          .from(complianceAdminSettings)
          .where(conditions.length > 0 ? and(...conditions) : undefined);
        
        await logComplianceAdminAction(req, 'compliance_review', 'compliance_settings', 'list', null, { query }, 'configuration');
        
        res.json({
          settings,
          pagination: {
            total: count,
            limit: query.limit,
            offset: query.offset,
            hasNext: query.offset + query.limit < count,
          },
        });
      } catch (error) {
        console.error('Error fetching compliance settings:', error);
        res.status(500).json({ error: 'Failed to fetch compliance settings' });
      }
    }
  );

  // Create new compliance setting
  app.post(
    '/api/admin/compliance/settings',
    EntitlementMiddleware.requireCapability('admin.compliance.settings.write'),
    async (req, res) => {
      try {
        const data = insertComplianceAdminSettingsSchema.parse(req.body);
        
        const [setting] = await db.insert(complianceAdminSettings)
          .values({
            ...data,
            createdBy: req.entitlementContext?.userId?.toString() || 'unknown',
          })
          .returning();
        
        await logComplianceAdminAction(req, 'policy_created', 'compliance_settings', setting.id, null, setting, 'configuration');
        
        res.status(201).json({ setting });
      } catch (error) {
        console.error('Error creating compliance setting:', error);
        res.status(500).json({ error: 'Failed to create compliance setting' });
      }
    }
  );

  // Update compliance setting
  app.patch(
    '/api/admin/compliance/settings/:id',
    EntitlementMiddleware.requireCapability('admin.compliance.settings.write'),
    async (req, res) => {
      try {
        const { id } = req.params;
        const updates = insertComplianceAdminSettingsSchema.partial().parse(req.body);
        
        // Get existing setting for audit trail
        const [existing] = await db.select().from(complianceAdminSettings).where(eq(complianceAdminSettings.id, id));
        if (!existing) {
          return res.status(404).json({ error: 'Compliance setting not found' });
        }
        
        const [setting] = await db.update(complianceAdminSettings)
          .set({
            ...updates,
            updatedBy: req.entitlementContext?.userId?.toString() || 'unknown',
            updatedAt: new Date(),
          })
          .where(eq(complianceAdminSettings.id, id))
          .returning();
        
        await logComplianceAdminAction(req, 'policy_updated', 'compliance_settings', id, existing, setting, 'configuration');
        
        res.json({ setting });
      } catch (error) {
        console.error('Error updating compliance setting:', error);
        res.status(500).json({ error: 'Failed to update compliance setting' });
      }
    }
  );

  // Delete compliance setting
  app.delete(
    '/api/admin/compliance/settings/:id',
    EntitlementMiddleware.requireCapability('admin.compliance.settings.write'),
    async (req, res) => {
      try {
        const { id } = req.params;
        
        // Get existing setting for audit trail
        const [existing] = await db.select().from(complianceAdminSettings).where(eq(complianceAdminSettings.id, id));
        if (!existing) {
          return res.status(404).json({ error: 'Compliance setting not found' });
        }
        
        await db.delete(complianceAdminSettings).where(eq(complianceAdminSettings.id, id));
        
        await logComplianceAdminAction(req, 'policy_deleted', 'compliance_settings', id, existing, null, 'configuration');
        
        res.status(204).send();
      } catch (error) {
        console.error('Error deleting compliance setting:', error);
        res.status(500).json({ error: 'Failed to delete compliance setting' });
      }
    }
  );

  // ==================================================================================
  // AUDIT LOG ADMINISTRATION
  // ==================================================================================

  // List audit log administration configurations
  app.get(
    '/api/admin/compliance/audit-logs',
    EntitlementMiddleware.requireCapability('admin.compliance.audit.read'),
    async (req, res) => {
      try {
        const query = complianceSearchSchema.parse(req.query);
        
        let dbQuery = db.select().from(auditLogAdministration);
        
        // Apply filters
        const conditions = [];
        
        if (query.search) {
          conditions.push(
            or(
              like(auditLogAdministration.logSource, `%${query.search}%`),
              like(auditLogAdministration.logType, `%${query.search}%`)
            )
          );
        }
        
        if (conditions.length > 0) {
          dbQuery = dbQuery.where(and(...conditions));
        }
        
        const auditConfigs = await dbQuery
          .orderBy(desc(auditLogAdministration.createdAt))
          .limit(query.limit)
          .offset(query.offset);
        
        // Get total count
        const [{ count }] = await db
          .select({ count: sql`count(*)`.mapWith(Number) })
          .from(auditLogAdministration)
          .where(conditions.length > 0 ? and(...conditions) : undefined);
        
        await logComplianceAdminAction(req, 'compliance_review', 'audit_administration', 'list', null, { query }, 'audit_management');
        
        res.json({
          auditConfigs,
          pagination: {
            total: count,
            limit: query.limit,
            offset: query.offset,
            hasNext: query.offset + query.limit < count,
          },
        });
      } catch (error) {
        console.error('Error fetching audit log configurations:', error);
        res.status(500).json({ error: 'Failed to fetch audit log configurations' });
      }
    }
  );

  // Create audit log administration configuration
  app.post(
    '/api/admin/compliance/audit-logs',
    EntitlementMiddleware.requireCapability('admin.compliance.audit.write'),
    async (req, res) => {
      try {
        const data = insertAuditLogAdministrationSchema.parse(req.body);
        
        const [auditConfig] = await db.insert(auditLogAdministration)
          .values({
            ...data,
            configuredBy: req.entitlementContext?.userId?.toString() || 'unknown',
          })
          .returning();
        
        await logComplianceAdminAction(req, 'policy_created', 'audit_administration', auditConfig.id, null, auditConfig, 'audit_management');
        
        res.status(201).json({ auditConfig });
      } catch (error) {
        console.error('Error creating audit log configuration:', error);
        res.status(500).json({ error: 'Failed to create audit log configuration' });
      }
    }
  );

  // ==================================================================================
  // REGULATORY REPORTING ADMINISTRATION
  // ==================================================================================

  // List regulatory reporting configurations with BoG integration
  app.get(
    '/api/admin/compliance/regulatory-reports',
    EntitlementMiddleware.requireCapability('admin.compliance.regulatory.read'),
    async (req, res) => {
      try {
        const query = reportingSearchSchema.parse(req.query);
        
        let dbQuery = db.select().from(regulatoryReportingConfiguration);
        
        // Apply filters
        const conditions = [];
        
        if (query.search) {
          conditions.push(
            or(
              like(regulatoryReportingConfiguration.reportCode, `%${query.search}%`),
              like(regulatoryReportingConfiguration.reportName, `%${query.search}%`)
            )
          );
        }
        
        if (query.regulatoryAuthority) {
          conditions.push(eq(regulatoryReportingConfiguration.regulatoryAuthority, query.regulatoryAuthority as any));
        }
        
        if (query.reportingFrequency) {
          conditions.push(eq(regulatoryReportingConfiguration.reportingFrequency, query.reportingFrequency as any));
        }
        
        if (query.reportingStatus) {
          conditions.push(eq(regulatoryReportingConfiguration.reportingStatus, query.reportingStatus as any));
        }
        
        if (query.isActive !== undefined) {
          conditions.push(eq(regulatoryReportingConfiguration.isActive, query.isActive));
        }
        
        if (query.dueDateFrom) {
          conditions.push(gte(regulatoryReportingConfiguration.nextDueDate, new Date(query.dueDateFrom)));
        }
        
        if (query.dueDateTo) {
          conditions.push(lte(regulatoryReportingConfiguration.nextDueDate, new Date(query.dueDateTo)));
        }
        
        if (conditions.length > 0) {
          dbQuery = dbQuery.where(and(...conditions));
        }
        
        const reports = await dbQuery
          .orderBy(desc(regulatoryReportingConfiguration.nextDueDate))
          .limit(query.limit)
          .offset(query.offset);
        
        // Get total count
        const [{ count }] = await db
          .select({ count: sql`count(*)`.mapWith(Number) })
          .from(regulatoryReportingConfiguration)
          .where(conditions.length > 0 ? and(...conditions) : undefined);
        
        await logComplianceAdminAction(req, 'compliance_review', 'regulatory_reporting', 'list', null, { query }, 'regulatory_reporting');
        
        res.json({
          reports,
          pagination: {
            total: count,
            limit: query.limit,
            offset: query.offset,
            hasNext: query.offset + query.limit < count,
          },
        });
      } catch (error) {
        console.error('Error fetching regulatory reports:', error);
        res.status(500).json({ error: 'Failed to fetch regulatory reports' });
      }
    }
  );

  // Generate BoG or government report
  app.post(
    '/api/admin/compliance/regulatory-reports/:id/generate',
    EntitlementMiddleware.requireCapability('admin.compliance.regulatory.write'),
    async (req, res) => {
      try {
        const { id } = req.params;
        
        // Get report configuration
        const [reportConfig] = await db.select()
          .from(regulatoryReportingConfiguration)
          .where(eq(regulatoryReportingConfiguration.id, id));
        
        if (!reportConfig) {
          return res.status(404).json({ error: 'Report configuration not found' });
        }
        
        // Use existing report export service for BoG reports
        const reportResult = await reportExportService.generateReport({
          organizationId: req.entitlementContext?.tenantId || 'empawa-admin',
          userId: req.entitlementContext?.userId?.toString() || 'admin',
          reportType: reportConfig.reportType as any,
          format: 'pdf' as any,
          dateRange: {
            startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
            endDate: new Date().toISOString()
          },
          filters: reportConfig.dataFilters as any,
          customTitle: reportConfig.reportName
        });
        
        // Update report status
        await db.update(regulatoryReportingConfiguration)
          .set({
            lastGeneratedAt: new Date(),
            reportingStatus: 'generated',
            updatedAt: new Date(),
          })
          .where(eq(regulatoryReportingConfiguration.id, id));
        
        await logComplianceAdminAction(req, 'report_generated', 'regulatory_reporting', id, null, { reportResult }, 'regulatory_reporting');
        
        res.json({
          message: 'Report generated successfully',
          reportId: reportResult.reportId,
          downloadUrl: reportResult.downloadUrl,
        });
      } catch (error) {
        console.error('Error generating regulatory report:', error);
        res.status(500).json({ error: 'Failed to generate regulatory report' });
      }
    }
  );

  // ==================================================================================
  // DISPUTE MANAGEMENT ADMINISTRATION
  // ==================================================================================

  // Get dispute management configurations
  app.get(
    '/api/admin/compliance/dispute-management',
    EntitlementMiddleware.requireCapability('admin.compliance.dispute.read'),
    async (req, res) => {
      try {
        const configs = await db.select()
          .from(disputeManagementAdministration)
          .orderBy(desc(disputeManagementAdministration.createdAt));
        
        await logComplianceAdminAction(req, 'compliance_review', 'dispute_management', 'list', null, { configCount: configs.length }, 'dispute_management');
        
        res.json({ configs });
      } catch (error) {
        console.error('Error fetching dispute management configurations:', error);
        res.status(500).json({ error: 'Failed to fetch dispute management configurations' });
      }
    }
  );

  // ==================================================================================
  // DATA RETENTION POLICY MANAGEMENT
  // ==================================================================================

  // List data retention policies
  app.get(
    '/api/admin/compliance/data-retention',
    EntitlementMiddleware.requireCapability('admin.compliance.retention.read'),
    async (req, res) => {
      try {
        const policies = await db.select()
          .from(dataRetentionPolicies)
          .orderBy(desc(dataRetentionPolicies.nextExecutionAt));
        
        await logComplianceAdminAction(req, 'compliance_review', 'data_retention', 'list', null, { policyCount: policies.length }, 'data_retention');
        
        res.json({ policies });
      } catch (error) {
        console.error('Error fetching data retention policies:', error);
        res.status(500).json({ error: 'Failed to fetch data retention policies' });
      }
    }
  );

  // Create data retention policy
  app.post(
    '/api/admin/compliance/data-retention',
    EntitlementMiddleware.requireCapability('admin.compliance.retention.write'),
    async (req, res) => {
      try {
        const data = insertDataRetentionPoliciesSchema.parse(req.body);
        
        const [policy] = await db.insert(dataRetentionPolicies)
          .values({
            ...data,
            createdBy: req.entitlementContext?.userId?.toString() || 'unknown',
          })
          .returning();
        
        await logComplianceAdminAction(req, 'policy_created', 'data_retention', policy.id, null, policy, 'data_retention');
        
        res.status(201).json({ policy });
      } catch (error) {
        console.error('Error creating data retention policy:', error);
        res.status(500).json({ error: 'Failed to create data retention policy' });
      }
    }
  );

  // ==================================================================================
  // COMPLIANCE AUDIT DASHBOARD
  // ==================================================================================

  // Get compliance audit logs with advanced search
  app.get(
    '/api/admin/compliance/audit-logs/search',
    EntitlementMiddleware.requireCapability('admin.compliance.audit.read'),
    async (req, res) => {
      try {
        const query = auditLogSearchSchema.parse(req.query);
        
        let dbQuery = db.select().from(complianceAuditLogs);
        
        // Apply filters
        const conditions = [];
        
        if (query.search) {
          conditions.push(
            or(
              like(complianceAuditLogs.resourceName, `%${query.search}%`),
              like(complianceAuditLogs.changeDescription, `%${query.search}%`),
              like(complianceAuditLogs.adminUserEmail, `%${query.search}%`)
            )
          );
        }
        
        if (query.adminUserId) {
          conditions.push(eq(complianceAuditLogs.adminUserId, query.adminUserId));
        }
        
        if (query.action) {
          conditions.push(eq(complianceAuditLogs.action, query.action as any));
        }
        
        if (query.complianceDomain) {
          conditions.push(eq(complianceAuditLogs.complianceDomain, query.complianceDomain));
        }
        
        if (query.regulatoryImpact !== undefined) {
          conditions.push(eq(complianceAuditLogs.regulatoryImpact, query.regulatoryImpact));
        }
        
        if (query.dateFrom) {
          conditions.push(gte(complianceAuditLogs.occurredAt, new Date(query.dateFrom)));
        }
        
        if (query.dateTo) {
          conditions.push(lte(complianceAuditLogs.occurredAt, new Date(query.dateTo)));
        }
        
        if (conditions.length > 0) {
          dbQuery = dbQuery.where(and(...conditions));
        }
        
        const auditLogs = await dbQuery
          .orderBy(desc(complianceAuditLogs.occurredAt))
          .limit(query.limit)
          .offset(query.offset);
        
        // Get total count
        const [{ count }] = await db
          .select({ count: sql`count(*)`.mapWith(Number) })
          .from(complianceAuditLogs)
          .where(conditions.length > 0 ? and(...conditions) : undefined);
        
        await logComplianceAdminAction(req, 'audit_log_exported', 'compliance_audit_logs', 'search', null, { query }, 'audit_management');
        
        res.json({
          auditLogs,
          pagination: {
            total: count,
            limit: query.limit,
            offset: query.offset,
            hasNext: query.offset + query.limit < count,
          },
        });
      } catch (error) {
        console.error('Error searching compliance audit logs:', error);
        res.status(500).json({ error: 'Failed to search compliance audit logs' });
      }
    }
  );

  // Export compliance audit logs
  app.post(
    '/api/admin/compliance/audit-logs/export',
    EntitlementMiddleware.requireCapability('admin.compliance.audit.export'),
    async (req, res) => {
      try {
        const { filters, format = 'csv' } = req.body;
        
        // Use existing report export service for audit log exports
        const exportResult = await reportExportService.generateReport({
          organizationId: req.entitlementContext?.tenantId || 'empawa-admin',
          userId: req.entitlementContext?.userId?.toString() || 'admin',
          reportType: 'compliance_audit_logs' as any,
          format: format as any,
          dateRange: {
            startDate: filters.dateFrom || new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
            endDate: filters.dateTo || new Date().toISOString()
          },
          filters: filters as any
        });
        
        await logComplianceAdminAction(req, 'audit_log_exported', 'compliance_audit_logs', 'export', null, { filters, format }, 'audit_management');
        
        res.json({
          message: 'Audit logs exported successfully',
          exportId: exportResult.reportId,
          downloadUrl: exportResult.downloadUrl,
        });
      } catch (error) {
        console.error('Error exporting compliance audit logs:', error);
        res.status(500).json({ error: 'Failed to export compliance audit logs' });
      }
    }
  );

  // ==================================================================================
  // COMPLIANCE DASHBOARD METRICS
  // ==================================================================================

  // Get compliance dashboard overview
  app.get(
    '/api/admin/compliance/dashboard',
    EntitlementMiddleware.requireCapability('admin.compliance.dashboard.read'),
    async (req, res) => {
      try {
        // Get various compliance metrics
        const [
          activeSettingsCount,
          pendingReportsCount,
          criticalViolationsCount,
          recentAuditLogsCount,
        ] = await Promise.all([
          db.select({ count: sql`count(*)`.mapWith(Number) })
            .from(complianceAdminSettings)
            .where(eq(complianceAdminSettings.isActive, true)),
          db.select({ count: sql`count(*)`.mapWith(Number) })
            .from(regulatoryReportingConfiguration)
            .where(eq(regulatoryReportingConfiguration.reportingStatus, 'pending')),
          db.select({ count: sql`count(*)`.mapWith(Number) })
            .from(complianceAuditLogs)
            .where(
              and(
                eq(complianceAuditLogs.complianceRisk, 'critical'),
                gte(complianceAuditLogs.occurredAt, new Date(Date.now() - 7 * 24 * 60 * 60 * 1000))
              )
            ),
          db.select({ count: sql`count(*)`.mapWith(Number) })
            .from(complianceAuditLogs)
            .where(gte(complianceAuditLogs.occurredAt, new Date(Date.now() - 24 * 60 * 60 * 1000))),
        ]);
        
        const dashboardData = {
          activeSettings: activeSettingsCount[0].count,
          pendingReports: pendingReportsCount[0].count,
          criticalViolations: criticalViolationsCount[0].count,
          recentAuditLogs: recentAuditLogsCount[0].count,
          lastUpdated: new Date(),
        };
        
        await logComplianceAdminAction(req, 'compliance_review', 'dashboard', 'view', null, dashboardData, 'dashboard');
        
        res.json(dashboardData);
      } catch (error) {
        console.error('Error fetching compliance dashboard:', error);
        res.status(500).json({ error: 'Failed to fetch compliance dashboard' });
      }
    }
  );
}