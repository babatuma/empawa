import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import type { 
  EnterpriseUser, 
  EnterpriseOrganization, 
  EnterpriseSession,
  InsertEnterpriseUser,
  InsertEnterpriseOrganization,
  InsertEnterpriseSession,
  InsertEnterpriseAuditLog,
  EnterpriseUserPermission
} from '@shared/schema';
import { enterpriseAuditLogger } from './auditLogger';

// JWT configuration
const JWT_SECRET = process.env.ENTERPRISE_JWT_SECRET || 'enterprise-secret-key-change-in-production';
const JWT_ACCESS_EXPIRY = '1h';
const JWT_REFRESH_EXPIRY = '7d';

// Enterprise user with organization and permissions
export interface EnterpriseUserWithOrgAndPermissions extends EnterpriseUser {
  organization: EnterpriseOrganization;
  permissions: string[];
}

// Login credentials
export interface EnterpriseLoginCredentials {
  email: string;
  password: string;
}

// Login response
export interface EnterpriseLoginResponse {
  user: EnterpriseUserWithOrgAndPermissions;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

// Mock storage - in production this would use the database
class EnterpriseAuthStorage {
  private organizations = new Map<string, EnterpriseOrganization>();
  private users = new Map<string, EnterpriseUser>();
  private sessions = new Map<string, EnterpriseSession>();
  private userPermissions = new Map<string, string[]>();
  private apiKeys = new Map<string, string>(); // orgId -> apiKey

  constructor() {
    this.initializeMockData();
  }

  private initializeMockData() {
    // Sample Bank of Ghana
    const bogId = 'bog-001';
    this.organizations.set(bogId, {
      id: bogId,
      name: 'Bank of Ghana',
      type: 'government',
      country: 'GH',
      registrationNumber: 'BOG-2023-001',
      primaryContactName: 'Dr. Ernest Addison',
      primaryContactEmail: 'research@bog.gov.gh',
      primaryContactPhone: '+233302666174',
      primaryContactTitle: 'Governor',
      subscriptionTier: 'enterprise',
      contractStartDate: new Date('2024-01-01'),
      contractEndDate: new Date('2025-12-31'),
      isActive: true,
      apiKeyHash: this.hashApiKey('bog_live_key_abc123'),
      rateLimit: 5000,
      dataRetentionDays: 365,
      allowsDataExport: true,
      gdprCompliant: true,
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01')
    });

    // Sample Commercial Bank
    const gcbId = 'gcb-001';
    this.organizations.set(gcbId, {
      id: gcbId,
      name: 'GCB Bank Limited',
      type: 'bank',
      country: 'GH',
      registrationNumber: 'GCB-REG-789',
      primaryContactName: 'Anselm Ray Sowah',
      primaryContactEmail: 'analytics@gcbbank.com.gh',
      primaryContactPhone: '+233302664910',
      primaryContactTitle: 'Managing Director',
      subscriptionTier: 'professional',
      contractStartDate: new Date('2024-03-01'),
      contractEndDate: new Date('2024-12-31'),
      isActive: true,
      apiKeyHash: this.hashApiKey('gcb_live_key_xyz789'),
      rateLimit: 2000,
      dataRetentionDays: 180,
      allowsDataExport: false,
      gdprCompliant: true,
      createdAt: new Date('2024-03-01'),
      updatedAt: new Date('2024-03-01')
    });

    // Sample Corporate Client
    const unileverGhId = 'unilever-gh-001';
    this.organizations.set(unileverGhId, {
      id: unileverGhId,
      name: 'Unilever Ghana Limited',
      type: 'corporation',
      country: 'GH',
      registrationNumber: 'UNI-GH-456',
      primaryContactName: 'Yaw Nsarkoh',
      primaryContactEmail: 'market.intelligence@unilever.com',
      primaryContactPhone: '+233302784380',
      primaryContactTitle: 'Managing Director',
      subscriptionTier: 'professional',
      contractStartDate: new Date('2024-02-01'),
      contractEndDate: new Date('2025-01-31'),
      isActive: true,
      apiKeyHash: this.hashApiKey('unilever_live_key_def456'),
      rateLimit: 1500,
      dataRetentionDays: 90,
      allowsDataExport: false,
      gdprCompliant: true,
      createdAt: new Date('2024-02-01'),
      updatedAt: new Date('2024-02-01')
    });

    // Bank of Ghana users
    const bogAnalyst1 = 'user-bog-001';
    this.users.set(bogAnalyst1, {
      id: bogAnalyst1,
      organizationId: bogId,
      email: 'kwame.asante@bog.gov.gh',
      passwordHash: this.hashPassword('SecurePass123!'),
      name: 'Dr. Kwame Asante',
      role: 'gov_analyst',
      isActive: true,
      emailVerified: true,
      emailVerifiedAt: new Date('2024-01-02'),
      lastLoginAt: new Date(),
      mfaEnabled: true,
      mfaSecret: null,
      createdAt: new Date('2024-01-02'),
      updatedAt: new Date('2024-01-02')
    });

    const bogPolicyMaker = 'user-bog-002';
    this.users.set(bogPolicyMaker, {
      id: bogPolicyMaker,
      organizationId: bogId,
      email: 'ama.osei@bog.gov.gh',
      passwordHash: this.hashPassword('PolicyMaker456!'),
      name: 'Dr. Ama Osei-Agyeman',
      role: 'gov_policy_maker',
      isActive: true,
      emailVerified: true,
      emailVerifiedAt: new Date('2024-01-02'),
      lastLoginAt: new Date(),
      mfaEnabled: false,
      mfaSecret: null,
      createdAt: new Date('2024-01-02'),
      updatedAt: new Date('2024-01-02')
    });

    // GCB Bank users
    const gcbAnalyst1 = 'user-gcb-001';
    this.users.set(gcbAnalyst1, {
      id: gcbAnalyst1,
      organizationId: gcbId,
      email: 'kofi.mensah@gcbbank.com.gh',
      passwordHash: this.hashPassword('BankAnalyst789!'),
      name: 'Kofi Mensah',
      role: 'bank_analyst',
      isActive: true,
      emailVerified: true,
      emailVerifiedAt: new Date('2024-03-02'),
      lastLoginAt: new Date(),
      mfaEnabled: false,
      mfaSecret: null,
      createdAt: new Date('2024-03-02'),
      updatedAt: new Date('2024-03-02')
    });

    // Unilever users
    const unileverAnalyst = 'user-unilever-001';
    this.users.set(unileverAnalyst, {
      id: unileverAnalyst,
      organizationId: unileverGhId,
      email: 'akosua.darkwa@unilever.com',
      passwordHash: this.hashPassword('CorpAnalyst101!'),
      name: 'Akosua Darkwa',
      role: 'corp_analyst',
      isActive: true,
      emailVerified: true,
      emailVerifiedAt: new Date('2024-02-02'),
      lastLoginAt: new Date(),
      mfaEnabled: true,
      mfaSecret: null,
      createdAt: new Date('2024-02-02'),
      updatedAt: new Date('2024-02-02')
    });

    // Set permissions based on roles
    this.userPermissions.set(bogAnalyst1, [
      'price_trends', 'price_volatility', 'market_analytics', 'regional_comparisons',
      'inflation_indicators', 'economic_trends', 'bulk_analytics_export'
    ]);
    this.userPermissions.set(bogPolicyMaker, [
      'price_trends', 'price_forecasting', 'market_analytics', 'regional_comparisons',
      'seasonal_patterns', 'inflation_indicators', 'economic_trends', 'consumer_behavior',
      'bulk_analytics_export', 'raw_data_export'
    ]);
    this.userPermissions.set(gcbAnalyst1, [
      'price_trends', 'market_analytics', 'credit_insights', 'lending_analytics'
    ]);
    this.userPermissions.set(unileverAnalyst, [
      'price_trends', 'market_analytics', 'supply_chain_flows', 'inventory_analytics'
    ]);

    // Store API keys
    this.apiKeys.set(bogId, 'bog_live_key_abc123');
    this.apiKeys.set(gcbId, 'gcb_live_key_xyz789');
    this.apiKeys.set(unileverGhId, 'unilever_live_key_def456');
  }

  private hashPassword(password: string): string {
    return bcrypt.hashSync(password, 10);
  }

  private hashApiKey(apiKey: string): string {
    return crypto.createHash('sha256').update(apiKey).digest('hex');
  }

  async getUserByEmail(email: string): Promise<EnterpriseUser | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async getOrganization(id: string): Promise<EnterpriseOrganization | undefined> {
    return this.organizations.get(id);
  }

  async getUserPermissions(userId: string): Promise<string[]> {
    return this.userPermissions.get(userId) || [];
  }

  async createSession(sessionData: Omit<EnterpriseSession, 'id' | 'createdAt'>): Promise<EnterpriseSession> {
    const session: EnterpriseSession = {
      ...sessionData,
      id: crypto.randomUUID(),
      createdAt: new Date()
    };
    this.sessions.set(session.id, session);
    return session;
  }

  async getSessionByAccessToken(accessToken: string): Promise<EnterpriseSession | undefined> {
    return Array.from(this.sessions.values()).find(session => session.accessToken === accessToken);
  }

  async deleteSession(sessionId: string): Promise<void> {
    this.sessions.delete(sessionId);
  }

  async deleteSessionByToken(accessToken: string): Promise<void> {
    const session = Array.from(this.sessions.values()).find(s => s.accessToken === accessToken);
    if (session) {
      this.sessions.delete(session.id);
    }
  }

  async verifyApiKey(apiKey: string): Promise<EnterpriseOrganization | undefined> {
    const hashedKey = this.hashApiKey(apiKey);
    return Array.from(this.organizations.values()).find(org => org.apiKeyHash === hashedKey);
  }

  async updateLastLogin(userId: string): Promise<void> {
    const user = this.users.get(userId);
    if (user) {
      user.lastLoginAt = new Date();
      this.users.set(userId, user);
    }
  }
}

// Enterprise Authentication Service
export class EnterpriseAuthService {
  private storage = new EnterpriseAuthStorage();

  // Authenticate user with email and password
  async login(credentials: EnterpriseLoginCredentials, context: {
    ipAddress?: string;
    userAgent?: string;
  }): Promise<EnterpriseLoginResponse> {
    const { email, password } = credentials;

    // Find user by email
    const user = await this.storage.getUserByEmail(email);
    if (!user) {
      await enterpriseAuditLogger.logAction({
        organizationId: 'unknown',
        userId: null,
        action: 'LOGIN_FAILED',
        resource: 'AUTH',
        details: { email, reason: 'user_not_found' },
        ipAddress: context.ipAddress,
        userAgent: context.userAgent
      });
      throw new Error('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = bcrypt.compareSync(password, user.passwordHash);
    if (!isPasswordValid) {
      await enterpriseAuditLogger.logAction({
        organizationId: user.organizationId,
        userId: user.id,
        action: 'LOGIN_FAILED',
        resource: 'AUTH',
        details: { email, reason: 'invalid_password' },
        ipAddress: context.ipAddress,
        userAgent: context.userAgent
      });
      throw new Error('Invalid credentials');
    }

    // Check if user is active
    if (!user.isActive) {
      await enterpriseAuditLogger.logAction({
        organizationId: user.organizationId,
        userId: user.id,
        action: 'LOGIN_FAILED',
        resource: 'AUTH',
        details: { email, reason: 'user_inactive' },
        ipAddress: context.ipAddress,
        userAgent: context.userAgent
      });
      throw new Error('User account is inactive');
    }

    // Get organization
    const organization = await this.storage.getOrganization(user.organizationId);
    if (!organization || !organization.isActive) {
      await enterpriseAuditLogger.logAction({
        organizationId: user.organizationId,
        userId: user.id,
        action: 'LOGIN_FAILED',
        resource: 'AUTH',
        details: { email, reason: 'organization_inactive' },
        ipAddress: context.ipAddress,
        userAgent: context.userAgent
      });
      throw new Error('Organization is inactive');
    }

    // Get user permissions
    const permissions = await this.storage.getUserPermissions(user.id);

    // Generate tokens
    const accessToken = this.generateAccessToken(user, organization);
    const refreshToken = this.generateRefreshToken(user);

    // Create session
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    const session = await this.storage.createSession({
      userId: user.id,
      organizationId: user.organizationId,
      accessToken,
      refreshToken,
      expiresAt,
      ipAddress: context.ipAddress || null,
      userAgent: context.userAgent || null
    });

    // Update last login
    await this.storage.updateLastLogin(user.id);

    // Log successful login
    await enterpriseAuditLogger.logAction({
      organizationId: user.organizationId,
      userId: user.id,
      action: 'LOGIN_SUCCESS',
      resource: 'AUTH',
      details: { email },
      ipAddress: context.ipAddress,
      userAgent: context.userAgent
    });

    return {
      user: {
        ...user,
        organization,
        permissions
      },
      accessToken,
      refreshToken,
      expiresIn: 3600 // 1 hour in seconds
    };
  }

  // Verify access token and return user context
  async verifyAccessToken(token: string): Promise<EnterpriseUserWithOrgAndPermissions | null> {
    try {
      // DEMO MODE: Accept hardcoded demo tokens for showcase
      if (token === 'demo_token_bog_001') {
        const user = await this.storage.getUserByEmail('kwame.asante@bog.gov.gh');
        if (!user) return null;
        
        const organization = await this.storage.getOrganization(user.organizationId);
        if (!organization) return null;
        
        const permissions = await this.storage.getUserPermissions(user.id);
        
        return {
          ...user,
          organization,
          permissions
        };
      }
      
      if (token === 'demo_token_gcb_001') {
        const user = await this.storage.getUserByEmail('kweku.mensah@gcbbank.com.gh');
        if (!user) return null;
        
        const organization = await this.storage.getOrganization(user.organizationId);
        if (!organization) return null;
        
        const permissions = await this.storage.getUserPermissions(user.id);
        
        return {
          ...user,
          organization,
          permissions
        };
      }
      
      // Verify JWT token
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      
      // CRITICAL: Get session from database - if session doesn't exist, token is invalid (logged out)
      const session = await this.storage.getSessionByAccessToken(token);
      if (!session || session.expiresAt < new Date()) {
        return null; // Session expired or doesn't exist (logged out)
      }

      // Get user and organization
      const user = await this.storage.getUserByEmail(decoded.email);
      if (!user || !user.isActive) {
        return null;
      }

      const organization = await this.storage.getOrganization(user.organizationId);
      if (!organization || !organization.isActive) {
        return null;
      }

      // Get permissions
      const permissions = await this.storage.getUserPermissions(user.id);

      return {
        ...user,
        organization,
        permissions
      };
    } catch (error) {
      return null;
    }
  }

  // Verify API key for programmatic access
  async verifyApiKey(apiKey: string): Promise<EnterpriseOrganization | null> {
    try {
      const organization = await this.storage.verifyApiKey(apiKey);
      if (!organization || !organization.isActive) {
        return null;
      }
      return organization;
    } catch (error) {
      return null;
    }
  }

  // Logout and invalidate session
  async logout(accessToken: string, context: {
    ipAddress?: string;
    userAgent?: string;
  }): Promise<void> {
    const session = await this.storage.getSessionByAccessToken(accessToken);
    if (session) {
      // Log logout
      await enterpriseAuditLogger.logAction({
        organizationId: session.organizationId,
        userId: session.userId,
        action: 'LOGOUT',
        resource: 'AUTH',
        details: {},
        ipAddress: context.ipAddress,
        userAgent: context.userAgent
      });

      // Delete session
      await this.storage.deleteSessionByToken(accessToken);
    }
  }

  // Check if user has specific permission
  hasPermission(user: EnterpriseUserWithOrgAndPermissions, permission: string): boolean {
    return user.permissions.includes(permission);
  }

  // Check if user can access financial data
  canAccessFinancialData(user: EnterpriseUserWithOrgAndPermissions): boolean {
    return this.hasPermission(user, 'credit_insights') ||
           this.hasPermission(user, 'lending_analytics') ||
           this.hasPermission(user, 'financial_inclusion_metrics');
  }

  // Check if user can export data
  canExportData(user: EnterpriseUserWithOrgAndPermissions): boolean {
    return this.hasPermission(user, 'raw_data_export') ||
           this.hasPermission(user, 'bulk_analytics_export');
  }

  // Admin authentication
  async authenticateAdmin(credentials: { email: string; password: string }) {
    return this.login(credentials, {});
  }

  // Generate JWT access token
  private generateAccessToken(user: EnterpriseUser, organization: EnterpriseOrganization): string {
    return jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
        organizationId: organization.id,
        organizationName: organization.name,
        organizationType: organization.type
      },
      JWT_SECRET,
      { expiresIn: JWT_ACCESS_EXPIRY }
    );
  }

  // Generate JWT refresh token
  private generateRefreshToken(user: EnterpriseUser): string {
    return jwt.sign(
      {
        userId: user.id,
        email: user.email,
        type: 'refresh'
      },
      JWT_SECRET,
      { expiresIn: JWT_REFRESH_EXPIRY }
    );
  }
}

// Singleton instance
export const enterpriseAuthService = new EnterpriseAuthService();