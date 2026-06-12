/**
 * PRODUCTION AUTHENTICATION CONTEXT
 * Centralized auth state management replacing emergency admin session
 */

import { createContext, useContext, useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";

// Local auth fetch utility (no circular dependency)
// Uses HTTP-only cookies exclusively for security
async function apiFetch(url: string, options?: { method?: string; body?: unknown }) {
  const method = options?.method || 'GET';
  const data = options?.body;
  
  const headers: Record<string, string> = {
    ...(data ? { "Content-Type": "application/json" } : {}),
    // No Authorization header - using HTTP-only cookies exclusively
  };
  
  const response = await fetch(url, {
    method,
    headers,
    body: data ? JSON.stringify(data) : undefined,
    credentials: "include", // Essential for HTTP-only cookies
  });
  
  return response;
}

interface User {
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

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (phone: string, password: string, deviceId?: string, organizationId?: number) => Promise<void>;
  loginWithOtp: (user: User) => void;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  // Check authentication status on mount
  useEffect(() => {
    checkAuthStatus();
  }, []);

  // Set up token refresh interval
  useEffect(() => {
    if (user) {
      const interval = setInterval(() => {
        refreshToken().catch((error) => {
          console.error('❌ Auto token refresh failed:', error);
          handleLogout();
        });
      }, 7 * 60 * 1000); // Refresh every 7 minutes

      return () => clearInterval(interval);
    }
  }, [user]);

  const checkAuthStatus = async () => {
    try {
      // NUCLEAR CHECK: If user explicitly logged out, absolutely NO auto-restore
      const hasLoggedOut = localStorage.getItem('userLoggedOut') === 'true' || 
                          sessionStorage.getItem('userLoggedOut') === 'true';
      
      if (hasLoggedOut) {
        console.log('🚫 NUCLEAR: User explicitly logged out - NO AUTH RESTORATION ALLOWED');
        setUser(null);
        setIsLoading(false);
        return;
      }

      // Prevent multiple simultaneous auth checks
      const authCheckKey = 'auth-checking';
      if (sessionStorage.getItem(authCheckKey)) {
        setIsLoading(false);
        return;
      }
      
      sessionStorage.setItem(authCheckKey, 'true');

      // Verify session with server using HTTP-only cookies
      const response = await fetch('/api/auth/me', {
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include' // Essential for HTTP-only cookies
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.user) {
          console.log('🔍 Auth response received:', data.user);
          setUser(data.user);
          console.log('✅ Auth restored for user:', data.user.phone);
        }
      } else {
        console.log('❌ Auth session invalid');
      }
    } catch (error) {
      console.error('❌ Auth check failed:', error);
    } finally {
      sessionStorage.removeItem('auth-checking');
      setIsLoading(false);
    }
  };

  const login = async (phone: string, password: string, deviceId?: string, organizationId?: number) => {
    try {
      setIsLoading(true);

      const requestBody: any = { phone, password };
      if (deviceId) requestBody.deviceId = deviceId;
      if (organizationId) requestBody.organizationId = organizationId;
      
      // Auto-generate deviceName from user agent
      if (deviceId && navigator.userAgent) {
        requestBody.deviceName = extractDeviceName(navigator.userAgent);
      }

      const response = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: requestBody
      });

      const data = await response.json();

      if (data.success && data.user) {
        // HTTP-only cookies are set automatically by server
        // No need to store tokens in localStorage
        
        // Set user state
        setUser(data.user);

        console.log('✅ Login successful for user:', data.user.phone);
        
        toast({
          description: `Welcome back, ${data.user.name}!`,
        });
      } else {
        throw new Error(data.message || 'Login failed');
      }
    } catch (error) {
      console.error('❌ Login error:', error);
      const message = error instanceof Error ? error.message : 'Login failed';
      
      toast({
        description: message,
        variant: 'destructive'
      });
      
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    console.log('🔥 LOGOUT FUNCTION CALLED - starting aggressive logout process');
    
    try {
      // Notify server of logout
      await apiFetch('/api/auth/logout', { method: 'POST' });
      console.log('✅ Server logout successful');
    } catch (error) {
      console.error('❌ Server logout error (continuing anyway):', error);
    } finally {
      console.log('🔥 Proceeding with client-side logout cleanup');
      handleLogout();
    }
  };

  const refreshToken = async () => {
    try {
      // For HTTP-only cookies, we don't need to send refresh token
      // The server will use the HTTP-only refresh cookie
      const response = await apiFetch('/api/auth/refresh', {
        method: 'POST',
        body: {} // Empty body - using HTTP-only cookies
      });

      const data = await response.json();

      if (data.success) {
        // HTTP-only cookies are updated automatically by server
        console.log('✅ Token refreshed successfully');
      } else {
        throw new Error(data.message || 'Token refresh failed');
      }
    } catch (error) {
      console.error('❌ Token refresh failed:', error);
      throw error;
    }
  };

  const loginWithOtp = (user: User) => {
    // HTTP-only cookies are set automatically by OTP login endpoint
    // No need to store tokens in localStorage
    
    // Clear BOTH logout flags since user is logging in
    localStorage.removeItem('userLoggedOut');
    sessionStorage.removeItem('userLoggedOut');
    
    // Set user state
    setUser(user);
    
    console.log('✅ OTP Login successful for user:', user.phone);
    
    toast({
      description: `Welcome, ${user.name}!`,
    });
  };

  const handleLogout = () => {
    console.log('🔥 LOGOUT - clearing session and redirecting to login');
    
    // Set logout flags to prevent auto-restoration
    localStorage.setItem('userLoggedOut', 'true');
    sessionStorage.setItem('userLoggedOut', 'true');
    
    // Clear user state
    setUser(null);
    
    // Clear storage
    sessionStorage.clear();
    localStorage.removeItem('device-id');
    
    // Reset logout flags after clearing
    localStorage.setItem('userLoggedOut', 'true');
    sessionStorage.setItem('userLoggedOut', 'true');
    
    console.log('🔥 LOGOUT COMPLETE - redirecting to login');
    
    // Simple redirect to login
    window.location.href = '/login';
  };

  const value: AuthContextType = {
    user,
    isLoading,
    login,
    loginWithOtp,
    logout,
    refreshToken,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Device utilities for multi-user support
function extractDeviceName(userAgent: string): string {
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

// Generate stable device ID for session tracking
export function getDeviceId(): string {
  let deviceId = sessionStorage.getItem('device-id');
  if (!deviceId) {
    deviceId = `device_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
    sessionStorage.setItem('device-id', deviceId);
  }
  return deviceId;
}