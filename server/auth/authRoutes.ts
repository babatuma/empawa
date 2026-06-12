/**
 * AUTHENTICATION ROUTES
 * Secure login/logout replacing emergency admin session
 */

import { Router } from 'express';
import { authService } from './authService';
import { auditService } from './auditService';
import { RBACMiddleware } from './rbacMiddleware';
import { z } from 'zod';

// Context switching validation schemas
const switchContextSchema = z.object({
  contextType: z.enum(['buyer', 'seller', 'ambassador', 'admin', 'organization']),
  organizationId: z.number().optional()
}).refine((data) => {
  // SECURITY: Require organizationId when switching to organization context
  if (data.contextType === 'organization' && !data.organizationId) {
    return false;
  }
  return true;
}, {
  message: "organizationId is required when contextType is 'organization'",
  path: ["organizationId"]
});

const router = Router();

// Validation schemas
const loginSchema = z.object({
  phone: z.string().min(10, 'Phone number required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  // PHASE 1: Organization context and device session support
  deviceId: z.string().optional(),
  deviceName: z.string().optional(),
  organizationId: z.number().optional()
});

const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token required')
});

// Import storage for organization validation
import { storage } from '../storage';
import { serializeUser } from './authService';

/**
 * POST /api/auth/login
 * Secure admin login
 */
router.post('/login', async (req, res) => {
  try {
    const { phone, password, deviceId, deviceName, organizationId } = loginSchema.parse(req.body);
    const ipAddress = req.ip;
    const userAgent = req.get('user-agent');

    console.log('🔐 LOGIN REQUEST:', { phone, ip: ipAddress, deviceId, organizationId });

    // PHASE 1: Validate organization membership if organizationId provided
    if (organizationId) {
      // First get user to check organization access
      const users = await storage.getAllUsers();
      const user = users.find(u => u.phone === phone);
      
      if (!user) {
        return res.status(401).json({
          error: 'Login failed',
          message: 'Invalid credentials'
        });
      }

      // Validate user has access to this organization
      const hasAccess = await storage.canUserAccessOrganization(user.id, organizationId);
      if (!hasAccess) {
        await auditService.logAuthEvent({
          userId: user.id,
          action: 'LOGIN_FAILED',
          phone: user.phone,
          ipAddress,
          success: false,
          reason: `Unauthorized access attempt to organization ${organizationId}`
        });
        
        return res.status(403).json({
          error: 'Access denied',
          message: 'You do not have access to this organization'
        });
      }
    }

    // SMART DEFAULT: Apply intelligent context selection when organizationId not provided
    let finalOrganizationId = organizationId;
    if (!organizationId) {
      try {
        // Get user first to apply smart defaults
        const users = await storage.getAllUsers();
        const user = users.find(u => u.phone === phone);
        
        if (user) {
          const smartContext = await getSmartDefaultContext(user.id);
          if (smartContext.organizationId) {
            finalOrganizationId = smartContext.organizationId;
            console.log(`🧠 Smart default applied: User ${user.id} → Organization ${finalOrganizationId} (${smartContext.organizationRole})`);
          }
        }
      } catch (error) {
        console.error('⚠️  Smart default context selection failed, continuing with no organization:', error);
        // Non-blocking - continue with original organizationId (undefined)
      }
    }

    const session = await authService.login(
      { phone, password }, 
      ipAddress, 
      userAgent,
      deviceId,
      finalOrganizationId
    );

    // Set secure HTTP-only cookies for both access and refresh tokens
    res.cookie('auth-token', session.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 8 * 60 * 60 * 1000 // 8 hours
    });
    
    res.cookie('refresh-token', session.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    // Session info stored in HTTP-only cookies
    // No need to store in req.session as we're using cookies exclusively

    await auditService.logAuthEvent({
      userId: session.user.id,
      action: 'LOGIN_SUCCESS',
      phone: session.user.phone,
      sessionId: session.sessionId,
      ipAddress,
      success: true
    });

    res.json({
      success: true,
      message: 'Login successful',
      user: {
        id: session.user.id,
        phone: session.user.phone,
        name: session.user.name,
        role: session.user.role,
        permissions: session.user.permissions,
        tenantId: session.user.tenantId,
        // PHASE 1: Include organization context in response
        organizationId: session.user.organizationId,
        organizationRole: session.user.organizationRole,
        organizationPermissions: session.user.organizationPermissions
      },
      // Still return tokens for compatibility, but rely on HTTP-only cookies for security
      token: session.token,
      refreshToken: session.refreshToken,
      expiresAt: session.expiresAt,
      // PHASE 1: Include device session info
      deviceId: session.deviceId,
      deviceName: session.deviceName
    });

  } catch (error) {
    console.error('❌ LOGIN ERROR:', error);

    await auditService.logAuthEvent({
      action: 'LOGIN_FAILED',
      phone: req.body.phone,
      ipAddress: req.ip,
      success: false,
      reason: error instanceof Error ? error.message : 'Unknown error'
    });

    const errorMessage = error instanceof Error ? error.message : 'Login failed';
    const statusCode = errorMessage.includes('Invalid credentials') ? 401 : 400;

    res.status(statusCode).json({
      error: 'Login failed',
      message: errorMessage
    });
  }
});

/**
 * POST /api/auth/refresh
 * Refresh authentication token using HTTP-only cookies
 */
router.post('/refresh', async (req, res) => {
  try {
    // For HTTP-only cookies, get refresh token from cookie instead of body
    const refreshToken = req.cookies['refresh-token'] || req.body.refreshToken;
    
    if (!refreshToken) {
      return res.status(401).json({
        error: 'Token refresh failed',
        message: 'No refresh token provided'
      });
    }

    const session = await authService.refreshToken(refreshToken);

    // Update auth cookie
    res.cookie('auth-token', session.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 8 * 60 * 60 * 1000 // 8 hours
    });
    
    // ENTERPRISE SECURITY: Always update refresh-token cookie with rotated token
    res.cookie('refresh-token', session.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    res.json({
      success: true,
      message: 'Token refreshed successfully',
      token: session.token,
      expiresAt: session.expiresAt
    });

  } catch (error) {
    console.error('❌ TOKEN REFRESH ERROR:', error);

    res.status(401).json({
      error: 'Token refresh failed',
      message: 'Invalid refresh token'
    });
  }
});

/**
 * POST /api/auth/logout
 * Logout and invalidate session
 */
router.post('/logout', async (req, res) => {
  try {
    const token = extractTokenFromRequest(req);
    
    if (token) {
      const session = await authService.validateSession(token, req);
      if (session) {
        await authService.logout(session.sessionId);
        
        await auditService.logAuthEvent({
          userId: session.user.id,
          action: 'LOGOUT',
          sessionId: session.sessionId,
          ipAddress: req.ip,
          success: true
        });
      }
    }

    // Clear HTTP-only cookies and session
    res.clearCookie('auth-token');
    res.clearCookie('refresh-token');
    
    // Set logout marker cookie to prevent DEV FALLBACK auto-restoration
    res.cookie('empawa_logout', '1', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 2 * 60 * 1000 // 2 minutes to prevent immediate auto-restore
    });
    // Session cleanup handled by cookie clearing

    res.json({
      success: true,
      message: 'Logged out successfully'
    });

  } catch (error) {
    console.error('❌ LOGOUT ERROR:', error);
    
    // Still clear cookies even on error
    res.clearCookie('auth-token');
    res.clearCookie('refresh-token');
    
    res.json({
      success: true,
      message: 'Logged out successfully'
    });
  }
});

/**
 * GET /api/auth/me
 * Get current user information
 */
router.get('/me', async (req, res) => {
  try {
    const token = extractTokenFromRequest(req);
    
    if (!token) {
      return res.status(401).json({
        error: 'Authentication required',
        message: 'No authentication token provided'
      });
    }

    const session = await authService.validateSession(token, req);
    if (!session) {
      return res.status(401).json({
        error: 'Invalid session',
        message: 'Please log in again'
      });
    }

    res.json({
      success: true,
      user: serializeUser(session.user),
      sessionId: session.sessionId,
      expiresAt: session.expiresAt,
      // PHASE 1: Include device session info
      deviceId: session.deviceId,
      deviceName: session.deviceName
    });

  } catch (error) {
    console.error('❌ USER INFO ERROR:', error);
    
    res.status(500).json({
      error: 'Internal error',
      message: 'Unable to retrieve user information'
    });
  }
});

/**
 * GET /api/auth/permissions
 * Get current user's permissions
 */
router.get('/permissions', async (req, res) => {
  try {
    const token = extractTokenFromRequest(req);
    
    if (!token) {
      return res.status(401).json({
        error: 'Authentication required'
      });
    }

    const user = await authService.getUserFromToken(token);
    if (!user) {
      return res.status(401).json({
        error: 'Invalid session'
      });
    }

    res.json({
      success: true,
      permissions: user.permissions,
      role: user.role
    });

  } catch (error) {
    console.error('❌ PERMISSIONS ERROR:', error);
    
    res.status(500).json({
      error: 'Internal error',
      message: 'Unable to retrieve permissions'
    });
  }
});

// ==================================================================================
// CONTEXT SWITCHING APIS - Banking-style multi-user experience
// ==================================================================================

// Get all available contexts for current user
router.get('/contexts', RBACMiddleware.requireAuth(), async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const userId = req.user.id;
    
    // Get all available contexts for this user
    const contexts = await getUserAvailableContexts(userId);
    
    res.json({
      success: true,
      contexts,
      activeContext: {
        type: getContextTypeFromUser(req.user),
        role: req.user.role,
        permissions: req.user.permissions,
        organizationId: req.user.organizationId,
        organizationRole: req.user.organizationRole
      }
    });
  } catch (error) {
    console.error('❌ Error fetching user contexts:', error);
    res.status(500).json({ error: 'Failed to fetch contexts' });
  }
});

// Switch to different context (role/organization) 
router.post('/switch-context', RBACMiddleware.requireAuth(), async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    // Validate input with Zod schema
    const validationResult = switchContextSchema.safeParse(req.body);
    if (!validationResult.success) {
      return res.status(400).json({
        error: 'Invalid request',
        details: validationResult.error.format()
      });
    }

    const { contextType, organizationId } = validationResult.data;
    const userId = req.user.id;
    
    console.log(`🔄 Context switch request: User ${userId} → ${contextType}${organizationId ? `:${organizationId}` : ''}`);

    // Get available contexts and validate access
    const availableContexts = await getUserAvailableContexts(userId);
    
    // SECURITY: Match both contextType AND organizationId (when provided)
    const requestedContext = availableContexts.find(ctx => {
      if (ctx.type !== contextType) return false;
      if (organizationId && ctx.organizationId !== organizationId) return false;
      return true;
    });

    if (!requestedContext) {
      await auditService.logSecurityEvent({
        userId,
        action: 'UNAUTHORIZED_CONTEXT_SWITCH_ATTEMPT',
        resource: `/api/auth/switch-context`,
        ipAddress: req.ip,
        reason: `User ${userId} attempted unauthorized context switch to ${contextType}${organizationId ? `:${organizationId}` : ''}`,
        severity: 'high'
      });
      
      return res.status(403).json({ 
        error: 'Context not available',
        message: `You don't have access to ${contextType}${organizationId ? ' for this organization' : ''}` 
      });
    }

    // SECURITY: For organization contexts, verify membership
    if (contextType === 'organization' && organizationId) {
      const hasAccess = await storage.canUserAccessOrganization(userId, organizationId);
      if (!hasAccess) {
        await auditService.logSecurityEvent({
          userId,
          action: 'ORGANIZATION_ACCESS_DENIED',
          resource: `/api/auth/switch-context`,
          ipAddress: req.ip,
          reason: `User ${userId} lacks access to organization ${organizationId}`,
          severity: 'high'
        });
        
        return res.status(403).json({
          error: 'Organization access denied',
          message: 'You do not have access to this organization'
        });
      }
    }

    // Get user and create context-specific session
    const user = await storage.getUser(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Create context session with proper permissions from storage
    const userPermissions = await storage.getUserPermissions(userId);
    const contextSpecificPermissions = getContextPermissions(contextType, userPermissions, requestedContext.permissions);
    
    const sessionUser = {
      id: user.id,
      phone: user.phone,
      name: user.name,
      role: requestedContext.role,
      permissions: contextSpecificPermissions,
      organizationId: requestedContext.organizationId,
      organizationRole: requestedContext.organizationRole || requestedContext.role
    };

    const newSession = await authService.createOtpSession(
      sessionUser,
      req.ip,
      req.get('user-agent'),
      req.sessionId,
      requestedContext.organizationId
    );

    // Set new authentication cookies with refresh token rotation
    res.cookie('auth-token', newSession.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 8 * 60 * 60 * 1000 // 8 hours
    });

    // SECURITY: Rotate refresh token on context switch to prevent session fixation
    if (newSession.refreshToken) {
      res.cookie('refresh-token', newSession.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
      });
      
      // TODO: Server-side refresh token revocation needed
      // The authService.createOtpSession should invalidate previous refresh tokens
      // to prevent session fixation attacks. This requires:
      // 1. Tracking active refresh tokens by sessionId/userId
      // 2. Revoking old tokens when creating new sessions
      // 3. Validating token context during refresh operations
      console.log('⚠️  SECURITY: Old refresh tokens should be revoked server-side');
    }

    // SMART DEFAULT: Persist user's context preference for future logins
    try {
      await storage.updateUserLastActiveContext(userId, {
        contextType,
        organizationId: requestedContext.organizationId,
        timestamp: new Date()
      });
      console.log(`💾 Persisted context preference: ${contextType}${requestedContext.organizationId ? ` (org: ${requestedContext.organizationId})` : ''}`);
    } catch (error) {
      console.error('⚠️  Failed to persist context preference:', error);
      // Non-blocking - continue with successful switch
    }

    console.log(`✅ Context switched successfully: User ${userId} → ${contextType}`);

    res.json({
      success: true,
      message: `Switched to ${contextType}`,
      user: newSession.user,
      context: requestedContext
    });

  } catch (error) {
    console.error('❌ Error switching context:', error);
    res.status(500).json({ error: 'Failed to switch context' });
  }
});

// Helper function to determine user's available contexts
async function getUserAvailableContexts(userId: number) {
  const contexts = [];
  
  try {
    const user = await storage.getUser(userId);
    if (!user) return contexts;

    const userPermissions = await storage.getUserPermissions(userId);
    const organizationMemberships = await storage.getOrganizationMemberships(userId);

    // Always available: Buyer context
    contexts.push({
      type: 'buyer',
      role: 'buyer', 
      name: 'Smart Shopper',
      description: 'Browse products, compare prices, and shop',
      icon: '🛍️',
      permissions: ['buyer_access']
    });

    // Seller context - if user is a seller
    if (user.role === 'seller' || userPermissions.includes('seller_access')) {
      contexts.push({
        type: 'seller',
        role: 'seller',
        name: 'Seller Dashboard', 
        description: 'Manage products and sales',
        icon: '🏪',
        permissions: userPermissions.filter(p => p.startsWith('seller_') || p === 'full_admin')
      });
    }

    // Ambassador context - if user has ambassador permissions
    if (userPermissions.includes('ambassador_access')) {
      contexts.push({
        type: 'ambassador',
        role: 'ambassador',
        name: 'Ambassador Console',
        description: 'Support sellers and earn commissions',
        icon: '🤝',
        permissions: userPermissions.filter(p => p.startsWith('ambassador_') || p === 'full_admin')
      });
    }

    // Admin context - if user has admin permissions  
    if (userPermissions.includes('admin_access') || user.role === 'admin') {
      contexts.push({
        type: 'admin',
        role: 'admin',
        name: 'Admin Dashboard',
        description: 'System administration and oversight',
        icon: '⚙️',
        permissions: userPermissions.filter(p => p.startsWith('admin_') || p === 'full_admin')
      });
    }

    // Organization contexts - properly scoped permissions
    for (const membership of organizationMemberships) {
      // SECURITY: Intersection of user permissions and membership permissions
      const scopedPermissions = userPermissions.filter(p => 
        membership.permissions?.includes(p) || p === 'full_admin'
      );
      
      contexts.push({
        type: 'organization',
        role: membership.role,
        organizationId: membership.organizationId,
        organizationName: membership.organizationName,
        name: `${membership.organizationName} (${membership.role})`,
        description: `Work as ${membership.role} at ${membership.organizationName}`,
        icon: '🏢',
        permissions: scopedPermissions
      });
    }

    return contexts;
  } catch (error) {
    console.error('❌ Error getting user contexts:', error);
    return contexts;
  }
}

// Helper function to determine smart default context and organization for user session
async function getSmartDefaultContext(userId: number): Promise<{ contextType: string; organizationId?: number; organizationRole?: string }> {
  try {
    // Get user's available contexts and preferences
    const contexts = await getUserAvailableContexts(userId);
    const user = await storage.getUser(userId);
    
    if (!user || !contexts.length) {
      return { contextType: 'buyer' };
    }

    // Priority 1: Use last active context if available and still valid
    if (user.lastActiveContext) {
      const lastContext = contexts.find(ctx => 
        ctx.type === user.lastActiveContext?.contextType &&
        ctx.organizationId === user.lastActiveContext?.organizationId
      );
      if (lastContext) {
        return {
          contextType: lastContext.type,
          organizationId: lastContext.organizationId,
          organizationRole: lastContext.role
        };
      }
    }

    // Priority 2: Active organization context (highest business impact)
    const orgContexts = contexts.filter(ctx => ctx.type === 'organization');
    if (orgContexts.length > 0) {
      // Choose org with highest permissions or most recent activity
      const bestOrg = orgContexts.reduce((best, current) => {
        if (!best) return current;
        // Prefer higher role hierarchy matching actual schema enum: owner > manager > cashier > kitchen_staff
        const roleHierarchy = { owner: 4, manager: 3, cashier: 2, kitchen_staff: 1 };
        const currentScore = roleHierarchy[current.role] || 0;
        const bestScore = roleHierarchy[best.role] || 0;
        return currentScore > bestScore ? current : best;
      });
      
      return {
        contextType: 'organization',
        organizationId: bestOrg.organizationId,
        organizationRole: bestOrg.role
      };
    }

    // Priority 3: Admin access (platform management needs)
    const adminContext = contexts.find(ctx => ctx.type === 'admin');
    if (adminContext) {
      return { contextType: 'admin' };
    }

    // Priority 4: Ambassador context (active community building)
    const ambassadorContext = contexts.find(ctx => ctx.type === 'ambassador');
    if (ambassadorContext) {
      return { contextType: 'ambassador' };
    }

    // Priority 5: Seller context (business/commerce focus)
    const sellerContext = contexts.find(ctx => ctx.type === 'seller');
    if (sellerContext) {
      return { contextType: 'seller' };
    }

    // Default: Buyer context (discovery and shopping experience)
    return { contextType: 'buyer' };

  } catch (error) {
    console.error('❌ Error computing smart default context:', error);
    return { contextType: 'buyer' };
  }
}

// Helper function to determine current context type from existing user session
function getContextTypeFromUser(user: any): string {
  // LEGACY: For existing sessions, determine context type from current user object
  if (user.organizationId) return 'organization';
  if (user.permissions?.includes('admin_access')) return 'admin';
  if (user.permissions?.includes('ambassador_access')) return 'ambassador';
  if (user.role === 'seller') return 'seller';
  return 'buyer';
}

// Helper function to get context-specific permissions via intersection
function getContextPermissions(contextType: string, userPermissions: string[], contextPermissions: string[]): string[] {
  // SECURITY: Always compute intersection, never union, to prevent over-granting
  const allowedForContext = [...contextPermissions];
  
  // Add context-appropriate user permissions based on type
  switch (contextType) {
    case 'buyer':
      allowedForContext.push(...userPermissions.filter(p => p.startsWith('buyer_')));
      break;
    case 'seller': 
      allowedForContext.push(...userPermissions.filter(p => p.startsWith('seller_')));
      break;
    case 'ambassador':
      allowedForContext.push(...userPermissions.filter(p => p.startsWith('ambassador_')));
      break;
    case 'admin':
      allowedForContext.push(...userPermissions.filter(p => p.startsWith('admin_')));
      break;
    case 'organization':
      // For org contexts, strict intersection of user permissions and org-allowed permissions
      return userPermissions.filter(p => 
        contextPermissions.includes(p) || p === 'full_admin'
      );
    default:
      break;
  }
  
  // Always include full_admin if user has it
  if (userPermissions.includes('full_admin')) {
    allowedForContext.push('full_admin');
  }
  
  // SECURITY: Return intersection to prevent over-granting
  return userPermissions.filter(p => allowedForContext.includes(p));
}

// Helper function
function extractTokenFromRequest(req: any): string | null {
  // Check Authorization header first
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }

  // Check session as fallback
  if (req.session && req.session.authToken) {
    return req.session.authToken;
  }

  // Check HTTP-only cookie (primary method for security)
  if (req.cookies && req.cookies['auth-token']) {
    return req.cookies['auth-token'];
  }

  return null;
}

export { router as authRoutes };