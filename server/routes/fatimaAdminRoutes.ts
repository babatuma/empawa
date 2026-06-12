/**
 * FATIMA AI PUBLISHING CONTROL ADMIN ROUTES
 * 
 * Comprehensive admin console routes for AI-powered market intelligence publishing
 * Includes dataset management, publication control, API management, and quality monitoring
 * 
 * All routes are protected with EntitlementMiddleware for admin access control
 */

import type { Express, Request, Response } from "express";
import { storage } from "../storage";
import { EntitlementMiddleware } from "../../shared/middleware/EntitlementMiddleware";
import { fatimaPublishingService } from "../services/fatimaPublishingService";
import { fatimaApiManagementService } from "../services/fatimaApiManagementService";
import { fatimaQualityService } from "../services/fatimaQualityService";
import { 
  insertFatimaDatasetSchema,
  insertFatimaPublicationSchema,
  insertFatimaApiEndpointSchema,
  insertFatimaQualityMetricSchema,
  insertFatimaContentSettingSchema,
  insertAdminAuditLogSchema 
} from "@shared/schema";
import { z } from "zod";

/**
 * Register all Fatima AI publishing control admin routes
 */
export function registerFatimaAdminRoutes(app: Express): void {
  console.log('🧠 Registering Fatima AI Publishing Control Admin Routes');

  // ==================================================================================
  // ADMIN DASHBOARD ROUTES
  // ==================================================================================

  /**
   * GET /api/admin/fatima/dashboard - Main admin dashboard data
   */
  app.get('/api/admin/fatima/dashboard', 
    EntitlementMiddleware.protect({
      requiredCapability: 'fatima_admin_dashboard',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const [
          publishingDashboard,
          qualityDashboard,
          apiAnalytics,
          systemStatus
        ] = await Promise.all([
          fatimaPublishingService.getPublishingDashboard(),
          fatimaQualityService.getQualityDashboard('7d'),
          fatimaApiManagementService.getApiAnalyticsDashboard('24h'),
          storage.getFatimaSystemStatus()
        ]);

        const dashboard = {
          publishing: publishingDashboard,
          quality: qualityDashboard,
          api: apiAnalytics,
          system: systemStatus,
          summary: {
            totalDatasets: publishingDashboard.recentDatasets.length,
            publishedToday: publishingDashboard.publishedToday,
            averageQuality: qualityDashboard.overallAccuracy,
            activeEndpoints: apiAnalytics.activeEndpoints,
            systemHealth: systemStatus.aiServices.status
          }
        };

        res.json(dashboard);
      } catch (error) {
        console.error('❌ Error fetching Fatima admin dashboard:', error);
        res.status(500).json({ error: 'Failed to fetch dashboard data' });
      }
    }
  );

  /**
   * GET /api/admin/fatima/system-status - System health and status
   */
  app.get('/api/admin/fatima/system-status',
    EntitlementMiddleware.requireAdmin(),
    async (req: Request, res: Response) => {
      try {
        const systemStatus = await storage.getFatimaSystemStatus();
        const healthChecks = await fatimaApiManagementService.getAllEndpointHealth();
        
        const overview = {
          ...systemStatus,
          endpoints: {
            total: healthChecks.length,
            healthy: healthChecks.filter(h => h.status === 'healthy').length,
            degraded: healthChecks.filter(h => h.status === 'degraded').length,
            down: healthChecks.filter(h => h.status === 'down').length
          },
          lastCheck: new Date()
        };

        res.json(overview);
      } catch (error) {
        console.error('❌ Error fetching system status:', error);
        res.status(500).json({ error: 'Failed to fetch system status' });
      }
    }
  );

  // ==================================================================================
  // DATASET MANAGEMENT ROUTES
  // ==================================================================================

  /**
   * GET /api/admin/fatima/datasets - List datasets with filtering
   */
  app.get('/api/admin/fatima/datasets',
    EntitlementMiddleware.protect({
      requiredCapability: 'fatima_dataset_read',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const { status, datasetType, generatedBy, geographicScope, qualityMin, qualityMax, limit = 50, offset = 0 } = req.query;
        
        const filters: any = {};
        if (status) filters.status = status as string;
        if (datasetType) filters.datasetType = datasetType as string;
        if (generatedBy) filters.generatedBy = generatedBy as string;
        if (geographicScope) filters.geographicScope = geographicScope as string;
        if (qualityMin || qualityMax) {
          filters.qualityScore = {};
          if (qualityMin) filters.qualityScore.min = parseInt(qualityMin as string);
          if (qualityMax) filters.qualityScore.max = parseInt(qualityMax as string);
        }

        const result = await storage.getFatimaDatasets(
          filters,
          { limit: parseInt(limit as string), offset: parseInt(offset as string) }
        );

        res.json(result);
      } catch (error) {
        console.error('❌ Error fetching datasets:', error);
        res.status(500).json({ error: 'Failed to fetch datasets' });
      }
    }
  );

  /**
   * GET /api/admin/fatima/datasets/:id - Get specific dataset
   */
  app.get('/api/admin/fatima/datasets/:id',
    EntitlementMiddleware.protect({
      requiredCapability: 'fatima_dataset_read',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const datasetId = parseInt(req.params.id);
        const dataset = await storage.getFatimaDataset(datasetId);
        
        if (!dataset) {
          return res.status(404).json({ error: 'Dataset not found' });
        }

        // Get version history if it's a versioned dataset
        const versionHistory = dataset.parentDatasetId ? 
          await storage.getFatimaDatasetVersionHistory(dataset.parentDatasetId) : [];

        res.json({ dataset, versionHistory });
      } catch (error) {
        console.error('❌ Error fetching dataset:', error);
        res.status(500).json({ error: 'Failed to fetch dataset' });
      }
    }
  );

  /**
   * POST /api/admin/fatima/datasets - Create new dataset
   */
  app.post('/api/admin/fatima/datasets',
    EntitlementMiddleware.protect({
      requiredCapability: 'fatima_dataset_create',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const validatedData = insertFatimaDatasetSchema.parse(req.body);
        const result = await fatimaPublishingService.submitDataset({
          name: validatedData.name,
          description: validatedData.description || '',
          datasetType: validatedData.datasetType,
          dataPayload: validatedData.dataPayload,
          metadata: validatedData.metadata || {},
          generatedBy: validatedData.generatedBy || 'admin',
          sourceDataPoints: validatedData.sourceDataPoints || 0,
          geographicScope: validatedData.geographicScope || '',
          timeRange: validatedData.timeRange || '7d'
        });

        res.status(201).json(result);
      } catch (error) {
        if (error instanceof z.ZodError) {
          return res.status(400).json({ error: 'Validation error', details: error.errors });
        }
        console.error('❌ Error creating dataset:', error);
        res.status(500).json({ error: 'Failed to create dataset' });
      }
    }
  );

  /**
   * PUT /api/admin/fatima/datasets/:id - Update dataset
   */
  app.put('/api/admin/fatima/datasets/:id',
    EntitlementMiddleware.protect({
      requiredCapability: 'fatima_dataset_update',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const datasetId = parseInt(req.params.id);
        const updates = req.body;
        
        const updatedDataset = await storage.updateFatimaDataset(datasetId, updates);
        
        if (!updatedDataset) {
          return res.status(404).json({ error: 'Dataset not found' });
        }

        res.json(updatedDataset);
      } catch (error) {
        console.error('❌ Error updating dataset:', error);
        res.status(500).json({ error: 'Failed to update dataset' });
      }
    }
  );

  /**
   * POST /api/admin/fatima/datasets/:id/review - Review dataset
   */
  app.post('/api/admin/fatima/datasets/:id/review',
    EntitlementMiddleware.protect({
      requiredCapability: 'fatima_dataset_review',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const datasetId = parseInt(req.params.id);
        const { status, reviewNotes, qualityOverride } = req.body;
        const reviewedBy = req.userId!;

        if (!['approved', 'rejected'].includes(status)) {
          return res.status(400).json({ error: 'Invalid review status' });
        }

        const result = await fatimaPublishingService.reviewDataset({
          datasetId,
          reviewedBy,
          reviewNotes: reviewNotes || '',
          status: status as 'approved' | 'rejected',
          qualityOverride
        });

        if (!result) {
          return res.status(404).json({ error: 'Dataset not found or cannot be reviewed' });
        }

        // Log the review action for audit compliance
        try {
          await storage.createAdminAuditLog({
            userId: reviewedBy,
            action: status === 'approved' ? 'APPROVE' : 'REJECT',
            resource: 'fatima_dataset',
            resourceId: datasetId.toString(),
            capability: 'fatima_dataset_review',
            newValues: { 
              status,
              reviewNotes: reviewNotes || '',
              qualityOverride
            },
            severity: 'medium',
            success: true,
            ipAddress: req.ip,
            userAgent: req.get('User-Agent')
          });
        } catch (auditError) {
          console.error('⚠️ Failed to log audit entry for dataset review:', auditError);
        }

        res.json(result);
      } catch (error) {
        console.error('❌ Error reviewing dataset:', error);
        res.status(500).json({ error: 'Failed to review dataset' });
      }
    }
  );

  /**
   * POST /api/admin/fatima/datasets/:id/approve - Final approval for publication
   */
  app.post('/api/admin/fatima/datasets/:id/approve',
    EntitlementMiddleware.protect({
      requiredCapability: 'fatima_dataset_approve',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const datasetId = parseInt(req.params.id);
        const { approvalNotes, publishImmediately = false } = req.body;
        const approvedBy = req.userId!;

        const result = await fatimaPublishingService.approveDatasetForPublication({
          datasetId,
          approvedBy,
          approvalNotes: approvalNotes || '',
          publishImmediately
        });

        // Log the approval action for audit compliance
        try {
          await storage.createAdminAuditLog({
            userId: approvedBy,
            action: 'APPROVE',
            resource: 'fatima_dataset',
            resourceId: datasetId.toString(),
            capability: 'fatima_dataset_approve',
            newValues: { 
              status: 'approved', 
              approvalNotes: approvalNotes || '', 
              publishImmediately 
            },
            severity: 'high',
            success: true,
            ipAddress: req.ip,
            userAgent: req.get('User-Agent')
          });
        } catch (auditError) {
          console.error('⚠️ Failed to log audit entry for dataset approval:', auditError);
        }

        res.json(result);
      } catch (error) {
        console.error('❌ Error approving dataset:', error);
        res.status(500).json({ error: 'Failed to approve dataset' });
      }
    }
  );

  /**
   * POST /api/admin/fatima/datasets/:id/version - Create new version
   */
  app.post('/api/admin/fatima/datasets/:id/version',
    EntitlementMiddleware.protect({
      requiredCapability: 'fatima_dataset_version',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const parentDatasetId = parseInt(req.params.id);
        const { newVersion, dataPayload, metadata, versionNotes } = req.body;
        const updatedBy = req.userId!;

        const result = await fatimaPublishingService.createDatasetVersion({
          parentDatasetId,
          newVersion,
          dataPayload,
          metadata: metadata || {},
          versionNotes: versionNotes || '',
          updatedBy
        });

        res.status(201).json(result);
      } catch (error) {
        console.error('❌ Error creating dataset version:', error);
        res.status(500).json({ error: 'Failed to create dataset version' });
      }
    }
  );

  // ==================================================================================
  // PUBLICATION MANAGEMENT ROUTES
  // ==================================================================================

  /**
   * GET /api/admin/fatima/publications - List publications
   */
  app.get('/api/admin/fatima/publications',
    EntitlementMiddleware.protect({
      requiredCapability: 'fatima_publication_read',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const { status, accessLevel, contentType, publishedBy, tags, categories, limit = 50, offset = 0 } = req.query;
        
        const filters: any = {};
        if (status) filters.status = status as string;
        if (accessLevel) filters.accessLevel = accessLevel as string;
        if (contentType) filters.contentType = contentType as string;
        if (publishedBy) filters.publishedBy = parseInt(publishedBy as string);
        if (tags) filters.tags = (tags as string).split(',');
        if (categories) filters.categories = (categories as string).split(',');

        const result = await storage.getFatimaPublications(
          filters,
          { limit: parseInt(limit as string), offset: parseInt(offset as string) }
        );

        res.json(result);
      } catch (error) {
        console.error('❌ Error fetching publications:', error);
        res.status(500).json({ error: 'Failed to fetch publications' });
      }
    }
  );

  /**
   * POST /api/admin/fatima/publications - Create publication
   */
  app.post('/api/admin/fatima/publications',
    EntitlementMiddleware.protect({
      requiredCapability: 'fatima_publication_create',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const { datasetId, autoGenerateContent, customTitle, customSummary, accessLevel, contentType } = req.body;
        const publishedBy = req.userId!;

        const publication = await fatimaPublishingService.createPublication({
          datasetId: parseInt(datasetId),
          publishedBy,
          autoGenerateContent: autoGenerateContent !== false,
          customTitle,
          customSummary,
          accessLevel,
          contentType
        });

        res.status(201).json(publication);
      } catch (error) {
        console.error('❌ Error creating publication:', error);
        res.status(500).json({ error: 'Failed to create publication' });
      }
    }
  );

  /**
   * POST /api/admin/fatima/publications/:id/publish - Publish publication
   */
  app.post('/api/admin/fatima/publications/:id/publish',
    EntitlementMiddleware.protect({
      requiredCapability: 'fatima_publication_publish',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const publicationId = parseInt(req.params.id);
        const publishedBy = req.userId!;

        const result = await fatimaPublishingService.publishPublication(publicationId, publishedBy);
        
        if (!result) {
          return res.status(404).json({ error: 'Publication not found' });
        }

        // Log the publication action for audit compliance
        try {
          await storage.createAdminAuditLog({
            userId: publishedBy,
            action: 'UPDATE',
            resource: 'fatima_publication',
            resourceId: publicationId.toString(),
            capability: 'fatima_publication_publish',
            newValues: { 
              status: 'published',
              publishedAt: new Date().toISOString()
            },
            severity: 'high',
            success: true,
            ipAddress: req.ip,
            userAgent: req.get('User-Agent')
          });
        } catch (auditError) {
          console.error('⚠️ Failed to log audit entry for publication:', auditError);
        }

        res.json(result);
      } catch (error) {
        console.error('❌ Error publishing publication:', error);
        res.status(500).json({ error: 'Failed to publish publication' });
      }
    }
  );

  /**
   * GET /api/admin/fatima/publications/preview/:datasetId - Generate publication preview
   */
  app.get('/api/admin/fatima/publications/preview/:datasetId',
    EntitlementMiddleware.protect({
      requiredCapability: 'fatima_publication_read',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const datasetId = parseInt(req.params.datasetId);
        const preview = await fatimaPublishingService.generatePublicationPreview(datasetId);
        
        res.json(preview);
      } catch (error) {
        console.error('❌ Error generating preview:', error);
        res.status(500).json({ error: 'Failed to generate preview' });
      }
    }
  );

  // ==================================================================================
  // API ENDPOINT MANAGEMENT ROUTES
  // ==================================================================================

  /**
   * GET /api/admin/fatima/api-endpoints - List API endpoints
   */
  app.get('/api/admin/fatima/api-endpoints',
    EntitlementMiddleware.protect({
      requiredCapability: 'fatima_api_read',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const { accessLevel, isActive, publicationId, method } = req.query;
        
        const filters: any = {};
        if (accessLevel) filters.accessLevel = accessLevel as string;
        if (isActive !== undefined) filters.isActive = isActive === 'true';
        if (publicationId) filters.publicationId = parseInt(publicationId as string);
        if (method) filters.method = method as string;

        const endpoints = await fatimaApiManagementService.getApiEndpoints(filters);
        res.json(endpoints);
      } catch (error) {
        console.error('❌ Error fetching API endpoints:', error);
        res.status(500).json({ error: 'Failed to fetch API endpoints' });
      }
    }
  );

  /**
   * POST /api/admin/fatima/api-endpoints - Create API endpoint
   */
  app.post('/api/admin/fatima/api-endpoints',
    EntitlementMiddleware.protect({
      requiredCapability: 'fatima_api_create',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const { publicationId, path, method, description, accessLevel, rateLimits, accessControl, responseConfig } = req.body;

        const endpoint = await fatimaApiManagementService.createApiEndpoint({
          publicationId: publicationId ? parseInt(publicationId) : undefined,
          path,
          method,
          description,
          accessLevel,
          rateLimits,
          accessControl,
          responseConfig
        });

        res.status(201).json(endpoint);
      } catch (error) {
        console.error('❌ Error creating API endpoint:', error);
        res.status(500).json({ error: 'Failed to create API endpoint' });
      }
    }
  );

  /**
   * GET /api/admin/fatima/api-endpoints/:id/stats - Get endpoint usage statistics
   */
  app.get('/api/admin/fatima/api-endpoints/:id/stats',
    EntitlementMiddleware.protect({
      requiredCapability: 'fatima_api_read',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const endpointId = parseInt(req.params.id);
        const { timeRange = '24h' } = req.query;

        const stats = await fatimaApiManagementService.getApiUsageStats(
          endpointId, 
          timeRange as '24h' | '7d' | '30d'
        );

        res.json(stats);
      } catch (error) {
        console.error('❌ Error fetching API stats:', error);
        res.status(500).json({ error: 'Failed to fetch API statistics' });
      }
    }
  );

  /**
   * POST /api/admin/fatima/api-endpoints/:id/deactivate - Deactivate endpoint
   */
  app.post('/api/admin/fatima/api-endpoints/:id/deactivate',
    EntitlementMiddleware.protect({
      requiredCapability: 'fatima_api_update',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const endpointId = parseInt(req.params.id);
        const { reason } = req.body;

        const success = await fatimaApiManagementService.deactivateApiEndpoint(endpointId, reason);
        
        if (!success) {
          return res.status(404).json({ error: 'Endpoint not found' });
        }

        res.json({ success: true, message: 'Endpoint deactivated successfully' });
      } catch (error) {
        console.error('❌ Error deactivating endpoint:', error);
        res.status(500).json({ error: 'Failed to deactivate endpoint' });
      }
    }
  );

  /**
   * GET /api/admin/fatima/api-endpoints/health - Get all endpoint health status
   */
  app.get('/api/admin/fatima/api-endpoints/health',
    EntitlementMiddleware.protect({
      requiredCapability: 'fatima_api_read',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const healthChecks = await fatimaApiManagementService.getAllEndpointHealth();
        res.json(healthChecks);
      } catch (error) {
        console.error('❌ Error fetching endpoint health:', error);
        res.status(500).json({ error: 'Failed to fetch endpoint health' });
      }
    }
  );

  // ==================================================================================
  // QUALITY METRICS AND MONITORING ROUTES
  // ==================================================================================

  /**
   * GET /api/admin/fatima/quality/dashboard - Quality dashboard
   */
  app.get('/api/admin/fatima/quality/dashboard',
    EntitlementMiddleware.protect({
      requiredCapability: 'fatima_quality_read',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const { timeRange = '7d' } = req.query;
        const dashboard = await fatimaQualityService.getQualityDashboard(timeRange as '24h' | '7d' | '30d');
        
        res.json(dashboard);
      } catch (error) {
        console.error('❌ Error fetching quality dashboard:', error);
        res.status(500).json({ error: 'Failed to fetch quality dashboard' });
      }
    }
  );

  /**
   * POST /api/admin/fatima/quality/metrics - Record quality metric
   */
  app.post('/api/admin/fatima/quality/metrics',
    EntitlementMiddleware.protect({
      requiredCapability: 'fatima_quality_write',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const { datasetId, publicationId, endpointId, metricType, metricValue, measurementPeriod, context, sampleSize, metadata } = req.body;

        const metric = await fatimaQualityService.recordQualityMetric({
          datasetId: datasetId ? parseInt(datasetId) : undefined,
          publicationId: publicationId ? parseInt(publicationId) : undefined,
          endpointId: endpointId ? parseInt(endpointId) : undefined,
          metricType,
          metricValue: parseFloat(metricValue),
          measurementPeriod,
          context,
          sampleSize: sampleSize ? parseInt(sampleSize) : undefined,
          metadata
        });

        res.status(201).json(metric);
      } catch (error) {
        console.error('❌ Error recording quality metric:', error);
        res.status(500).json({ error: 'Failed to record quality metric' });
      }
    }
  );

  /**
   * POST /api/admin/fatima/quality/feedback - Record user feedback
   */
  app.post('/api/admin/fatima/quality/feedback',
    EntitlementMiddleware.protect({
      requiredCapability: 'fatima_quality_write',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const { datasetId, publicationId, endpointId, score, comment, category } = req.body;
        const userId = req.userId!;

        const success = await fatimaQualityService.recordUserFeedback({
          userId,
          datasetId: datasetId ? parseInt(datasetId) : undefined,
          publicationId: publicationId ? parseInt(publicationId) : undefined,
          endpointId: endpointId ? parseInt(endpointId) : undefined,
          score: parseInt(score),
          comment,
          category
        });

        res.json({ success });
      } catch (error) {
        console.error('❌ Error recording user feedback:', error);
        res.status(500).json({ error: 'Failed to record user feedback' });
      }
    }
  );

  /**
   * GET /api/admin/fatima/quality/trends - Get quality trends
   */
  app.get('/api/admin/fatima/quality/trends',
    EntitlementMiddleware.protect({
      requiredCapability: 'fatima_quality_read',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const { metricType, timeRange = '30d' } = req.query;
        
        if (!metricType) {
          return res.status(400).json({ error: 'metricType is required' });
        }

        const trends = await fatimaQualityService.getQualityTrends(
          metricType as string,
          timeRange as '7d' | '30d' | '90d'
        );

        res.json(trends);
      } catch (error) {
        console.error('❌ Error fetching quality trends:', error);
        res.status(500).json({ error: 'Failed to fetch quality trends' });
      }
    }
  );

  /**
   * GET /api/admin/fatima/quality/benchmarks - Get quality benchmarks
   */
  app.get('/api/admin/fatima/quality/benchmarks',
    EntitlementMiddleware.protect({
      requiredCapability: 'fatima_quality_read',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const benchmarks = await fatimaQualityService.getQualityBenchmarks();
        res.json(benchmarks);
      } catch (error) {
        console.error('❌ Error fetching quality benchmarks:', error);
        res.status(500).json({ error: 'Failed to fetch quality benchmarks' });
      }
    }
  );

  /**
   * GET /api/admin/fatima/quality/alerts - Get active quality alerts
   */
  app.get('/api/admin/fatima/quality/alerts',
    EntitlementMiddleware.protect({
      requiredCapability: 'fatima_quality_read',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const alerts = fatimaQualityService.getActiveAlerts();
        res.json(alerts);
      } catch (error) {
        console.error('❌ Error fetching quality alerts:', error);
        res.status(500).json({ error: 'Failed to fetch quality alerts' });
      }
    }
  );

  /**
   * POST /api/admin/fatima/quality/alerts/:id/acknowledge - Acknowledge quality alert
   */
  app.post('/api/admin/fatima/quality/alerts/:id/acknowledge',
    EntitlementMiddleware.protect({
      requiredCapability: 'fatima_quality_write',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const alertId = req.params.id;
        const acknowledgedBy = req.userId!;

        const success = await fatimaQualityService.acknowledgeAlert(alertId, acknowledgedBy);
        
        if (!success) {
          return res.status(404).json({ error: 'Alert not found' });
        }

        res.json({ success: true, message: 'Alert acknowledged successfully' });
      } catch (error) {
        console.error('❌ Error acknowledging alert:', error);
        res.status(500).json({ error: 'Failed to acknowledge alert' });
      }
    }
  );

  // ==================================================================================
  // CONTENT SETTINGS AND FEATURE TOGGLES ROUTES
  // ==================================================================================

  /**
   * GET /api/admin/fatima/content-settings - List content settings/feature toggles
   */
  app.get('/api/admin/fatima/content-settings',
    EntitlementMiddleware.protect({
      requiredCapability: 'fatima_settings_read',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const { category, status, globalEnabled, managedBy } = req.query;
        
        const filters: any = {};
        if (category) filters.category = category as string;
        if (status) filters.status = status as string;
        if (globalEnabled !== undefined) filters.globalEnabled = globalEnabled === 'true';
        if (managedBy) filters.managedBy = parseInt(managedBy as string);

        const settings = await storage.getFatimaContentSettings(filters);
        res.json(settings);
      } catch (error) {
        console.error('❌ Error fetching content settings:', error);
        res.status(500).json({ error: 'Failed to fetch content settings' });
      }
    }
  );

  /**
   * POST /api/admin/fatima/content-settings - Create content setting
   */
  app.post('/api/admin/fatima/content-settings',
    EntitlementMiddleware.protect({
      requiredCapability: 'fatima_settings_write',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const validatedData = insertFatimaContentSettingSchema.parse({
          ...req.body,
          managedBy: req.userId
        });
        
        const setting = await storage.createFatimaContentSetting(validatedData);
        res.status(201).json(setting);
      } catch (error) {
        if (error instanceof z.ZodError) {
          return res.status(400).json({ error: 'Validation error', details: error.errors });
        }
        console.error('❌ Error creating content setting:', error);
        res.status(500).json({ error: 'Failed to create content setting' });
      }
    }
  );

  /**
   * POST /api/admin/fatima/content-settings/:featureName/toggle - Toggle feature
   */
  app.post('/api/admin/fatima/content-settings/:featureName/toggle',
    EntitlementMiddleware.protect({
      requiredCapability: 'fatima_settings_write',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const featureName = req.params.featureName;
        const { enabled } = req.body;
        const managedBy = req.userId!;

        const success = await storage.toggleFatimaFeature(featureName, enabled, managedBy);
        
        if (!success) {
          return res.status(404).json({ error: 'Feature not found' });
        }

        res.json({ success: true, message: `Feature ${enabled ? 'enabled' : 'disabled'} successfully` });
      } catch (error) {
        console.error('❌ Error toggling feature:', error);
        res.status(500).json({ error: 'Failed to toggle feature' });
      }
    }
  );

  /**
   * GET /api/admin/fatima/content-settings/:featureName/status - Get feature status
   */
  app.get('/api/admin/fatima/content-settings/:featureName/status',
    EntitlementMiddleware.protect({
      requiredCapability: 'fatima_settings_read',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const featureName = req.params.featureName;
        const { tenantId, userId, region } = req.query;

        const status = await storage.getFatimaFeatureStatus(
          featureName,
          tenantId as string,
          userId ? parseInt(userId as string) : undefined,
          region as string
        );

        res.json(status);
      } catch (error) {
        console.error('❌ Error fetching feature status:', error);
        res.status(500).json({ error: 'Failed to fetch feature status' });
      }
    }
  );

  // ==================================================================================
  // REPORTS AND ANALYTICS ROUTES
  // ==================================================================================

  /**
   * GET /api/admin/fatima/reports/usage - Generate usage report
   */
  app.get('/api/admin/fatima/reports/usage',
    EntitlementMiddleware.protect({
      requiredCapability: 'fatima_reports_read',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const { timeRange = '30d', format = 'json' } = req.query;

        const report = await fatimaApiManagementService.generateUsageReport(
          timeRange as '24h' | '7d' | '30d',
          format as 'json' | 'csv'
        );

        if (format === 'csv') {
          res.setHeader('Content-Type', 'text/csv');
          res.setHeader('Content-Disposition', `attachment; filename="fatima-usage-${timeRange}.csv"`);
          res.send(report.data);
        } else {
          res.json(report);
        }
      } catch (error) {
        console.error('❌ Error generating usage report:', error);
        res.status(500).json({ error: 'Failed to generate usage report' });
      }
    }
  );

  console.log('✅ Fatima AI Publishing Control Admin Routes registered successfully');
}