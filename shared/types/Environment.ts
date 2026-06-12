/**
 * Environment and Sandbox Types for Empawa Platform
 * Enables safe development, testing, and partner integration
 */

export type EnvironmentMode = 'production' | 'uat' | 'partner' | 'preview';

export interface EnvironmentContext {
  mode: EnvironmentMode;
  tenantId: string;
  sandboxId?: string;
  partnerOrgId?: string;
  createdAt: Date;
  expiresAt?: Date;
  restrictions: EnvironmentRestrictions;
}

export interface EnvironmentRestrictions {
  // Financial safety
  allowRealMoMoCharges: boolean;
  allowRealSmsCharges: boolean;
  allowRealWhatsAppCharges: boolean;
  
  // Data access
  allowProductionData: boolean;
  requireDataMasking?: boolean;
  maxUsers: number;
  maxTransactions: number;
  
  // Feature access
  allowedFeatureFlags: string[];
  blockedEndpoints: string[];
  
  // Regional restrictions
  allowedRegions: string[];
  maxApiCallsPerDay: number;
}

export interface SandboxConfig {
  id: string;
  name: string;
  mode: EnvironmentMode;
  owner: {
    type: 'admin' | 'partner' | 'developer';
    id: string;
    organization?: string;
  };
  configuration: {
    dataSet: 'synthetic' | 'masked_production' | 'minimal';
    integrations: {
      momo: 'test' | 'disabled';
      sms: 'test' | 'disabled';
      whatsapp: 'test' | 'disabled';
    };
    regions: string[];
    userLimit: number;
  };
  status: 'active' | 'suspended' | 'expired';
  createdAt: Date;
  lastUsed: Date;
  expiresAt?: Date;
}

// Preset configurations for different sandbox types
export const SANDBOX_PRESETS: Record<EnvironmentMode, Partial<SandboxConfig>> = {
  production: {
    // Production is not a sandbox
    configuration: {
      dataSet: 'masked_production',
      integrations: { momo: 'disabled', sms: 'disabled', whatsapp: 'disabled' },
      regions: [],
      userLimit: 0
    }
  },
  
  uat: {
    name: 'User Acceptance Testing',
    configuration: {
      dataSet: 'masked_production',
      integrations: { momo: 'test', sms: 'test', whatsapp: 'test' },
      regions: ['Greater Accra', 'Ashanti'],
      userLimit: 1000
    }
  },
  
  partner: {
    name: 'Partner Integration Testing',
    configuration: {
      dataSet: 'synthetic',
      integrations: { momo: 'test', sms: 'disabled', whatsapp: 'disabled' },
      regions: ['Greater Accra'],
      userLimit: 100
    }
  },
  
  preview: {
    name: 'Feature Preview',
    configuration: {
      dataSet: 'minimal',
      integrations: { momo: 'disabled', sms: 'disabled', whatsapp: 'disabled' },
      regions: ['Greater Accra'],
      userLimit: 50
    }
  }
};