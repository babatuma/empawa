import { z } from 'zod';

// Enterprise user roles and access levels
export enum EnterpriseRole {
  // Financial Institution Roles
  BANK_ANALYST = 'bank_analyst',
  BANK_MANAGER = 'bank_manager', 
  BANK_ADMIN = 'bank_admin',
  
  // Government & NGO Roles
  GOV_ANALYST = 'gov_analyst',
  GOV_POLICY_MAKER = 'gov_policy_maker',
  NGO_RESEARCHER = 'ngo_researcher',
  NGO_PROGRAM_MANAGER = 'ngo_program_manager',
  
  // Corporate Roles
  CORP_ANALYST = 'corp_analyst',
  CORP_SUPPLY_CHAIN = 'corp_supply_chain',
  CORP_EXECUTIVE = 'corp_executive',
  
  // Platform Admin
  EIP_ADMIN = 'eip_admin',
  EIP_SUPPORT = 'eip_support'
}

// Enterprise organization types
export enum EnterpriseOrgType {
  BANK = 'bank',
  FINTECH = 'fintech',
  GOVERNMENT = 'government',
  NGO = 'ngo',
  CORPORATION = 'corporation',
  RESEARCH_INSTITUTION = 'research_institution',
  DEVELOPMENT_AGENCY = 'development_agency'
}

// Data access permissions
export enum DataPermission {
  // Price Intelligence
  PRICE_TRENDS = 'price_trends',
  PRICE_VOLATILITY = 'price_volatility',
  PRICE_FORECASTING = 'price_forecasting',
  
  // Market Intelligence
  MARKET_ANALYTICS = 'market_analytics',
  REGIONAL_COMPARISONS = 'regional_comparisons',
  SEASONAL_PATTERNS = 'seasonal_patterns',
  
  // Supply Chain Intelligence
  SUPPLY_CHAIN_FLOWS = 'supply_chain_flows',
  INVENTORY_ANALYTICS = 'inventory_analytics',
  DISTRIBUTION_PATTERNS = 'distribution_patterns',
  
  // Financial Intelligence (High Security)
  CREDIT_INSIGHTS = 'credit_insights',
  LENDING_ANALYTICS = 'lending_analytics',
  FINANCIAL_INCLUSION_METRICS = 'financial_inclusion_metrics',
  
  // Economic Indicators
  INFLATION_INDICATORS = 'inflation_indicators',
  ECONOMIC_TRENDS = 'economic_trends',
  CONSUMER_BEHAVIOR = 'consumer_behavior',
  
  // Export Capabilities
  RAW_DATA_EXPORT = 'raw_data_export',
  BULK_ANALYTICS_EXPORT = 'bulk_analytics_export',
  API_ACCESS = 'api_access'
}

// Enterprise subscription tiers
export enum SubscriptionTier {
  BASIC = 'basic',           // $50K-100K/year
  PROFESSIONAL = 'professional', // $100K-300K/year  
  ENTERPRISE = 'enterprise',     // $300K-1M/year
  CUSTOM = 'custom'             // $1M+/year
}

// Enterprise organization interface
export interface EnterpriseOrganization {
  id: string;
  name: string;
  type: EnterpriseOrgType;
  country: string;
  registrationNumber?: string;
  primaryContact: {
    name: string;
    email: string;
    phone?: string;
    title: string;
  };
  subscriptionTier: SubscriptionTier;
  permissions: DataPermission[];
  apiKeyHash?: string;
  isActive: boolean;
  contractStartDate: Date;
  contractEndDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Enterprise user interface  
export interface EnterpriseUser {
  id: string;
  organizationId: string;
  email: string;
  name: string;
  role: EnterpriseRole;
  permissions: DataPermission[];
  isActive: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// API usage tracking
export interface ApiUsage {
  id: string;
  organizationId: string;
  userId?: string;
  endpoint: string;
  requestCount: number;
  dataVolumeBytes: number;
  timestamp: Date;
  responseTime: number;
  success: boolean;
}

// Enterprise session interface
export interface EnterpriseSession {
  id: string;
  userId: string;
  organizationId: string;
  accessToken: string;
  refreshToken: string;
  expiresAt: Date;
  ipAddress: string;
  userAgent: string;
  createdAt: Date;
}

// Validation schemas
export const createEnterpriseOrgSchema = z.object({
  name: z.string().min(2, 'Organization name must be at least 2 characters'),
  type: z.nativeEnum(EnterpriseOrgType),
  country: z.string().length(2, 'Country must be 2-letter ISO code'),
  registrationNumber: z.string().optional(),
  primaryContact: z.object({
    name: z.string().min(2, 'Contact name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    phone: z.string().optional(),
    title: z.string().min(2, 'Title must be at least 2 characters')
  }),
  subscriptionTier: z.nativeEnum(SubscriptionTier),
  permissions: z.array(z.nativeEnum(DataPermission))
});

export const createEnterpriseUserSchema = z.object({
  organizationId: z.string().uuid('Invalid organization ID'),
  email: z.string().email('Invalid email address'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  role: z.nativeEnum(EnterpriseRole),
  permissions: z.array(z.nativeEnum(DataPermission))
});

export const enterpriseLoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters')
});

// Permission helpers
export function hasPermission(user: EnterpriseUser, permission: DataPermission): boolean {
  return user.permissions.includes(permission);
}

export function canAccessFinancialData(user: EnterpriseUser): boolean {
  return hasPermission(user, DataPermission.CREDIT_INSIGHTS) ||
         hasPermission(user, DataPermission.LENDING_ANALYTICS) ||
         hasPermission(user, DataPermission.FINANCIAL_INCLUSION_METRICS);
}

export function canExportData(user: EnterpriseUser): boolean {
  return hasPermission(user, DataPermission.RAW_DATA_EXPORT) ||
         hasPermission(user, DataPermission.BULK_ANALYTICS_EXPORT);
}

export function canAccessAPI(user: EnterpriseUser): boolean {
  return hasPermission(user, DataPermission.API_ACCESS);
}

// Role-based permission presets
export const ROLE_PERMISSIONS: Record<EnterpriseRole, DataPermission[]> = {
  // Financial Institution Roles
  [EnterpriseRole.BANK_ANALYST]: [
    DataPermission.PRICE_TRENDS,
    DataPermission.MARKET_ANALYTICS,
    DataPermission.CREDIT_INSIGHTS,
    DataPermission.LENDING_ANALYTICS
  ],
  [EnterpriseRole.BANK_MANAGER]: [
    DataPermission.PRICE_TRENDS,
    DataPermission.PRICE_FORECASTING,
    DataPermission.MARKET_ANALYTICS,
    DataPermission.CREDIT_INSIGHTS,
    DataPermission.LENDING_ANALYTICS,
    DataPermission.FINANCIAL_INCLUSION_METRICS,
    DataPermission.BULK_ANALYTICS_EXPORT
  ],
  [EnterpriseRole.BANK_ADMIN]: [
    ...Object.values(DataPermission)
  ],
  
  // Government & NGO Roles
  [EnterpriseRole.GOV_ANALYST]: [
    DataPermission.PRICE_TRENDS,
    DataPermission.PRICE_VOLATILITY,
    DataPermission.MARKET_ANALYTICS,
    DataPermission.REGIONAL_COMPARISONS,
    DataPermission.INFLATION_INDICATORS,
    DataPermission.ECONOMIC_TRENDS
  ],
  [EnterpriseRole.GOV_POLICY_MAKER]: [
    DataPermission.PRICE_TRENDS,
    DataPermission.PRICE_FORECASTING,
    DataPermission.MARKET_ANALYTICS,
    DataPermission.REGIONAL_COMPARISONS,
    DataPermission.SEASONAL_PATTERNS,
    DataPermission.INFLATION_INDICATORS,
    DataPermission.ECONOMIC_TRENDS,
    DataPermission.CONSUMER_BEHAVIOR,
    DataPermission.BULK_ANALYTICS_EXPORT
  ],
  [EnterpriseRole.NGO_RESEARCHER]: [
    DataPermission.PRICE_TRENDS,
    DataPermission.MARKET_ANALYTICS,
    DataPermission.REGIONAL_COMPARISONS,
    DataPermission.CONSUMER_BEHAVIOR
  ],
  [EnterpriseRole.NGO_PROGRAM_MANAGER]: [
    DataPermission.PRICE_TRENDS,
    DataPermission.MARKET_ANALYTICS,
    DataPermission.REGIONAL_COMPARISONS,
    DataPermission.CONSUMER_BEHAVIOR,
    DataPermission.BULK_ANALYTICS_EXPORT
  ],
  
  // Corporate Roles
  [EnterpriseRole.CORP_ANALYST]: [
    DataPermission.PRICE_TRENDS,
    DataPermission.MARKET_ANALYTICS,
    DataPermission.SUPPLY_CHAIN_FLOWS,
    DataPermission.INVENTORY_ANALYTICS
  ],
  [EnterpriseRole.CORP_SUPPLY_CHAIN]: [
    DataPermission.PRICE_TRENDS,
    DataPermission.PRICE_FORECASTING,
    DataPermission.SUPPLY_CHAIN_FLOWS,
    DataPermission.INVENTORY_ANALYTICS,
    DataPermission.DISTRIBUTION_PATTERNS,
    DataPermission.BULK_ANALYTICS_EXPORT
  ],
  [EnterpriseRole.CORP_EXECUTIVE]: [
    DataPermission.PRICE_TRENDS,
    DataPermission.PRICE_FORECASTING,
    DataPermission.MARKET_ANALYTICS,
    DataPermission.REGIONAL_COMPARISONS,
    DataPermission.SUPPLY_CHAIN_FLOWS,
    DataPermission.ECONOMIC_TRENDS,
    DataPermission.CONSUMER_BEHAVIOR,
    DataPermission.BULK_ANALYTICS_EXPORT
  ],
  
  // Platform Admin
  [EnterpriseRole.EIP_ADMIN]: [
    ...Object.values(DataPermission)
  ],
  [EnterpriseRole.EIP_SUPPORT]: [
    DataPermission.PRICE_TRENDS,
    DataPermission.MARKET_ANALYTICS,
    DataPermission.API_ACCESS
  ]
};