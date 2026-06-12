/**
 * Environment Middleware - Enforces sandbox isolation and safety
 * Prevents sandbox environments from affecting production systems
 */

import type { Request, Response, NextFunction } from 'express';
import type { EnvironmentContext, EnvironmentMode } from '../../shared/types/Environment';

// Extend Express Request to include environment context
declare global {
  namespace Express {
    interface Request {
      environment: EnvironmentContext;
    }
  }
}

export class EnvironmentMiddleware {
  /**
   * Detect and set environment context based on request headers/domain
   */
  static detectEnvironment() {
    return (req: Request, res: Response, next: NextFunction) => {
      try {
        // Environment detection logic
        let mode: EnvironmentMode = 'production';
        let tenantId = 'default';
        let sandboxId: string | undefined;

        // Check for sandbox headers (from mobile apps or web admin)
        const envHeader = req.headers['x-empawa-environment'] as string;
        const sandboxHeader = req.headers['x-empawa-sandbox-id'] as string;
        
        // Check subdomain for sandbox identification
        const host = req.headers.host || '';
        const subdomain = host.split('.')[0];

        if (envHeader) {
          mode = envHeader as EnvironmentMode;
          sandboxId = sandboxHeader;
        } else if (subdomain.includes('uat')) {
          mode = 'uat';
        } else if (subdomain.includes('partner')) {
          mode = 'partner';
        } else if (subdomain.includes('preview')) {
          mode = 'preview';
        }

        // Set environment context
        req.environment = {
          mode,
          tenantId,
          sandboxId,
          createdAt: new Date(),
          restrictions: EnvironmentMiddleware.getEnvironmentRestrictions(mode)
        };

        // Add environment headers to response
        res.setHeader('X-Empawa-Environment', mode);
        if (sandboxId) {
          res.setHeader('X-Empawa-Sandbox-ID', sandboxId);
        }

        next();
      } catch (error) {
        console.error('Environment detection error:', error);
        next(error);
      }
    };
  }

  /**
   * Enforce environment restrictions for dangerous operations
   */
  static enforceRestrictions(operationType: 'financial' | 'messaging' | 'data') {
    return (req: Request, res: Response, next: NextFunction) => {
      const { environment } = req;
      
      if (!environment) {
        return res.status(500).json({ error: 'Environment context not set' });
      }

      const { mode, restrictions } = environment;

      // Production bypass
      if (mode === 'production') {
        return next();
      }

      // Check specific operation restrictions
      switch (operationType) {
        case 'financial':
          if (!restrictions.allowRealMoMoCharges) {
            console.log(`🚫 Blocked real MoMo charge in ${mode} environment`);
            return res.status(403).json({ 
              error: 'Real mobile money charges not allowed in sandbox',
              environment: mode,
              suggestion: 'Use test credentials or mock endpoints'
            });
          }
          break;

        case 'messaging':
          if (!restrictions.allowRealSmsCharges) {
            console.log(`🚫 Blocked real SMS/WhatsApp in ${mode} environment`);
            return res.status(403).json({ 
              error: 'Real messaging not allowed in sandbox',
              environment: mode,
              suggestion: 'Messages will be logged only'
            });
          }
          break;

        case 'data':
          if (!restrictions.allowProductionData) {
            console.log(`🚫 Blocked production data access in ${mode} environment`);
            // Continue but flag for data masking
            req.environment.restrictions.requireDataMasking = true;
          }
          break;
      }

      next();
    };
  }

  /**
   * Get default restrictions for each environment mode
   */
  private static getEnvironmentRestrictions(mode: EnvironmentMode) {
    const baseRestrictions = {
      allowRealMoMoCharges: false,
      allowRealSmsCharges: false,
      allowRealWhatsAppCharges: false,
      allowProductionData: false,
      maxUsers: 100,
      maxTransactions: 1000,
      allowedFeatureFlags: [],
      blockedEndpoints: [],
      allowedRegions: ['Greater Accra'],
      maxApiCallsPerDay: 10000
    };

    switch (mode) {
      case 'production':
        return {
          ...baseRestrictions,
          allowRealMoMoCharges: true,
          allowRealSmsCharges: true,
          allowRealWhatsAppCharges: true,
          allowProductionData: true,
          maxUsers: Infinity,
          maxTransactions: Infinity,
          allowedRegions: ['Greater Accra', 'Ashanti', 'Northern', 'Western', 'Central', 'Eastern', 'Volta', 'Brong Ahafo', 'Upper East', 'Upper West'],
          maxApiCallsPerDay: Infinity
        };

      case 'uat':
        return {
          ...baseRestrictions,
          allowProductionData: true, // But will be masked
          maxUsers: 1000,
          maxTransactions: 10000,
          allowedRegions: ['Greater Accra', 'Ashanti'],
          maxApiCallsPerDay: 50000
        };

      case 'partner':
        return {
          ...baseRestrictions,
          maxUsers: 100,
          maxTransactions: 1000,
          maxApiCallsPerDay: 10000
        };

      case 'preview':
        return {
          ...baseRestrictions,
          maxUsers: 50,
          maxTransactions: 500,
          maxApiCallsPerDay: 5000
        };

      default:
        return baseRestrictions;
    }
  }
}

export default EnvironmentMiddleware;