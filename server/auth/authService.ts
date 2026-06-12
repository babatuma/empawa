/**
 * PRODUCTION AUTHENTICATION SERVICE
 * Secure JWT-based authentication replacing emergency admin session
 */

import jwt, { SignOptions } from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { storage } from '../storage';
import { adminAuditLog } from '@shared/schema';
import { z } from 'zod';

// JWT Configuration - SECURE: Require JWT_SECRET environment variable
if (!process.env.JWT_SECRET) {
  console.error('🚨 CRITICAL SECURITY ERROR: JWT_SECRET environment variable not set!');
  console.error('🚨 Application cannot start without a secure JWT secret.');
  console.error('🚨 Set JWT_SECRET environment variable with a strong random value.');
  throw new Error('JWT_SECRET environment variable is required for production security');
}

const JWT_SECRET = process.env.JWT_SECRET as string;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '8h';
const REFRESH_TOKEN_EXPIRES_IN = process.env.REFRESH_TOKEN_EXPIRES_IN || '7d';

// Validation schemas
const loginSchema = z.object({
  phone: z.string().min(10, 'Phone number required'),
  password: z.string().min(6, 'Password must be at least 6 characters')
});

const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token required')
});

export interface AuthUser {
  id: number;
  phone: string;
  name: string;
  role: string;
  permissions: string[];
  tenantId?: string;
  // PHASE 1: Organization context for multi-user support
  organizationId?: number;
  organizationRole?: 'owner' | 'manager' | 'cashier' | 'kitchen_staff';
  organizationPermissions?: string[];
}

/**
 * Serialize user object with consistent shape across all auth endpoints
 */
export function serializeUser(user: any) {
  return {
    id: user.id,
    phone: user.phone,
    name: user.name,
    role: user.role,
    permissions: user.permissions || [],
    tenantId: user.tenantId,
    organizationId: user.organizationId,
    organizationRole: user.organizationRole,
    organizationPermissions: user.organizationPermissions || []
  };
}

export interface AuthSession {
  user: AuthUser;
  token: string;
  refreshToken: string;
  expiresAt: Date;
  sessionId: string;
  // PHASE 1: Device session for multi-user coordination
  deviceId?: string;
  deviceName?: string;
  lastActivity?: Date;
}

export interface LoginCredentials {
  phone: string;
  password: string;
}

/**
 * Authentication Service for production RBAC
 */
// Storage already imported above - removing duplicate import

export class AuthService {
  private static instance: AuthService;
  private activeSessions = new Map<string, AuthSession>();
  private activeRefreshTokens = new Map<string, { sessionId: string; userId: number; issuedAt: Date; expiresAt: Date; deviceId?: string }>();

  static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  /**
   * Authenticate user with phone and password
   * PHASE 1: Enhanced to support organization context and device sessions
   */
  async login(credentials: LoginCredentials, ipAddress?: string, userAgent?: string, deviceId?: string, organizationId?: number): Promise<AuthSession> {
    console.log('🔐 LOGIN ATTEMPT:', { phone: credentials.phone, ip: ipAddress });

    try {
      // Validate input
      const validCredentials = loginSchema.parse(credentials);

      // Find user by phone
      const user = await this.findUserByPhone(validCredentials.phone);
      if (!user) {
        await this.logAuthEvent('LOGIN_FAILED', { phone: validCredentials.phone, reason: 'User not found', ip: ipAddress });
        throw new Error('Invalid credentials');
      }

      // Verify password (in production, this should use hashed passwords)
      const isValidPassword = await this.verifyPassword(validCredentials.password, user.passwordHash || '');
      if (!isValidPassword) {
        await this.logAuthEvent('LOGIN_FAILED', { phone: validCredentials.phone, userId: user.id, reason: 'Invalid password', ip: ipAddress });
        throw new Error('Invalid credentials');
      }

      // Get user role permissions (no admin requirement for regular authentication)
      const permissions = await this.getUserPermissions(user.id, user.role);

      // PHASE 1: Create session with organization context and device info
      const session = await this.createSession(user, permissions, ipAddress, userAgent, deviceId, organizationId);
      
      await this.logAuthEvent('LOGIN_SUCCESS', { 
        userId: user.id, 
        phone: user.phone, 
        role: user.role, 
        sessionId: session.sessionId,
        ip: ipAddress 
      });

      console.log('✅ LOGIN SUCCESS:', { userId: user.id, phone: user.phone, role: user.role });
      return session;

    } catch (error) {
      console.error('❌ LOGIN ERROR:', error);
      throw error;
    }
  }

  /**
   * Refresh authentication token with server-side validation
   */
  async refreshToken(refreshToken: string): Promise<AuthSession> {
    const { refreshToken: token } = refreshTokenSchema.parse({ refreshToken });
    
    try {
      // ENTERPRISE SECURITY: Verify token exists in persistent storage
      const tokenInfo = await storage.getRefreshTokenMetadata(token);
      if (!tokenInfo) {
        // ENTERPRISE SECURITY: Explicit reuse detection for audit compliance
        await this.logAuthEvent('TOKEN_REUSE_DETECTED', {
          action: 'REFRESH_TOKEN_REUSE_ATTEMPT',
          token: token.substring(0, 10) + '...',
          severity: 'high',
          reason: 'Refresh token not found in server tracking - possible reuse attack',
          ip: 'unknown'
        });
        console.log('🚨 SECURITY ALERT: Refresh token reuse detected - token not in tracking');
        throw new Error('Invalid refresh token');
      }

      // Verify refresh token JWT
      const decoded = jwt.verify(token, JWT_SECRET as string) as any;
      const session = this.activeSessions.get(decoded.sessionId);
      
      if (!session) {
        console.log('🚫 SESSION NOT FOUND for refresh token');
        // Clean up orphaned refresh token
        await storage.revokeRefreshToken(token);
        throw new Error('Session not found');
      }

      // ENTERPRISE SECURITY: Strengthen validation with sessionId and deviceId checks
      if (tokenInfo.userId !== session.user.id) {
        console.log('🚫 REFRESH TOKEN USER MISMATCH');
        await storage.revokeRefreshToken(token);
        throw new Error('Invalid refresh token');
      }
      
      if (tokenInfo.sessionId !== decoded.sessionId) {
        console.log('🚫 REFRESH TOKEN SESSION MISMATCH');
        await storage.revokeRefreshToken(token);
        throw new Error('Invalid refresh token');
      }
      
      if (tokenInfo.deviceId && session.deviceId && tokenInfo.deviceId !== session.deviceId) {
        console.log('🚫 REFRESH TOKEN DEVICE MISMATCH');
        await storage.revokeRefreshToken(token);
        throw new Error('Invalid refresh token');
      }

      // ENTERPRISE SECURITY: Refresh token rotation with reuse detection
      // Remove old refresh token to prevent reuse
      await storage.revokeRefreshToken(token);
      
      // ENTERPRISE SECURITY: Cleanup expired tokens periodically for memory management
      await storage.cleanupExpiredRefreshTokens();
      
      // Generate new refresh token
      const newRefreshToken = await this.generateRefreshToken(decoded.sessionId, session.user.id, session.deviceId);
      
      // Create new access token with preserved device context
      const newToken = this.generateAccessToken(session.user, decoded.sessionId, session.deviceId, session.deviceName);
      
      // Update session with new tokens
      session.token = newToken;
      session.refreshToken = newRefreshToken;
      session.expiresAt = new Date(Date.now() + 8 * 60 * 60 * 1000); // 8 hours
      
      this.activeSessions.set(decoded.sessionId, session);
      
      await this.logAuthEvent('TOKEN_REFRESH', { 
        userId: session.user.id, 
        sessionId: decoded.sessionId,
        tokenRotated: true,
        deviceValidated: !!tokenInfo.deviceId
      });

      return session;
    } catch (error) {
      console.error('❌ TOKEN REFRESH ERROR:', error);
      throw new Error('Invalid refresh token');
    }
  }

  /**
   * Logout and invalidate session with session-scoped refresh token revocation
   */
  async logout(sessionId: string): Promise<void> {
    const session = this.activeSessions.get(sessionId);
    if (session) {
      // Remove session
      this.activeSessions.delete(sessionId);
      
      // ENTERPRISE SECURITY: Revoke refresh tokens for this session only (preserve other devices)
      await this.revokeRefreshTokensForSession(sessionId);
      
      await this.logAuthEvent('LOGOUT', { 
        userId: session.user.id, 
        sessionId,
        refreshTokensRevoked: 'session-scoped'
      });

      console.log('✅ LOGOUT SUCCESS:', { userId: session.user.id, sessionId, sessionScopedRevocation: true });
    }
  }

  /**
   * Validate session token with request context for logout detection
   */
  async validateSession(token: string, req?: any): Promise<AuthSession | null> {
    try {
      const decoded = jwt.verify(token, JWT_SECRET as string) as any;
      // Security: JWT validation without logging sensitive payload
      
      // FORCE FRESH SESSION: Clear any existing sessions for user 999999 to apply permission fix
      if (decoded.userId === 999999) {
        console.log('🔄 FORCE REFRESH: Clearing session for user 999999 to apply ambassador permissions');
        this.activeSessions.delete(decoded.sessionId);
      }
      
      const session = this.activeSessions.get(decoded.sessionId);
      // Security: Session lookup without logging sensitive data
      
      if (!session || session.expiresAt < new Date()) {
        if (session) {
          console.log('🔍 SESSION EXPIRED, removing:', { sessionId: decoded.sessionId });
          this.activeSessions.delete(decoded.sessionId);
        } else {
          console.log('🔍 SESSION MISSING from activeSessions Map');
          
          // Check if user recently logged out - if so, don't auto-restore
          if (req && req.cookies && req.cookies['empawa_logout']) {
            console.log('🚫 LOGOUT COOKIE DETECTED - blocking DEV FALLBACK auto-restoration');
            return null;
          }
          
          // DEV FALLBACK: Reconstruct session from JWT claims if missing due to server restart/hot-reload
          console.log('🔧 DEV FALLBACK: Reconstructing session from JWT claims');
          
          // Get proper permissions based on role (same as during login)
          const properPermissions = await this.getUserPermissions(decoded.userId, decoded.role);
          
          const reconstructedSession: AuthSession = {
            user: {
              id: decoded.userId,
              phone: decoded.phone,
              name: `User ${decoded.userId}`,
              role: decoded.role,
              permissions: properPermissions,
              tenantId: decoded.tenantId || 'default_tenant',
              // PHASE 1: Preserve organization context from JWT
              organizationId: decoded.organizationId,
              organizationRole: decoded.organizationRole,
              organizationPermissions: decoded.organizationPermissions || []
            },
            token,
            refreshToken: '',
            expiresAt: new Date(decoded.exp * 1000),
            sessionId: decoded.sessionId,
            // PHASE 1: Preserve device context from JWT
            deviceId: decoded.deviceId,
            deviceName: decoded.deviceName,
            lastActivity: new Date()
          };
          
          // Store reconstructed session
          this.activeSessions.set(decoded.sessionId, reconstructedSession);
          console.log('✅ DEV FALLBACK: Session reconstructed successfully, new count:', this.activeSessions.size);
          return reconstructedSession;
        }
        return null;
      }

      return session;
    } catch (error) {
      console.error('❌ SESSION VALIDATION ERROR:', error);
      return null;
    }
  }

  /**
   * Get user by session token
   */
  async getUserFromToken(token: string): Promise<AuthUser | null> {
    const session = await this.validateSession(token);
    return session ? session.user : null;
  }

  /**
   * Create session for OTP-verified user (no admin permissions required)
   * PHASE 1: Enhanced to support organization context and device sessions
   */
  async createOtpSession(user: { id: number; phone: string; name: string; role: string }, ipAddress?: string, userAgent?: string, deviceId?: string, organizationId?: number): Promise<AuthSession> {
    console.log('🔐 OTP SESSION CREATION:', { userId: user.id, phone: user.phone, role: user.role, ip: ipAddress });

    try {
      // Get user permissions based on role (no admin requirement for OTP auth)
      const permissions = await this.getUserPermissions(user.id, user.role);
      
      // PHASE 1: Create session with organization context and device info
      const session = await this.createSession(user, permissions, ipAddress, userAgent, deviceId, organizationId);
      
      await this.logAuthEvent('OTP_LOGIN_SUCCESS', { 
        userId: user.id, 
        phone: user.phone, 
        role: user.role, 
        sessionId: session.sessionId,
        ip: ipAddress,
        authMethod: 'otp'
      });

      console.log('✅ OTP SESSION SUCCESS:', { userId: user.id, phone: user.phone, role: user.role });
      return session;

    } catch (error) {
      console.error('❌ OTP SESSION ERROR:', error);
      throw error;
    }
  }

  // ==================================================================================
  // PRIVATE HELPER METHODS
  // ==================================================================================

  private async findUserByPhone(phone: string) {
    try {
      // In production, query the actual users table
      const users = await storage.getAllUsers();
      const user = users.find(u => u.phone === phone);
      
      if (user) {
        return {
          id: user.id,
          phone: user.phone,
          name: user.name,
          role: user.role,
          passwordHash: user.passwordHash // Use the actual passwordHash from database
        };
      }
      
      return null;
    } catch (error) {
      console.error('❌ USER LOOKUP ERROR:', error);
      return null;
    }
  }

  // Removed fallback password hash method - passwordHash should always come from database

  private async verifyPassword(plaintext: string, hash: string): Promise<boolean> {
    try {
      // If no hash is provided, user has no password set
      if (!hash) {
        console.log('🔍 PASSWORD VERIFICATION: No hash provided for user');
        return false;
      }
      
      // Use bcrypt for all password verification
      const isValid = await bcrypt.compare(plaintext, hash);
      console.log('🔍 PASSWORD VERIFICATION:', { hasHash: !!hash, isValid, plaintextLength: plaintext.length });
      
      return isValid;
    } catch (error) {
      console.error('❌ PASSWORD VERIFICATION ERROR:', error);
      return false;
    }
  }

  private async getUserPermissions(userId: number, role: string): Promise<string[]> {
    try {
      console.log('🔍 GETTING PERMISSIONS FOR:', { userId, role });
      
      // Get role-based permissions
      const rolePermissions = await this.getRolePermissions(role);
      console.log('📋 ROLE PERMISSIONS:', rolePermissions);
      
      // Get user-specific permissions
      // In production, query userPermissions table
      const userSpecificPermissions: string[] = [];
      
      // Combine permissions
      const allPermissions = [...rolePermissions, ...userSpecificPermissions];
      console.log('✅ FINAL PERMISSIONS:', allPermissions);
      
      return Array.from(new Set(allPermissions)); // Remove duplicates
    } catch (error) {
      console.error('❌ PERMISSIONS LOOKUP ERROR:', error);
      return [];
    }
  }

  private async getRolePermissions(role: string): Promise<string[]> {
    // Define role-based permissions - all authenticated users get basic access
    const rolePermissionsMap: Record<string, string[]> = {
      'buyer': [
        'user_access',
        'messaging_send',
        'order_create',
        'price_intelligence_read'
      ],
      'seller': [
        'user_access',
        'admin_access',
        'seller_registry_read',
        'seller_registry_write',
        'price_intelligence_read',
        'analytics_read',
        'messaging_send',
        'order_management'
      ],
      'ops': [
        'user_access',
        'admin_access',
        'seller_registry_read',
        'seller_registry_write',
        'user_management',
        'price_intelligence_read',
        'analytics_read',
        'audit_read',
        'messaging_send',
        'order_management',
        'disputes_resolve'
      ],
      'ambassador': [
        'user_access',
        'ambassador_access',
        'ambassador:read',
        'ambassador:write',
        'seller:read',
        'buyer:read',
        'messaging_send',
        'seller_registry_read',
        'price_intelligence_read',
        'analytics_read'
      ],
      'admin': [
        'user_access',
        'admin_access',
        'full_admin',
        'seller_registry_read',
        'seller_registry_write',
        'user_management',
        'role_management',
        'price_intelligence_read',
        'price_intelligence_write',
        'analytics_read',
        'analytics_write',
        'audit_read',
        'audit_write',
        'messaging_send',
        'messaging_admin',
        'order_management',
        'disputes_resolve',
        'system_configuration'
      ]
    };

    return rolePermissionsMap[role] || ['user_access']; // Default basic access for any authenticated user
  }

  private hasAdminAccess(permissions: string[]): boolean {
    return permissions.includes('admin_access') || permissions.includes('full_admin');
  }

  // PHASE 1: Organization permissions for multi-user Ghana market context
  private async getOrganizationPermissions(role: 'owner' | 'manager' | 'cashier' | 'kitchen_staff'): Promise<string[]> {
    const organizationRolePermissions: Record<string, string[]> = {
      'owner': [
        'org_manage_staff',
        'org_view_all_sales', 
        'org_modify_settings',
        'org_view_reports',
        'org_make_sales',
        'org_view_own_sales',
        'org_view_orders',
        'org_update_order_status'
      ],
      'manager': [
        'org_manage_staff',
        'org_view_all_sales',
        'org_view_reports', 
        'org_make_sales',
        'org_view_own_sales',
        'org_view_orders',
        'org_update_order_status'
      ],
      'cashier': [
        'org_make_sales',
        'org_view_own_sales'
      ],
      'kitchen_staff': [
        'org_view_orders',
        'org_update_order_status'
      ]
    };

    return organizationRolePermissions[role] || [];
  }

  // PHASE 1: Extract device name from user agent for device session tracking
  private extractDeviceName(userAgent: string): string {
    // Simple device name extraction for Ghana market context
    if (userAgent.includes('iPhone')) return 'iPhone';
    if (userAgent.includes('iPad')) return 'iPad';
    if (userAgent.includes('Android')) return 'Android Device';
    if (userAgent.includes('Mobile')) return 'Mobile Device';
    if (userAgent.includes('Chrome')) return 'Desktop - Chrome';
    if (userAgent.includes('Firefox')) return 'Desktop - Firefox';
    if (userAgent.includes('Safari')) return 'Desktop - Safari';
    return 'Unknown Device';
  }

  private async createSession(
    user: { id: number; phone: string; name: string; role: string }, 
    permissions: string[],
    ipAddress?: string,
    userAgent?: string,
    deviceId?: string,
    organizationId?: number
  ): Promise<AuthSession> {
    const sessionId = this.generateSessionId();
    
    // PHASE 1: Get organization context if provided
    let organizationRole: 'owner' | 'manager' | 'cashier' | 'kitchen_staff' | undefined;
    let organizationPermissions: string[] = [];
    
    if (organizationId) {
      try {
        // Get user's role and permissions in this organization
        const hasAccess = await storage.canUserAccessOrganization(user.id, organizationId);
        if (hasAccess) {
          try {
            // Use getOrganizationMemberships to get user's role in organization
            const memberships = await storage.getOrganizationMemberships(user.id);
            const orgMembership = memberships.find(m => m.organizationId === organizationId);
            if (orgMembership && orgMembership.role) {
              organizationRole = orgMembership.role as 'owner' | 'manager' | 'cashier' | 'kitchen_staff';
              organizationPermissions = await this.getOrganizationPermissions(organizationRole);
            }
          } catch (error) {
            console.warn('⚠️  Failed to get organization membership:', error);
          }
        }
      } catch (error) {
        console.warn('⚠️  Failed to get organization context:', error);
      }
    }
    
    const authUser: AuthUser = {
      id: user.id,
      phone: user.phone,
      name: user.name,
      role: user.role,
      permissions,
      tenantId: 'default_tenant', // In production, get from user's tenant membership
      // PHASE 1: Organization context
      organizationId,
      organizationRole,
      organizationPermissions
    };

    const token = this.generateAccessToken(authUser, sessionId, deviceId, userAgent ? this.extractDeviceName(userAgent) : undefined);
    const refreshToken = await this.generateRefreshToken(sessionId, authUser.id, deviceId);
    const expiresAt = new Date(Date.now() + 8 * 60 * 60 * 1000); // 8 hours

    const session: AuthSession = {
      user: authUser,
      token,
      refreshToken,
      expiresAt,
      sessionId,
      // PHASE 1: Device session information
      deviceId,
      deviceName: userAgent ? this.extractDeviceName(userAgent) : undefined,
      lastActivity: new Date()
    };

    // Store active session
    this.activeSessions.set(sessionId, session);

    // Clean up expired sessions periodically
    this.cleanupExpiredSessions();

    return session;
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
  }

  private generateAccessToken(user: AuthUser, sessionId: string, deviceId?: string, deviceName?: string): string {
    const payload = {
      userId: user.id,
      phone: user.phone,
      role: user.role,
      permissions: user.permissions,
      tenantId: user.tenantId,
      sessionId,
      type: 'access',
      // PHASE 1: Organization context in JWT for multi-user coordination
      organizationId: user.organizationId,
      organizationRole: user.organizationRole,
      organizationPermissions: user.organizationPermissions,
      // PHASE 1: Device context in JWT for session tracking
      deviceId,
      deviceName
    };
    
    const options: SignOptions = { expiresIn: JWT_EXPIRES_IN };
    return jwt.sign(payload, JWT_SECRET as string, options);
  }

  private async generateRefreshToken(sessionId: string, userId: number, deviceId?: string): Promise<string> {
    const payload = {
      sessionId,
      type: 'refresh'
    };
    
    const options: SignOptions = { expiresIn: REFRESH_TOKEN_EXPIRES_IN };
    const token = jwt.sign(payload, JWT_SECRET as string, options);
    
    // ENTERPRISE SECURITY: Track refresh token server-side for revocation
    await storage.createRefreshToken(token, {
      sessionId,
      userId,
      issuedAt: new Date(),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      deviceId
    });
    
    return token;
  }

  /**
   * ENTERPRISE SECURITY: Revoke refresh token server-side
   */
  private async revokeRefreshToken(refreshToken: string): Promise<void> {
    await storage.revokeRefreshToken(refreshToken);
    console.log('🔐 REFRESH TOKEN REVOKED from persistent storage');
  }

  /**
   * ENTERPRISE SECURITY: Revoke all refresh tokens for user (all devices)
   */
  private revokeRefreshTokensForUser(userId: number): void {
    const tokensToRevoke: string[] = [];
    this.activeRefreshTokens.forEach((tokenInfo, token) => {
      if (tokenInfo.userId === userId) {
        tokensToRevoke.push(token);
      }
    });
    
    tokensToRevoke.forEach(token => {
      this.activeRefreshTokens.delete(token);
    });
    
    console.log(`🔐 REVOKED ${tokensToRevoke.length} refresh tokens for user ${userId} (all devices)`);
  }

  /**
   * ENTERPRISE SECURITY: Revoke refresh tokens for specific session only
   */
  private async revokeRefreshTokensForSession(sessionId: string): Promise<void> {
    await storage.revokeRefreshTokensForSession(sessionId);
    console.log(`🔐 REVOKED all refresh tokens for session ${sessionId} from persistent storage`);
  }

  private cleanupExpiredSessions(): void {
    const now = new Date();
    const expiredSessions: string[] = [];
    
    this.activeSessions.forEach((session, sessionId) => {
      if (session.expiresAt < now) {
        expiredSessions.push(sessionId);
      }
    });
    
    expiredSessions.forEach(sessionId => {
      this.activeSessions.delete(sessionId);
    });

    // ENTERPRISE SECURITY: Also cleanup expired refresh tokens
    const expiredTokens: string[] = [];
    this.activeRefreshTokens.forEach((tokenInfo, token) => {
      try {
        jwt.verify(token, JWT_SECRET as string);
      } catch (error) {
        // Token is expired or invalid - remove from tracking
        expiredTokens.push(token);
      }
    });
    
    expiredTokens.forEach(token => {
      this.activeRefreshTokens.delete(token);
    });
    
    if (expiredTokens.length > 0) {
      console.log(`🧹 Cleaned up ${expiredTokens.length} expired refresh tokens`);
    }
  }

  private async logAuthEvent(action: string, details: any): Promise<void> {
    try {
      // Log to console for debugging
      console.log(`🔐 AUTH EVENT: ${action}`, details);
      
      // In production, log to audit table
      // await storage.createAdminAuditLog({
      //   userId: details.userId,
      //   action: action as any,
      //   resource: 'authentication',
      //   resourceId: details.sessionId || details.phone,
      //   ipAddress: details.ip,
      //   newValues: details,
      //   success: action.includes('SUCCESS'),
      //   errorMessage: details.reason
      // });
    } catch (error) {
      console.error('❌ AUTH EVENT LOGGING ERROR:', error);
    }
  }
}

// Make AuthService a singleton across hot-reloads to prevent session loss
if (!(globalThis as any).__authService) {
  (globalThis as any).__authService = AuthService.getInstance();
}
export const authService = (globalThis as any).__authService;