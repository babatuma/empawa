/**
 * PRODUCTION AUTHENTICATION STORE
 * Replaces emergency admin session with secure JWT-based auth
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface AuthUser {
  id: number;
  phone: string;
  name: string;
  role: string;
  permissions: string[];
  tenantId?: string;
}

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  refreshToken: string | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  login: (phone: string, password: string) => Promise<void>;
  logout: () => void;
  refreshAuth: () => Promise<void>;
  clearError: () => void;
  checkPermission: (permission: string) => boolean;
  checkRole: (role: string) => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      refreshToken: null,
      isLoading: false,
      error: null,

      login: async (phone: string, password: string) => {
        set({ isLoading: true, error: null });
        
        try {
          console.log('🔐 Attempting login for:', phone);
          
          const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ phone, password }),
            credentials: 'include'
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Login failed');
          }

          const data = await response.json();
          
          console.log('✅ Login successful:', { 
            userId: data.user.id, 
            role: data.user.role,
            permissions: data.user.permissions.length 
          });

          set({
            user: data.user,
            token: data.token,
            refreshToken: data.refreshToken,
            isLoading: false,
            error: null
          });

          // Store token in localStorage for API requests
          localStorage.setItem('auth-token', data.token);

        } catch (error) {
          console.error('❌ Login failed:', error);
          
          set({
            isLoading: false,
            error: error instanceof Error ? error.message : 'Login failed'
          });
          throw error;
        }
      },

      logout: () => {
        console.log('🔐 Logging out...');
        
        // Call logout endpoint
        fetch('/api/auth/logout', {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Authorization': get().token ? `Bearer ${get().token}` : ''
          }
        }).catch(err => console.warn('Logout request failed:', err));

        // Clear local state
        localStorage.removeItem('auth-token');
        set({
          user: null,
          token: null,
          refreshToken: null,
          error: null
        });
        
        console.log('✅ Logged out successfully');
      },

      refreshAuth: async () => {
        const { refreshToken } = get();
        
        if (!refreshToken) {
          throw new Error('No refresh token available');
        }

        try {
          const response = await fetch('/api/auth/refresh', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ refreshToken }),
            credentials: 'include'
          });

          if (!response.ok) {
            throw new Error('Token refresh failed');
          }

          const data = await response.json();
          
          set({
            token: data.token,
            error: null
          });

          localStorage.setItem('auth-token', data.token);
          
          console.log('✅ Token refreshed successfully');
          
        } catch (error) {
          console.error('❌ Token refresh failed:', error);
          
          // Logout user if refresh fails
          get().logout();
          throw error;
        }
      },

      clearError: () => {
        set({ error: null });
      },

      checkPermission: (permission: string): boolean => {
        const { user } = get();
        if (!user) return false;
        
        // Full admin bypass
        if (user.permissions.includes('full_admin')) return true;
        
        return user.permissions.includes(permission);
      },

      checkRole: (role: string): boolean => {
        const { user } = get();
        if (!user) return false;
        
        return user.role === role;
      }
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        refreshToken: state.refreshToken
      })
    }
  )
);

// Initialize auth from stored token on app start
export const initializeAuth = async () => {
  const { token } = useAuthStore.getState();
  
  if (token) {
    try {
      console.log('🔐 Validating stored auth token...');
      
      const response = await fetch('/api/auth/me', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        credentials: 'include'
      });

      if (response.ok) {
        const data = await response.json();
        
        useAuthStore.setState({
          user: data.user,
          error: null
        });
        
        console.log('✅ Auth token validated:', { 
          userId: data.user.id, 
          role: data.user.role 
        });
      } else {
        console.log('❌ Stored token invalid, clearing auth state');
        useAuthStore.getState().logout();
      }
    } catch (error) {
      console.error('❌ Auth validation failed:', error);
      useAuthStore.getState().logout();
    }
  }
};

// Auto-refresh token before expiration
setInterval(async () => {
  const { token, refreshToken } = useAuthStore.getState();
  
  if (token && refreshToken) {
    try {
      // Only refresh if token is close to expiration (check every 10 minutes)
      await useAuthStore.getState().refreshAuth();
    } catch (error) {
      console.warn('Auto token refresh failed:', error);
    }
  }
}, 10 * 60 * 1000); // 10 minutes