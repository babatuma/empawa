// Authentication & Security Core - Foundation for all Empawa systems
export interface AuthConfig {
  // Ghana-specific authentication
  ghanaCardVerification: boolean;
  smsVerificationRequired: boolean;
  phoneNumberValidation: 'ghana_only' | 'international' | 'flexible';
  
  // KYC Levels
  kycLevels: ('none' | 'phone' | 'ghana_card')[];
  enforceKycForActions: string[]; // ['credit_sales', 'high_value_orders']
  
  // Session Management
  sessionTimeout: number; // minutes
  multiDeviceLogin: boolean;
  twoFactorAuth: boolean;
  
  // Role-based Access
  roles: string[];
  permissions: Record<string, string[]>;
  defaultRole: string;
  
  // Security Features
  rateLimiting: {
    loginAttempts: number;
    verificationAttempts: number;
    windowMinutes: number;
  };
  
  // Integration Settings
  enableSocialLogin: boolean;
  requirePhoneVerification: boolean;
  enableGuarantorSystem: boolean; // Ghana guarantor model
}

export interface AuthState {
  user: {
    id: string;
    phone: string;
    name: string;
    role: string;
    kycLevel: string;
    isVerified: boolean;
    ghanaCardVerified: boolean;
  } | null;
  isAuthenticated: boolean;
  permissions: string[];
  sessionExpiry: Date | null;
  mfaRequired: boolean;
  verificationStatus: 'pending' | 'verified' | 'failed';
}

export class AuthCore {
  private config: AuthConfig;
  private state: AuthState = {
    user: null,
    isAuthenticated: false,
    permissions: [],
    sessionExpiry: null,
    mfaRequired: false,
    verificationStatus: 'pending'
  };

  constructor(config: AuthConfig) {
    this.config = config;
  }

  // Ghana phone number validation
  validateGhanaPhone(phone: string): { isValid: boolean; formatted: string; provider?: string } {
    const cleanPhone = phone.replace(/\D/g, '');
    
    // Ghana phone patterns
    const patterns = {
      mtn: /^233(24|25|53|54|55|59)\d{7}$|^0(24|25|53|54|55|59)\d{7}$/,
      vodafone: /^233(20|50)\d{7}$|^0(20|50)\d{7}$/,
      airteltigo: /^233(26|27|56|57)\d{7}$|^0(26|27|56|57)\d{7}$/,
      telecel: /^233(23)\d{7}$|^0(23)\d{7}$/
    };

    for (const [provider, pattern] of Object.entries(patterns)) {
      if (pattern.test(cleanPhone)) {
        const formatted = cleanPhone.startsWith('233') 
          ? `+${cleanPhone}` 
          : `+233${cleanPhone.substring(1)}`;
        return { isValid: true, formatted, provider };
      }
    }

    return { isValid: false, formatted: phone };
  }

  // Authentication flow
  async initiateAuth(phone: string): Promise<{ success: boolean; verificationId?: string; errors: string[] }> {
    const errors: string[] = [];
    
    // Validate phone number
    const phoneValidation = this.validateGhanaPhone(phone);
    if (!phoneValidation.isValid && this.config.phoneNumberValidation === 'ghana_only') {
      errors.push('Invalid Ghana phone number format');
    }

    // Rate limiting check
    if (!this.checkRateLimit('sms_verification', phone)) {
      errors.push('Too many verification attempts. Please try again later.');
    }

    if (errors.length > 0) {
      return { success: false, errors };
    }

    // Generate verification code and send SMS
    const verificationId = this.generateVerificationId();
    return { success: true, verificationId, errors: [] };
  }

  // Complete authentication with verification code
  async completeAuth(verificationId: string, code: string): Promise<{ success: boolean; user?: AuthState['user']; errors: string[] }> {
    const errors: string[] = [];

    // Verify code (in real implementation, this would check against stored code)
    if (!this.verifyCode(verificationId, code)) {
      errors.push('Invalid verification code');
      return { success: false, errors };
    }

    // Create user session
    const user = await this.createUserSession(verificationId);
    if (!user) {
      errors.push('Failed to create user session');
      return { success: false, errors };
    }

    this.state.user = user;
    this.state.isAuthenticated = true;
    this.state.permissions = this.getUserPermissions(user.role);
    this.state.sessionExpiry = new Date(Date.now() + (this.config.sessionTimeout * 60 * 1000));

    return { success: true, user, errors: [] };
  }

  // KYC Level Management
  checkKycRequirement(action: string): { required: boolean; currentLevel: string; requiredLevel: string } {
    if (!this.state.user) {
      return { required: true, currentLevel: 'none', requiredLevel: 'phone' };
    }

    const currentLevel = this.state.user.kycLevel;
    const actionRequirements: Record<string, string> = {
      'credit_sales': 'ghana_card',
      'high_value_orders': 'phone',
      'seller_registration': 'phone',
      'ambassador_application': 'ghana_card'
    };

    const requiredLevel = actionRequirements[action] || 'none';
    const levelHierarchy = ['none', 'phone', 'ghana_card'];
    
    const currentIndex = levelHierarchy.indexOf(currentLevel);
    const requiredIndex = levelHierarchy.indexOf(requiredLevel);

    return {
      required: currentIndex < requiredIndex,
      currentLevel,
      requiredLevel
    };
  }

  // Role-based authorization
  hasPermission(permission: string): boolean {
    return this.state.permissions.includes(permission);
  }

  hasRole(role: string): boolean {
    return this.state.user?.role === role;
  }

  // Session management
  isSessionValid(): boolean {
    if (!this.state.isAuthenticated || !this.state.sessionExpiry) {
      return false;
    }
    return new Date() < this.state.sessionExpiry;
  }

  refreshSession(): void {
    if (this.state.isAuthenticated) {
      this.state.sessionExpiry = new Date(Date.now() + (this.config.sessionTimeout * 60 * 1000));
    }
  }

  logout(): void {
    this.state = {
      user: null,
      isAuthenticated: false,
      permissions: [],
      sessionExpiry: null,
      mfaRequired: false,
      verificationStatus: 'pending'
    };
  }

  // Private helper methods
  private generateVerificationId(): string {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  }

  private verifyCode(verificationId: string, code: string): boolean {
    // In real implementation, this would verify against stored code
    return code.length === 6 && /^\d{6}$/.test(code);
  }

  private checkRateLimit(action: string, identifier: string): boolean {
    // In real implementation, this would check against rate limiting storage
    return true;
  }

  private async createUserSession(verificationId: string): Promise<AuthState['user']> {
    // In real implementation, this would create/fetch user from database
    return {
      id: 'user_' + Math.random().toString(36).substring(2),
      phone: '+233241234567',
      name: 'Empawa User',
      role: this.config.defaultRole,
      kycLevel: 'phone',
      isVerified: true,
      ghanaCardVerified: false
    };
  }

  private getUserPermissions(role: string): string[] {
    return this.config.permissions[role] || [];
  }

  // Getters for state
  getUser(): AuthState['user'] {
    return this.state.user;
  }

  getState(): AuthState {
    return { ...this.state };
  }
}

// Preset configurations for different Empawa verticals
export const AuthConfigs = {
  buyer: {
    ghanaCardVerification: false,
    smsVerificationRequired: true,
    phoneNumberValidation: 'ghana_only' as const,
    kycLevels: ['none', 'phone'],
    enforceKycForActions: ['high_value_orders'],
    sessionTimeout: 60 * 24, // 24 hours
    multiDeviceLogin: true,
    twoFactorAuth: false,
    roles: ['buyer'],
    permissions: {
      buyer: ['view_products', 'place_orders', 'view_profile', 'manage_profile']
    },
    defaultRole: 'buyer',
    rateLimiting: {
      loginAttempts: 5,
      verificationAttempts: 3,
      windowMinutes: 15
    },
    enableSocialLogin: false,
    requirePhoneVerification: true,
    enableGuarantorSystem: false
  },

  seller: {
    ghanaCardVerification: true,
    smsVerificationRequired: true,
    phoneNumberValidation: 'ghana_only' as const,
    kycLevels: ['none', 'phone', 'ghana_card'],
    enforceKycForActions: ['credit_sales', 'high_value_transactions'],
    sessionTimeout: 60 * 8, // 8 hours
    multiDeviceLogin: false,
    twoFactorAuth: true,
    roles: ['seller'],
    permissions: {
      seller: ['manage_products', 'manage_orders', 'view_analytics', 'manage_profile', 'access_pos']
    },
    defaultRole: 'seller',
    rateLimiting: {
      loginAttempts: 3,
      verificationAttempts: 3,
      windowMinutes: 30
    },
    enableSocialLogin: false,
    requirePhoneVerification: true,
    enableGuarantorSystem: true
  },

  ambassador: {
    ghanaCardVerification: true,
    smsVerificationRequired: true,
    phoneNumberValidation: 'ghana_only' as const,
    kycLevels: ['none', 'phone', 'ghana_card'],
    enforceKycForActions: ['manage_sellers', 'verify_locations', 'commission_payments'],
    sessionTimeout: 60 * 12, // 12 hours
    multiDeviceLogin: true,
    twoFactorAuth: true,
    roles: ['ambassador'],
    permissions: {
      ambassador: ['manage_sellers', 'territory_management', 'coordination_tools', 'view_commission', 'verify_sellers']
    },
    defaultRole: 'ambassador',
    rateLimiting: {
      loginAttempts: 3,
      verificationAttempts: 5,
      windowMinutes: 60
    },
    enableSocialLogin: false,
    requirePhoneVerification: true,
    enableGuarantorSystem: false
  },

  enterprise: {
    ghanaCardVerification: false,
    smsVerificationRequired: true,
    phoneNumberValidation: 'international' as const,
    kycLevels: ['none', 'phone'],
    enforceKycForActions: ['api_access', 'data_export'],
    sessionTimeout: 60 * 4, // 4 hours
    multiDeviceLogin: true,
    twoFactorAuth: true,
    roles: ['enterprise_admin', 'enterprise_user', 'api_client'],
    permissions: {
      enterprise_admin: ['manage_apis', 'view_analytics', 'export_data', 'manage_users'],
      enterprise_user: ['view_analytics', 'export_reports'],
      api_client: ['api_access', 'data_ingestion']
    },
    defaultRole: 'enterprise_user',
    rateLimiting: {
      loginAttempts: 5,
      verificationAttempts: 3,
      windowMinutes: 15
    },
    enableSocialLogin: true,
    requirePhoneVerification: false,
    enableGuarantorSystem: false
  }
} satisfies Record<string, AuthConfig>;