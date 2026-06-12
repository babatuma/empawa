/**
 * Role-Based Access Control (RBAC) Service for Ops Console
 * 
 * Handles authentication, authorization, and audit logging for ops operations
 */

export type OpsRole = 'ops_admin' | 'ops_analyst' | 'ambassador' | 'seller' | 'buyer' | 'courier' | 'supplier' | 'partner_api';

export interface AuthContext {
  userId: number;
  roles: OpsRole[];
  sessionId?: string;
  actingSessionId?: number;
  ipAddress?: string;
  userAgent?: string;
}

export interface Permission {
  resource: string;
  action: string;
}

// Role permissions mapping
const ROLE_PERMISSIONS: Record<OpsRole, Permission[]> = {
  ops_admin: [
    // Full access to everything
    { resource: '*', action: '*' },
  ],
  ops_analyst: [
    // Read-only access to most data
    { resource: 'users', action: 'read' },
    { resource: 'posts', action: 'read' },
    { resource: 'disputes', action: 'read' },
    { resource: 'kyc', action: 'read' },
    { resource: 'audit_logs', action: 'read' },
    { resource: 'metrics', action: 'read' },
    { resource: 'price_records', action: 'read' },
    { resource: 'collectors', action: 'read' },
  ],
  ambassador: [
    // Onboarding and content seeding permissions
    { resource: 'users', action: 'create' },
    { resource: 'seller_profiles', action: 'create' },
    { resource: 'buyer_profiles', action: 'create' },
    { resource: 'courier_profiles', action: 'create' },
    { resource: 'price_records', action: 'create' },
    { resource: 'referrals', action: 'create' },
    { resource: 'acting_sessions', action: 'create' },
    { resource: 'users', action: 'read' },
    { resource: 'metrics', action: 'read' },
    { resource: 'collectors', action: 'create' },
    { resource: 'collectors', action: 'read' },
    { resource: 'collectors', action: 'update' },
  ],
  seller: [
    { resource: 'own_profile', action: '*' },
    { resource: 'own_posts', action: '*' },
    { resource: 'own_orders', action: 'read' },
  ],
  buyer: [
    { resource: 'own_profile', action: '*' },
    { resource: 'own_orders', action: '*' },
    { resource: 'disputes', action: 'create' },
  ],
  courier: [
    { resource: 'own_profile', action: '*' },
    { resource: 'delivery_requests', action: 'read' },
    { resource: 'delivery_tracking', action: 'update' },
  ],
  supplier: [
    { resource: 'own_profile', action: '*' },
    { resource: 'bulk_orders', action: '*' },
  ],
  partner_api: [
    { resource: 'metrics', action: 'read' },
    { resource: 'credit_insights', action: 'read' },
  ],
};

export class RBACService {
  /**
   * Check if user has permission to perform action on resource
   */
  hasPermission(context: AuthContext, resource: string, action: string): boolean {
    return context.roles.some(role => {
      const permissions = ROLE_PERMISSIONS[role];
      return permissions.some(permission => {
        // Check for wildcard permissions
        if (permission.resource === '*' || permission.action === '*') {
          return true;
        }
        // Check for exact match
        if (permission.resource === resource && permission.action === action) {
          return true;
        }
        return false;
      });
    });
  }

  /**
   * Require specific permission - throws error if not authorized
   */
  requirePermission(context: AuthContext, resource: string, action: string): void {
    if (!this.hasPermission(context, resource, action)) {
      throw new Error(`Access denied: ${action} on ${resource} requires role with appropriate permissions`);
    }
  }

  /**
   * Check if user has any of the specified roles
   */
  hasRole(context: AuthContext, roles: OpsRole[]): boolean {
    return context.roles.some(role => roles.includes(role));
  }

  /**
   * Require specific role - throws error if not authorized
   */
  requireRole(context: AuthContext, roles: OpsRole[]): void {
    if (!this.hasRole(context, roles)) {
      throw new Error(`Access denied: requires one of roles: ${roles.join(', ')}`);
    }
  }

  /**
   * Check if user is ops staff (admin or analyst)
   */
  isOpsStaff(context: AuthContext): boolean {
    return this.hasRole(context, ['ops_admin', 'ops_analyst']);
  }

  /**
   * Check if user is ambassador
   */
  isAmbassador(context: AuthContext): boolean {
    return this.hasRole(context, ['ambassador']);
  }

  /**
   * Get highest privilege role for user
   */
  getHighestRole(context: AuthContext): OpsRole {
    const roleHierarchy: OpsRole[] = [
      'ops_admin',
      'ops_analyst', 
      'ambassador',
      'partner_api',
      'supplier',
      'courier',
      'seller',
      'buyer'
    ];

    for (const role of roleHierarchy) {
      if (context.roles.includes(role)) {
        return role;
      }
    }

    return 'buyer'; // default fallback
  }

  /**
   * Create scoped context for acting sessions
   */
  createActingContext(
    issuerContext: AuthContext,
    targetUserId: number,
    scope: Record<string, boolean>
  ): AuthContext {
    // Acting context inherits limited permissions based on scope
    const actingRoles: OpsRole[] = [];
    
    // Only ops_admin and ambassador can create acting sessions
    if (!this.hasRole(issuerContext, ['ops_admin', 'ambassador'])) {
      throw new Error('Only ops_admin and ambassador can create acting sessions');
    }

    // For acting sessions, we limit to basic user permissions
    actingRoles.push('buyer'); // minimal permissions

    return {
      userId: targetUserId,
      roles: actingRoles,
      actingSessionId: issuerContext.actingSessionId,
      ipAddress: issuerContext.ipAddress,
      userAgent: issuerContext.userAgent,
    };
  }
}

export const rbacService = new RBACService();