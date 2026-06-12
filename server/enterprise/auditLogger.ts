import type { InsertEnterpriseAuditLog, EnterpriseAuditLog } from '@shared/schema';

// Audit action types for enterprise platform
export enum AuditAction {
  // Authentication
  LOGIN_SUCCESS = 'LOGIN_SUCCESS',
  LOGIN_FAILED = 'LOGIN_FAILED',
  LOGOUT = 'LOGOUT',
  TOKEN_REFRESH = 'TOKEN_REFRESH',
  
  // Data Access
  DATA_QUERY = 'DATA_QUERY',
  DATA_EXPORT = 'DATA_EXPORT',
  BULK_EXPORT = 'BULK_EXPORT',
  API_CALL = 'API_CALL',
  
  // Market Intelligence Access
  PRICE_ANALYTICS_VIEW = 'PRICE_ANALYTICS_VIEW',
  MARKET_TRENDS_VIEW = 'MARKET_TRENDS_VIEW',
  REGIONAL_COMPARISON = 'REGIONAL_COMPARISON',
  ECONOMIC_INDICATORS = 'ECONOMIC_INDICATORS',
  
  // Financial Intelligence (High Security)
  CREDIT_INSIGHTS_ACCESS = 'CREDIT_INSIGHTS_ACCESS',
  LENDING_ANALYTICS_VIEW = 'LENDING_ANALYTICS_VIEW',
  FINANCIAL_INCLUSION_DATA = 'FINANCIAL_INCLUSION_DATA',
  
  // Administrative Actions
  USER_CREATED = 'USER_CREATED',
  USER_UPDATED = 'USER_UPDATED',
  USER_DEACTIVATED = 'USER_DEACTIVATED',
  PERMISSIONS_GRANTED = 'PERMISSIONS_GRANTED',
  PERMISSIONS_REVOKED = 'PERMISSIONS_REVOKED',
  
  // System Events
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
  UNAUTHORIZED_ACCESS = 'UNAUTHORIZED_ACCESS',
  SUSPICIOUS_ACTIVITY = 'SUSPICIOUS_ACTIVITY'
}

// Resource types for tracking access
export enum AuditResource {
  AUTH = 'AUTH',
  PRICE_DATA = 'PRICE_DATA',
  MARKET_ANALYTICS = 'MARKET_ANALYTICS',
  CREDIT_DATA = 'CREDIT_DATA',
  USER_MANAGEMENT = 'USER_MANAGEMENT',
  API_ENDPOINT = 'API_ENDPOINT',
  EXPORT_FUNCTION = 'EXPORT_FUNCTION'
}

// Audit log entry interface
export interface AuditLogEntry {
  organizationId: string;
  userId: string | null;
  action: string;
  resource: string;
  resourceId?: string;
  details?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
}

// Mock audit storage - in production this would use the database
class EnterpriseAuditStorage {
  private auditLogs = new Map<string, EnterpriseAuditLog>();
  private logCounter = 0;

  async createAuditLog(entry: AuditLogEntry): Promise<EnterpriseAuditLog> {
    const id = `audit-${++this.logCounter}`;
    const auditLog: EnterpriseAuditLog = {
      id,
      organizationId: entry.organizationId,
      userId: entry.userId,
      action: entry.action,
      resource: entry.resource,
      resourceId: entry.resourceId || null,
      details: entry.details || null,
      ipAddress: entry.ipAddress || null,
      userAgent: entry.userAgent || null,
      timestamp: new Date()
    };

    this.auditLogs.set(id, auditLog);
    return auditLog;
  }

  async getAuditLogs(filters: {
    organizationId?: string;
    userId?: string;
    action?: string;
    resource?: string;
    startDate?: Date;
    endDate?: Date;
    limit?: number;
  }): Promise<EnterpriseAuditLog[]> {
    let logs = Array.from(this.auditLogs.values());

    // Apply filters
    if (filters.organizationId) {
      logs = logs.filter(log => log.organizationId === filters.organizationId);
    }
    if (filters.userId) {
      logs = logs.filter(log => log.userId === filters.userId);
    }
    if (filters.action) {
      logs = logs.filter(log => log.action === filters.action);
    }
    if (filters.resource) {
      logs = logs.filter(log => log.resource === filters.resource);
    }
    if (filters.startDate) {
      logs = logs.filter(log => log.timestamp >= filters.startDate!);
    }
    if (filters.endDate) {
      logs = logs.filter(log => log.timestamp <= filters.endDate!);
    }

    // Sort by timestamp (newest first)
    logs.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    // Apply limit
    if (filters.limit) {
      logs = logs.slice(0, filters.limit);
    }

    return logs;
  }

  async getAuditLogsByOrganization(organizationId: string, limit = 100): Promise<EnterpriseAuditLog[]> {
    return this.getAuditLogs({ organizationId, limit });
  }

  async getSecurityEvents(organizationId?: string): Promise<EnterpriseAuditLog[]> {
    const securityActions = [
      AuditAction.LOGIN_FAILED,
      AuditAction.UNAUTHORIZED_ACCESS,
      AuditAction.SUSPICIOUS_ACTIVITY,
      AuditAction.RATE_LIMIT_EXCEEDED
    ];

    const filters: any = {
      limit: 50
    };

    if (organizationId) {
      filters.organizationId = organizationId;
    }

    const logs = await this.getAuditLogs(filters);
    return logs.filter(log => securityActions.includes(log.action as AuditAction));
  }
}

// Enterprise Audit Logger Service
export class EnterpriseAuditLogger {
  private storage = new EnterpriseAuditStorage();
  private logQueue: AuditLogEntry[] = [];
  private processingQueue = false;

  constructor() {
    // Process audit logs asynchronously to avoid blocking operations
    setInterval(() => this.processLogQueue(), 1000);
  }

  // Log an action with full context
  async logAction(entry: AuditLogEntry): Promise<void> {
    // Add to queue for async processing
    this.logQueue.push({
      ...entry,
      details: {
        ...entry.details,
        timestamp: new Date().toISOString(),
        userAgent: entry.userAgent ? this.sanitizeUserAgent(entry.userAgent) : undefined
      }
    });

    // Log to console for immediate visibility (remove in production)
    console.log(`🔐 ENTERPRISE AUDIT: ${entry.action} by ${entry.userId || 'system'} on ${entry.resource}`, {
      org: entry.organizationId,
      ip: entry.ipAddress,
      details: entry.details
    });
  }

  // Log data access with specific tracking for compliance
  async logDataAccess(params: {
    organizationId: string;
    userId: string;
    dataType: string;
    query?: string;
    resultCount?: number;
    exportFormat?: string;
    ipAddress?: string;
    userAgent?: string;
  }): Promise<void> {
    await this.logAction({
      organizationId: params.organizationId,
      userId: params.userId,
      action: params.exportFormat ? AuditAction.DATA_EXPORT : AuditAction.DATA_QUERY,
      resource: AuditResource.PRICE_DATA,
      details: {
        dataType: params.dataType,
        query: params.query,
        resultCount: params.resultCount,
        exportFormat: params.exportFormat,
        complianceRequired: true
      },
      ipAddress: params.ipAddress,
      userAgent: params.userAgent
    });
  }

  // Log API usage for billing and monitoring
  async logApiUsage(params: {
    organizationId: string;
    userId?: string;
    endpoint: string;
    method: string;
    responseCode: number;
    responseTime: number;
    dataVolumeBytes?: number;
    ipAddress?: string;
    userAgent?: string;
  }): Promise<void> {
    await this.logAction({
      organizationId: params.organizationId,
      userId: params.userId || null,
      action: AuditAction.API_CALL,
      resource: AuditResource.API_ENDPOINT,
      resourceId: `${params.method} ${params.endpoint}`,
      details: {
        endpoint: params.endpoint,
        method: params.method,
        responseCode: params.responseCode,
        responseTime: params.responseTime,
        dataVolumeBytes: params.dataVolumeBytes,
        billingRelevant: true
      },
      ipAddress: params.ipAddress,
      userAgent: params.userAgent
    });
  }

  // Log financial data access (high security)
  async logFinancialDataAccess(params: {
    organizationId: string;
    userId: string;
    financialDataType: 'credit_insights' | 'lending_analytics' | 'financial_inclusion';
    query?: string;
    resultCount?: number;
    ipAddress?: string;
    userAgent?: string;
  }): Promise<void> {
    await this.logAction({
      organizationId: params.organizationId,
      userId: params.userId,
      action: AuditAction.CREDIT_INSIGHTS_ACCESS,
      resource: AuditResource.CREDIT_DATA,
      details: {
        financialDataType: params.financialDataType,
        query: params.query,
        resultCount: params.resultCount,
        highSecurity: true,
        regulatoryCompliance: true
      },
      ipAddress: params.ipAddress,
      userAgent: params.userAgent
    });
  }

  // Log security events
  async logSecurityEvent(params: {
    organizationId: string;
    userId?: string;
    eventType: 'unauthorized_access' | 'rate_limit' | 'suspicious_activity';
    severity: 'low' | 'medium' | 'high' | 'critical';
    details: Record<string, any>;
    ipAddress?: string;
    userAgent?: string;
  }): Promise<void> {
    const actionMap = {
      unauthorized_access: AuditAction.UNAUTHORIZED_ACCESS,
      rate_limit: AuditAction.RATE_LIMIT_EXCEEDED,
      suspicious_activity: AuditAction.SUSPICIOUS_ACTIVITY
    };

    await this.logAction({
      organizationId: params.organizationId,
      userId: params.userId || null,
      action: actionMap[params.eventType],
      resource: AuditResource.AUTH,
      details: {
        ...params.details,
        severity: params.severity,
        securityEvent: true,
        requiresReview: params.severity === 'high' || params.severity === 'critical'
      },
      ipAddress: params.ipAddress,
      userAgent: params.userAgent
    });
  }

  // Get audit logs for organization
  async getOrganizationAuditLogs(organizationId: string, limit = 100): Promise<EnterpriseAuditLog[]> {
    return this.storage.getAuditLogsByOrganization(organizationId, limit);
  }

  // Get security events across all organizations (admin only)
  async getSecurityEvents(organizationId?: string): Promise<EnterpriseAuditLog[]> {
    return this.storage.getSecurityEvents(organizationId);
  }

  // Get audit logs with filters
  async getAuditLogs(filters: {
    organizationId?: string;
    userId?: string;
    action?: string;
    resource?: string;
    startDate?: Date;
    endDate?: Date;
    limit?: number;
  }): Promise<EnterpriseAuditLog[]> {
    return this.storage.getAuditLogs(filters);
  }

  // Process queued logs asynchronously
  private async processLogQueue(): Promise<void> {
    if (this.processingQueue || this.logQueue.length === 0) {
      return;
    }

    this.processingQueue = true;
    
    try {
      const batch = this.logQueue.splice(0, 10); // Process up to 10 logs at a time
      
      for (const entry of batch) {
        await this.storage.createAuditLog(entry);
      }
    } catch (error) {
      console.error('Failed to process audit log queue:', error);
    } finally {
      this.processingQueue = false;
    }
  }

  // Sanitize user agent string for storage
  private sanitizeUserAgent(userAgent: string): string {
    // Remove potentially sensitive information and limit length
    return userAgent.substring(0, 500).replace(/[\r\n\t]/g, ' ').trim();
  }
}

// Singleton instance
export const enterpriseAuditLogger = new EnterpriseAuditLogger();