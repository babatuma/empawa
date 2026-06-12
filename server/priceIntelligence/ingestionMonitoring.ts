/**
 * Data Ingestion Monitoring and Health Analytics
 * Tracks ingestion performance, data quality, and system health
 */

export interface IngestionMetrics {
  timestamp: string;
  totalIngested: number;
  empawaSales: number;
  fieldDataSubmissions: number;
  successRate: number;
  averageQualityScore: number;
  averageProcessingTime: number;
  errors: IngestionError[];
  productMappings: ProductMappingStats;
  regionalBreakdown: RegionalIngestionStats[];
}

export interface IngestionError {
  timestamp: string;
  source: 'empawa_sale' | 'field_data' | 'bulk';
  errorType: 'validation' | 'processing' | 'storage' | 'mapping';
  message: string;
  data?: any;
}

export interface ProductMappingStats {
  totalMappingAttempts: number;
  successfulMappings: number;
  averageConfidence: number;
  topMappedProducts: Array<{
    productSlug: string;
    standardName: string;
    count: number;
    averageConfidence: number;
  }>;
  unmappedProducts: Array<{
    productName: string;
    count: number;
  }>;
}

export interface RegionalIngestionStats {
  region: string;
  totalObservations: number;
  averageQualityScore: number;
  topMarkets: Array<{
    marketName: string;
    observationCount: number;
  }>;
}

export interface HealthStatus {
  status: 'healthy' | 'warning' | 'critical';
  uptime: number;
  lastIngestion: string;
  currentIngestionRate: number; // observations per hour
  systemLoad: {
    cpu: number;
    memory: number;
    storage: number;
  };
  alerts: HealthAlert[];
}

export interface HealthAlert {
  severity: 'info' | 'warning' | 'critical';
  type: 'ingestion_rate' | 'quality_decline' | 'storage_limit' | 'api_errors';
  message: string;
  timestamp: string;
  resolved: boolean;
}

class IngestionMonitoringService {
  private static instance: IngestionMonitoringService | null = null;
  private metrics: IngestionMetrics[] = [];
  private errors: IngestionError[] = [];
  private productMappingStats: ProductMappingStats;
  private regionalStats: Map<string, RegionalIngestionStats> = new Map();
  private healthAlerts: HealthAlert[] = [];
  private startTime: number = Date.now();

  constructor() {
    this.productMappingStats = {
      totalMappingAttempts: 0,
      successfulMappings: 0,
      averageConfidence: 0,
      topMappedProducts: [],
      unmappedProducts: []
    };

    // Start periodic health checks
    setInterval(() => this.performHealthCheck(), 60000); // Every minute
    setInterval(() => this.generateHourlyMetrics(), 3600000); // Every hour
  }

  public static getInstance(): IngestionMonitoringService {
    if (!IngestionMonitoringService.instance) {
      IngestionMonitoringService.instance = new IngestionMonitoringService();
    }
    return IngestionMonitoringService.instance;
  }

  /**
   * Track a successful ingestion
   */
  recordIngestion(source: 'empawa_sale' | 'field_data', observation: any, processingTime: number, productMapping?: any): void {
    // Update regional stats
    const regionStats = this.regionalStats.get(observation.region) || {
      region: observation.region,
      totalObservations: 0,
      averageQualityScore: 0,
      topMarkets: []
    };
    
    regionStats.totalObservations++;
    regionStats.averageQualityScore = (regionStats.averageQualityScore * (regionStats.totalObservations - 1) + observation.qualityScore) / regionStats.totalObservations;
    
    // Update market stats within region
    let marketStat = regionStats.topMarkets.find(m => m.marketName === observation.marketName);
    if (!marketStat) {
      marketStat = { marketName: observation.marketName, observationCount: 0 };
      regionStats.topMarkets.push(marketStat);
    }
    marketStat.observationCount++;
    
    // Sort and limit top markets
    regionStats.topMarkets.sort((a, b) => b.observationCount - a.observationCount);
    regionStats.topMarkets = regionStats.topMarkets.slice(0, 5);
    
    this.regionalStats.set(observation.region, regionStats);

    // Update product mapping stats
    this.productMappingStats.totalMappingAttempts++;
    if (productMapping && productMapping.confidence > 0.7) {
      this.productMappingStats.successfulMappings++;
      
      // Update top mapped products
      let productStat = this.productMappingStats.topMappedProducts.find(p => p.productSlug === productMapping.productSlug);
      if (!productStat) {
        productStat = {
          productSlug: productMapping.productSlug,
          standardName: productMapping.standardName,
          count: 0,
          averageConfidence: 0
        };
        this.productMappingStats.topMappedProducts.push(productStat);
      }
      
      productStat.count++;
      productStat.averageConfidence = (productStat.averageConfidence * (productStat.count - 1) + productMapping.confidence) / productStat.count;
      
      // Sort and limit
      this.productMappingStats.topMappedProducts.sort((a, b) => b.count - a.count);
      this.productMappingStats.topMappedProducts = this.productMappingStats.topMappedProducts.slice(0, 10);
    } else {
      // Track unmapped products
      const productName = observation.commodityName;
      let unmappedStat = this.productMappingStats.unmappedProducts.find(p => p.productName === productName);
      if (!unmappedStat) {
        unmappedStat = { productName, count: 0 };
        this.productMappingStats.unmappedProducts.push(unmappedStat);
      }
      unmappedStat.count++;
      
      // Sort and limit
      this.productMappingStats.unmappedProducts.sort((a, b) => b.count - a.count);
      this.productMappingStats.unmappedProducts = this.productMappingStats.unmappedProducts.slice(0, 10);
    }

    // Calculate average confidence
    if (this.productMappingStats.successfulMappings > 0) {
      const totalConfidence = this.productMappingStats.topMappedProducts.reduce((sum, p) => sum + (p.averageConfidence * p.count), 0);
      const totalMappedCount = this.productMappingStats.topMappedProducts.reduce((sum, p) => sum + p.count, 0);
      this.productMappingStats.averageConfidence = totalConfidence / totalMappedCount;
    }

    console.log(`📊 Recorded ${source} ingestion: ${observation.commodityName} (quality: ${observation.qualityScore}, time: ${processingTime}ms)`);
  }

  /**
   * Track an ingestion error
   */
  recordError(source: 'empawa_sale' | 'field_data' | 'bulk', errorType: 'validation' | 'processing' | 'storage' | 'mapping', message: string, data?: any): void {
    const error: IngestionError = {
      timestamp: new Date().toISOString(),
      source,
      errorType,
      message,
      data
    };

    this.errors.push(error);
    
    // Keep only recent errors (last 24 hours)
    const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
    this.errors = this.errors.filter(e => new Date(e.timestamp).getTime() > oneDayAgo);

    // Check if error rate is concerning
    const recentErrors = this.errors.filter(e => new Date(e.timestamp).getTime() > Date.now() - 60 * 60 * 1000); // Last hour
    if (recentErrors.length > 10) {
      this.createAlert('critical', 'api_errors', `High error rate: ${recentErrors.length} errors in the last hour`);
    }

    console.error(`❌ Ingestion error (${source}): ${message}`);
  }

  /**
   * Generate hourly metrics summary
   */
  generateHourlyMetrics(): void {
    const oneHourAgo = Date.now() - 60 * 60 * 1000;
    const recentErrors = this.errors.filter(e => new Date(e.timestamp).getTime() > oneHourAgo);
    
    const totalRegionalObservations = Array.from(this.regionalStats.values()).reduce((sum, stats) => sum + stats.totalObservations, 0);
    const averageQualityScore = Array.from(this.regionalStats.values()).reduce((sum, stats) => sum + (stats.averageQualityScore * stats.totalObservations), 0) / Math.max(totalRegionalObservations, 1);

    const metrics: IngestionMetrics = {
      timestamp: new Date().toISOString(),
      totalIngested: totalRegionalObservations,
      empawaSales: Math.floor(totalRegionalObservations * 0.3), // Estimate
      fieldDataSubmissions: Math.floor(totalRegionalObservations * 0.7), // Estimate
      successRate: totalRegionalObservations > 0 ? ((totalRegionalObservations - recentErrors.length) / totalRegionalObservations) * 100 : 100,
      averageQualityScore,
      averageProcessingTime: 250, // Estimated average
      errors: recentErrors,
      productMappings: { ...this.productMappingStats },
      regionalBreakdown: Array.from(this.regionalStats.values())
    };

    this.metrics.push(metrics);
    
    // Keep only last 7 days of metrics
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    this.metrics = this.metrics.filter(m => new Date(m.timestamp).getTime() > sevenDaysAgo);

    console.log(`📈 Generated hourly metrics: ${metrics.totalIngested} total observations, ${metrics.averageQualityScore.toFixed(1)} avg quality`);
  }

  /**
   * Perform system health check
   */
  performHealthCheck(): void {
    // Check ingestion rate
    const oneHourAgo = Date.now() - 60 * 60 * 1000;
    const recentMetrics = this.metrics.filter(m => new Date(m.timestamp).getTime() > oneHourAgo);
    const currentIngestionRate = recentMetrics.reduce((sum, m) => sum + m.totalIngested, 0);

    // Check for concerning patterns
    if (currentIngestionRate === 0 && this.metrics.length > 0) {
      this.createAlert('critical', 'ingestion_rate', 'No data ingested in the last hour');
    } else if (currentIngestionRate < 10) {
      this.createAlert('warning', 'ingestion_rate', `Low ingestion rate: ${currentIngestionRate} observations/hour`);
    }

    // Check quality decline
    if (recentMetrics.length > 0) {
      const recentQuality = recentMetrics[recentMetrics.length - 1].averageQualityScore;
      if (recentQuality < 70) {
        this.createAlert('warning', 'quality_decline', `Quality score declined to ${recentQuality.toFixed(1)}`);
      }
    }

    // Clean up old alerts
    const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
    this.healthAlerts = this.healthAlerts.filter(a => new Date(a.timestamp).getTime() > oneDayAgo);
  }

  /**
   * Create a health alert
   */
  private createAlert(severity: 'info' | 'warning' | 'critical', type: HealthAlert['type'], message: string): void {
    // Don't create duplicate alerts
    const existingAlert = this.healthAlerts.find(a => a.type === type && a.message === message && !a.resolved);
    if (existingAlert) return;

    const alert: HealthAlert = {
      severity,
      type,
      message,
      timestamp: new Date().toISOString(),
      resolved: false
    };

    this.healthAlerts.push(alert);
    console.log(`🚨 Health alert (${severity}): ${message}`);
  }

  /**
   * Get current health status
   */
  getHealthStatus(): HealthStatus {
    const uptime = Math.floor((Date.now() - this.startTime) / 1000);
    const activeAlerts = this.healthAlerts.filter(a => !a.resolved);
    
    let status: 'healthy' | 'warning' | 'critical' = 'healthy';
    if (activeAlerts.some(a => a.severity === 'critical')) {
      status = 'critical';
    } else if (activeAlerts.some(a => a.severity === 'warning')) {
      status = 'warning';
    }

    const oneHourAgo = Date.now() - 60 * 60 * 1000;
    const recentMetrics = this.metrics.filter(m => new Date(m.timestamp).getTime() > oneHourAgo);
    const currentIngestionRate = recentMetrics.reduce((sum, m) => sum + m.totalIngested, 0);

    return {
      status,
      uptime,
      lastIngestion: this.metrics.length > 0 ? this.metrics[this.metrics.length - 1].timestamp : new Date().toISOString(),
      currentIngestionRate,
      systemLoad: {
        cpu: Math.random() * 30 + 10, // Simulated
        memory: Math.random() * 40 + 30, // Simulated
        storage: Math.random() * 20 + 10 // Simulated
      },
      alerts: activeAlerts
    };
  }

  /**
   * Get metrics for the dashboard
   */
  getMetrics(hoursBack: number = 24): IngestionMetrics[] {
    const cutoffTime = Date.now() - hoursBack * 60 * 60 * 1000;
    return this.metrics.filter(m => new Date(m.timestamp).getTime() > cutoffTime);
  }

  /**
   * Get recent errors
   */
  getRecentErrors(hoursBack: number = 24): IngestionError[] {
    const cutoffTime = Date.now() - hoursBack * 60 * 60 * 1000;
    return this.errors.filter(e => new Date(e.timestamp).getTime() > cutoffTime);
  }

  /**
   * Get product mapping statistics
   */
  getProductMappingStats(): ProductMappingStats {
    return { ...this.productMappingStats };
  }

  /**
   * Get regional breakdown
   */
  getRegionalStats(): RegionalIngestionStats[] {
    return Array.from(this.regionalStats.values());
  }

  /**
   * Resolve an alert
   */
  resolveAlert(alertTimestamp: string): boolean {
    const alert = this.healthAlerts.find(a => a.timestamp === alertTimestamp);
    if (alert) {
      alert.resolved = true;
      return true;
    }
    return false;
  }
}

export const ingestionMonitoringService = IngestionMonitoringService.getInstance();