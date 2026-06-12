/**
 * MOBILE APP RELEASE MANAGEMENT ADMIN ROUTES
 * 
 * Comprehensive admin console routes for mobile app deployment and configuration
 * Includes feature flag management, release pipeline, remote config, and analytics
 * 
 * All routes are protected with EntitlementMiddleware for admin access control
 */

import type { Express, Request, Response } from "express";
import { storage } from "../storage";
import { EntitlementMiddleware } from "../../shared/middleware/EntitlementMiddleware";
import { getFeatureFlags, isFeatureEnabled, type FeatureFlags } from "../../shared/featureFlags";
import { 
  insertMobileAppAdminSettingsSchema,
  insertFeatureFlagManagementSchema,
  insertAppReleaseManagementSchema,
  insertRemoteConfigAdministrationSchema,
  insertMobileAppAuditLogsSchema,
  insertMobileAppEmergencyControlsSchema
} from "@shared/schema";
import { z } from "zod";

// Extend Express Request to include user property added by authentication middleware
declare module 'express-serve-static-core' {
  interface Request {
    user?: {
      id: number;
      email: string;
      role?: string;
    };
  }
}

/**
 * Register all Mobile App Release Management admin routes
 */
export function registerMobileAppAdminRoutes(app: Express): void {
  console.log('📱 Registering Mobile App Release Management Admin Routes');

  // ==================================================================================
  // MOBILE APP ADMIN DASHBOARD ROUTES
  // ==================================================================================

  /**
   * GET /api/admin/mobile-app/dashboard - Main mobile app admin dashboard
   */
  app.get('/api/admin/mobile-app/dashboard', 
    EntitlementMiddleware.protect({
      requiredCapability: 'mobile_app_admin_dashboard',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const [
          activeFeatureFlags,
          recentReleases,
          emergencyControls,
          appAnalytics
        ] = await Promise.all([
          storage.getActiveFeatureFlags(),
          storage.getRecentAppReleases(10),
          storage.getActiveEmergencyControls(),
          storage.getMobileAppAnalytics('7d')
        ]);

        const dashboard = {
          featureFlags: {
            total: activeFeatureFlags.length,
            active: activeFeatureFlags.filter(ff => ff.status === 'active').length,
            scheduled: activeFeatureFlags.filter(ff => ff.status === 'draft' && ff.rolloutStartDate).length,
            emergency: activeFeatureFlags.filter(ff => ff.emergencyStop).length
          },
          releases: {
            recent: recentReleases,
            totalReleases: recentReleases.length,
            pendingApproval: recentReleases.filter(r => r.status === 'testing').length,
            live: recentReleases.filter(r => r.status === 'released').length
          },
          emergencyControls: {
            active: emergencyControls,
            killSwitches: emergencyControls.filter(ec => ec.controlType === 'kill_switch').length,
            forceUpdates: emergencyControls.filter(ec => ec.controlType === 'forced_update').length,
            maintenance: emergencyControls.filter(ec => ec.controlType === 'maintenance_mode').length
          },
          analytics: appAnalytics,
          summary: {
            totalActiveUsers: appAnalytics.totalActiveUsers || 0,
            appVersionDistribution: appAnalytics.versionDistribution || {},
            crashRate: appAnalytics.crashRate || 0,
            averageSessionDuration: appAnalytics.averageSessionDuration || 0
          }
        };

        res.json(dashboard);
      } catch (error) {
        console.error('❌ Error fetching mobile app admin dashboard:', error);
        res.status(500).json({ error: 'Failed to fetch dashboard data' });
      }
    }
  );

  // ==================================================================================
  // FEATURE FLAG MANAGEMENT ROUTES
  // ==================================================================================

  /**
   * GET /api/admin/mobile-app/feature-flags - List all feature flags
   */
  app.get('/api/admin/mobile-app/feature-flags',
    EntitlementMiddleware.protect({
      requiredCapability: 'mobile_app_feature_flags_read',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const { status, platform, rolloutType } = req.query;
        const filters: any = {};
        
        if (status) filters.status = status;
        if (platform) filters.platform = platform;
        if (rolloutType) filters.rolloutType = rolloutType;

        const featureFlags = await storage.getFeatureFlags(filters);
        
        // Get current feature flag values from system
        const currentFlags = getFeatureFlags();
        
        // Merge database config with current system state
        const enrichedFlags = featureFlags.map(flag => ({
          ...flag,
          currentValue: currentFlags[flag.flagKey as keyof FeatureFlags] || false,
          isSystemDefined: Object.keys(currentFlags).includes(flag.flagKey)
        }));

        res.json(enrichedFlags);
      } catch (error) {
        console.error('❌ Error fetching feature flags:', error);
        res.status(500).json({ error: 'Failed to fetch feature flags' });
      }
    }
  );

  /**
   * POST /api/admin/mobile-app/feature-flags - Create new feature flag
   */
  app.post('/api/admin/mobile-app/feature-flags',
    EntitlementMiddleware.protect({
      requiredCapability: 'mobile_app_feature_flags_write',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const flagData = insertFeatureFlagManagementSchema.parse(req.body);
        
        const featureFlag = await storage.createFeatureFlag({
          ...flagData,
          createdBy: req.user?.id,
          updatedBy: req.user?.id
        });

        // Log the action
        await storage.createMobileAppAuditLog({
          action: 'feature_flag_toggled',
          resourceType: 'feature_flag',
          resourceId: featureFlag.id.toString(),
          resourceName: featureFlag.flagName,
          adminUserId: req.user?.id,
          adminUserEmail: req.user?.email,
          changeDetails: { action: 'created', flagData },
          newValue: featureFlag,
          severity: 'medium'
        });

        res.status(201).json(featureFlag);
      } catch (error) {
        console.error('❌ Error creating feature flag:', error);
        if (error instanceof z.ZodError) {
          res.status(400).json({ error: 'Invalid feature flag data', details: error.errors });
        } else {
          res.status(500).json({ error: 'Failed to create feature flag' });
        }
      }
    }
  );

  /**
   * PUT /api/admin/mobile-app/feature-flags/:id - Update feature flag
   */
  app.put('/api/admin/mobile-app/feature-flags/:id',
    EntitlementMiddleware.protect({
      requiredCapability: 'mobile_app_feature_flags_write',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const flagId = parseInt(req.params.id);
        const updateData = insertFeatureFlagManagementSchema.partial().parse(req.body);
        
        const existingFlag = await storage.getFeatureFlag(flagId);
        if (!existingFlag) {
          return res.status(404).json({ error: 'Feature flag not found' });
        }

        const updatedFlag = await storage.updateFeatureFlag(flagId, {
          ...updateData,
          updatedBy: req.user?.id
        });

        // Log the action
        await storage.createMobileAppAuditLog({
          action: 'feature_flag_toggled',
          resourceType: 'feature_flag',
          resourceId: flagId.toString(),
          resourceName: updatedFlag?.flagName || existingFlag.flagName,
          adminUserId: req.user?.id,
          adminUserEmail: req.user?.email,
          changeDetails: { action: 'updated', changes: updateData },
          previousValue: existingFlag,
          newValue: updatedFlag,
          severity: 'medium'
        });

        res.json(updatedFlag);
      } catch (error) {
        console.error('❌ Error updating feature flag:', error);
        if (error instanceof z.ZodError) {
          res.status(400).json({ error: 'Invalid update data', details: error.errors });
        } else {
          res.status(500).json({ error: 'Failed to update feature flag' });
        }
      }
    }
  );

  /**
   * POST /api/admin/mobile-app/feature-flags/:id/emergency-stop - Emergency stop a feature flag
   */
  app.post('/api/admin/mobile-app/feature-flags/:id/emergency-stop',
    EntitlementMiddleware.requireAdmin(),
    async (req: Request, res: Response) => {
      try {
        const flagId = parseInt(req.params.id);
        const { reason } = req.body;
        
        const flag = await storage.updateFeatureFlag(flagId, {
          emergencyStop: true,
          status: 'paused',
          updatedBy: req.user?.id
        });

        if (!flag) {
          return res.status(404).json({ error: 'Feature flag not found' });
        }

        // Log the emergency action
        await storage.createMobileAppAuditLog({
          action: 'emergency_stop',
          resourceType: 'feature_flag',
          resourceId: flagId.toString(),
          resourceName: flag.flagName,
          adminUserId: req.user?.id,
          adminUserEmail: req.user?.email,
          changeDetails: { action: 'emergency_stop', reason },
          newValue: flag,
          severity: 'critical'
        });

        res.json({ success: true, flag });
      } catch (error) {
        console.error('❌ Error emergency stopping feature flag:', error);
        res.status(500).json({ error: 'Failed to emergency stop feature flag' });
      }
    }
  );

  // ==================================================================================
  // APP RELEASE MANAGEMENT ROUTES
  // ==================================================================================

  /**
   * GET /api/admin/mobile-app/releases - List app releases
   */
  app.get('/api/admin/mobile-app/releases',
    EntitlementMiddleware.protect({
      requiredCapability: 'mobile_app_releases_read',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const { platform, channel, status } = req.query;
        const filters: any = {};
        
        if (platform) filters.platform = platform;
        if (channel) filters.channel = channel;
        if (status) filters.status = status;

        const releases = await storage.getAppReleases(filters);
        res.json(releases);
      } catch (error) {
        console.error('❌ Error fetching app releases:', error);
        res.status(500).json({ error: 'Failed to fetch app releases' });
      }
    }
  );

  /**
   * POST /api/admin/mobile-app/releases - Create new app release
   */
  app.post('/api/admin/mobile-app/releases',
    EntitlementMiddleware.protect({
      requiredCapability: 'mobile_app_releases_write',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const releaseData = insertAppReleaseManagementSchema.parse(req.body);
        
        const release = await storage.createAppRelease(releaseData);

        // Log the action
        await storage.createMobileAppAuditLog({
          action: 'release_deployed',
          resourceType: 'app_release',
          resourceId: release.id.toString(),
          resourceName: `${release.releaseName} (${release.releaseVersion})`,
          adminUserId: req.user?.id,
          adminUserEmail: req.user?.email,
          changeDetails: { action: 'created', releaseData },
          newValue: release,
          platform: release.platform,
          severity: 'high'
        });

        res.status(201).json(release);
      } catch (error) {
        console.error('❌ Error creating app release:', error);
        if (error instanceof z.ZodError) {
          res.status(400).json({ error: 'Invalid release data', details: error.errors });
        } else {
          res.status(500).json({ error: 'Failed to create app release' });
        }
      }
    }
  );

  /**
   * POST /api/admin/mobile-app/releases/:id/rollback - Rollback an app release
   */
  app.post('/api/admin/mobile-app/releases/:id/rollback',
    EntitlementMiddleware.requireAdmin(),
    async (req: Request, res: Response) => {
      try {
        const releaseId = parseInt(req.params.id);
        const { reason } = req.body;
        
        const release = await storage.updateAppRelease(releaseId, {
          status: 'rolled_back',
          emergencyRollback: true
        });

        if (!release) {
          return res.status(404).json({ error: 'Release not found' });
        }

        // Log the rollback action
        await storage.createMobileAppAuditLog({
          action: 'rollback_initiated',
          resourceType: 'app_release',
          resourceId: releaseId.toString(),
          resourceName: `${release.releaseName} (${release.releaseVersion})`,
          adminUserId: req.user?.id,
          adminUserEmail: req.user?.email,
          changeDetails: { action: 'rollback', reason },
          newValue: release,
          platform: release.platform,
          severity: 'critical'
        });

        res.json({ success: true, release });
      } catch (error) {
        console.error('❌ Error rolling back release:', error);
        res.status(500).json({ error: 'Failed to rollback release' });
      }
    }
  );

  // ==================================================================================
  // REMOTE CONFIG MANAGEMENT ROUTES
  // ==================================================================================

  /**
   * GET /api/admin/mobile-app/remote-config - List remote configurations
   */
  app.get('/api/admin/mobile-app/remote-config',
    EntitlementMiddleware.protect({
      requiredCapability: 'mobile_app_remote_config_read',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const { scope, platform, configType } = req.query;
        const filters: any = {};
        
        if (scope) filters.scope = scope;
        if (platform) filters.platform = platform;
        if (configType) filters.configType = configType;

        const configs = await storage.getRemoteConfigs(filters);
        res.json(configs);
      } catch (error) {
        console.error('❌ Error fetching remote configs:', error);
        res.status(500).json({ error: 'Failed to fetch remote configs' });
      }
    }
  );

  /**
   * POST /api/admin/mobile-app/remote-config - Create remote config
   */
  app.post('/api/admin/mobile-app/remote-config',
    EntitlementMiddleware.protect({
      requiredCapability: 'mobile_app_remote_config_write',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const configData = insertRemoteConfigAdministrationSchema.parse(req.body);
        
        const config = await storage.createRemoteConfig({
          ...configData,
          updatedBy: req.user?.id
        });

        // Log the action
        await storage.createMobileAppAuditLog({
          action: 'config_updated',
          resourceType: 'remote_config',
          resourceId: config.id.toString(),
          resourceName: config.configKey,
          adminUserId: req.user?.id,
          adminUserEmail: req.user?.email,
          changeDetails: { action: 'created', configData },
          newValue: config,
          platform: config.platform,
          severity: 'medium'
        });

        res.status(201).json(config);
      } catch (error) {
        console.error('❌ Error creating remote config:', error);
        if (error instanceof z.ZodError) {
          res.status(400).json({ error: 'Invalid config data', details: error.errors });
        } else {
          res.status(500).json({ error: 'Failed to create remote config' });
        }
      }
    }
  );

  /**
   * PUT /api/admin/mobile-app/remote-config/:id - Update remote config
   */
  app.put('/api/admin/mobile-app/remote-config/:id',
    EntitlementMiddleware.protect({
      requiredCapability: 'mobile_app_remote_config_write',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const configId = parseInt(req.params.id);
        const updateData = insertRemoteConfigAdministrationSchema.partial().parse(req.body);
        
        const existingConfig = await storage.getRemoteConfig(configId);
        if (!existingConfig) {
          return res.status(404).json({ error: 'Remote config not found' });
        }

        const updatedConfig = await storage.updateRemoteConfig(configId, {
          ...updateData,
          updatedBy: req.user?.id,
          lastValidated: new Date()
        });

        // Log the action
        await storage.createMobileAppAuditLog({
          action: 'config_updated',
          resourceType: 'remote_config',
          resourceId: configId.toString(),
          resourceName: updatedConfig?.configKey || existingConfig.configKey,
          adminUserId: req.user?.id,
          adminUserEmail: req.user?.email,
          changeDetails: { action: 'updated', changes: updateData },
          previousValue: existingConfig,
          newValue: updatedConfig,
          platform: updatedConfig?.platform || existingConfig.platform,
          severity: 'medium'
        });

        res.json(updatedConfig);
      } catch (error) {
        console.error('❌ Error updating remote config:', error);
        if (error instanceof z.ZodError) {
          res.status(400).json({ error: 'Invalid update data', details: error.errors });
        } else {
          res.status(500).json({ error: 'Failed to update remote config' });
        }
      }
    }
  );

  // ==================================================================================
  // EMERGENCY CONTROLS ROUTES
  // ==================================================================================

  /**
   * GET /api/admin/mobile-app/emergency-controls - List emergency controls
   */
  app.get('/api/admin/mobile-app/emergency-controls',
    EntitlementMiddleware.requireAdmin(),
    async (req: Request, res: Response) => {
      try {
        const { isActive, controlType, platform } = req.query;
        const filters: any = {};
        
        if (isActive !== undefined) filters.isActive = isActive === 'true';
        if (controlType) filters.controlType = controlType;
        if (platform) filters.platform = platform;

        const controls = await storage.getEmergencyControls(filters);
        res.json(controls);
      } catch (error) {
        console.error('❌ Error fetching emergency controls:', error);
        res.status(500).json({ error: 'Failed to fetch emergency controls' });
      }
    }
  );

  /**
   * POST /api/admin/mobile-app/emergency-controls - Activate emergency control
   */
  app.post('/api/admin/mobile-app/emergency-controls',
    EntitlementMiddleware.requireAdmin(),
    async (req: Request, res: Response) => {
      try {
        const controlData = insertMobileAppEmergencyControlsSchema.parse(req.body);
        
        const control = await storage.createEmergencyControl({
          ...controlData,
          isActive: true,
          activatedBy: req.user?.id,
          activatedAt: new Date()
        });

        // Log the critical action
        await storage.createMobileAppAuditLog({
          action: 'emergency_stop',
          resourceType: 'emergency_control',
          resourceId: control.id.toString(),
          resourceName: control.title,
          adminUserId: req.user?.id,
          adminUserEmail: req.user?.email,
          changeDetails: { action: 'activated', controlData },
          newValue: control,
          platform: control.platform,
          severity: 'critical'
        });

        res.status(201).json(control);
      } catch (error) {
        console.error('❌ Error activating emergency control:', error);
        if (error instanceof z.ZodError) {
          res.status(400).json({ error: 'Invalid control data', details: error.errors });
        } else {
          res.status(500).json({ error: 'Failed to activate emergency control' });
        }
      }
    }
  );

  /**
   * PUT /api/admin/mobile-app/emergency-controls/:id/deactivate - Deactivate emergency control
   */
  app.put('/api/admin/mobile-app/emergency-controls/:id/deactivate',
    EntitlementMiddleware.requireAdmin(),
    async (req: Request, res: Response) => {
      try {
        const controlId = parseInt(req.params.id);
        
        const control = await storage.updateEmergencyControl(controlId, {
          isActive: false,
          deactivatedBy: req.user?.id,
          deactivatedAt: new Date()
        });

        if (!control) {
          return res.status(404).json({ error: 'Emergency control not found' });
        }

        // Log the deactivation
        await storage.createMobileAppAuditLog({
          action: 'emergency_stop',
          resourceType: 'emergency_control',
          resourceId: controlId.toString(),
          resourceName: control.title,
          adminUserId: req.user?.id,
          adminUserEmail: req.user?.email,
          changeDetails: { action: 'deactivated' },
          newValue: control,
          platform: control.platform,
          severity: 'high'
        });

        res.json(control);
      } catch (error) {
        console.error('❌ Error deactivating emergency control:', error);
        res.status(500).json({ error: 'Failed to deactivate emergency control' });
      }
    }
  );

  // ==================================================================================
  // ANALYTICS AND MONITORING ROUTES
  // ==================================================================================

  /**
   * GET /api/admin/mobile-app/analytics - Mobile app analytics
   */
  app.get('/api/admin/mobile-app/analytics',
    EntitlementMiddleware.protect({
      requiredCapability: 'mobile_app_analytics_read',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const { timeframe = '7d', platform } = req.query;
        
        const analytics = await storage.getMobileAppAnalytics(timeframe as string, platform as string);
        res.json(analytics);
      } catch (error) {
        console.error('❌ Error fetching mobile app analytics:', error);
        res.status(500).json({ error: 'Failed to fetch analytics' });
      }
    }
  );

  /**
   * GET /api/admin/mobile-app/audit-logs - Mobile app admin audit logs
   */
  app.get('/api/admin/mobile-app/audit-logs',
    EntitlementMiddleware.protect({
      requiredCapability: 'mobile_app_audit_logs_read',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const { action, resourceType, adminUserId, severity, limit = 100, offset = 0 } = req.query;
        const filters: any = {};
        
        if (action) filters.action = action;
        if (resourceType) filters.resourceType = resourceType;
        if (adminUserId) filters.adminUserId = parseInt(adminUserId as string);
        if (severity) filters.severity = severity;

        const auditLogs = await storage.getMobileAppAuditLogs(filters, {
          limit: parseInt(limit as string),
          offset: parseInt(offset as string)
        });

        res.json(auditLogs);
      } catch (error) {
        console.error('❌ Error fetching audit logs:', error);
        res.status(500).json({ error: 'Failed to fetch audit logs' });
      }
    }
  );

  console.log('✅ Mobile App Release Management Admin Routes registered successfully');
}