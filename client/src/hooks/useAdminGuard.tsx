/**
 * GHANA ADMIN SECURITY GUARD HOOK
 * Client-side protection for admin routes with automatic redirection
 * Critical for preventing unauthorized access to sensitive seller registry operations
 */

import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';

interface AdminSession {
  userId: number;
  userRole: string;
  isAdmin: boolean;
  permissions: string[];
  sessionExpiry: string;
}

interface AdminCapabilityCheck {
  hasAccess: boolean;
  missingCapabilities: string[];
  reason?: string;
}

/**
 * GHANA COMPLIANCE: Admin route protection hook
 * Validates admin access with server-side verification
 */
export function useAdminGuard(requiredCapability?: string) {
  const [, setLocation] = useLocation();
  const [isAuthorized, setIsAuthorized] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const { toast } = useToast();

  // Verify admin session with server
  const { data: adminSession, error: sessionError, isLoading: sessionLoading } = useQuery<AdminSession>({
    queryKey: ['/api/admin/verify-session'],
    refetchInterval: 30000, // Recheck every 30 seconds
    retry: false,
    staleTime: 0 // Always fresh check for admin routes
  });

  // Verify specific capability if required
  const { data: capabilityCheck, error: capabilityError } = useQuery<AdminCapabilityCheck>({
    queryKey: ['/api/admin/verify-capability', requiredCapability],
    enabled: !!adminSession && !!requiredCapability,
    retry: false,
    staleTime: 0
  });

  useEffect(() => {
    // Handle session verification
    if (sessionLoading) {
      setIsLoading(true);
      return;
    }

    if (sessionError) {
      console.log('🚫 ADMIN GUARD: Session verification failed');
      toast({
        title: 'Access Denied',
        description: 'You do not have admin access to this area',
        variant: 'destructive'
      });
      setLocation('/login');
      return;
    }

    if (!adminSession || !adminSession.isAdmin) {
      console.log('🚫 ADMIN GUARD: User is not admin');
      toast({
        title: 'Admin Access Required',
        description: 'This area requires administrator privileges',
        variant: 'destructive'
      });
      setLocation('/');
      return;
    }

    // Check session expiry
    if (new Date(adminSession.sessionExpiry) < new Date()) {
      console.log('🚫 ADMIN GUARD: Session expired');
      toast({
        title: 'Session Expired',
        description: 'Please log in again to continue',
        variant: 'destructive'
      });
      localStorage.removeItem('sessionId');
      setLocation('/login');
      return;
    }

    // Handle capability verification if required
    if (requiredCapability) {
      if (capabilityError) {
        console.log('🚫 ADMIN GUARD: Capability check failed');
        toast({
          title: 'Insufficient Permissions',
          description: 'You do not have permission to access this feature',
          variant: 'destructive'
        });
        setLocation('/admin');
        return;
      }

      if (capabilityCheck && !capabilityCheck.hasAccess) {
        console.log('🚫 ADMIN GUARD: Missing required capability:', requiredCapability);
        toast({
          title: 'Feature Access Denied', 
          description: `Missing required capability: ${requiredCapability}`,
          variant: 'destructive'
        });
        setLocation('/admin');
        return;
      }
    }

    // All checks passed
    console.log('✅ ADMIN GUARD: Access granted for admin user:', adminSession.userId);
    setIsAuthorized(true);
    setIsLoading(false);
  }, [adminSession, sessionError, sessionLoading, capabilityCheck, capabilityError, requiredCapability, setLocation, toast]);

  return {
    isAuthorized,
    isLoading,
    adminSession,
    hasCapability: (capability: string) => adminSession?.permissions.includes(capability) || false
  };
}

/**
 * GHANA COMPLIANCE: Admin route wrapper component
 * Automatically protects any component with admin guards
 */
export function AdminProtectedRoute({ 
  children, 
  requiredCapability,
  fallback 
}: { 
  children: React.ReactNode;
  requiredCapability?: string;
  fallback?: React.ReactNode;
}) {
  const { isAuthorized, isLoading } = useAdminGuard(requiredCapability);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64" data-testid="admin-guard-loading">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <span className="ml-2">Verifying admin access...</span>
      </div>
    );
  }

  if (!isAuthorized) {
    return fallback || (
      <div className="text-center py-12" data-testid="admin-guard-denied">
        <h2 className="text-xl font-semibold text-destructive">Access Denied</h2>
        <p className="text-muted-foreground mt-2">You do not have permission to access this area.</p>
      </div>
    );
  }

  return <>{children}</>;
}

/**
 * GHANA COMPLIANCE: Admin capability checker hook
 * For fine-grained permission checks within components
 */
export function useAdminCapabilities() {
  const { adminSession } = useAdminGuard();

  return {
    canManageKYC: adminSession?.permissions.includes('admin_kyc_management') || false,
    canManageRegistry: adminSession?.permissions.includes('admin_registry_management') || false,
    canViewSensitive: adminSession?.permissions.includes('VIEW_SENSITIVE') || false,
    canManageAmbassadors: adminSession?.permissions.includes('admin_ambassador_management') || false,
    canAccessAuditLogs: adminSession?.permissions.includes('admin_audit_access') || false,
    permissions: adminSession?.permissions || []
  };
}