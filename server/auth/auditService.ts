/**
 * COMPREHENSIVE AUDIT LOGGING SERVICE
 * Tracks all admin actions for compliance and security
 */

import { storage } from '../storage';

export interface SecurityEvent {
  userId?: number;
  sessionId?: string;
  action: string;
  resource: string;
  ipAddress?: string;
  userAgent?: string;
  reason?: string;
  errorMessage?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  metadata?: Record<string, any>;
}

export interface UserAction {
  userId: number;
  sessionId?: string;
  action: string;
  resource: string;
  resourceId?: string;
  ipAddress?: string;
  userAgent?: string;
  oldValues?: Record<string, any>;
  newValues?: Record<string, any>;
  success: boolean;
  errorMessage?: string;
  metadata?: Record<string, any>;
}

/**
 * Audit Service for comprehensive action logging
 */
export class AuditService {
  private static instance: AuditService;
  private logBuffer: any[] = [];
  private readonly MAX_BUFFER_SIZE = 100;

  static getInstance(): AuditService {
    if (!AuditService.instance) {
      AuditService.instance = new AuditService();
    }
    return AuditService.instance;
  }

  /**
   * Log security-related events (failed logins, unauthorized access, etc.)
   */
  async logSecurityEvent(event: SecurityEvent): Promise<void> {
    try {
      const auditEntry = {
        tenantId: 'default_tenant',
        userId: event.userId,
        sessionId: event.sessionId,
        ipAddress: event.ipAddress,
        userAgent: event.userAgent,
        action: event.action as any,
        resource: 'security',
        resourceId: event.resource,
        capability: 'security_monitoring',
        oldValues: {},
        newValues: event.metadata || {},
        severity: event.severity as any,
        tags: ['security', 'audit'],
        success: false,
        errorMessage: event.reason || event.errorMessage,
        createdAt: new Date()
      };

      // Log to console for immediate visibility
      console.log('🚨 SECURITY EVENT:', {
        action: event.action,
        resource: event.resource,
        userId: event.userId,
        severity: event.severity,
        reason: event.reason || event.errorMessage,
        ip: event.ipAddress,
        timestamp: new Date().toISOString()
      });

      // Buffer the log entry
      this.bufferAuditLog(auditEntry);

      // Critical events should be persisted immediately
      if (event.severity === 'critical' || event.severity === 'high') {
        await this.flushBuffer();
      }

    } catch (error) {
      console.error('❌ SECURITY EVENT LOGGING ERROR:', error);
      // Don't throw - logging failures shouldn't break the application
    }
  }

  /**
   * Log user actions (CRUD operations, admin actions, etc.)
   */
  async logUserAction(action: UserAction): Promise<void> {
    try {
      const auditEntry = {
        tenantId: 'default_tenant',
        userId: action.userId,
        sessionId: action.sessionId,
        ipAddress: action.ipAddress,
        userAgent: action.userAgent,
        action: this.mapActionToAuditAction(action.action),
        resource: action.resource,
        resourceId: action.resourceId,
        capability: this.determineCapability(action.resource),
        oldValues: action.oldValues || {},
        newValues: action.newValues || {},
        severity: this.determineSeverity(action.action, action.resource),
        tags: this.generateTags(action),
        success: action.success,
        errorMessage: action.errorMessage,
        createdAt: new Date()
      };

      // Log successful admin actions
      if (action.success && this.isAdminAction(action.action, action.resource)) {
        console.log('✅ ADMIN ACTION:', {
          action: action.action,
          resource: action.resource,
          resourceId: action.resourceId,
          userId: action.userId,
          timestamp: new Date().toISOString()
        });
      }

      // Buffer the log entry
      this.bufferAuditLog(auditEntry);

      // High-impact actions should be persisted immediately
      if (this.isHighImpactAction(action.action, action.resource)) {
        await this.flushBuffer();
      }

    } catch (error) {
      console.error('❌ USER ACTION LOGGING ERROR:', error);
      // Don't throw - logging failures shouldn't break the application
    }
  }

  /**
   * Log authentication events
   */
  async logAuthEvent(event: {
    userId?: number;
    action: string;
    phone?: string;
    sessionId?: string;
    ipAddress?: string;
    success: boolean;
    reason?: string;
  }): Promise<void> {
    const securityEvent: SecurityEvent = {
      userId: event.userId,
      sessionId: event.sessionId,
      action: event.action,
      resource: 'authentication',
      ipAddress: event.ipAddress,
      reason: event.reason,
      severity: event.success ? 'low' : 'medium',
      metadata: {
        phone: event.phone,
        success: event.success
      }
    };

    await this.logSecurityEvent(securityEvent);
  }

  /**
   * Log admin console access
   */
  async logAdminConsoleAccess(params: {
    userId: number;
    sessionId?: string;
    consoleName: string;
    ipAddress?: string;
    userAgent?: string;
  }): Promise<void> {
    await this.logUserAction({
      userId: params.userId,
      sessionId: params.sessionId,
      action: 'ADMIN_CONSOLE_ACCESS',
      resource: 'admin_console',
      resourceId: params.consoleName,
      ipAddress: params.ipAddress,
      userAgent: params.userAgent,
      success: true
    });
  }

  /**
   * Flush buffered logs to database
   */
  async flushBuffer(): Promise<void> {
    if (this.logBuffer.length === 0) {
      return;
    }

    const logsToFlush = [...this.logBuffer];
    this.logBuffer = [];

    try {
      // In production, batch insert to database
      // await storage.createAdminAuditLogs(logsToFlush);
      
      // For now, log to console that we would persist these
      console.log(`📝 AUDIT FLUSH: Would persist ${logsToFlush.length} audit log entries to database`);
      
    } catch (error) {
      console.error('❌ AUDIT BUFFER FLUSH ERROR:', error);
      // Re-add logs to buffer to try again later
      this.logBuffer = [...logsToFlush, ...this.logBuffer];
    }
  }

  /**
   * Get audit history for a user
   */
  async getAuditHistory(params: {
    userId?: number;
    resource?: string;
    action?: string;
    startDate?: Date;
    endDate?: Date;
    limit?: number;
  }) {
    try {
      // In production, query the adminAuditLog table
      // For now, return empty array
      return [];
    } catch (error) {
      console.error('❌ AUDIT HISTORY QUERY ERROR:', error);
      return [];
    }
  }

  // ==================================================================================
  // PRIVATE HELPER METHODS
  // ==================================================================================

  private bufferAuditLog(entry: any): void {
    this.logBuffer.push(entry);
    
    if (this.logBuffer.length >= this.MAX_BUFFER_SIZE) {
      // Flush buffer if it's getting full
      this.flushBuffer().catch(error => {
        console.error('❌ AUTO FLUSH ERROR:', error);
      });
    }
  }

  private mapActionToAuditAction(action: string): any {
    const actionMap: Record<string, string> = {
      'ACCESS_GRANTED': 'VIEW_SENSITIVE',
      'AUTHORIZATION_GRANTED': 'VIEW_SENSITIVE',
      'ADMIN_CONSOLE_ACCESS': 'VIEW_SENSITIVE',
      'CREATE': 'CREATE',
      'UPDATE': 'UPDATE',
      'DELETE': 'DELETE',
      'APPROVE': 'APPROVE',
      'REJECT': 'REJECT',
      'SUSPEND': 'SUSPEND',
      'RESTORE': 'RESTORE',
      'EXPORT': 'EXPORT'
    };

    return actionMap[action] || 'VIEW_SENSITIVE';
  }

  private determineCapability(resource: string): string {
    const capabilityMap: Record<string, string> = {
      'seller_registry': 'seller_registry_admin',
      'admin_console': 'admin_access',
      'analytics': 'analytics_admin',
      'audit_logs': 'audit_admin',
      'system_config': 'system_configuration',
      'authentication': 'auth_management'
    };

    return capabilityMap[resource] || 'general_admin';
  }

  private determineSeverity(action: string, resource: string): 'low' | 'medium' | 'high' | 'critical' {
    // Critical actions
    if (action.includes('DELETE') || action === 'SUSPEND' || resource === 'system_config') {
      return 'critical';
    }
    
    // High-impact actions
    if (action.includes('CREATE') || action.includes('UPDATE') || action === 'APPROVE') {
      return 'high';
    }
    
    // Medium-impact actions
    if (action.includes('ACCESS') || action === 'EXPORT') {
      return 'medium';
    }
    
    // Default to low
    return 'low';
  }

  private generateTags(action: UserAction): string[] {
    const tags = ['audit'];
    
    if (this.isAdminAction(action.action, action.resource)) {
      tags.push('admin');
    }
    
    if (action.resource.includes('seller')) {
      tags.push('seller_registry');
    }
    
    if (action.action.includes('CREATE') || action.action.includes('UPDATE') || action.action.includes('DELETE')) {
      tags.push('data_change');
    }
    
    return tags;
  }

  private isAdminAction(action: string, resource: string): boolean {
    return resource.includes('admin') || 
           action.includes('ADMIN') || 
           ['CREATE', 'UPDATE', 'DELETE', 'APPROVE', 'SUSPEND'].some(a => action.includes(a));
  }

  private isHighImpactAction(action: string, resource: string): boolean {
    return action.includes('DELETE') || 
           action.includes('SUSPEND') || 
           resource === 'system_config' ||
           resource === 'user_management';
  }
}

// Export singleton instance
export const auditService = AuditService.getInstance();