import React, { createContext, useContext, useState, useEffect, ReactNode, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';

// Enterprise user roles and permissions (matched to backend)
export type EnterpriseUserRole = 'admin' | 'analyst' | 'viewer' | 'government' | 'bank_analyst' | 'corp_analyst';
export type OrganizationType = 'government' | 'bank' | 'corporation';
export type SubscriptionTier = 'enterprise' | 'professional';

export interface EnterpriseUser {
  id: string;
  name: string;
  email: string;
  role: EnterpriseUserRole;
  organizationType: OrganizationType;
  subscriptionTier: SubscriptionTier;
  permissions: string[];
  organizationName: string;
}

export interface RoleCapabilities {
  canExportData: boolean;
  canManageUsers: boolean;
  canAccessSystemSettings: boolean;
  canViewAuditLogs: boolean;
  canCreateReports: boolean;
  canAccessAdvancedAnalytics: boolean;
  canManageAPIKeys: boolean;
  canViewOperationalData: boolean;
  hasFullDashboardAccess: boolean;
}

interface EnterpriseRoleContextType {
  user: EnterpriseUser | null;
  capabilities: RoleCapabilities;
  isLoading: boolean;
  availableTabs: string[];
  dashboardLayout: 'executive' | 'analyst' | 'admin' | 'government';
  headerConfig: {
    showViewSelector: boolean;
    showSystemStatus: boolean;
    showExportTools: boolean;
  };
}

const defaultCapabilities: RoleCapabilities = {
  canExportData: false,
  canManageUsers: false,
  canAccessSystemSettings: false,
  canViewAuditLogs: false,
  canCreateReports: false,
  canAccessAdvancedAnalytics: false,
  canManageAPIKeys: false,
  canViewOperationalData: false,
  hasFullDashboardAccess: false
};

const EnterpriseRoleContext = createContext<EnterpriseRoleContextType>({
  user: null,
  capabilities: defaultCapabilities,
  isLoading: true,
  availableTabs: [],
  dashboardLayout: 'executive',
  headerConfig: {
    showViewSelector: false,
    showSystemStatus: false,
    showExportTools: false
  }
});

export const useEnterpriseRole = () => {
  const context = useContext(EnterpriseRoleContext);
  if (!context) {
    throw new Error('useEnterpriseRole must be used within EnterpriseRoleProvider');
  }
  return context;
};

interface EnterpriseRoleProviderProps {
  children: ReactNode;
}

function calculateCapabilities(role: EnterpriseUserRole, orgType: OrganizationType, tier: SubscriptionTier): RoleCapabilities {
  const baseCapabilities = { ...defaultCapabilities };

  switch (role) {
    case 'admin':
      return {
        canExportData: true,
        canManageUsers: true,
        canAccessSystemSettings: true,
        canViewAuditLogs: true,
        canCreateReports: true,
        canAccessAdvancedAnalytics: true,
        canManageAPIKeys: true,
        canViewOperationalData: true,
        hasFullDashboardAccess: true
      };

    case 'bank_analyst':
      return {
        ...baseCapabilities,
        canExportData: tier === 'enterprise',
        canCreateReports: true,
        canAccessAdvancedAnalytics: true,
        canViewOperationalData: true,
        hasFullDashboardAccess: true
      };

    case 'corp_analyst':
      return {
        ...baseCapabilities,
        canExportData: false, // Limited for corporate users
        canCreateReports: true,
        canAccessAdvancedAnalytics: tier === 'enterprise',
        canViewOperationalData: false, // No operational data for corporate
        hasFullDashboardAccess: false
      };

    case 'analyst':
      return {
        ...baseCapabilities,
        canExportData: tier === 'enterprise',
        canCreateReports: true,
        canAccessAdvancedAnalytics: true,
        canViewOperationalData: true,
        hasFullDashboardAccess: true
      };

    case 'viewer':
      return {
        ...baseCapabilities,
        canCreateReports: orgType === 'government',
        hasFullDashboardAccess: false
      };

    case 'government':
      return {
        ...baseCapabilities,
        canExportData: true,
        canCreateReports: true,
        canAccessAdvancedAnalytics: true,
        canViewAuditLogs: orgType === 'government',
        hasFullDashboardAccess: true
      };

    default:
      return baseCapabilities;
  }
}

function getAvailableTabs(role: EnterpriseUserRole, capabilities: RoleCapabilities): string[] {
  const baseTabs = ['overview'];
  
  switch (role) {
    case 'admin':
      return ['overview', 'intelligence', 'insights', 'analytics', 'platform', 'operations'];
    
    case 'bank_analyst':
      return ['overview', 'intelligence', 'insights', 'analytics']; // Full analyst access
    
    case 'corp_analyst':
      return ['overview', 'intelligence', 'insights']; // Limited access - no operations
    
    case 'analyst':
      return ['overview', 'intelligence', 'insights', 'analytics'];
    
    case 'viewer':
      return ['overview', 'intelligence'];
    
    case 'government':
      return ['overview', 'intelligence', 'insights', 'analytics', 'operations'];
    
    default:
      return baseTabs;
  }
}

function getDashboardLayout(role: EnterpriseUserRole, orgType: OrganizationType): 'executive' | 'analyst' | 'admin' | 'government' {
  if (role === 'admin') return 'admin';
  if (role === 'analyst') return 'analyst';
  if (orgType === 'government') return 'government';
  return 'executive';
}

function getHeaderConfig(role: EnterpriseUserRole, capabilities: RoleCapabilities) {
  return {
    showViewSelector: capabilities.hasFullDashboardAccess,
    showSystemStatus: role === 'admin' || role === 'government',
    showExportTools: capabilities.canExportData
  };
}

// Normalize backend user roles to frontend types
function normalizeUserRole(backendRole: string): EnterpriseUserRole {
  switch (backendRole) {
    case 'gov_analyst':
    case 'gov_policy_maker':
      return 'government';
    case 'bank_analyst':
      return 'bank_analyst';
    case 'corp_analyst':
      return 'corp_analyst';
    case 'system_admin':
      return 'admin';
    default:
      return 'viewer';
  }
}

// Normalize organization type from backend
function normalizeOrgType(backendOrgType: string): OrganizationType {
  switch (backendOrgType) {
    case 'government':
      return 'government';
    case 'bank':
      return 'bank';
    case 'corporation':
      return 'corporation';
    default:
      return 'corporation';
  }
}

export function EnterpriseRoleProvider({ children }: EnterpriseRoleProviderProps) {
  // Fetch real enterprise user data from auth service
  const { data: enterpriseAuthData, isLoading, error } = useQuery({
    queryKey: ['/enterprise/auth/me'],
    queryFn: async () => {
      const token = localStorage.getItem('enterprise_token');
      if (!token) {
        throw new Error('No authentication token found');
      }
      
      const response = await fetch('/enterprise/auth/me', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch user data');
      }
      
      return response.json();
    },
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Transform backend user data to frontend format with proper null checking
  const user: EnterpriseUser | null = useMemo(() => {
    if (!enterpriseAuthData?.success || !enterpriseAuthData?.data) {
      return null;
    }

    const data = (enterpriseAuthData as any).data;
    // The backend returns user data with organization nested inside user object
    if (!data || !data.organization) {
      console.error('Invalid user data structure - missing organization:', data);
      return null;
    }

    try {
      const normalizedRole = normalizeUserRole(data.role || '');
      const normalizedOrgType = normalizeOrgType(data.organization.type || '');
      
      console.log('🔍 Role Context Debug:', {
        originalRole: data.role,
        normalizedRole,
        originalOrgType: data.organization.type,
        normalizedOrgType,
        organizationName: data.organization.name
      });
      
      return {
        id: data.id || 'unknown',
        name: data.name || 'Unknown User',
        email: data.email || '',
        role: normalizedRole,
        organizationType: normalizedOrgType,
        subscriptionTier: data.organization.subscriptionTier || 'professional',
        permissions: data.permissions || [],
        organizationName: data.organization.name || 'Unknown Organization'
      };
    } catch (error) {
      console.error('Error transforming user data:', error);
      return null;
    }
  }, [enterpriseAuthData]);

  const capabilities = user 
    ? calculateCapabilities(user.role, user.organizationType, user.subscriptionTier)
    : defaultCapabilities;

  const availableTabs = user ? getAvailableTabs(user.role, capabilities) : [];
  const dashboardLayout = user ? getDashboardLayout(user.role, user.organizationType) : 'executive';
  const headerConfig = getHeaderConfig(user?.role || 'viewer', capabilities);

  return (
    <EnterpriseRoleContext.Provider 
      value={{
        user,
        capabilities,
        isLoading,
        availableTabs,
        dashboardLayout,
        headerConfig
      }}
    >
      {children}
    </EnterpriseRoleContext.Provider>
  );
}