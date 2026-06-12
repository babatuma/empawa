/**
 * PHASE 2: ROLE-BASED ACCESS CONTROL (RBAC) SYSTEM
 * Comprehensive permission system for Ghana organization multi-user coordination
 */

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

// Ghana-appropriate organization roles hierarchy: Owner > Manager > Cashier > Kitchen Staff
export type OrganizationRole = 'owner' | 'manager' | 'cashier' | 'kitchen_staff';

// Comprehensive permission system for Ghana business operations
export enum Permission {
  // Sales & Transactions
  VIEW_SALES = 'view_sales',
  CREATE_SALES = 'create_sales',
  MODIFY_SALES = 'modify_sales',
  DELETE_SALES = 'delete_sales',
  PROCESS_REFUNDS = 'process_refunds',
  
  // Financial & Analytics
  VIEW_FINANCIALS = 'view_financials',
  VIEW_DETAILED_ANALYTICS = 'view_detailed_analytics',
  VIEW_PROFIT_MARGINS = 'view_profit_margins',
  EXPORT_FINANCIAL_REPORTS = 'export_financial_reports',
  
  // Inventory Management
  VIEW_INVENTORY = 'view_inventory',
  MODIFY_INVENTORY = 'modify_inventory',
  ADD_PRODUCTS = 'add_products',
  REMOVE_PRODUCTS = 'remove_products',
  VIEW_SUPPLIER_DETAILS = 'view_supplier_details',
  
  // Team & Organization Management
  MANAGE_STAFF = 'manage_staff',
  VIEW_STAFF_PERFORMANCE = 'view_staff_performance',
  MODIFY_ROLES = 'modify_roles',
  VIEW_AUDIT_LOGS = 'view_audit_logs',
  
  // Device & Security
  MANAGE_DEVICES = 'manage_devices',
  VIEW_SECURITY_SETTINGS = 'view_security_settings',
  MODIFY_ORGANIZATION_SETTINGS = 'modify_organization_settings',
  
  // Kitchen & Operations (for restaurants)
  VIEW_KITCHEN_ORDERS = 'view_kitchen_orders',
  UPDATE_ORDER_STATUS = 'update_order_status',
  VIEW_RECIPES = 'view_recipes',
  
  // Customer & Credit Management
  VIEW_CUSTOMER_DETAILS = 'view_customer_details',
  MANAGE_CREDIT_ACCOUNTS = 'manage_credit_accounts',
  APPROVE_CREDIT_LIMITS = 'approve_credit_limits',
  
  // System Administration
  ACCESS_ADMIN_PANEL = 'access_admin_panel',
  MODIFY_BUSINESS_SETTINGS = 'modify_business_settings',
}

// Ghana business-appropriate role definitions
export const ROLE_PERMISSIONS: Record<OrganizationRole, Permission[]> = {
  // Owner: Full access to everything (business owner level)
  owner: [
    // Sales
    Permission.VIEW_SALES,
    Permission.CREATE_SALES,
    Permission.MODIFY_SALES,
    Permission.DELETE_SALES,
    Permission.PROCESS_REFUNDS,
    
    // Financials  
    Permission.VIEW_FINANCIALS,
    Permission.VIEW_DETAILED_ANALYTICS,
    Permission.VIEW_PROFIT_MARGINS,
    Permission.EXPORT_FINANCIAL_REPORTS,
    
    // Inventory
    Permission.VIEW_INVENTORY,
    Permission.MODIFY_INVENTORY,
    Permission.ADD_PRODUCTS,
    Permission.REMOVE_PRODUCTS,
    Permission.VIEW_SUPPLIER_DETAILS,
    
    // Management
    Permission.MANAGE_STAFF,
    Permission.VIEW_STAFF_PERFORMANCE,
    Permission.MODIFY_ROLES,
    Permission.VIEW_AUDIT_LOGS,
    Permission.MANAGE_DEVICES,
    Permission.VIEW_SECURITY_SETTINGS,
    Permission.MODIFY_ORGANIZATION_SETTINGS,
    
    // Kitchen
    Permission.VIEW_KITCHEN_ORDERS,
    Permission.UPDATE_ORDER_STATUS,
    Permission.VIEW_RECIPES,
    
    // Customer & Credit
    Permission.VIEW_CUSTOMER_DETAILS,
    Permission.MANAGE_CREDIT_ACCOUNTS,
    Permission.APPROVE_CREDIT_LIMITS,
    
    // Admin
    Permission.ACCESS_ADMIN_PANEL,
    Permission.MODIFY_BUSINESS_SETTINGS,
  ],
  
  // Manager: Operations + analytics but not full financial access
  manager: [
    // Sales
    Permission.VIEW_SALES,
    Permission.CREATE_SALES,
    Permission.MODIFY_SALES,
    Permission.PROCESS_REFUNDS,
    
    // Limited Financials
    Permission.VIEW_DETAILED_ANALYTICS,
    
    // Inventory
    Permission.VIEW_INVENTORY,
    Permission.MODIFY_INVENTORY,
    Permission.ADD_PRODUCTS,
    Permission.VIEW_SUPPLIER_DETAILS,
    
    // Team Management
    Permission.VIEW_STAFF_PERFORMANCE,
    Permission.VIEW_AUDIT_LOGS,
    
    // Kitchen
    Permission.VIEW_KITCHEN_ORDERS,
    Permission.UPDATE_ORDER_STATUS,
    Permission.VIEW_RECIPES,
    
    // Customer Management
    Permission.VIEW_CUSTOMER_DETAILS,
    Permission.MANAGE_CREDIT_ACCOUNTS,
  ],
  
  // Cashier: Sales focused, limited financial visibility
  cashier: [
    // Sales Operations
    Permission.VIEW_SALES,
    Permission.CREATE_SALES,
    
    // Basic Inventory
    Permission.VIEW_INVENTORY,
    
    // Customer Interaction
    Permission.VIEW_CUSTOMER_DETAILS,
  ],
  
  // Kitchen Staff: Order fulfillment only (for restaurants)
  kitchen_staff: [
    // Kitchen Operations
    Permission.VIEW_KITCHEN_ORDERS,
    Permission.UPDATE_ORDER_STATUS,
    Permission.VIEW_RECIPES,
    
    // Basic Inventory (ingredients only)
    Permission.VIEW_INVENTORY,
  ],
};

// Permission checking utilities
export class PermissionManager {
  /**
   * Check if user has specific permission
   */
  static hasPermission(user: User | null, permission: Permission): boolean {
    if (!user) return false;
    
    // Individual sellers (no organization) have all permissions for their own business
    if (!user.organizationId || !user.organizationRole) {
      return true; // Individual sellers maintain full control
    }
    
    // Organization members: check role-based permissions
    if (!user.organizationRole || !(user.organizationRole in ROLE_PERMISSIONS)) {
      return false;
    }
    const rolePermissions = ROLE_PERMISSIONS[user.organizationRole as OrganizationRole];
    return rolePermissions.includes(permission);
  }
  
  /**
   * Check if user has any of the specified permissions
   */
  static hasAnyPermission(user: User | null, permissions: Permission[]): boolean {
    return permissions.some(permission => this.hasPermission(user, permission));
  }
  
  /**
   * Check if user has all of the specified permissions
   */
  static hasAllPermissions(user: User | null, permissions: Permission[]): boolean {
    return permissions.every(permission => this.hasPermission(user, permission));
  }
  
  /**
   * Get all permissions for a user's role
   */
  static getUserPermissions(user: User | null): Permission[] {
    if (!user) return [];
    
    // Individual sellers have all permissions
    if (!user.organizationId || !user.organizationRole) {
      return Object.values(Permission);
    }
    
    // Organization members get role-based permissions
    return user.organizationRole && user.organizationRole in ROLE_PERMISSIONS 
      ? ROLE_PERMISSIONS[user.organizationRole as OrganizationRole] 
      : [];
  }
  
  /**
   * Check if user can view financial data (Ghana business privacy)
   */
  static canViewFinancials(user: User | null): boolean {
    return this.hasAnyPermission(user, [
      Permission.VIEW_FINANCIALS,
      Permission.VIEW_PROFIT_MARGINS,
    ]);
  }
  
  /**
   * Check if user can manage team members (owner/manager level)
   */
  static canManageTeam(user: User | null): boolean {
    return this.hasAnyPermission(user, [
      Permission.MANAGE_STAFF,
      Permission.MODIFY_ROLES,
    ]);
  }
  
  /**
   * Check if user can modify inventory (owner/manager level)
   */
  static canModifyInventory(user: User | null): boolean {
    return this.hasPermission(user, Permission.MODIFY_INVENTORY);
  }
  
  /**
   * Get user's access level description for UI
   */
  static getAccessLevelDescription(user: User | null): string {
    if (!user) return 'Not authenticated';
    
    if (!user.organizationId) {
      return 'Business Owner (Individual)';
    }
    
    switch (user.organizationRole) {
      case 'owner': return 'Business Owner (Full Access)';
      case 'manager': return 'Operations Manager';
      case 'cashier': return 'Sales Cashier';
      case 'kitchen_staff': return 'Kitchen Staff';
      default: return 'Team Member';
    }
  }
  
  /**
   * Check if user role is higher than target role (Ghana hierarchy)
   */
  static isHigherRole(userRole: OrganizationRole, targetRole: OrganizationRole): boolean {
    const hierarchy: Record<OrganizationRole, number> = {
      owner: 4,
      manager: 3,
      cashier: 2,
      kitchen_staff: 1,
    };
    
    return hierarchy[userRole] > hierarchy[targetRole];
  }
}

/**
 * Permission-based UI utilities for conditional rendering
 */
export const usePermissions = (user: User | null) => {
  return {
    // Financial access
    canViewFinancials: PermissionManager.canViewFinancials(user),
    canExportReports: PermissionManager.hasPermission(user, Permission.EXPORT_FINANCIAL_REPORTS),
    
    // Sales permissions
    canCreateSales: PermissionManager.hasPermission(user, Permission.CREATE_SALES),
    canModifySales: PermissionManager.hasPermission(user, Permission.MODIFY_SALES),
    canProcessRefunds: PermissionManager.hasPermission(user, Permission.PROCESS_REFUNDS),
    
    // Team management
    canManageStaff: PermissionManager.canManageTeam(user),
    canViewTeamPerformance: PermissionManager.hasPermission(user, Permission.VIEW_STAFF_PERFORMANCE),
    
    // Inventory management
    canViewInventory: PermissionManager.hasPermission(user, Permission.VIEW_INVENTORY),
    canModifyInventory: PermissionManager.canModifyInventory(user),
    
    // Kitchen operations (for restaurants)
    canViewKitchenOrders: PermissionManager.hasPermission(user, Permission.VIEW_KITCHEN_ORDERS),
    canUpdateOrderStatus: PermissionManager.hasPermission(user, Permission.UPDATE_ORDER_STATUS),
    
    // Admin access
    canAccessAdmin: PermissionManager.hasPermission(user, Permission.ACCESS_ADMIN_PANEL),
    canModifySettings: PermissionManager.hasPermission(user, Permission.MODIFY_BUSINESS_SETTINGS),
    
    // Utility functions
    getAccessLevel: () => PermissionManager.getAccessLevelDescription(user),
    hasPermission: (permission: Permission) => PermissionManager.hasPermission(user, permission),
  };
};