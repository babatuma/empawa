/**
 * Authentication Provider for React Native
 * Uses same authentication system as web application
 * Controlled by Admin Command Center user management
 */

import React, {createContext, useContext, ReactNode, useState, useEffect} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useApi} from './ApiProvider';

interface User {
  id: number;
  phone: string;
  role: string;
  permissions: string[];
  tenantId: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (phone: string, password?: string, otp?: string) => Promise<boolean>;
  logout: () => Promise<void>;
  refreshAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({children}) => {
  const {apiRequest} = useApi();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isAuthenticated = user !== null;

  const login = async (phone: string, password?: string, otp?: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      
      // Use same login endpoint as web app
      const response = await apiRequest('/auth/login', {
        method: 'POST',
        body: {phone, password, otp, platform: 'mobile'},
      });
      
      if (response.ok) {
        const data = await response.json();
        
        // Store auth token
        await AsyncStorage.setItem('auth-token', data.token);
        
        // Set user data
        setUser(data.user);
        
        console.log('📱 Mobile login successful for:', phone);
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    try {
      setIsLoading(true);
      
      // Clear stored data
      await AsyncStorage.multiRemove(['auth-token', 'user-data']);
      
      // Clear user state
      setUser(null);
      
      console.log('📱 Mobile logout completed');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshAuth = async (): Promise<void> => {
    try {
      const token = await AsyncStorage.getItem('auth-token');
      if (!token) {
        setIsLoading(false);
        return;
      }
      
      // Verify token with backend (same endpoint as web)
      const response = await apiRequest('/auth/verify', {
        method: 'GET',
      });
      
      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
      } else {
        // Invalid token, clear storage
        await logout();
      }
    } catch (error) {
      console.error('Auth refresh error:', error);
      await logout();
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Check for existing authentication on app start
    refreshAuth();
  }, []);

  return (
    <AuthContext.Provider 
      value={{
        user,
        isAuthenticated,
        isLoading,
        login,
        logout,
        refreshAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};