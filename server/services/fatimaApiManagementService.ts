/**
 * FATIMA AI API MANAGEMENT SERVICE
 * 
 * Comprehensive API access control, rate limiting, and endpoint management
 * for Ghana's AI-powered market intelligence APIs
 * 
 * Key Features:
 * - API endpoint lifecycle management
 * - Rate limiting and quota enforcement
 * - Access control and authentication
 * - Usage analytics and monitoring
 * - Health checks and uptime tracking
 */

import { storage } from '../storage';
import { 
  type SelectFatimaApiEndpoint, 
  type InsertFatimaApiEndpoint,
  type SelectFatimaPublication 
} from '@shared/schema';

export interface ApiUsageStats {
  totalCalls: number;
  successfulCalls: number;
  failedCalls: number;
  averageResponseTime: number;
  errorRate: number;
  topUserAgents: Array<{ userAgent: string; count: number }>;
  callsPerHour: number[];
  peakHour: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetTime: Date;
  limitType: 'minute' | 'hour' | 'day' | 'month';
  currentUsage: number;
  limit: number;
}

export interface EndpointHealthStatus {
  endpointId: number;
  path: string;
  status: 'healthy' | 'degraded' | 'down';
  lastChecked: Date;
  responseTime: number;
  uptime: number; // percentage
  errorRate: number;
  issues: string[];
}

export interface AccessControlConfig {
  allowedIPs: string[];
  blockedIPs: string[];
  allowedOrigins: string[];
  requiresApiKey: boolean;
  requiresAuthentication: boolean;
  accessLevel: 'public' | 'authenticated' | 'premium' | 'enterprise' | 'government';
}

/**
 * Main Fatima AI API Management Service
 * Handles comprehensive API lifecycle management
 */
export class FatimaApiManagementService {
  private static instance: FatimaApiManagementService;
  private rateLimitCache: Map<string, { count: number; resetTime: Date }> = new Map();
  private healthCheckInterval: NodeJS.Timeout | null = null;

  public static getInstance(): FatimaApiManagementService {
    if (!FatimaApiManagementService.instance) {
      FatimaApiManagementService.instance = new FatimaApiManagementService();
    }
    return FatimaApiManagementService.instance;
  }

  constructor() {
    // Start health check monitoring
    this.startHealthCheckMonitoring();
  }

  // ==================================================================================
  // API ENDPOINT MANAGEMENT
  // ==================================================================================

  /**
   * Create a new API endpoint
   */
  async createApiEndpoint(params: {
    publicationId?: number;
    path: string;
    method?: string;
    description: string;
    accessLevel?: string;
    rateLimits?: {
      perMinute?: number;
      perHour?: number;
      perDay?: number;
      perMonth?: number;
    };
    accessControl?: Partial<AccessControlConfig>;
    responseConfig?: {
      format?: string;
      cacheTimeout?: number;
      maxResponseSize?: number;
    };
  }): Promise<SelectFatimaApiEndpoint> {
    console.log(`🔗 Creating API endpoint: ${params.method || 'GET'} ${params.path}`);

    // Validate path uniqueness
    const existingEndpoint = await storage.getFatimaApiEndpointByPath(params.path);
    if (existingEndpoint) {
      throw new Error(`API endpoint path ${params.path} already exists`);
    }

    const endpointData: InsertFatimaApiEndpoint = {
      publicationId: params.publicationId,
      path: params.path,
      method: params.method || 'GET',
      description: params.description,
      accessLevel: (params.accessLevel as any) || 'public',
      
      // Rate limiting configuration
      rateLimitPerMinute: params.rateLimits?.perMinute || 60,
      rateLimitPerHour: params.rateLimits?.perHour || 1000,
      rateLimitPerDay: params.rateLimits?.perDay || 10000,
      quotaPerMonth: params.rateLimits?.perMonth,

      // Access control
      requiresAuthentication: params.accessControl?.requiresAuthentication || false,
      requiresApiKey: params.accessControl?.requiresApiKey || false,
      allowedOrigins: params.accessControl?.allowedOrigins || [],
      ipWhitelist: params.accessControl?.allowedIPs || [],
      ipBlacklist: params.accessControl?.blockedIPs || [],

      // Response configuration
      responseFormat: params.responseConfig?.format || 'json',
      cacheTimeout: params.responseConfig?.cacheTimeout || 300,
      maxResponseSize: params.responseConfig?.maxResponseSize || 1048576,

      // Status and versioning
      isActive: true,
      version: 'v1',
      totalCalls: 0,
      errorRate: '0.0000'
    };

    const endpoint = await storage.createFatimaApiEndpoint(endpointData);
    
    console.log(`✅ API endpoint created: ${endpoint.path} (ID: ${endpoint.id})`);
    
    return endpoint;
  }

  /**
   * Update API endpoint configuration
   */
  async updateApiEndpoint(
    endpointId: number, 
    updates: Partial<InsertFatimaApiEndpoint>
  ): Promise<SelectFatimaApiEndpoint | undefined> {
    console.log(`🔧 Updating API endpoint ${endpointId}`);

    const endpoint = await storage.updateFatimaApiEndpoint(endpointId, updates);
    
    if (endpoint) {
      console.log(`✅ API endpoint ${endpointId} updated successfully`);
    }
    
    return endpoint;
  }

  /**
   * Delete/deactivate API endpoint
   */
  async deactivateApiEndpoint(endpointId: number, reason?: string): Promise<boolean> {
    console.log(`🗑️ Deactivating API endpoint ${endpointId}: ${reason || 'No reason provided'}`);

    const endpoint = await storage.updateFatimaApiEndpoint(endpointId, { 
      isActive: false,
      retiredAt: new Date()
    });

    return !!endpoint;
  }

  /**
   * Get API endpoints with filtering
   */
  async getApiEndpoints(filters?: {
    accessLevel?: string;
    isActive?: boolean;
    publicationId?: number;
    method?: string;
  }): Promise<SelectFatimaApiEndpoint[]> {
    const result = await storage.getFatimaApiEndpoints(filters);
    return result.endpoints;
  }

  // ==================================================================================
  // RATE LIMITING AND QUOTA MANAGEMENT
  // ==================================================================================

  /**
   * Check rate limit for API call
   */
  async checkRateLimit(
    endpointId: number, 
    clientIdentifier: string, 
    limitType: 'minute' | 'hour' | 'day' | 'month' = 'minute'
  ): Promise<RateLimitResult> {
    const endpoint = await storage.getFatimaApiEndpoint(endpointId);
    if (!endpoint) {
      throw new Error(`Endpoint ${endpointId} not found`);
    }

    const cacheKey = `${endpointId}:${clientIdentifier}:${limitType}`;
    const now = new Date();
    let limit: number;
    let windowMs: number;

    // Determine limit and window based on type
    switch (limitType) {
      case 'minute':
        limit = endpoint.rateLimitPerMinute;
        windowMs = 60 * 1000;
        break;
      case 'hour':
        limit = endpoint.rateLimitPerHour;
        windowMs = 60 * 60 * 1000;
        break;
      case 'day':
        limit = endpoint.rateLimitPerDay;
        windowMs = 24 * 60 * 60 * 1000;
        break;
      case 'month':
        limit = endpoint.quotaPerMonth || 100000;
        windowMs = 30 * 24 * 60 * 60 * 1000;
        break;
    }

    // Check current usage
    const cached = this.rateLimitCache.get(cacheKey);
    const resetTime = new Date(now.getTime() + windowMs);

    let currentUsage = 0;
    if (cached && cached.resetTime > now) {
      currentUsage = cached.count;
    } else {
      // Reset window
      this.rateLimitCache.set(cacheKey, { count: 0, resetTime });
    }

    const allowed = currentUsage < limit;
    const remaining = Math.max(0, limit - currentUsage);

    if (allowed) {
      // Increment usage
      this.rateLimitCache.set(cacheKey, { 
        count: currentUsage + 1, 
        resetTime: cached?.resetTime || resetTime 
      });
    }

    return {
      allowed,
      remaining,
      resetTime: cached?.resetTime || resetTime,
      limitType,
      currentUsage: currentUsage + (allowed ? 1 : 0),
      limit
    };
  }

  /**
   * Record API call for analytics
   */
  async recordApiCall(
    endpointId: number, 
    responseTime: number, 
    success: boolean,
    metadata?: {
      userAgent?: string;
      clientIp?: string;
      responseSize?: number;
      errorCode?: string;
    }
  ): Promise<void> {
    try {
      // Update endpoint usage statistics
      await storage.recordFatimaApiCall(endpointId, responseTime, success);

      // Log call for detailed analytics (in production, this would go to a time-series DB)
      console.log(`📊 API Call Recorded: Endpoint ${endpointId}, ${responseTime}ms, ${success ? 'SUCCESS' : 'FAILURE'}`);
      
      if (metadata?.errorCode && !success) {
        console.log(`❌ API Error: ${metadata.errorCode} for endpoint ${endpointId}`);
      }
    } catch (error) {
      console.error(`Failed to record API call for endpoint ${endpointId}:`, error);
    }
  }

  /**
   * Get detailed usage statistics for an endpoint
   */
  async getApiUsageStats(
    endpointId: number, 
    timeRange: '24h' | '7d' | '30d' = '24h'
  ): Promise<ApiUsageStats> {
    const stats = await storage.getFatimaApiUsageStats(endpointId, timeRange);
    
    // Generate mock detailed analytics (in production, this would come from analytics DB)
    const mockUserAgents = [
      { userAgent: 'Mozilla/5.0 (Web Browser)', count: Math.floor(stats.totalCalls * 0.6) },
      { userAgent: 'mobile-app/1.0', count: Math.floor(stats.totalCalls * 0.25) },
      { userAgent: 'api-client/2.1', count: Math.floor(stats.totalCalls * 0.15) }
    ];

    const mockCallsPerHour = Array.from({ length: 24 }, (_, i) => 
      Math.floor(Math.random() * (stats.totalCalls / 10))
    );

    return {
      totalCalls: stats.totalCalls,
      successfulCalls: Math.floor(stats.totalCalls * (1 - stats.errorRate)),
      failedCalls: Math.floor(stats.totalCalls * stats.errorRate),
      averageResponseTime: stats.avgResponseTime,
      errorRate: stats.errorRate,
      topUserAgents: mockUserAgents,
      callsPerHour: mockCallsPerHour,
      peakHour: mockCallsPerHour.indexOf(Math.max(...mockCallsPerHour))
    };
  }

  // ==================================================================================
  // ACCESS CONTROL AND SECURITY
  // ==================================================================================

  /**
   * Validate API access permissions
   */
  async validateApiAccess(
    endpointId: number,
    request: {
      ip?: string;
      origin?: string;
      userAgent?: string;
      apiKey?: string;
      authToken?: string;
    }
  ): Promise<{ allowed: boolean; reason?: string; accessLevel?: string }> {
    const endpoint = await storage.getFatimaApiEndpoint(endpointId);
    if (!endpoint) {
      return { allowed: false, reason: 'Endpoint not found' };
    }

    if (!endpoint.isActive) {
      return { allowed: false, reason: 'Endpoint is not active' };
    }

    // Check IP whitelist/blacklist
    if (request.ip) {
      if (endpoint.ipBlacklist && endpoint.ipBlacklist.includes(request.ip)) {
        return { allowed: false, reason: 'IP address is blacklisted' };
      }
      
      if (endpoint.ipWhitelist && endpoint.ipWhitelist.length > 0 && 
          !endpoint.ipWhitelist.includes(request.ip)) {
        return { allowed: false, reason: 'IP address not whitelisted' };
      }
    }

    // Check CORS origins
    if (request.origin && endpoint.allowedOrigins && endpoint.allowedOrigins.length > 0) {
      if (!endpoint.allowedOrigins.includes(request.origin) && 
          !endpoint.allowedOrigins.includes('*')) {
        return { allowed: false, reason: 'Origin not allowed' };
      }
    }

    // Check API key requirement
    if (endpoint.requiresApiKey && !request.apiKey) {
      return { allowed: false, reason: 'API key required' };
    }

    // Check authentication requirement
    if (endpoint.requiresAuthentication && !request.authToken) {
      return { allowed: false, reason: 'Authentication required' };
    }

    return { 
      allowed: true, 
      accessLevel: endpoint.accessLevel 
    };
  }

  /**
   * Update endpoint security settings
   */
  async updateSecuritySettings(
    endpointId: number, 
    settings: {
      ipWhitelist?: string[];
      ipBlacklist?: string[];
      allowedOrigins?: string[];
      requiresApiKey?: boolean;
      requiresAuthentication?: boolean;
      accessLevel?: string;
    }
  ): Promise<SelectFatimaApiEndpoint | undefined> {
    console.log(`🔒 Updating security settings for endpoint ${endpointId}`);

    return await storage.updateFatimaApiEndpoint(endpointId, settings);
  }

  // ==================================================================================
  // HEALTH MONITORING AND UPTIME TRACKING
  // ==================================================================================

  /**
   * Perform health check on an endpoint
   */
  async performHealthCheck(endpointId: number): Promise<EndpointHealthStatus> {
    const endpoint = await storage.getFatimaApiEndpoint(endpointId);
    if (!endpoint) {
      throw new Error(`Endpoint ${endpointId} not found`);
    }

    const startTime = Date.now();
    let status: 'healthy' | 'degraded' | 'down' = 'healthy';
    let responseTime = 0;
    const issues: string[] = [];

    try {
      // Simulate health check (in production, this would make actual HTTP requests)
      responseTime = Math.random() * 1000 + 100; // 100-1100ms
      
      if (responseTime > 2000) {
        status = 'degraded';
        issues.push('High response time');
      }
      
      if (endpoint.errorRate && parseFloat(endpoint.errorRate) > 0.05) {
        status = 'degraded';
        issues.push('High error rate');
      }

      if (!endpoint.isActive) {
        status = 'down';
        issues.push('Endpoint is inactive');
      }

      // Update health check timestamp
      await storage.updateFatimaApiEndpointHealth(endpointId, status === 'healthy');

    } catch (error) {
      status = 'down';
      issues.push(`Health check failed: ${error}`);
      responseTime = -1;
    }

    // Calculate uptime (mock data - in production, this would be tracked over time)
    const uptime = status === 'down' ? 85.5 : status === 'degraded' ? 95.2 : 99.8;

    return {
      endpointId,
      path: endpoint.path,
      status,
      lastChecked: new Date(),
      responseTime,
      uptime,
      errorRate: parseFloat(endpoint.errorRate || '0'),
      issues
    };
  }

  /**
   * Get health status for all endpoints
   */
  async getAllEndpointHealth(): Promise<EndpointHealthStatus[]> {
    const endpoints = await this.getApiEndpoints({ isActive: true });
    
    const healthChecks = await Promise.all(
      endpoints.map(endpoint => this.performHealthCheck(endpoint.id))
    );

    return healthChecks;
  }

  /**
   * Start automated health check monitoring
   */
  private startHealthCheckMonitoring(): void {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
    }

    // Health check every 5 minutes
    this.healthCheckInterval = setInterval(async () => {
      try {
        const endpoints = await this.getApiEndpoints({ isActive: true });
        
        for (const endpoint of endpoints) {
          await this.performHealthCheck(endpoint.id);
        }
        
        console.log(`🏥 Health checks completed for ${endpoints.length} endpoints`);
      } catch (error) {
        console.error('Health check monitoring error:', error);
      }
    }, 5 * 60 * 1000); // 5 minutes
  }

  // ==================================================================================
  // API ANALYTICS AND REPORTING
  // ==================================================================================

  /**
   * Get comprehensive API analytics dashboard
   */
  async getApiAnalyticsDashboard(timeRange: '24h' | '7d' | '30d' = '24h'): Promise<{
    totalEndpoints: number;
    activeEndpoints: number;
    totalApiCalls: number;
    averageResponseTime: number;
    overallErrorRate: number;
    topEndpoints: Array<{ path: string; calls: number; responseTime: number }>;
    healthySummary: { healthy: number; degraded: number; down: number };
    rateLimitHits: number;
    uniqueClients: number;
  }> {
    const endpoints = await this.getApiEndpoints();
    const activeEndpoints = endpoints.filter(e => e.isActive);
    
    // Aggregate statistics
    let totalApiCalls = 0;
    let totalResponseTime = 0;
    let totalErrorRate = 0;
    
    const topEndpoints = [];
    
    for (const endpoint of activeEndpoints) {
      const stats = await this.getApiUsageStats(endpoint.id, timeRange);
      totalApiCalls += stats.totalCalls;
      totalResponseTime += stats.averageResponseTime * stats.totalCalls;
      totalErrorRate += stats.errorRate * stats.totalCalls;
      
      topEndpoints.push({
        path: endpoint.path,
        calls: stats.totalCalls,
        responseTime: stats.averageResponseTime
      });
    }

    // Sort top endpoints by call count
    topEndpoints.sort((a, b) => b.calls - a.calls);

    // Get health summary
    const healthChecks = await this.getAllEndpointHealth();
    const healthySummary = {
      healthy: healthChecks.filter(h => h.status === 'healthy').length,
      degraded: healthChecks.filter(h => h.status === 'degraded').length,
      down: healthChecks.filter(h => h.status === 'down').length
    };

    return {
      totalEndpoints: endpoints.length,
      activeEndpoints: activeEndpoints.length,
      totalApiCalls,
      averageResponseTime: totalApiCalls > 0 ? totalResponseTime / totalApiCalls : 0,
      overallErrorRate: totalApiCalls > 0 ? totalErrorRate / totalApiCalls : 0,
      topEndpoints: topEndpoints.slice(0, 10),
      healthySummary,
      rateLimitHits: Math.floor(totalApiCalls * 0.02), // Mock: 2% rate limit hits
      uniqueClients: Math.floor(totalApiCalls * 0.1) // Mock: 10% unique clients
    };
  }

  /**
   * Generate API usage report
   */
  async generateUsageReport(
    timeRange: '24h' | '7d' | '30d',
    format: 'json' | 'csv' = 'json'
  ): Promise<{ data: any; format: string; generatedAt: Date }> {
    const dashboard = await this.getApiAnalyticsDashboard(timeRange);
    const endpoints = await this.getApiEndpoints({ isActive: true });
    
    const reportData = {
      summary: dashboard,
      endpoints: await Promise.all(
        endpoints.map(async endpoint => ({
          id: endpoint.id,
          path: endpoint.path,
          method: endpoint.method,
          accessLevel: endpoint.accessLevel,
          stats: await this.getApiUsageStats(endpoint.id, timeRange),
          health: await this.performHealthCheck(endpoint.id)
        }))
      ),
      metadata: {
        timeRange,
        generatedAt: new Date(),
        totalEndpoints: endpoints.length
      }
    };

    if (format === 'csv') {
      // In production, this would convert to actual CSV format
      return {
        data: this.convertToCSV(reportData),
        format: 'csv',
        generatedAt: new Date()
      };
    }

    return {
      data: reportData,
      format: 'json',
      generatedAt: new Date()
    };
  }

  // ==================================================================================
  // UTILITY METHODS
  // ==================================================================================

  /**
   * Clean up rate limit cache
   */
  public cleanupRateLimitCache(): void {
    const now = new Date();
    for (const [key, value] of this.rateLimitCache.entries()) {
      if (value.resetTime <= now) {
        this.rateLimitCache.delete(key);
      }
    }
  }

  /**
   * Shutdown service (cleanup resources)
   */
  public shutdown(): void {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
      this.healthCheckInterval = null;
    }
    this.rateLimitCache.clear();
    console.log('🔌 Fatima API Management Service shutdown complete');
  }

  /**
   * Convert report data to CSV format (simplified)
   */
  private convertToCSV(data: any): string {
    // Simplified CSV conversion - in production, use proper CSV library
    const headers = ['Endpoint', 'Method', 'Total Calls', 'Avg Response Time', 'Error Rate', 'Status'];
    const rows = data.endpoints.map((ep: any) => [
      ep.path,
      ep.method,
      ep.stats.totalCalls,
      ep.stats.averageResponseTime,
      ep.stats.errorRate,
      ep.health.status
    ]);
    
    return [headers, ...rows].map(row => row.join(',')).join('\n');
  }
}

// Export singleton instance
export const fatimaApiManagementService = FatimaApiManagementService.getInstance();