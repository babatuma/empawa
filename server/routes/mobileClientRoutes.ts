/**
 * MOBILE CLIENT ROUTES - Production Safe
 * 
 * Client-safe endpoints for mobile app consumption
 * No admin authentication required - evaluates flags server-side
 */

import type { Express, Request, Response } from "express";
import { storage } from "../storage";
import { getFeatureFlags, isFeatureEnabled, type FeatureFlags } from "../../shared/featureFlags";

export function registerMobileClientRoutes(app: Express): void {
  console.log('📱 Registering Mobile Client Routes (production-safe)');

  /**
   * GET /api/mobile/feature-flags - Client-safe feature flag evaluation
   * Evaluates flags server-side based on request context
   */
  app.get('/api/mobile/feature-flags', async (req: Request, res: Response) => {
    try {
      const { platform, appVersion, tenant, userId } = req.query;
      
      // Get system-defined feature flags
      const systemFlags = getFeatureFlags();
      
      // Get admin-configured overrides from database
      const filters: any = {};
      if (platform) filters.platform = platform;
      
      const adminFlags = await storage.getFeatureFlags(filters);
      
      // Check for emergency controls
      const emergencyControls = await storage.getActiveEmergencyControls();
      
      // Evaluate flags based on context
      const evaluatedFlags: Record<string, boolean> = {};
      
      // Start with system defaults
      Object.entries(systemFlags).forEach(([key, defaultValue]) => {
        evaluatedFlags[key] = defaultValue;
      });
      
      // Apply admin overrides
      adminFlags.forEach(flag => {
        if (flag.status === 'active' && !flag.emergencyStop) {
          // Simple evaluation - could add more complex logic here
          evaluatedFlags[flag.flagKey] = true;
        } else {
          evaluatedFlags[flag.flagKey] = false;
        }
      });
      
      // Check emergency controls
      const hasKillSwitch = emergencyControls.some(
        control => control.controlType === 'kill_switch' && 
                  control.isActive &&
                  (!control.platform || control.platform.includes(platform as string))
      );
      
      const hasMaintenanceMode = emergencyControls.some(
        control => control.controlType === 'maintenance_mode' && 
                  control.isActive &&
                  (!control.platform || control.platform.includes(platform as string))
      );
      
      res.json({
        flags: evaluatedFlags,
        emergencyControl: {
          killSwitch: hasKillSwitch,
          maintenanceMode: hasMaintenanceMode
        },
        meta: {
          platform,
          appVersion,
          evaluatedAt: new Date().toISOString()
        }
      });
      
    } catch (error) {
      console.error('❌ Error evaluating mobile feature flags:', error);
      
      // Fallback to safe defaults on error
      const safeDefaults = getFeatureFlags();
      res.json({
        flags: safeDefaults,
        emergencyControl: {
          killSwitch: false,
          maintenanceMode: false
        },
        meta: {
          fallback: true,
          error: 'Failed to evaluate flags, using safe defaults'
        }
      });
    }
  });

  /**
   * GET /api/mobile/emergency-status - Emergency control status
   */
  app.get('/api/mobile/emergency-status', async (req: Request, res: Response) => {
    try {
      const { platform } = req.query;
      
      const emergencyControls = await storage.getActiveEmergencyControls();
      
      const activeControls = emergencyControls.filter(control => 
        control.isActive && 
        (!control.platform || control.platform.includes(platform as string))
      );
      
      res.json({
        hasEmergencyControls: activeControls.length > 0,
        controls: activeControls.map(control => ({
          type: control.controlType,
          title: control.title,
          message: control.description
        })),
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('❌ Error fetching emergency status:', error);
      res.json({
        hasEmergencyControls: false,
        controls: [],
        error: 'Failed to check emergency status'
      });
    }
  });

  /**
   * GET /api/mobile/app-config - Runtime app configuration
   */
  app.get('/api/mobile/app-config', async (req: Request, res: Response) => {
    try {
      const { platform, appVersion } = req.query;
      
      // Get remote configuration from storage
      const remoteConfigs = await storage.getRemoteConfigs({
        platform,
        scope: 'mobile_app'
      });
      
      const config: Record<string, any> = {};
      remoteConfigs.forEach(item => {
        config[item.configKey] = item.configValue;
      });
      
      res.json({
        config,
        meta: {
          platform,
          appVersion,
          fetchedAt: new Date().toISOString()
        }
      });
      
    } catch (error) {
      console.error('❌ Error fetching mobile app config:', error);
      res.json({
        config: {},
        error: 'Failed to fetch app config'
      });
    }
  });

  /**
   * GET /api/mobile/environment-info - Environment information for sandbox detection
   */
  app.get('/api/mobile/environment-info', (req: Request, res: Response) => {
    const environment = req.environment || {
      mode: 'production',
      restrictions: {
        allowProductionData: true,
        allowRealMoMoCharges: true
      }
    };

    res.json({
      mode: environment.mode,
      sandboxId: environment.sandboxId,
      restrictions: {
        allowProductionAccounts: environment.restrictions.allowProductionData,
        allowRealTransactions: environment.restrictions.allowRealMoMoCharges
      }
    });
  });

  console.log('✅ Mobile Client Routes registered successfully');
}