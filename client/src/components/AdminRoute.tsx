import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Shield, AlertTriangle, RefreshCw } from 'lucide-react';
import AdminLogin from '@/components/AdminLogin';

interface AdminRouteProps {
  children: React.ReactNode;
}

/**
 * AdminRoute component that guards admin routes at the router level
 * Prevents child components (and their useQuery hooks) from executing until authenticated
 */
export default function AdminRoute({ children }: AdminRouteProps) {
  const { user, isLoading, isAuthenticated } = useAuth();

  // Check if user has admin permissions - unified admin access check
  const hasAdminAccess = user && (
    user.role === 'admin' ||
    user.permissions.includes('superadmin_access')
  );

  // Loading state - show spinner
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mb-4">
              <Shield className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <CardTitle>Loading Admin Console</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center space-x-2">
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Checking authentication...
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Not authenticated or lacks admin permissions - show login
  if (!isAuthenticated || !hasAdminAccess) {
    return <AdminLogin>{children}</AdminLogin>;
  }

  // Authenticated with admin access - render protected children
  // This ensures useQuery hooks only execute after admin auth is verified
  return <>{children}</>;
}