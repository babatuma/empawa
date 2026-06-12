/**
 * Audit Logging Service for Ops Console
 * 
 * Tracks all privileged actions with full context and metadata
 */

import type { AuthContext } from './rbac';

export type AuditAction = 'CREATE' | 'UPDATE' | 'DELETE' | 'APPROVE' | 'REJECT' | 'SUSPEND' | 'RESTORE' | 'EXPORT' | 'VIEW_SENSITIVE';

export interface AuditLogEntry {
  actorUserId: number;
  actorRole: string;
  action: AuditAction;
  resourceType: string;
  resourceId: string;
  beforeJson?: Record<string, any>;
  afterJson?: Record<string, any>;
  reason?: string;
  ipAddress?: string;
  userAgent?: string;
  actingSessionId?: number;
  timestamp: Date;
}

export class AuditService {
  private logs: AuditLogEntry[] = [];

  /**
   * Log an ops action for audit trail
   */
  async logAction(
    context: AuthContext,
    action: AuditAction,
    resourceType: string,
    resourceId: string,
    options?: {
      before?: Record<string, any>;
      after?: Record<string, any>;
      reason?: string;
    }
  ): Promise<void> {
    const logEntry: AuditLogEntry = {
      actorUserId: context.userId,
      actorRole: context.roles[0] || 'unknown', // Primary role
      action,
      resourceType,
      resourceId,
      beforeJson: options?.before,
      afterJson: options?.after,
      reason: options?.reason,
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
      actingSessionId: context.actingSessionId,
      timestamp: new Date(),
    };

    this.logs.push(logEntry);
    
    // In production, this would save to database
    console.log('🔍 Audit Log:', {
      actor: `${context.userId}(${logEntry.actorRole})`,
      action: `${action} ${resourceType}:${resourceId}`,
      reason: options?.reason,
      acting: context.actingSessionId ? `acting-session-${context.actingSessionId}` : 'direct',
    });
  }

  /**
   * Get audit logs with filtering
   */
  async getAuditLogs(filters?: {
    actorUserId?: number;
    action?: AuditAction;
    resourceType?: string;
    startDate?: Date;
    endDate?: Date;
    limit?: number;
  }): Promise<AuditLogEntry[]> {
    let filteredLogs = [...this.logs];

    if (filters?.actorUserId) {
      filteredLogs = filteredLogs.filter(log => log.actorUserId === filters.actorUserId);
    }

    if (filters?.action) {
      filteredLogs = filteredLogs.filter(log => log.action === filters.action);
    }

    if (filters?.resourceType) {
      filteredLogs = filteredLogs.filter(log => log.resourceType === filters.resourceType);
    }

    if (filters?.startDate) {
      filteredLogs = filteredLogs.filter(log => log.timestamp >= filters.startDate!);
    }

    if (filters?.endDate) {
      filteredLogs = filteredLogs.filter(log => log.timestamp <= filters.endDate!);
    }

    // Sort by timestamp descending (newest first)
    filteredLogs.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    // Apply limit
    if (filters?.limit) {
      filteredLogs = filteredLogs.slice(0, filters.limit);
    }

    return filteredLogs;
  }

  /**
   * Get audit summary for dashboard
   */
  async getAuditSummary(): Promise<{
    totalActions: number;
    actionsToday: number;
    topActors: Array<{ userId: number; actionCount: number; lastAction: Date }>;
    actionBreakdown: Record<AuditAction, number>;
  }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const actionsToday = this.logs.filter(log => log.timestamp >= today).length;

    // Count actions by actor
    const actorCounts = new Map<number, { count: number; lastAction: Date }>();
    for (const log of this.logs) {
      const existing = actorCounts.get(log.actorUserId) || { count: 0, lastAction: new Date(0) };
      actorCounts.set(log.actorUserId, {
        count: existing.count + 1,
        lastAction: log.timestamp > existing.lastAction ? log.timestamp : existing.lastAction,
      });
    }

    const topActors = Array.from(actorCounts.entries())
      .map(([userId, data]) => ({ userId, actionCount: data.count, lastAction: data.lastAction }))
      .sort((a, b) => b.actionCount - a.actionCount)
      .slice(0, 10);

    // Count actions by type
    const actionBreakdown: Record<AuditAction, number> = {
      CREATE: 0,
      UPDATE: 0,
      DELETE: 0,
      APPROVE: 0,
      REJECT: 0,
      SUSPEND: 0,
      RESTORE: 0,
      EXPORT: 0,
      VIEW_SENSITIVE: 0,
    };

    for (const log of this.logs) {
      actionBreakdown[log.action]++;
    }

    return {
      totalActions: this.logs.length,
      actionsToday,
      topActors,
      actionBreakdown,
    };
  }

  /**
   * Export audit logs for compliance
   */
  async exportAuditLogs(
    context: AuthContext,
    filters?: {
      startDate?: Date;
      endDate?: Date;
      format?: 'json' | 'csv';
    },
    reason?: string
  ): Promise<string> {
    // Log the export action itself
    await this.logAction(context, 'EXPORT', 'audit_logs', 'all', { reason });

    const logs = await this.getAuditLogs({
      startDate: filters?.startDate,
      endDate: filters?.endDate,
    });

    if (filters?.format === 'csv') {
      // Convert to CSV format
      const headers = [
        'Timestamp',
        'Actor User ID',
        'Actor Role', 
        'Action',
        'Resource Type',
        'Resource ID',
        'Reason',
        'IP Address',
        'Acting Session ID'
      ];

      const rows = logs.map(log => [
        log.timestamp.toISOString(),
        log.actorUserId.toString(),
        log.actorRole,
        log.action,
        log.resourceType,
        log.resourceId,
        log.reason || '',
        log.ipAddress || '',
        log.actingSessionId?.toString() || ''
      ]);

      return [headers, ...rows].map(row => row.join(',')).join('\n');
    }

    // Default to JSON format
    return JSON.stringify(logs, null, 2);
  }
}

export const auditService = new AuditService();