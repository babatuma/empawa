/**
 * PHASE 2: PERMISSION GUARDS & MIDDLEWARE
 * UI protection components and middleware for role-based access control
 */

import React from 'react';
import { Permission, PermissionManager } from './rbac';
import { useAuth } from '@/hooks/use-auth';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Lock, Users, Building2 } from 'lucide-react';

// Define User type locally to match AuthContext structure
interface User {
  id: number;
  phone: string;
  name: string;
  role: string;
  permissions: string[];
  tenantId?: string;
  organizationId?: number;
  organizationRole?: 'owner' | 'manager' | 'cashier' | 'kitchen_staff';
  organizationPermissions?: string[];
}

/**
 * Permission Guard Component - Conditionally renders children based on permissions
 */
interface PermissionGuardProps {
  children: React.ReactNode;
  permission: Permission;
  fallback?: React.ReactNode;
  user?: User | null;
}

export function PermissionGuard({ 
  children, 
  permission, 
  fallback = null,
  user: propUser 
}: PermissionGuardProps) {
  const { user: contextUser } = useAuth();
  const user = propUser || contextUser;
  
  if (!PermissionManager.hasPermission(user, permission)) {
    return <>{fallback}</>;
  }
  
  return <>{children}</>;
}

/**
 * Multiple Permissions Guard - Requires ANY of the specified permissions
 */
interface AnyPermissionGuardProps {
  children: React.ReactNode;
  permissions: Permission[];
  fallback?: React.ReactNode;
  user?: User | null;
}

export function AnyPermissionGuard({ 
  children, 
  permissions, 
  fallback = null,
  user: propUser 
}: AnyPermissionGuardProps) {
  const { user: contextUser } = useAuth();
  const user = propUser || contextUser;
  
  if (!PermissionManager.hasAnyPermission(user, permissions)) {
    return <>{fallback}</>;
  }
  
  return <>{children}</>;
}

/**
 * All Permissions Guard - Requires ALL of the specified permissions
 */
interface AllPermissionsGuardProps {
  children: React.ReactNode;
  permissions: Permission[];
  fallback?: React.ReactNode;
  user?: User | null;
}

export function AllPermissionsGuard({ 
  children, 
  permissions, 
  fallback = null,
  user: propUser 
}: AllPermissionsGuardProps) {
  const { user: contextUser } = useAuth();
  const user = propUser || contextUser;
  
  if (!PermissionManager.hasAllPermissions(user, permissions)) {
    return <>{fallback}</>;
  }
  
  return <>{children}</>;
}

/**
 * Organization Role Guard - Renders content based on organization role
 * SECURITY FIX: Only allow org users, not individual sellers for org features
 */
interface RoleGuardProps {
  children: React.ReactNode;
  roles: Array<'owner' | 'manager' | 'cashier' | 'kitchen_staff'>;
  fallback?: React.ReactNode;
  user?: User | null;
  allowIndividualSellers?: boolean; // Explicit flag for backward compatibility
}

export function RoleGuard({ 
  children, 
  roles, 
  fallback = null,
  user: propUser,
  allowIndividualSellers = false // SECURITY: Default to false to prevent privilege escalation
}: RoleGuardProps) {
  const { user: contextUser } = useAuth();
  const user = propUser || contextUser;
  
  // SECURITY FIX: Only allow individual sellers if explicitly permitted
  if (!user?.organizationId) {
    return allowIndividualSellers ? <>{children}</> : <>{fallback}</>;
  }
  
  // Check if user's role is in allowed roles
  if (!user.organizationRole || !roles.includes(user.organizationRole)) {
    return <>{fallback}</>;
  }
  
  return <>{children}</>;
}

/**
 * No Access Component - Styled message for denied access
 */
interface NoAccessProps {
  message?: string;
  description?: string;
  variant?: 'default' | 'destructive';
}

export function NoAccess({ 
  message = "Access Restricted",
  description = "You don't have permission to view this content.",
  variant = 'default'
}: NoAccessProps) {
  return (
    <Alert variant={variant} className="my-4" data-testid="no-access-alert">
      <Lock className="h-4 w-4" />
      <div>
        <div className="font-medium flex items-center gap-2">
          {message}
        </div>
        <AlertDescription className="mt-1">
          {description}
        </AlertDescription>
      </div>
    </Alert>
  );
}

/**
 * Organization Required Component - For features that need organization context
 */
export function OrganizationRequired({ 
  children,
  message = "Organization Required",
  description = "This feature is only available for organization members. Individual sellers can upgrade to organization accounts."
}: {
  children: React.ReactNode;
  message?: string;
  description?: string;
}) {
  const { user } = useAuth();
  
  if (!user?.organizationId) {
    return (
      <Alert className="my-4" data-testid="organization-required-alert">
        <Building2 className="h-4 w-4" />
        <div>
          <div className="font-medium flex items-center gap-2">
            {message}
          </div>
          <AlertDescription className="mt-1">
            {description}
          </AlertDescription>
        </div>
      </Alert>
    );
  }
  
  return <>{children}</>;
}

/**
 * Higher Level Permission Guard - For managers/owners only
 */
export function ManagementOnlyGuard({ 
  children,
  fallback = <NoAccess 
    message="Management Access Required" 
    description="This feature is restricted to business owners and managers only." 
  />
}: {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  return (
    <RoleGuard 
      roles={['owner', 'manager']} 
      fallback={fallback}
    >
      {children}
    </RoleGuard>
  );
}

/**
 * Owner Only Guard - For business owner exclusive features
 */
export function OwnerOnlyGuard({ 
  children,
  fallback = <NoAccess 
    message="Business Owner Only" 
    description="This feature is restricted to the business owner only." 
  />
}: {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  return (
    <RoleGuard 
      roles={['owner']} 
      fallback={fallback}
    >
      {children}
    </RoleGuard>
  );
}

/**
 * Financial Access Guard - For financial data protection (Ghana business privacy)
 */
export function FinancialGuard({ 
  children,
  fallback = <NoAccess 
    message="Financial Access Restricted" 
    description="You don't have permission to view financial information." 
  />
}: {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  return (
    <AnyPermissionGuard 
      permissions={[Permission.VIEW_FINANCIALS, Permission.VIEW_PROFIT_MARGINS]}
      fallback={fallback}
    >
      {children}
    </AnyPermissionGuard>
  );
}

/**
 * Kitchen Staff Guard - For restaurant kitchen operations
 */
export function KitchenGuard({ 
  children,
  fallback = <NoAccess 
    message="Kitchen Access Only" 
    description="This feature is for kitchen staff and management only." 
  />
}: {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  return (
    <AnyPermissionGuard 
      permissions={[Permission.VIEW_KITCHEN_ORDERS, Permission.UPDATE_ORDER_STATUS]}
      fallback={fallback}
    >
      {children}
    </AnyPermissionGuard>
  );
}

/**
 * Conditional Permission Wrapper - Utility for inline permission checks
 */
export function ConditionalRender({
  condition,
  children,
  fallback = null
}: {
  condition: boolean;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  return condition ? <>{children}</> : <>{fallback}</>;
}

/**
 * Permission Badge - Shows user's access level
 */
export function PermissionBadge({ user: propUser }: { user?: User | null }) {
  const { user: contextUser } = useAuth();
  const user = propUser || contextUser;
  
  if (!user) return null;
  
  const accessLevel = PermissionManager.getAccessLevelDescription(user);
  const isOrganization = !!user.organizationId;
  
  return (
    <div className="flex items-center gap-1 text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-full" data-testid="permission-badge">
      {isOrganization ? <Users className="h-3 w-3" /> : <Building2 className="h-3 w-3" />}
      <span>{accessLevel}</span>
    </div>
  );
}