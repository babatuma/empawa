import { useState, useEffect } from 'react';
import { bootstrapAdminAuth, AdminAuthContext } from '@/lib/queryClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Shield, AlertTriangle, RefreshCw } from 'lucide-react';

interface AdminBootstrapProps {
  children: React.ReactNode;
}

export default function AdminBootstrap({ children }: AdminBootstrapProps) {
  const [authState, setAuthState] = useState<{
    loading: boolean;
    authenticated: boolean;
    error: string | null;
  }>({
    loading: true,
    authenticated: false,
    error: null,
  });

  const initializeAuth = async () => {
    setAuthState({ loading: true, authenticated: false, error: null });
    
    try {
      const success = await bootstrapAdminAuth();
      
      if (success) {
        setAuthState({
          loading: false,
          authenticated: true,
          error: null,
        });
      } else {
        setAuthState({
          loading: false,
          authenticated: false,
          error: AdminAuthContext.error || 'Authentication failed',
        });
      }
    } catch (error) {
      setAuthState({
        loading: false,
        authenticated: false,
        error: error instanceof Error ? error.message : 'Authentication error',
      });
    }
  };

  useEffect(() => {
    initializeAuth();
  }, []);

  // Loading state
  if (authState.loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mb-4">
              <Shield className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <CardTitle>Initializing Admin Access</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center space-x-2">
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Setting up admin session...
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Error state
  if (!authState.authenticated) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto w-12 h-12 bg-red-100 dark:bg-red-900 rounded-full flex items-center justify-center mb-4">
              <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
            </div>
            <CardTitle>Admin Access Required</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                {authState.error || 'Failed to authenticate admin access'}
              </AlertDescription>
            </Alert>
            
            <div className="text-sm text-gray-600 dark:text-gray-400 space-y-2">
              <p>This interface requires admin privileges to access.</p>
              <p>If you're seeing this error:</p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li>Ensure you have admin access rights</li>
                <li>Check your network connection</li>
                <li>Contact system administrator if the issue persists</li>
              </ul>
            </div>

            <Button 
              onClick={initializeAuth} 
              className="w-full"
              data-testid="button-retry-auth"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Retry Authentication
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Authenticated - render children
  return <>{children}</>;
}