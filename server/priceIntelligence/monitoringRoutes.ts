import type { Express } from 'express';
import { ingestionMonitoringService } from './ingestionMonitoring';
import { statusRateLimit } from './rateLimiting';

/**
 * API routes for data ingestion monitoring and health
 */
export function registerMonitoringRoutes(app: Express): void {
  
  /**
   * Get current system health status
   */
  app.get('/api/pi/monitoring/health', statusRateLimit, async (req, res) => {
    try {
      const healthStatus = ingestionMonitoringService.getHealthStatus();
      res.json(healthStatus);
    } catch (error) {
      console.error('Error getting health status:', error);
      res.status(500).json({
        error: 'Failed to get health status',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  /**
   * Get ingestion metrics over time
   */
  app.get('/api/pi/monitoring/metrics', statusRateLimit, async (req, res) => {
    try {
      const hoursBack = parseInt(req.query.hours as string) || 24;
      const metrics = ingestionMonitoringService.getMetrics(hoursBack);
      res.json(metrics);
    } catch (error) {
      console.error('Error getting metrics:', error);
      res.status(500).json({
        error: 'Failed to get metrics',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  /**
   * Get recent ingestion errors
   */
  app.get('/api/pi/monitoring/errors', statusRateLimit, async (req, res) => {
    try {
      const hoursBack = parseInt(req.query.hours as string) || 24;
      const errors = ingestionMonitoringService.getRecentErrors(hoursBack);
      res.json(errors);
    } catch (error) {
      console.error('Error getting errors:', error);
      res.status(500).json({
        error: 'Failed to get errors',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  /**
   * Get product mapping statistics
   */
  app.get('/api/pi/monitoring/product-mappings', statusRateLimit, async (req, res) => {
    try {
      const productStats = ingestionMonitoringService.getProductMappingStats();
      res.json(productStats);
    } catch (error) {
      console.error('Error getting product mapping stats:', error);
      res.status(500).json({
        error: 'Failed to get product mapping statistics',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  /**
   * Get regional breakdown statistics
   */
  app.get('/api/pi/monitoring/regional', statusRateLimit, async (req, res) => {
    try {
      const regionalStats = ingestionMonitoringService.getRegionalStats();
      res.json(regionalStats);
    } catch (error) {
      console.error('Error getting regional stats:', error);
      res.status(500).json({
        error: 'Failed to get regional statistics',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  /**
   * Resolve a health alert
   */
  app.post('/api/pi/monitoring/alerts/:timestamp/resolve', statusRateLimit, async (req, res) => {
    try {
      const { timestamp } = req.params;
      const resolved = ingestionMonitoringService.resolveAlert(timestamp);
      
      if (resolved) {
        res.json({ success: true, message: 'Alert resolved successfully' });
      } else {
        res.status(404).json({ success: false, message: 'Alert not found' });
      }
    } catch (error) {
      console.error('Error resolving alert:', error);
      res.status(500).json({
        error: 'Failed to resolve alert',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  /**
   * Get monitoring summary for API status page
   */
  app.get('/api/pi/monitoring/summary', statusRateLimit, async (req, res) => {
    try {
      const healthStatus = ingestionMonitoringService.getHealthStatus();
      const recentMetrics = ingestionMonitoringService.getMetrics(1); // Last hour
      const productStats = ingestionMonitoringService.getProductMappingStats();
      
      const summary = {
        status: healthStatus.status,
        uptime: healthStatus.uptime,
        ingestionRate: healthStatus.currentIngestionRate,
        qualityScore: recentMetrics.length > 0 ? recentMetrics[recentMetrics.length - 1].averageQualityScore : 0,
        successRate: recentMetrics.length > 0 ? recentMetrics[recentMetrics.length - 1].successRate : 100,
        totalMappings: productStats.totalMappingAttempts,
        mappingSuccessRate: productStats.totalMappingAttempts > 0 ? (productStats.successfulMappings / productStats.totalMappingAttempts) * 100 : 0,
        activeAlerts: healthStatus.alerts.length,
        lastUpdate: new Date().toISOString()
      };

      res.json(summary);
    } catch (error) {
      console.error('Error getting monitoring summary:', error);
      res.status(500).json({
        error: 'Failed to get monitoring summary',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  console.log('📊 Price Intelligence monitoring routes registered');
}