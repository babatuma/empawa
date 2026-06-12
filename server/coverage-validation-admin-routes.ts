import type { Express, Request, Response } from "express";
import { z } from "zod";
import { storage } from "./storage";
import { EntitlementMiddleware } from "../shared/middleware/EntitlementMiddleware";
import { CapabilityRegistrar } from "../shared/configuration/CapabilityRegistrar";
import {
  insertCoverageValidationAdminSettingsSchema,
  insertSystemCoverageAnalysisSchema,
  insertAutomatedValidationConfigurationSchema,
  insertCiCheckAdministrationSchema,
  insertQualityAssuranceGovernanceSchema,
  insertCoverageValidationAuditLogsSchema,
  type SelectCoverageValidationAdminSettings,
  type SelectSystemCoverageAnalysis,
  type SelectAutomatedValidationConfiguration,
  type SelectCiCheckAdministration,
  type SelectQualityAssuranceGovernance,
  type SelectCoverageValidationAuditLogs,
} from "@shared/schema";

/**
 * Coverage Validation Admin Governance Routes
 * 
 * Provides comprehensive administrative control over the sophisticated
 * coverage validation infrastructure with EntitlementMiddleware protection.
 * 
 * Routes:
 * - /api/admin/coverage/config - Coverage validation system configuration
 * - /api/admin/coverage/analysis - System coverage analysis management
 * - /api/admin/coverage/validation - Automated validation rule management
 * - /api/admin/coverage/ci-checks - CI/CD check administration
 * - /api/admin/coverage/qa-governance - Quality assurance workflow management
 * - /api/admin/coverage/audit - Admin activity audit trails
 */

// Initialize services
const capabilityRegistrar = new CapabilityRegistrar();

// Request validation schemas
const coverageConfigUpdateSchema = z.object({
  configKey: z.enum([
    'minimum_test_coverage_percentage', 'minimum_branch_coverage_percentage', 'minimum_function_coverage_percentage',
    'coverage_report_enabled', 'coverage_enforcement_enabled', 'coverage_quality_gate_enabled',
    'automated_validation_enabled', 'ci_check_enforcement_enabled', 'qa_workflow_enabled',
    'coverage_alert_threshold_warning', 'coverage_alert_threshold_critical', 'coverage_trend_monitoring_enabled',
    'test_execution_timeout_minutes', 'test_retry_attempts', 'test_parallel_execution_enabled'
  ]),
  configValue: z.string(),
  changeReason: z.string().min(10),
  requiresRestart: z.boolean().optional(),
  environmentScope: z.string().optional(),
  featureScope: z.array(z.string()).optional()
});

const coverageAnalysisRequestSchema = z.object({
  analysisType: z.enum(['manual', 'scheduled', 'ci_triggered', 'emergency']),
  analysisScope: z.enum(['full_system', 'capability_specific', 'domain_specific', 'incremental']),
  targetCapabilities: z.array(z.string()).optional(),
  targetDomains: z.array(z.string()).optional(),
  environmentContext: z.string().optional()
});

const validationRuleConfigSchema = z.object({
  ruleName: z.string().min(3),
  ruleType: z.enum(['coverage_threshold', 'quality_gate', 'capability_requirement', 'integration_test']),
  description: z.string().min(10),
  ruleConditions: z.object({}).passthrough(),
  ruleAction: z.enum(['block', 'warn', 'log', 'escalate', 'auto_fix']),
  enforcementLevel: z.enum(['strict', 'warn', 'advisory']).optional(),
  priority: z.number().min(1).max(1000).optional(),
  appliesToEnvironments: z.array(z.string()).optional(),
  appliesToCapabilities: z.array(z.string()).optional(),
  appliesToDomains: z.array(z.string()).optional(),
  appliesToChannels: z.array(z.string()).optional()
});

const ciCheckConfigSchema = z.object({
  checkName: z.string().min(3),
  checkType: z.enum(['coverage_gate', 'security_scan', 'integration_test', 'performance_test', 'quality_gate']),
  description: z.string().min(10),
  checkParameters: z.object({}).passthrough(),
  pipelineStages: z.array(z.string()).optional(),
  isRequired: z.boolean().optional(),
  allowBypass: z.boolean().optional(),
  timeoutMinutes: z.number().min(1).max(120).optional(),
  environmentRestrictions: z.array(z.string()).optional()
});

const qaWorkflowConfigSchema = z.object({
  workflowName: z.string().min(3),
  workflowType: z.enum(['code_review', 'test_approval', 'release_gate', 'security_review', 'compliance_check']),
  description: z.string().min(10),
  workflowSteps: z.array(z.object({}).passthrough()),
  approvalRequirements: z.object({}).passthrough(),
  qualityStandards: z.object({}).passthrough(),
  isEnforced: z.boolean().optional(),
  slaHours: z.number().min(1).max(168).optional(),
  appliesToComponents: z.array(z.string()).optional(),
  appliesToEnvironments: z.array(z.string()).optional()
});

const bulkCoverageActionSchema = z.object({
  analysisIds: z.array(z.string()).min(1).max(50),
  action: z.enum(['approve', 'reject', 'rerun', 'archive']),
  reason: z.string().min(10)
});

export function registerCoverageValidationAdminRoutes(app: Express): void {
  console.log("🔐 Registering Coverage Validation Admin Governance Routes");

  // ==================================================================================
  // COVERAGE VALIDATION SYSTEM CONFIGURATION
  // ==================================================================================

  /**
   * GET /api/admin/coverage/config
   * Retrieve all coverage validation configuration settings
   */
  app.get('/api/admin/coverage/config', 
    EntitlementMiddleware.requireCapability('admin.coverage.config.read'),
    async (req: Request, res: Response) => {
      try {
        const settings = await storage.getCoverageValidationAdminSettings?.();
        
        // Log audit trail
        await storage.createCoverageValidationAuditLog?.({
          adminUserId: (req as any).user?.id || null,
          adminEmail: (req as any).user?.email || 'system',
          adminRole: (req as any).user?.role || 'unknown',
          action: 'config_updated',
          actionCategory: 'configuration',
          description: 'Retrieved coverage validation configuration settings',
          targetResourceType: 'coverage_config',
          ipAddress: req.ip,
          userAgent: req.get('User-Agent') || '',
          estimatedImpact: 'low'
        });

        res.json({
          success: true,
          settings: settings || [],
          categories: ['coverage', 'validation', 'ci_cd', 'qa_workflow', 'automation'],
          totalSettings: settings?.length || 0
        });
      } catch (error) {
        console.error('❌ Error retrieving coverage config settings:', error);
        res.status(500).json({ 
          success: false, 
          error: 'Failed to retrieve coverage validation configuration settings' 
        });
      }
    }
  );

  /**
   * PUT /api/admin/coverage/config/:configKey
   * Update a coverage validation configuration setting
   */
  app.put('/api/admin/coverage/config/:configKey',
    EntitlementMiddleware.requireCapability('admin.coverage.config.write'),
    async (req: Request, res: Response) => {
      try {
        const { configKey } = req.params;
        const validatedData = coverageConfigUpdateSchema.parse({
          ...req.body,
          configKey
        });

        // Get current setting for audit trail
        const currentSetting = await storage.getCoverageValidationAdminSettingByKey?.(configKey as any);
        
        const updateData = {
          configKey: validatedData.configKey,
          configValue: validatedData.configValue,
          changeReason: validatedData.changeReason,
          requiresRestart: validatedData.requiresRestart || false,
          environmentScope: validatedData.environmentScope || 'all',
          featureScope: validatedData.featureScope || ['all'],
          modifiedBy: (req as any).user?.id,
          previousValue: currentSetting?.configValue || null
        };

        const updatedSetting = await storage.updateCoverageValidationAdminSetting?.(configKey as any, updateData);

        // Log audit trail
        await storage.createCoverageValidationAuditLog?.({
          adminUserId: (req as any).user?.id || null,
          adminEmail: (req as any).user?.email || 'system',
          adminRole: (req as any).user?.role || 'unknown',
          action: 'config_updated',
          actionCategory: 'configuration',
          description: `Updated coverage validation configuration: ${configKey}`,
          targetResourceType: 'coverage_config',
          targetResourceId: configKey,
          targetResourceName: configKey,
          beforeState: currentSetting ? JSON.stringify(currentSetting) : null,
          afterState: JSON.stringify(updatedSetting),
          changedFields: ['configValue'],
          ipAddress: req.ip,
          userAgent: req.get('User-Agent') || '',
          estimatedImpact: validatedData.requiresRestart ? 'high' : 'medium',
          approvalRequired: validatedData.requiresRestart || false
        });

        res.json({
          success: true,
          setting: updatedSetting,
          requiresRestart: validatedData.requiresRestart,
          message: `Coverage validation configuration '${configKey}' updated successfully`
        });
      } catch (error) {
        console.error('❌ Error updating coverage config:', error);
        if (error instanceof z.ZodError) {
          res.status(400).json({ 
            success: false, 
            error: 'Invalid request data',
            details: error.errors 
          });
        } else {
          res.status(500).json({ 
            success: false, 
            error: 'Failed to update coverage validation configuration' 
          });
        }
      }
    }
  );

  // ==================================================================================
  // SYSTEM COVERAGE ANALYSIS MANAGEMENT
  // ==================================================================================

  /**
   * GET /api/admin/coverage/analysis
   * Retrieve system coverage analysis results
   */
  app.get('/api/admin/coverage/analysis',
    EntitlementMiddleware.requireCapability('admin.coverage.analysis.read'),
    async (req: Request, res: Response) => {
      try {
        const { limit = 50, offset = 0, status, analysisType, analysisScope } = req.query;
        
        const analyses = await storage.getSystemCoverageAnalyses?.({
          limit: Number(limit),
          offset: Number(offset),
          status: status as any,
          analysisType: analysisType as string,
          analysisScope: analysisScope as string
        });

        // Get coverage summary statistics
        const stats = await storage.getCoverageAnalysisStats?.();

        // Log audit trail
        await storage.createCoverageValidationAuditLog?.({
          adminUserId: (req as any).user?.id || null,
          adminEmail: (req as any).user?.email || 'system',
          adminRole: (req as any).user?.role || 'unknown',
          action: 'coverage_analysis_completed',
          actionCategory: 'coverage_analysis',
          description: 'Retrieved system coverage analysis results',
          targetResourceType: 'coverage_analysis',
          ipAddress: req.ip,
          userAgent: req.get('User-Agent') || '',
          estimatedImpact: 'low'
        });

        res.json({
          success: true,
          analyses: analyses || [],
          stats: stats || {},
          pagination: {
            limit: Number(limit),
            offset: Number(offset),
            total: analyses?.length || 0
          }
        });
      } catch (error) {
        console.error('❌ Error retrieving coverage analysis:', error);
        res.status(500).json({ 
          success: false, 
          error: 'Failed to retrieve coverage analysis results' 
        });
      }
    }
  );

  /**
   * POST /api/admin/coverage/analysis
   * Trigger a new system coverage analysis
   */
  app.post('/api/admin/coverage/analysis',
    EntitlementMiddleware.requireCapability('admin.coverage.analysis.create'),
    async (req: Request, res: Response) => {
      try {
        const validatedData = coverageAnalysisRequestSchema.parse(req.body);
        
        // Generate unique analysis ID
        const analysisId = `cov_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        
        // Trigger coverage analysis using existing CapabilityRegistrar
        const coverageReport = await capabilityRegistrar.generateCoverageReport();
        
        // Calculate coverage metrics from report
        const totalCapabilities = coverageReport.domains?.reduce((sum, domain) => sum + (domain.capabilities?.length || 0), 0) || 0;
        const activeCapabilities = coverageReport.domains?.reduce((sum, domain) => 
          sum + (domain.capabilities?.filter(cap => cap.status === 'active')?.length || 0), 0) || 0;
        
        const analysisData = {
          analysisId,
          analysisType: validatedData.analysisType,
          analysisScope: validatedData.analysisScope,
          totalCapabilities,
          activeCapabilities,
          testCoverage: coverageReport.overall?.testCoverage || 0,
          branchCoverage: coverageReport.overall?.branchCoverage || 0,
          functionCoverage: coverageReport.overall?.functionCoverage || 0,
          overallCoverageScore: coverageReport.overall?.overallScore || 0,
          analysisStatus: 'completed' as const,
          startedAt: new Date(),
          completedAt: new Date(),
          analysisTimeSeconds: 1,
          domainCoverageBreakdown: coverageReport.domains || {},
          channelCoverageBreakdown: coverageReport.channels || {},
          regionCoverageBreakdown: coverageReport.regions || {},
          triggeredBy: (req as any).user?.id,
          triggeredBySystem: 'admin_manual',
          environmentContext: validatedData.environmentContext || 'production'
        };

        const analysis = await storage.createSystemCoverageAnalysis?.(analysisData);

        // Log audit trail
        await storage.createCoverageValidationAuditLog?.({
          adminUserId: (req as any).user?.id || null,
          adminEmail: (req as any).user?.email || 'system',
          adminRole: (req as any).user?.role || 'unknown',
          action: 'coverage_analysis_completed',
          actionCategory: 'coverage_analysis',
          description: `Triggered system coverage analysis: ${analysisId}`,
          targetResourceType: 'coverage_analysis',
          targetResourceId: analysisId,
          targetResourceName: `Coverage Analysis ${analysisId}`,
          affectedCapabilities: totalCapabilities,
          ipAddress: req.ip,
          userAgent: req.get('User-Agent') || '',
          estimatedImpact: 'medium',
          coverageImpact: { overallScore: analysisData.overallCoverageScore }
        });

        res.json({
          success: true,
          analysis,
          analysisId,
          coverageReport,
          message: 'Coverage analysis completed successfully'
        });
      } catch (error) {
        console.error('❌ Error triggering coverage analysis:', error);
        if (error instanceof z.ZodError) {
          res.status(400).json({ 
            success: false, 
            error: 'Invalid request data',
            details: error.errors 
          });
        } else {
          res.status(500).json({ 
            success: false, 
            error: 'Failed to trigger coverage analysis' 
          });
        }
      }
    }
  );

  /**
   * GET /api/admin/coverage/analysis/:analysisId
   * Get detailed coverage analysis results
   */
  app.get('/api/admin/coverage/analysis/:analysisId',
    EntitlementMiddleware.requireCapability('admin.coverage.analysis.read'),
    async (req: Request, res: Response) => {
      try {
        const { analysisId } = req.params;
        
        const analysis = await storage.getSystemCoverageAnalysisByAnalysisId?.(analysisId);
        
        if (!analysis) {
          return res.status(404).json({
            success: false,
            error: 'Coverage analysis not found'
          });
        }

        // Get trend data if previous analysis exists
        let trendData = null;
        if (analysis.previousAnalysisId) {
          const previousAnalysis = await storage.getSystemCoverageAnalysisByAnalysisId?.(analysis.previousAnalysisId);
          if (previousAnalysis) {
            trendData = {
              coverageChange: Number(analysis.overallCoverageScore) - Number(previousAnalysis.overallCoverageScore),
              testCoverageChange: Number(analysis.testCoverage || 0) - Number(previousAnalysis.testCoverage || 0),
              branchCoverageChange: Number(analysis.branchCoverage || 0) - Number(previousAnalysis.branchCoverage || 0)
            };
          }
        }

        res.json({
          success: true,
          analysis,
          trendData,
          recommendations: generateCoverageRecommendations(analysis)
        });
      } catch (error) {
        console.error('❌ Error retrieving coverage analysis:', error);
        res.status(500).json({ 
          success: false, 
          error: 'Failed to retrieve coverage analysis' 
        });
      }
    }
  );

  // ==================================================================================
  // AUTOMATED VALIDATION CONFIGURATION MANAGEMENT
  // ==================================================================================

  /**
   * GET /api/admin/coverage/validation
   * Retrieve automated validation rules
   */
  app.get('/api/admin/coverage/validation',
    EntitlementMiddleware.requireCapability('admin.coverage.validation.read'),
    async (req: Request, res: Response) => {
      try {
        const { ruleType, ruleStatus, priority } = req.query;
        
        const rules = await storage.getAutomatedValidationConfigurations?.({
          ruleType: ruleType as string,
          ruleStatus: ruleStatus as any,
          priority: priority ? Number(priority) : undefined
        });

        res.json({
          success: true,
          rules: rules || [],
          totalRules: rules?.length || 0,
          activeRules: rules?.filter(rule => rule.ruleStatus === 'active')?.length || 0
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
   * POST /api/admin/coverage/validation
   * Create new automated validation rule
   */
  app.post('/api/admin/coverage/validation',
    EntitlementMiddleware.requireCapability('admin.coverage.validation.create'),
    async (req: Request, res: Response) => {
      try {
        const validatedData = validationRuleConfigSchema.parse(req.body);
        
        const ruleData = {
          ...validatedData,
          createdBy: (req as any).user?.id,
          effectiveFrom: new Date(),
          executionCount: 0,
          successCount: 0,
          failureCount: 0
        };

        const rule = await storage.createAutomatedValidationConfiguration?.(ruleData);

        // Log audit trail
        await storage.createCoverageValidationAuditLog?.({
          adminUserId: (req as any).user?.id || null,
          adminEmail: (req as any).user?.email || 'system',
          adminRole: (req as any).user?.role || 'unknown',
          action: 'validation_rule_created',
          actionCategory: 'validation',
          description: `Created validation rule: ${validatedData.ruleName}`,
          targetResourceType: 'validation_rule',
          targetResourceId: rule?.id?.toString(),
          targetResourceName: validatedData.ruleName,
          affectedValidationRules: 1,
          ipAddress: req.ip,
          userAgent: req.get('User-Agent') || '',
          estimatedImpact: 'medium'
        });

        res.json({
          success: true,
          rule,
          message: `Validation rule '${validatedData.ruleName}' created successfully`
        });
      } catch (error) {
        console.error('❌ Error creating validation rule:', error);
        if (error instanceof z.ZodError) {
          res.status(400).json({ 
            success: false, 
            error: 'Invalid request data',
            details: error.errors 
          });
        } else {
          res.status(500).json({ 
            success: false, 
            error: 'Failed to create validation rule' 
          });
        }
      }
    }
  );

  // ==================================================================================
  // CI/CD CHECK ADMINISTRATION
  // ==================================================================================

  /**
   * GET /api/admin/coverage/ci-checks
   * Retrieve CI/CD check configurations
   */
  app.get('/api/admin/coverage/ci-checks',
    EntitlementMiddleware.requireCapability('admin.coverage.ci_checks.read'),
    async (req: Request, res: Response) => {
      try {
        const { checkType, checkStatus, isRequired } = req.query;
        
        const checks = await storage.getCiCheckAdministrations?.({
          checkType: checkType as string,
          checkStatus: checkStatus as any,
          isRequired: isRequired ? Boolean(isRequired) : undefined
        });

        res.json({
          success: true,
          checks: checks || [],
          totalChecks: checks?.length || 0,
          enabledChecks: checks?.filter(check => check.checkStatus === 'enabled')?.length || 0,
          requiredChecks: checks?.filter(check => check.isRequired)?.length || 0
        });
      } catch (error) {
        console.error('❌ Error retrieving CI checks:', error);
        res.status(500).json({ 
          success: false, 
          error: 'Failed to retrieve CI/CD checks' 
        });
      }
    }
  );

  /**
   * POST /api/admin/coverage/ci-checks
   * Create new CI/CD check configuration
   */
  app.post('/api/admin/coverage/ci-checks',
    EntitlementMiddleware.requireCapability('admin.coverage.ci_checks.create'),
    async (req: Request, res: Response) => {
      try {
        const validatedData = ciCheckConfigSchema.parse(req.body);
        
        const checkData = {
          ...validatedData,
          checkStatus: 'enabled' as const,
          isRequired: validatedData.isRequired ?? true,
          allowBypass: validatedData.allowBypass ?? false,
          timeoutMinutes: validatedData.timeoutMinutes || 30,
          retryAttempts: 2,
          parallelExecution: false,
          executionCount: 0,
          successRate: 0,
          createdBy: (req as any).user?.id
        };

        const check = await storage.createCiCheckAdministration?.(checkData);

        // Log audit trail
        await storage.createCoverageValidationAuditLog?.({
          adminUserId: (req as any).user?.id || null,
          adminEmail: (req as any).user?.email || 'system',
          adminRole: (req as any).user?.role || 'unknown',
          action: 'ci_check_bypassed',
          actionCategory: 'ci_cd',
          description: `Created CI/CD check: ${validatedData.checkName}`,
          targetResourceType: 'ci_check',
          targetResourceId: check?.id?.toString(),
          targetResourceName: validatedData.checkName,
          affectedCiChecks: 1,
          ipAddress: req.ip,
          userAgent: req.get('User-Agent') || '',
          estimatedImpact: validatedData.isRequired ? 'high' : 'medium'
        });

        res.json({
          success: true,
          check,
          message: `CI/CD check '${validatedData.checkName}' created successfully`
        });
      } catch (error) {
        console.error('❌ Error creating CI check:', error);
        if (error instanceof z.ZodError) {
          res.status(400).json({ 
            success: false, 
            error: 'Invalid request data',
            details: error.errors 
          });
        } else {
          res.status(500).json({ 
            success: false, 
            error: 'Failed to create CI/CD check' 
          });
        }
      }
    }
  );

  // ==================================================================================
  // QUALITY ASSURANCE GOVERNANCE
  // ==================================================================================

  /**
   * GET /api/admin/coverage/qa-governance
   * Retrieve QA governance workflows
   */
  app.get('/api/admin/coverage/qa-governance',
    EntitlementMiddleware.requireCapability('admin.coverage.qa_governance.read'),
    async (req: Request, res: Response) => {
      try {
        const { workflowType, workflowStatus, isEnforced } = req.query;
        
        const workflows = await storage.getQualityAssuranceGovernances?.({
          workflowType: workflowType as string,
          workflowStatus: workflowStatus as any,
          isEnforced: isEnforced ? Boolean(isEnforced) : undefined
        });

        res.json({
          success: true,
          workflows: workflows || [],
          totalWorkflows: workflows?.length || 0,
          activeWorkflows: workflows?.filter(wf => wf.workflowStatus === 'active')?.length || 0,
          enforcedWorkflows: workflows?.filter(wf => wf.isEnforced)?.length || 0
        });
      } catch (error) {
        console.error('❌ Error retrieving QA workflows:', error);
        res.status(500).json({ 
          success: false, 
          error: 'Failed to retrieve QA governance workflows' 
        });
      }
    }
  );

  /**
   * POST /api/admin/coverage/qa-governance
   * Create new QA governance workflow
   */
  app.post('/api/admin/coverage/qa-governance',
    EntitlementMiddleware.requireCapability('admin.coverage.qa_governance.create'),
    async (req: Request, res: Response) => {
      try {
        const validatedData = qaWorkflowConfigSchema.parse(req.body);
        
        const workflowData = {
          ...validatedData,
          workflowStatus: 'active' as const,
          isEnforced: validatedData.isEnforced ?? true,
          allowEmergencyBypass: false,
          emergencyBypassApprovalRequired: true,
          slaHours: validatedData.slaHours || 24,
          escalationTimeoutHours: 48,
          autoApprovalEnabled: false,
          completionRate: 0,
          executionCount: 0,
          createdBy: (req as any).user?.id
        };

        const workflow = await storage.createQualityAssuranceGovernance?.(workflowData);

        // Log audit trail
        await storage.createCoverageValidationAuditLog?.({
          adminUserId: (req as any).user?.id || null,
          adminEmail: (req as any).user?.email || 'system',
          adminRole: (req as any).user?.role || 'unknown',
          action: 'qa_workflow_approved',
          actionCategory: 'qa_workflow',
          description: `Created QA governance workflow: ${validatedData.workflowName}`,
          targetResourceType: 'qa_workflow',
          targetResourceId: workflow?.id?.toString(),
          targetResourceName: validatedData.workflowName,
          affectedQaWorkflows: 1,
          ipAddress: req.ip,
          userAgent: req.get('User-Agent') || '',
          estimatedImpact: validatedData.isEnforced ? 'high' : 'medium'
        });

        res.json({
          success: true,
          workflow,
          message: `QA governance workflow '${validatedData.workflowName}' created successfully`
        });
      } catch (error) {
        console.error('❌ Error creating QA workflow:', error);
        if (error instanceof z.ZodError) {
          res.status(400).json({ 
            success: false, 
            error: 'Invalid request data',
            details: error.errors 
          });
        } else {
          res.status(500).json({ 
            success: false, 
            error: 'Failed to create QA governance workflow' 
          });
        }
      }
    }
  );

  // ==================================================================================
  // COVERAGE VALIDATION AUDIT LOGS
  // ==================================================================================

  /**
   * GET /api/admin/coverage/audit
   * Retrieve coverage validation admin audit logs
   */
  app.get('/api/admin/coverage/audit',
    EntitlementMiddleware.requireCapability('admin.coverage.audit.read'),
    async (req: Request, res: Response) => {
      try {
        const { 
          limit = 100, 
          offset = 0, 
          action, 
          actionCategory, 
          adminUserId,
          startDate,
          endDate,
          estimatedImpact 
        } = req.query;
        
        const auditLogs = await storage.getCoverageValidationAuditLogs?.({
          limit: Number(limit),
          offset: Number(offset),
          action: action as any,
          actionCategory: actionCategory as string,
          adminUserId: adminUserId ? Number(adminUserId) : undefined,
          startDate: startDate ? new Date(startDate as string) : undefined,
          endDate: endDate ? new Date(endDate as string) : undefined,
          estimatedImpact: estimatedImpact as string
        });

        // Get audit statistics
        const auditStats = await storage.getCoverageValidationAuditStats?.();

        res.json({
          success: true,
          auditLogs: auditLogs || [],
          stats: auditStats || {},
          pagination: {
            limit: Number(limit),
            offset: Number(offset),
            total: auditLogs?.length || 0
          }
        });
      } catch (error) {
        console.error('❌ Error retrieving audit logs:', error);
        res.status(500).json({ 
          success: false, 
          error: 'Failed to retrieve coverage validation audit logs' 
        });
      }
    }
  );

  // ==================================================================================
  // BULK OPERATIONS
  // ==================================================================================

  /**
   * POST /api/admin/coverage/bulk-actions
   * Perform bulk operations on coverage analyses
   */
  app.post('/api/admin/coverage/bulk-actions',
    EntitlementMiddleware.requireCapability('admin.coverage.bulk_operations'),
    async (req: Request, res: Response) => {
      try {
        const validatedData = bulkCoverageActionSchema.parse(req.body);
        
        const results = [];
        let successCount = 0;
        let errorCount = 0;

        for (const analysisId of validatedData.analysisIds) {
          try {
            let result;
            switch (validatedData.action) {
              case 'approve':
                result = await storage.updateSystemCoverageAnalysisStatus?.(analysisId, 'completed');
                break;
              case 'reject':
                result = await storage.updateSystemCoverageAnalysisStatus?.(analysisId, 'failed');
                break;
              case 'rerun':
                // Trigger new analysis
                const newAnalysis = await capabilityRegistrar.generateCoverageReport();
                result = { rerun: true, newAnalysisId: `cov_${Date.now()}_${Math.random().toString(36).substr(2, 9)}` };
                break;
              case 'archive':
                result = await storage.archiveSystemCoverageAnalysis?.(analysisId);
                break;
              default:
                throw new Error(`Unsupported action: ${validatedData.action}`);
            }
            
            results.push({
              analysisId,
              success: true,
              result
            });
            successCount++;
          } catch (error) {
            results.push({
              analysisId,
              success: false,
              error: error instanceof Error ? error.message : 'Unknown error'
            });
            errorCount++;
          }
        }

        // Log bulk action audit trail
        await storage.createCoverageValidationAuditLog?.({
          adminUserId: (req as any).user?.id || null,
          adminEmail: (req as any).user?.email || 'system',
          adminRole: (req as any).user?.role || 'unknown',
          action: 'emergency_override',
          actionCategory: 'coverage_analysis',
          description: `Bulk ${validatedData.action} operation on ${validatedData.analysisIds.length} coverage analyses`,
          targetResourceType: 'coverage_analysis',
          affectedCapabilities: validatedData.analysisIds.length,
          ipAddress: req.ip,
          userAgent: req.get('User-Agent') || '',
          estimatedImpact: validatedData.analysisIds.length > 10 ? 'high' : 'medium'
        });

        res.json({
          success: true,
          results,
          summary: {
            total: validatedData.analysisIds.length,
            successful: successCount,
            failed: errorCount
          },
          message: `Bulk ${validatedData.action} operation completed`
        });
      } catch (error) {
        console.error('❌ Error performing bulk coverage action:', error);
        if (error instanceof z.ZodError) {
          res.status(400).json({ 
            success: false, 
            error: 'Invalid request data',
            details: error.errors 
          });
        } else {
          res.status(500).json({ 
            success: false, 
            error: 'Failed to perform bulk coverage operation' 
          });
        }
      }
    }
  );

  // ==================================================================================
  // DASHBOARD AND ANALYTICS
  // ==================================================================================

  /**
   * GET /api/admin/coverage/dashboard
   * Get coverage validation dashboard data
   */
  app.get('/api/admin/coverage/dashboard',
    EntitlementMiddleware.requireCapability('admin.coverage.dashboard.read'),
    async (req: Request, res: Response) => {
      try {
        // Get latest coverage analysis
        const latestAnalysis = await storage.getLatestSystemCoverageAnalysis?.();
        
        // Get coverage trend data (last 30 days)
        const trendData = await storage.getCoverageTrendData?.(30);
        
        // Get system health metrics
        const healthMetrics = await storage.getSystemHealthMetrics?.();
        
        // Get active validation rules count
        const activeRules = await storage.getActiveValidationRulesCount?.();
        
        // Get CI/CD check status
        const ciCheckStatus = await storage.getCiCheckStatusSummary?.();
        
        // Get QA workflow status
        const qaWorkflowStatus = await storage.getQaWorkflowStatusSummary?.();

        const dashboardData = {
          currentCoverage: {
            overallScore: latestAnalysis?.overallCoverageScore || 0,
            testCoverage: latestAnalysis?.testCoverage || 0,
            branchCoverage: latestAnalysis?.branchCoverage || 0,
            functionCoverage: latestAnalysis?.functionCoverage || 0,
            totalCapabilities: latestAnalysis?.totalCapabilities || 0,
            activeCapabilities: latestAnalysis?.activeCapabilities || 0
          },
          trends: trendData || [],
          systemHealth: healthMetrics || {},
          governance: {
            activeValidationRules: activeRules || 0,
            ciChecksEnabled: ciCheckStatus?.enabled || 0,
            ciChecksTotal: ciCheckStatus?.total || 0,
            qaWorkflowsActive: qaWorkflowStatus?.active || 0,
            qaWorkflowsTotal: qaWorkflowStatus?.total || 0
          },
          lastUpdated: latestAnalysis?.completedAt || new Date()
        };

        res.json({
          success: true,
          dashboard: dashboardData
        });
      } catch (error) {
        console.error('❌ Error retrieving coverage dashboard:', error);
        res.status(500).json({ 
          success: false, 
          error: 'Failed to retrieve coverage validation dashboard data' 
        });
      }
    }
  );
}

// Helper function to generate coverage recommendations
function generateCoverageRecommendations(analysis: SelectSystemCoverageAnalysis): string[] {
  const recommendations = [];
  
  if (Number(analysis.overallCoverageScore) < 80) {
    recommendations.push('Overall coverage is below 80%. Consider increasing test coverage for critical capabilities.');
  }
  
  if (Number(analysis.testCoverage || 0) < 70) {
    recommendations.push('Test coverage is below 70%. Add unit tests for uncovered code paths.');
  }
  
  if (Number(analysis.branchCoverage || 0) < 60) {
    recommendations.push('Branch coverage is below 60%. Ensure all code branches are tested.');
  }
  
  if (analysis.riskLevel === 'high' || analysis.riskLevel === 'critical') {
    recommendations.push('High risk level detected. Review coverage issues and address critical gaps.');
  }
  
  if (analysis.qualityGateStatus === 'failed') {
    recommendations.push('Quality gate failed. Address failing checks before proceeding.');
  }
  
  return recommendations;
}