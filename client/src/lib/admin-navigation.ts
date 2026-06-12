/**
 * Admin Navigation Schema - Role-Based Task-First Design
 * 
 * Transforms cluttered enterprise interface into user-friendly, streamlined admin experience
 * Each role sees 6-8 key tasks with progressive disclosure for advanced features
 */

export type AdminRole = 'owner' | 'ops' | 'compliance' | 'finance' | 'messaging';

export interface AdminTask {
  id: string;
  title: string;
  description: string;
  icon: string;
  path: string;
  priority: 'high' | 'medium' | 'low';
  requiredCapabilities: string[];
}

export interface AdminSection {
  id: string;
  title: string;
  description: string;
  icon: string;
  tasks: AdminTask[];
  advancedPath?: string; // Link to full enterprise console
}

export interface AdminNavigation {
  role: AdminRole;
  sections: AdminSection[];
  quickActions: AdminTask[]; // Top 3-4 most common actions
}

// Core task definitions organized by priority and frequency
const CORE_TASKS = {
  // HIGH FREQUENCY TASKS (Daily operations)
  approveKyc: {
    id: 'approve-kyc',
    title: 'Review Applications',
    description: 'Review and approve seller applications',
    icon: 'Shield',
    path: '/seller-registry',
    priority: 'high' as const,
    requiredCapabilities: ['seller_registry_kyc_write']
  },
  
  suspendSeller: {
    id: 'suspend-seller',
    title: 'Manage Sellers',
    description: 'Manage seller accounts and permissions',
    icon: 'UserX',
    path: '/seller-registry',
    priority: 'high' as const,
    requiredCapabilities: ['seller_registry_admin_write']
  },
  
  toggleFeature: {
    id: 'toggle-feature',
    title: 'Platform Settings',
    description: 'Configure platform settings and features',
    icon: 'ToggleLeft',
    path: '/setup',
    priority: 'high' as const,
    requiredCapabilities: ['mobile_app_feature_flags_write']
  },
  
  manageTenants: {
    id: 'manage-tenants',
    title: 'Customers',
    description: 'Manage customer accounts and billing',
    icon: 'Building',
    path: '/dashboard',
    priority: 'high' as const,
    requiredCapabilities: ['tenant_admin_write']
  },
  
  broadcastMessage: {
    id: 'broadcast-message',
    title: 'Send Announcements',
    description: 'Send messages to users',
    icon: 'Megaphone',
    path: '/messaging',
    priority: 'high' as const,
    requiredCapabilities: ['messaging_admin_write']
  },
  
  emergencyStop: {
    id: 'emergency-stop',
    title: 'System Control',
    description: 'Platform monitoring and controls',
    icon: 'AlertTriangle',
    path: '/setup',
    priority: 'high' as const,
    requiredCapabilities: ['mobile_app_admin_dashboard']
  },

  // MEDIUM FREQUENCY TASKS (Weekly operations)  
  reviewTransactions: {
    id: 'review-transactions',
    title: 'Financial Review',
    description: 'Review payments and transactions',
    icon: 'CreditCard',
    path: '/financial',
    priority: 'medium' as const,
    requiredCapabilities: ['financial_admin_write']
  },
  
  manageLogistics: {
    id: 'manage-logistics',
    title: 'Deliveries',
    description: 'Manage deliveries and logistics',
    icon: 'Truck',
    path: '/logistics',
    priority: 'medium' as const,
    requiredCapabilities: ['logistics_admin_write']
  },
  
  updateTemplates: {
    id: 'update-templates',
    title: 'Communication Templates',
    description: 'Manage message templates',
    icon: 'FileText',
    path: '/messaging',
    priority: 'medium' as const,
    requiredCapabilities: ['messaging_admin_write']
  },

  viewAnalytics: {
    id: 'view-analytics',
    title: 'Reports',
    description: 'View platform reports and analytics',
    icon: 'BarChart3',
    path: '/analytics-reporting',
    priority: 'medium' as const,
    requiredCapabilities: ['analytics_reporting_admin_read']
  },

  // LOW FREQUENCY TASKS (Monthly/Rare operations)
  manageReleases: {
    id: 'manage-releases',
    title: 'App Updates',
    description: 'Manage application updates',
    icon: 'Smartphone',
    path: '/mobile',
    priority: 'low' as const,
    requiredCapabilities: ['mobile_app_admin_dashboard']
  },
  
  auditLogs: {
    id: 'audit-logs',
    title: 'Security Logs',
    description: 'Review security and audit logs',
    icon: 'FileSearch',
    path: '/compliance',
    priority: 'low' as const,
    requiredCapabilities: ['foundation_admin_read']
  },

  manageSandboxes: {
    id: 'manage-sandboxes',
    title: 'Sandbox Environments',
    description: 'Manage development and testing environments',
    icon: 'TestTube',
    path: '/sandboxes',
    priority: 'medium' as const,
    requiredCapabilities: ['sandbox_admin_write']
  }
};

// Role-based navigation configurations
export const ADMIN_NAVIGATION: Record<AdminRole, AdminNavigation> = {
  owner: {
    role: 'owner',
    sections: [
      {
        id: 'home',
        title: 'Dashboard',
        description: 'Platform overview and key metrics',
        icon: 'Home',
        tasks: [CORE_TASKS.manageTenants, CORE_TASKS.emergencyStop, CORE_TASKS.toggleFeature, CORE_TASKS.viewAnalytics]
      },
      {
        id: 'sellers',
        title: 'Sellers',
        description: 'Seller management and applications',
        icon: 'Users',
        tasks: [CORE_TASKS.approveKyc, CORE_TASKS.suspendSeller],
        advancedPath: '/admin/seller-registry'
      },
      {
        id: 'operations',
        title: 'Operations',
        description: 'Platform operations and deliveries',
        icon: 'Settings',
        tasks: [CORE_TASKS.manageLogistics, CORE_TASKS.broadcastMessage, CORE_TASKS.manageSandboxes],
        advancedPath: '/admin/multichannel-operations'
      },
      {
        id: 'finance',
        title: 'Finance',
        description: 'Financial management and transactions',
        icon: 'DollarSign',
        tasks: [CORE_TASKS.reviewTransactions],
        advancedPath: '/admin/financial'
      }
    ],
    quickActions: [CORE_TASKS.manageTenants, CORE_TASKS.approveKyc, CORE_TASKS.toggleFeature, CORE_TASKS.viewAnalytics]
  },

  ops: {
    role: 'ops',
    sections: [
      {
        id: 'home',
        title: 'Operations',
        description: 'Daily operations dashboard',
        icon: 'Activity',
        tasks: [CORE_TASKS.approveKyc, CORE_TASKS.suspendSeller, CORE_TASKS.manageLogistics, CORE_TASKS.viewAnalytics]
      },
      {
        id: 'sellers',
        title: 'Sellers',
        description: 'Seller verification and management',
        icon: 'Users',
        tasks: [CORE_TASKS.approveKyc, CORE_TASKS.suspendSeller],
        advancedPath: '/admin/seller-registry-console'
      },
      {
        id: 'logistics',
        title: 'Logistics',
        description: 'Delivery and warehouse management',
        icon: 'Truck',
        tasks: [CORE_TASKS.manageLogistics],
        advancedPath: '/admin/logistics-console'
      }
    ],
    quickActions: [CORE_TASKS.approveKyc, CORE_TASKS.suspendSeller, CORE_TASKS.manageLogistics]
  },

  compliance: {
    role: 'compliance',
    sections: [
      {
        id: 'home',
        title: 'Compliance',
        description: 'KYC and compliance oversight',
        icon: 'Shield',
        tasks: [CORE_TASKS.approveKyc, CORE_TASKS.auditLogs, CORE_TASKS.suspendSeller, CORE_TASKS.viewAnalytics]
      },
      {
        id: 'sellers',
        title: 'Seller Verification',
        description: 'KYC reviews and seller compliance',
        icon: 'UserCheck',
        tasks: [CORE_TASKS.approveKyc, CORE_TASKS.suspendSeller],
        advancedPath: '/admin/seller-registry-console'
      },
      {
        id: 'security',
        title: 'Security & Audit',
        description: 'Security monitoring and compliance',
        icon: 'Lock',
        tasks: [CORE_TASKS.auditLogs],
        advancedPath: '/admin/security-console'
      }
    ],
    quickActions: [CORE_TASKS.approveKyc, CORE_TASKS.suspendSeller, CORE_TASKS.auditLogs]
  },

  finance: {
    role: 'finance',
    sections: [
      {
        id: 'home',
        title: 'Finance',
        description: 'Financial operations dashboard',
        icon: 'DollarSign',
        tasks: [CORE_TASKS.reviewTransactions, CORE_TASKS.manageTenants, CORE_TASKS.viewAnalytics, CORE_TASKS.auditLogs]
      },
      {
        id: 'transactions',
        title: 'Transactions',
        description: 'Payment and transaction management',
        icon: 'CreditCard',
        tasks: [CORE_TASKS.reviewTransactions],
        advancedPath: '/admin/financial-console'
      },
      {
        id: 'customers',
        title: 'Customers',
        description: 'Customer billing and subscriptions',
        icon: 'Building',
        tasks: [CORE_TASKS.manageTenants],
        advancedPath: '/admin/dashboard'
      }
    ],
    quickActions: [CORE_TASKS.reviewTransactions, CORE_TASKS.manageTenants, CORE_TASKS.viewAnalytics]
  },

  messaging: {
    role: 'messaging',
    sections: [
      {
        id: 'home',
        title: 'Messaging',
        description: 'Communication management dashboard',
        icon: 'MessageCircle',
        tasks: [CORE_TASKS.broadcastMessage, CORE_TASKS.updateTemplates, CORE_TASKS.viewAnalytics]
      },
      {
        id: 'communications',
        title: 'Communications',
        description: 'SMS, WhatsApp, and notifications',
        icon: 'Send',
        tasks: [CORE_TASKS.broadcastMessage, CORE_TASKS.updateTemplates],
        advancedPath: '/admin/messaging-console'
      }
    ],
    quickActions: [CORE_TASKS.broadcastMessage, CORE_TASKS.updateTemplates]
  }
};

// Utility functions for navigation
export function getNavigationForRole(role: AdminRole): AdminNavigation {
  return ADMIN_NAVIGATION[role];
}

export function getQuickActions(role: AdminRole): AdminTask[] {
  return ADMIN_NAVIGATION[role].quickActions;
}

export function getAllTasksForRole(role: AdminRole): AdminTask[] {
  const nav = ADMIN_NAVIGATION[role];
  return nav.sections.flatMap(section => section.tasks);
}

export function getTaskById(taskId: string): AdminTask | undefined {
  return Object.values(CORE_TASKS).find(task => task.id === taskId);
}

// View mode for progressive disclosure
export type AdminViewMode = 'simple' | 'advanced';

export interface AdminViewState {
  viewMode: AdminViewMode;
  currentRole: AdminRole;
  activeSection: string;
}

// Command palette search
export function searchTasks(query: string, role: AdminRole): AdminTask[] {
  const allTasks = getAllTasksForRole(role);
  const searchLower = query.toLowerCase();
  
  return allTasks.filter(task => 
    task.title.toLowerCase().includes(searchLower) ||
    task.description.toLowerCase().includes(searchLower)
  );
}