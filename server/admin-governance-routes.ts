import type { Express, Request, Response } from "express";
import { z } from "zod";
import { storage } from "./storage";
import { EntitlementMiddleware } from "../shared/middleware/EntitlementMiddleware";
import { unifiedIngestion } from "./ingestion/unifiedIngestionApi";
import type { QueuedSubmission } from "./ingestion/unifiedIngestionApi";
import { consensusEngine } from "./quality/consensusEngine";
import { ApiKeyManagementService } from "./apiManagement/apiKeyService";
import {
  insertDataIngestionAdminSettingsSchema,
  insertQualityControlReviewsSchema,
  insertApiKeyAdministrationSchema,
  insertSourceValidationRulesSchema,
  insertIngestionAuditLogsSchema,
  type SelectDataIngestionAdminSettings,
  type SelectQualityControlReviews,
  type SelectApiKeyAdministration,
  type SelectSourceValidationRules,
  type SelectIngestionAuditLogs,
} from "@shared/schema";

/**
 * Data Ingestion & Quality Governance Admin Routes
 * 
 * Provides comprehensive administrative control over the sophisticated
 * data ingestion infrastructure with EntitlementMiddleware protection.
 * 
 * Routes:
 * - /api/admin/ingestion/config - System configuration management
 * - /api/admin/ingestion/quality - Quality control and anomaly review
 * - /api/admin/ingestion/api-keys - Enterprise API key administration
 * - /api/admin/ingestion/validation - Source validation rule management
 * - /api/admin/ingestion/audit - Admin activity audit trails
 */

// Initialize services
const apiKeyService = new ApiKeyManagementService();

// Request validation schemas
const configUpdateSchema = z.object({
  configKey: z.string(),
  configValue: z.string(),
  changeReason: z.string().min(10),
  requiresRestart: z.boolean().optional()
});

const qualityReviewDecisionSchema = z.object({
  reviewDecision: z.enum(['approve', 'reject', 'quarantine', 'request_more_data', 'escalate']),
  reviewerNotes: z.string().min(5),
  finalQualityScore: z.number().min(0).max(100).optional(),
  adminOverride: z.boolean().optional(),
  overrideReason: z.string().optional()
});

const bulkQualityActionSchema = z.object({
  submissionIds: z.array(z.string()).min(1).max(100),
  action: z.enum(['approve', 'reject', 'quarantine']),
  reason: z.string().min(10)
});

const apiKeyManagementSchema = z.object({
  organizationName: z.string().optional(),
  subscriptionTier: z.enum(['free', 'professional', 'enterprise']),
  usageLimits: z.object({
    daily: z.number(),
    monthly: z.number()
  }).optional(),
  permissions: z.array(z.string()).optional(),
  isEnterpriseClient: z.boolean().optional()
});

const validationRuleSchema = z.object({
  ruleName: z.string().min(3),
  ruleType: z.enum(['geo_bounds', 'price_range', 'collector_reputation', 'time_window', 'product_category', 'market_hours']),
  description: z.string().min(10),
  conditions: z.object({}).passthrough(),
  action: z.enum(['allow', 'flag', 'quarantine', 'reject', 'require_review']),
  priority: z.number().min(1).max(1000).optional(),
  appliesToSources: z.array(z.string()).optional(),
  appliesToProducts: z.array(z.string()).optional()
});

export function registerAdminGovernanceRoutes(app: Express): void {
  console.log("🔐 Registering Data Ingestion & Quality Governance Admin Routes");

  // ==================================================================================
  // SYSTEM CONFIGURATION MANAGEMENT
  // ==================================================================================

  /**
   * GET /api/admin/ingestion/config
   * Retrieve all system configuration settings
   */
  app.get('/api/admin/ingestion/config', 
    EntitlementMiddleware.requireCapability('admin.ingestion.config.read'),
    async (req: Request, res: Response) => {
      try {
        const settings = await storage.getDataIngestionAdminSettings?.();
        
        // Log audit trail
        await storage.createIngestionAuditLog?.({
          adminUserId: (req as any).user?.id || null,
          adminEmail: (req as any).user?.email || 'system',
          adminRole: (req as any).user?.role || 'unknown',
          action: 'config_read',
          actionCategory: 'configuration',
          description: 'Retrieved system configuration settings',
          targetResourceType: 'config',
          ipAddress: req.ip,
          userAgent: req.get('User-Agent') || '',
          estimatedImpact: 'low'
        });

        res.json({
          success: true,
          settings: settings || [],
          categories: ['quality', 'performance', 'alerts', 'retention'],
          totalSettings: settings?.length || 0
        });
      } catch (error) {
        console.error('❌ Error retrieving config settings:', error);
        res.status(500).json({ 
          success: false, 
          error: 'Failed to retrieve configuration settings' 
        });
      }
    }
  );

  /**
   * PUT /api/admin/ingestion/config/:configKey
   * Update system configuration setting
   */
  app.put('/api/admin/ingestion/config/:configKey',
    EntitlementMiddleware.requireCapability('admin.ingestion.config.write'),
    async (req: Request, res: Response) => {
      try {
        const { configKey } = req.params;
        const updateData = configUpdateSchema.parse(req.body);
        
        // Get current setting for audit trail
        const currentSetting = await storage.getDataIngestionAdminSettingByKey?.(configKey);
        
        // Update configuration
        const updatedSetting = await storage.updateDataIngestionAdminSetting?.(configKey, {
          configValue: updateData.configValue,
          changeReason: updateData.changeReason,
          requiresRestart: updateData.requiresRestart || false,
          modifiedBy: (req as any).user?.id || 0,
          previousValue: currentSetting?.configValue || null,
          effectiveFrom: new Date()
        });

        // Log audit trail
        await storage.createIngestionAuditLog?.({
          adminUserId: (req as any).user?.id || null,
          adminEmail: (req as any).user?.email || 'system',
          adminRole: (req as any).user?.role || 'unknown',
          action: 'config_updated',
          actionCategory: 'configuration',
          description: `Updated configuration: ${configKey}`,
          targetResourceType: 'config',
          targetResourceId: configKey,
          targetResourceName: configKey,
          beforeState: currentSetting ? { configValue: currentSetting.configValue } : null,
          afterState: { configValue: updateData.configValue },
          changedFields: ['configValue'],
          ipAddress: req.ip,
          userAgent: req.get('User-Agent') || '',
          estimatedImpact: updateData.requiresRestart ? 'high' : 'medium'
        });

        res.json({
          success: true,
          setting: updatedSetting,
          requiresRestart: updateData.requiresRestart,
          message: `Configuration '${configKey}' updated successfully`
        });
      } catch (error) {
        console.error('❌ Error updating config setting:', error);
        res.status(500).json({ 
          success: false, 
          error: 'Failed to update configuration setting' 
        });
      }
    }
  );

  /**
   * GET /api/admin/ingestion/config/categories
   * Get configuration categories and their settings
   */
  app.get('/api/admin/ingestion/config/categories',
    EntitlementMiddleware.requireCapability('admin.ingestion.config.read'),
    async (req: Request, res: Response) => {
      try {
        const settings = await storage.getDataIngestionAdminSettings?.();
        
        // Group by category
        const categorized = (settings || []).reduce((acc, setting) => {
          const category = setting.category || 'other';
          if (!acc[category]) acc[category] = [];
          acc[category].push(setting);
          return acc;
        }, {} as Record<string, any[]>);

        res.json({
          success: true,
          categories: categorized,
          totalCategories: Object.keys(categorized).length
        });
      } catch (error) {
        console.error('❌ Error retrieving categorized settings:', error);
        res.status(500).json({ 
          success: false, 
          error: 'Failed to retrieve categorized settings' 
        });
      }
    }
  );

  // ==================================================================================
  // QUALITY CONTROL & ANOMALY REVIEW WORKFLOWS
  // ==================================================================================

  /**
   * GET /api/admin/ingestion/quality/reviews
   * Get submissions requiring quality review
   */
  app.get('/api/admin/ingestion/quality/reviews',
    EntitlementMiddleware.requireCapability('admin.ingestion.quality.read'),
    async (req: Request, res: Response) => {
      try {
        const { status, riskLevel, limit = 50, offset = 0 } = req.query;
        
        const reviews = await storage.getQualityControlReviews?.({
          status: status as string,
          riskLevel: riskLevel as string,
          limit: parseInt(limit as string),
          offset: parseInt(offset as string)
        });

        // Get queue status from unified ingestion
        const queueStatus = unifiedIngestion.getQueueStatus();
        
        res.json({
          success: true,
          reviews: reviews || [],
          queueStatus,
          totalPending: queueStatus.requiresReview,
          pagination: {
            limit: parseInt(limit as string),
            offset: parseInt(offset as string),
            total: reviews?.length || 0
          }
        });
      } catch (error) {
        console.error('❌ Error retrieving quality reviews:', error);
        res.status(500).json({ 
          success: false, 
          error: 'Failed to retrieve quality reviews' 
        });
      }
    }
  );

  /**
   * PUT /api/admin/ingestion/quality/reviews/:submissionId
   * Make quality review decision
   */
  app.put('/api/admin/ingestion/quality/reviews/:submissionId',
    EntitlementMiddleware.requireCapability('admin.ingestion.quality.approve'),
    async (req: Request, res: Response) => {
      try {
        const { submissionId } = req.params;
        const reviewData = qualityReviewDecisionSchema.parse(req.body);
        
        // Get submission for context
        const submission = unifiedIngestion.getSubmission(submissionId);
        if (!submission) {
          return res.status(404).json({ success: false, error: 'Submission not found' });
        }

        // Update or create quality review record
        const review = await storage.createOrUpdateQualityControlReview?.({
          submissionId: submissionId,
          idempotencyKey: submission.idempotencyKey,
          productSlug: submission.productSlug,
          productName: submission.productName,
          price: submission.price,
          marketName: submission.marketName,
          collectorId: submission.collectorId,
          source: submission.source,
          reviewStatus: 'completed',
          reviewDecision: reviewData.reviewDecision,
          assignedReviewerId: (req as any).user?.id,
          reviewStartedAt: new Date(),
          reviewCompletedAt: new Date(),
          finalQualityScore: reviewData.finalQualityScore,
          reviewerNotes: reviewData.reviewerNotes,
          adminOverride: reviewData.adminOverride || false,
          overrideReason: reviewData.overrideReason
        });

        // Log audit trail
        await storage.createIngestionAuditLog?.({
          adminUserId: (req as any).user?.id || null,
          adminEmail: (req as any).user?.email || 'system',
          adminRole: (req as any).user?.role || 'unknown',
          action: 'quality_review_completed',
          actionCategory: 'quality_control',
          description: `Quality review completed: ${reviewData.reviewDecision}`,
          targetResourceType: 'submission',
          targetResourceId: submissionId,
          targetResourceName: `${submission.productName} @ ${submission.marketName}`,
          afterState: { 
            decision: reviewData.reviewDecision, 
            score: reviewData.finalQualityScore 
          },
          ipAddress: req.ip,
          userAgent: req.get('User-Agent') || '',
          affectedSubmissions: 1,
          estimatedImpact: reviewData.adminOverride ? 'high' : 'medium'
        });

        res.json({
          success: true,
          review,
          message: `Quality review completed: ${reviewData.reviewDecision}`
        });
      } catch (error) {
        console.error('❌ Error processing quality review:', error);
        res.status(500).json({ 
          success: false, 
          error: 'Failed to process quality review' 
        });
      }
    }
  );

  /**
   * POST /api/admin/ingestion/quality/bulk-action
   * Bulk approve/reject submissions
   */
  app.post('/api/admin/ingestion/quality/bulk-action',
    EntitlementMiddleware.requireCapability('admin.ingestion.quality.bulk_approve'),
    async (req: Request, res: Response) => {
      try {
        const bulkData = bulkQualityActionSchema.parse(req.body);
        
        const results = [];
        for (const submissionId of bulkData.submissionIds) {
          try {
            const submission = unifiedIngestion.getSubmission(submissionId);
            if (submission) {
              await storage.createOrUpdateQualityControlReview?.({
                submissionId: submissionId,
                idempotencyKey: submission.idempotencyKey,
                productSlug: submission.productSlug,
                productName: submission.productName,
                price: submission.price,
                marketName: submission.marketName,
                collectorId: submission.collectorId,
                source: submission.source,
                reviewStatus: 'completed',
                reviewDecision: bulkData.action,
                assignedReviewerId: (req as any).user?.id,
                reviewStartedAt: new Date(),
                reviewCompletedAt: new Date(),
                reviewerNotes: `Bulk action: ${bulkData.reason}`,
                adminOverride: true,
                overrideReason: 'Bulk administrative action'
              });
              results.push({ submissionId, success: true });
            } else {
              results.push({ submissionId, success: false, error: 'Submission not found' });
            }
          } catch (error) {
            results.push({ submissionId, success: false, error: 'Processing failed' });
          }
        }

        // Log audit trail
        await storage.createIngestionAuditLog?.({
          adminUserId: (req as any).user?.id || null,
          adminEmail: (req as any).user?.email || 'system',
          adminRole: (req as any).user?.role || 'unknown',
          action: bulkData.action === 'approve' ? 'bulk_approval' : 'bulk_rejection',
          actionCategory: 'quality_control',
          description: `Bulk ${bulkData.action}: ${bulkData.submissionIds.length} submissions`,
          targetResourceType: 'submission',
          ipAddress: req.ip,
          userAgent: req.get('User-Agent') || '',
          affectedSubmissions: results.filter(r => r.success).length,
          estimatedImpact: 'high'
        });

        const successCount = results.filter(r => r.success).length;
        res.json({
          success: true,
          results,
          summary: {
            total: bulkData.submissionIds.length,
            successful: successCount,
            failed: bulkData.submissionIds.length - successCount
          },
          message: `Bulk ${bulkData.action} completed: ${successCount}/${bulkData.submissionIds.length} successful`
        });
      } catch (error) {
        console.error('❌ Error processing bulk quality action:', error);
        res.status(500).json({ 
          success: false, 
          error: 'Failed to process bulk quality action' 
        });
      }
    }
  );

  /**
   * GET /api/admin/ingestion/quality/stats
   * Get quality control statistics
   */
  app.get('/api/admin/ingestion/quality/stats',
    EntitlementMiddleware.requireCapability('admin.ingestion.quality.read'),
    async (req: Request, res: Response) => {
      try {
        const queueStatus = unifiedIngestion.getQueueStatus();
        const consensusStats = consensusEngine.getConsensusStats();
        const reviews = await storage.getQualityControlReviewStats?.();

        res.json({
          success: true,
          queueStatus,
          consensusStats,
          reviewStats: reviews || {
            totalReviews: 0,
            pendingReviews: 0,
            approvedReviews: 0,
            rejectedReviews: 0,
            averageReviewTime: 0
          },
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        console.error('❌ Error retrieving quality stats:', error);
        res.status(500).json({ 
          success: false, 
          error: 'Failed to retrieve quality statistics' 
        });
      }
    }
  );

  // ==================================================================================
  // ENTERPRISE API KEY ADMINISTRATION
  // ==================================================================================

  /**
   * GET /api/admin/ingestion/api-keys
   * List all API keys with admin details
   */
  app.get('/api/admin/ingestion/api-keys',
    EntitlementMiddleware.requireCapability('admin.api_keys.read'),
    async (req: Request, res: Response) => {
      try {
        const { tier, status, organizationName, limit = 50, offset = 0 } = req.query;
        
        const apiKeys = await storage.getApiKeysWithAdmin?.({
          tier: tier as string,
          status: status as string,
          organizationName: organizationName as string,
          limit: parseInt(limit as string),
          offset: parseInt(offset as string)
        });

        res.json({
          success: true,
          apiKeys: apiKeys || [],
          pagination: {
            limit: parseInt(limit as string),
            offset: parseInt(offset as string),
            total: apiKeys?.length || 0
          }
        });
      } catch (error) {
        console.error('❌ Error retrieving API keys:', error);
        res.status(500).json({ 
          success: false, 
          error: 'Failed to retrieve API keys' 
        });
      }
    }
  );

  /**
   * PUT /api/admin/ingestion/api-keys/:keyId/admin
   * Update API key admin settings
   */
  app.put('/api/admin/ingestion/api-keys/:keyId/admin',
    EntitlementMiddleware.requireCapability('admin.api_keys.write'),
    async (req: Request, res: Response) => {
      try {
        const { keyId } = req.params;
        const adminData = apiKeyManagementSchema.parse(req.body);
        
        // Get current admin settings
        const currentAdmin = await storage.getApiKeyAdministration?.(parseInt(keyId));
        
        // Update admin settings
        const updatedAdmin = await storage.updateApiKeyAdministration?.(parseInt(keyId), {
          ...adminData,
          accountManagerId: (req as any).user?.id
        });

        // Log audit trail
        await storage.createIngestionAuditLog?.({
          adminUserId: (req as any).user?.id || null,
          adminEmail: (req as any).user?.email || 'system',
          adminRole: (req as any).user?.role || 'unknown',
          action: 'api_key_admin_updated',
          actionCategory: 'api_management',
          description: `Updated API key admin settings: ${keyId}`,
          targetResourceType: 'api_key',
          targetResourceId: keyId,
          beforeState: currentAdmin || null,
          afterState: adminData,
          ipAddress: req.ip,
          userAgent: req.get('User-Agent') || '',
          affectedApiKeys: 1,
          estimatedImpact: 'medium'
        });

        res.json({
          success: true,
          administration: updatedAdmin,
          message: 'API key admin settings updated successfully'
        });
      } catch (error) {
        console.error('❌ Error updating API key admin settings:', error);
        res.status(500).json({ 
          success: false, 
          error: 'Failed to update API key admin settings' 
        });
      }
    }
  );

  /**
   * GET /api/admin/ingestion/api-keys/:keyId/usage
   * Get detailed usage analytics for API key
   */
  app.get('/api/admin/ingestion/api-keys/:keyId/usage',
    EntitlementMiddleware.requireCapability('admin.api_keys.analytics'),
    async (req: Request, res: Response) => {
      try {
        const { keyId } = req.params;
        const { period = '30d' } = req.query;
        
        const usage = await storage.getApiKeyUsageAnalytics?.(parseInt(keyId), period as string);
        
        res.json({
          success: true,
          usage: usage || {
            totalRequests: 0,
            successfulRequests: 0,
            failedRequests: 0,
            averageResponseTime: 0,
            topEndpoints: [],
            dailyUsage: []
          },
          period,
          keyId: parseInt(keyId)
        });
      } catch (error) {
        console.error('❌ Error retrieving API key usage:', error);
        res.status(500).json({ 
          success: false, 
          error: 'Failed to retrieve API key usage analytics' 
        });
      }
    }
  );

  // ==================================================================================
  // SOURCE VALIDATION RULE MANAGEMENT
  // ==================================================================================

  /**
   * GET /api/admin/ingestion/validation/rules
   * List all validation rules
   */
  app.get('/api/admin/ingestion/validation/rules',
    EntitlementMiddleware.requireCapability('admin.ingestion.validation.read'),
    async (req: Request, res: Response) => {
      try {
        const { ruleType, isActive, limit = 50, offset = 0 } = req.query;
        
        const rules = await storage.getSourceValidationRules?.({
          ruleType: ruleType as string,
          isActive: isActive === 'true',
          limit: parseInt(limit as string),
          offset: parseInt(offset as string)
        });

        res.json({
          success: true,
          rules: rules || [],
          pagination: {
            limit: parseInt(limit as string),
            offset: parseInt(offset as string),
            total: rules?.length || 0
          }
        });
      } catch (error) {
        console.error('❌ Error retrieving validation rules:', error);
        res.status(500).json({ 
          success: false, 
          error: 'Failed to retrieve validation rules' 
        });
      }
    }
  );

  /**
   * POST /api/admin/ingestion/validation/rules
   * Create new validation rule
   */
  app.post('/api/admin/ingestion/validation/rules',
    EntitlementMiddleware.requireCapability('admin.ingestion.validation.write'),
    async (req: Request, res: Response) => {
      try {
        const ruleData = validationRuleSchema.parse(req.body);
        
        const newRule = await storage.createSourceValidationRule?.({
          ...ruleData,
          createdBy: (req as any).user?.id || 0,
          priority: ruleData.priority || 100,
          appliesToSources: ruleData.appliesToSources || ['all'],
          appliesToProducts: ruleData.appliesToProducts || ['all'],
          appliesToMarkets: ['all'],
          appliesToCollectors: ['all']
        });

        // Log audit trail
        await storage.createIngestionAuditLog?.({
          adminUserId: (req as any).user?.id || null,
          adminEmail: (req as any).user?.email || 'system',
          adminRole: (req as any).user?.role || 'unknown',
          action: 'validation_rule_added',
          actionCategory: 'validation',
          description: `Created validation rule: ${ruleData.ruleName}`,
          targetResourceType: 'rule',
          targetResourceId: newRule?.id?.toString() || '',
          targetResourceName: ruleData.ruleName,
          afterState: ruleData,
          ipAddress: req.ip,
          userAgent: req.get('User-Agent') || '',
          affectedRules: 1,
          estimatedImpact: 'medium'
        });

        res.json({
          success: true,
          rule: newRule,
          message: `Validation rule '${ruleData.ruleName}' created successfully`
        });
      } catch (error) {
        console.error('❌ Error creating validation rule:', error);
        res.status(500).json({ 
          success: false, 
          error: 'Failed to create validation rule' 
        });
      }
    }
  );

  /**
   * PUT /api/admin/ingestion/validation/rules/:ruleId
   * Update validation rule
   */
  app.put('/api/admin/ingestion/validation/rules/:ruleId',
    EntitlementMiddleware.requireCapability('admin.ingestion.validation.write'),
    async (req: Request, res: Response) => {
      try {
        const { ruleId } = req.params;
        const ruleData = validationRuleSchema.partial().parse(req.body);
        
        // Get current rule for audit trail
        const currentRule = await storage.getSourceValidationRule?.(parseInt(ruleId));
        
        const updatedRule = await storage.updateSourceValidationRule?.(parseInt(ruleId), ruleData);

        // Log audit trail
        await storage.createIngestionAuditLog?.({
          adminUserId: (req as any).user?.id || null,
          adminEmail: (req as any).user?.email || 'system',
          adminRole: (req as any).user?.role || 'unknown',
          action: 'validation_rule_updated',
          actionCategory: 'validation',
          description: `Updated validation rule: ${currentRule?.ruleName || ruleId}`,
          targetResourceType: 'rule',
          targetResourceId: ruleId,
          targetResourceName: currentRule?.ruleName || '',
          beforeState: currentRule || null,
          afterState: ruleData,
          ipAddress: req.ip,
          userAgent: req.get('User-Agent') || '',
          affectedRules: 1,
          estimatedImpact: 'medium'
        });

        res.json({
          success: true,
          rule: updatedRule,
          message: 'Validation rule updated successfully'
        });
      } catch (error) {
        console.error('❌ Error updating validation rule:', error);
        res.status(500).json({ 
          success: false, 
          error: 'Failed to update validation rule' 
        });
      }
    }
  );

  // ==================================================================================
  // ADMIN ACTIVITY AUDIT TRAILS
  // ==================================================================================

  /**
   * GET /api/admin/ingestion/audit
   * Get admin activity audit logs
   */
  app.get('/api/admin/ingestion/audit',
    EntitlementMiddleware.requireCapability('admin.ingestion.audit.read'),
    async (req: Request, res: Response) => {
      try {
        const { 
          action, 
          actionCategory, 
          adminUserId, 
          startDate, 
          endDate, 
          estimatedImpact,
          limit = 100, 
          offset = 0 
        } = req.query;
        
        const auditLogs = await storage.getIngestionAuditLogs?.({
          action: action as string,
          actionCategory: actionCategory as string,
          adminUserId: adminUserId ? parseInt(adminUserId as string) : undefined,
          startDate: startDate ? new Date(startDate as string) : undefined,
          endDate: endDate ? new Date(endDate as string) : undefined,
          estimatedImpact: estimatedImpact as string,
          limit: parseInt(limit as string),
          offset: parseInt(offset as string)
        });

        res.json({
          success: true,
          auditLogs: auditLogs || [],
          pagination: {
            limit: parseInt(limit as string),
            offset: parseInt(offset as string),
            total: auditLogs?.length || 0
          }
        });
      } catch (error) {
        console.error('❌ Error retrieving audit logs:', error);
        res.status(500).json({ 
          success: false, 
          error: 'Failed to retrieve audit logs' 
        });
      }
    }
  );

  /**
   * GET /api/admin/ingestion/audit/stats
   * Get audit statistics
   */
  app.get('/api/admin/ingestion/audit/stats',
    EntitlementMiddleware.requireCapability('admin.ingestion.audit.read'),
    async (req: Request, res: Response) => {
      try {
        const { period = '7d' } = req.query;
        
        const stats = await storage.getIngestionAuditStats?.(period as string);
        
        res.json({
          success: true,
          stats: stats || {
            totalActions: 0,
            actionsByCategory: {},
            actionsByImpact: {},
            topAdmins: [],
            dailyActivity: []
          },
          period
        });
      } catch (error) {
        console.error('❌ Error retrieving audit stats:', error);
        res.status(500).json({ 
          success: false, 
          error: 'Failed to retrieve audit statistics' 
        });
      }
    }
  );

  console.log("✅ Data Ingestion & Quality Governance Admin Routes registered successfully");
}