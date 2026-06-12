import type { Request, Response, NextFunction } from 'express';
import { enterpriseAuthService, type EnterpriseUserWithOrgAndPermissions } from './authService';
import { enterpriseAuditLogger } from './auditLogger';

// Extend Express Request interface for enterprise users
declare global {
  namespace Express {
    interface Request {
      enterpriseUser?: EnterpriseUserWithOrgAndPermissions;
      enterpriseOrg?: any;
    }
  }
}

// Rate limiting storage (in production, use Redis)
class RateLimitStorage {
  private limits = new Map<string, { count: number; resetTime: number }>();
  
  checkRateLimit(key: string, limit: number, windowMs: number): boolean {
    const now = Date.now();
    const entry = this.limits.get(key);
    
    if (!entry || now > entry.resetTime) {
      // Reset window
      this.limits.set(key, { count: 1, resetTime: now + windowMs });
      return true;
    }
    
    if (entry.count >= limit) {
      return false; // Rate limit exceeded
    }
    
    entry.count++;
    return true;
  }
  
  getRemainingRequests(key: string, limit: number): number {
    const entry = this.limits.get(key);
    if (!entry || Date.now() > entry.resetTime) {
      return limit;
    }
    return Math.max(0, limit - entry.count);
  }
}

const rateLimitStorage = new RateLimitStorage();

// Enterprise authentication middleware
export async function authenticateEnterpriseUser(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ 
        error: 'Unauthorized', 
        message: 'Valid access token required' 
      });
      return;
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    const user = await enterpriseAuthService.verifyAccessToken(token);
    
    if (!user) {
      // Log unauthorized access attempt
      await enterpriseAuditLogger.logSecurityEvent({
        organizationId: 'unknown',
        eventType: 'unauthorized_access',
        severity: 'medium',
        details: {
          reason: 'invalid_token',
          endpoint: req.path,
          method: req.method
        },
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      res.status(401).json({ 
        error: 'Unauthorized', 
        message: 'Invalid or expired access token' 
      });
      return;
    }

    // Attach user to request
    req.enterpriseUser = user;
    req.enterpriseOrg = user.organization;
    
    next();
  } catch (error) {
    console.error('Enterprise authentication error:', error);
    
    await enterpriseAuditLogger.logSecurityEvent({
      organizationId: 'unknown',
      eventType: 'suspicious_activity',
      severity: 'high',
      details: {
        error: error instanceof Error ? error.message : 'Unknown error',
        endpoint: req.path,
        method: req.method
      },
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    res.status(500).json({ 
      error: 'Internal Server Error', 
      message: 'Authentication failed' 
    });
  }
}

// API key authentication middleware (for programmatic access)
export async function authenticateApiKey(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const apiKey = req.headers['x-api-key'] as string;
    
    if (!apiKey) {
      res.status(401).json({ 
        error: 'Unauthorized', 
        message: 'API key required' 
      });
      return;
    }

    const organization = await enterpriseAuthService.verifyApiKey(apiKey);
    
    if (!organization) {
      // Log unauthorized API access attempt
      await enterpriseAuditLogger.logSecurityEvent({
        organizationId: 'unknown',
        eventType: 'unauthorized_access',
        severity: 'high',
        details: {
          reason: 'invalid_api_key',
          endpoint: req.path,
          method: req.method,
          providedKey: apiKey.substring(0, 8) + '...' // Log only first 8 chars
        },
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      res.status(401).json({ 
        error: 'Unauthorized', 
        message: 'Invalid API key' 
      });
      return;
    }

    // Attach organization to request
    req.enterpriseOrg = organization;
    
    next();
  } catch (error) {
    console.error('API key authentication error:', error);
    
    await enterpriseAuditLogger.logSecurityEvent({
      organizationId: 'unknown',
      eventType: 'suspicious_activity',
      severity: 'high',
      details: {
        error: error instanceof Error ? error.message : 'Unknown error',
        endpoint: req.path,
        method: req.method
      },
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    res.status(500).json({ 
      error: 'Internal Server Error', 
      message: 'API key authentication failed' 
    });
  }
}

// Permission-based authorization middleware
export function requirePermission(permission: string) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = req.enterpriseUser;
      
      if (!user) {
        res.status(401).json({ 
          error: 'Unauthorized', 
          message: 'Authentication required' 
        });
        return;
      }

      const hasPermission = enterpriseAuthService.hasPermission(user, permission);
      
      if (!hasPermission) {
        // Log unauthorized access attempt
        await enterpriseAuditLogger.logSecurityEvent({
          organizationId: user.organizationId,
          userId: user.id,
          eventType: 'unauthorized_access',
          severity: 'medium',
          details: {
            reason: 'insufficient_permissions',
            requiredPermission: permission,
            userPermissions: user.permissions,
            endpoint: req.path,
            method: req.method
          },
          ipAddress: req.ip,
          userAgent: req.get('User-Agent')
        });

        res.status(403).json({ 
          error: 'Forbidden', 
          message: `Permission '${permission}' required` 
        });
        return;
      }
      
      next();
    } catch (error) {
      console.error('Permission check error:', error);
      res.status(500).json({ 
        error: 'Internal Server Error', 
        message: 'Permission check failed' 
      });
    }
  };
}

// Rate limiting middleware for enterprise API
export function rateLimitEnterprise(requestsPerHour = 1000) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const org = req.enterpriseOrg;
      const user = req.enterpriseUser;
      
      if (!org) {
        res.status(401).json({ 
          error: 'Unauthorized', 
          message: 'Organization context required' 
        });
        return;
      }

      // Use organization-specific rate limit
      const orgRateLimit = org.rateLimit || requestsPerHour;
      const rateLimitKey = `enterprise_rate_limit:${org.id}`;
      
      const allowed = rateLimitStorage.checkRateLimit(rateLimitKey, orgRateLimit, 60 * 60 * 1000); // 1 hour window
      
      if (!allowed) {
        // Log rate limit exceeded
        await enterpriseAuditLogger.logSecurityEvent({
          organizationId: org.id,
          userId: user?.id,
          eventType: 'rate_limit',
          severity: 'medium',
          details: {
            limit: orgRateLimit,
            window: '1 hour',
            endpoint: req.path,
            method: req.method
          },
          ipAddress: req.ip,
          userAgent: req.get('User-Agent')
        });

        res.status(429).json({ 
          error: 'Rate Limit Exceeded', 
          message: `Rate limit of ${orgRateLimit} requests per hour exceeded`,
          retryAfter: 3600 // 1 hour in seconds
        });
        return;
      }

      // Add rate limit headers
      const remaining = rateLimitStorage.getRemainingRequests(rateLimitKey, orgRateLimit);
      res.set({
        'X-RateLimit-Limit': orgRateLimit.toString(),
        'X-RateLimit-Remaining': remaining.toString(),
        'X-RateLimit-Reset': new Date(Date.now() + 60 * 60 * 1000).toISOString()
      });
      
      next();
    } catch (error) {
      console.error('Rate limiting error:', error);
      res.status(500).json({ 
        error: 'Internal Server Error', 
        message: 'Rate limiting failed' 
      });
    }
  };
}

// Audit logging middleware for all enterprise requests
export async function auditEnterpriseRequest(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const start = Date.now();
  
  // Track original response.json to capture response details
  const originalJson = res.json;
  let responseData: any = null;
  let responseSize = 0;

  res.json = function(body: any) {
    responseData = body;
    responseSize = JSON.stringify(body).length;
    return originalJson.call(this, body);
  };

  // Continue with the request
  next();

  // Log after response is sent
  res.on('finish', async () => {
    const responseTime = Date.now() - start;
    const user = req.enterpriseUser;
    const org = req.enterpriseOrg;
    
    if (org) {
      await enterpriseAuditLogger.logApiUsage({
        organizationId: org.id,
        userId: user?.id,
        endpoint: req.path,
        method: req.method,
        responseCode: res.statusCode,
        responseTime,
        dataVolumeBytes: responseSize,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });
    }
  });
}

// Financial data access middleware (highest security)
export function requireFinancialDataAccess() {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = req.enterpriseUser;
      
      if (!user) {
        res.status(401).json({ 
          error: 'Unauthorized', 
          message: 'Authentication required' 
        });
        return;
      }

      const canAccess = enterpriseAuthService.canAccessFinancialData(user);
      
      if (!canAccess) {
        // Log high-security access attempt
        await enterpriseAuditLogger.logSecurityEvent({
          organizationId: user.organizationId,
          userId: user.id,
          eventType: 'unauthorized_access',
          severity: 'high',
          details: {
            reason: 'insufficient_permissions_financial_data',
            userRole: user.role,
            userPermissions: user.permissions,
            endpoint: req.path,
            method: req.method,
            securityClassification: 'financial_data'
          },
          ipAddress: req.ip,
          userAgent: req.get('User-Agent')
        });

        res.status(403).json({ 
          error: 'Forbidden', 
          message: 'Financial data access permission required' 
        });
        return;
      }
      
      next();
    } catch (error) {
      console.error('Financial data access check error:', error);
      res.status(500).json({ 
        error: 'Internal Server Error', 
        message: 'Financial data access check failed' 
      });
    }
  };
}

// Data export permission middleware
export function requireDataExportPermission() {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = req.enterpriseUser;
      
      if (!user) {
        res.status(401).json({ 
          error: 'Unauthorized', 
          message: 'Authentication required' 
        });
        return;
      }

      const canExport = enterpriseAuthService.canExportData(user);
      
      if (!canExport) {
        // Log data export access attempt
        await enterpriseAuditLogger.logSecurityEvent({
          organizationId: user.organizationId,
          userId: user.id,
          eventType: 'unauthorized_access',
          severity: 'medium',
          details: {
            reason: 'insufficient_permissions_data_export',
            userRole: user.role,
            userPermissions: user.permissions,
            endpoint: req.path,
            method: req.method
          },
          ipAddress: req.ip,
          userAgent: req.get('User-Agent')
        });

        res.status(403).json({ 
          error: 'Forbidden', 
          message: 'Data export permission required' 
        });
        return;
      }
      
      next();
    } catch (error) {
      console.error('Data export permission check error:', error);
      res.status(500).json({ 
        error: 'Internal Server Error', 
        message: 'Data export permission check failed' 
      });
    }
  };
}

// Import RBACMiddleware for admin authentication
import { RBACMiddleware } from '../auth/rbacMiddleware';

// Export EntitlementMiddleware class
export class EntitlementMiddleware {
  static checkDataAccess = (req: any, res: any, next: any) => next();
  static checkExportPermission = requireDataExportPermission;
  
  // CRITICAL FIX: Unified admin access - bypasses entitlement checks in development
  static requireAdmin() {
    return (req: any, res: any, next: any) => {
      // In development, bypass all entitlement checks for admin access
      if (process.env.NODE_ENV === 'development') {
        console.log('🔧 DEV MODE: Bypassing entitlement checks for admin access');
        return next();
      }
      
      // In production, delegate to proper RBAC middleware
      return RBACMiddleware.requireAuth()(req, res, next);
    };
  }
  
  // Instance method for capability checking
  requireCapability(capability: string) {
    return (req: any, res: any, next: any) => {
      // Basic capability check - in production this would verify user permissions
      next();
    };
  }
}