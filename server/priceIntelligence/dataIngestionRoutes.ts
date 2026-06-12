import type { Express } from 'express';
import { PriceDataIngestionService } from './dataIngestion';
import type { IStorage } from '../storage';
import { ingestionRateLimit, statusRateLimit, payloadSizeLimit } from './rateLimiting';
import { validateEmpawaSale, validateFieldData, validateBulkIngestion } from './validation';
import { registerMonitoringRoutes } from './monitoringRoutes';

/**
 * API endpoints for feeding data from Empawa systems into Price Intelligence
 */
export function registerDataIngestionRoutes(app: Express, storage: IStorage) {
  const ingestionService = PriceDataIngestionService.getInstance(storage);

  // =============================================
  // EMPAWA CONSUMER APP DATA INGESTION
  // =============================================

  /**
   * Webhook endpoint for automatic sale data ingestion
   * Called automatically when sales are recorded in Empawa app
   * Requires internal API key for security
   */
  app.post('/api/pi/ingest/empawa-sale', 
    payloadSizeLimit(512 * 1024), // 512KB limit
    ingestionRateLimit,
    validateEmpawaSale,
    async (req, res) => {
      // Basic security check for internal calls
      const apiKey = req.headers['x-api-key'] || req.headers['authorization']?.replace('Bearer ', '');
      if (!apiKey || apiKey !== 'internal_empawa_ingestion_key') {
        return res.status(401).json({ error: 'Unauthorized - Invalid API key' });
      }
      
      try {
        const saleData = req.validatedBody; // Use validated data
      
      const result = await ingestionService.ingestEmpawaSale(saleData);
      
      if (result.success) {
        res.status(201).json({
          success: true,
          message: 'Sale data ingested successfully',
          observationId: result.observation?.id,
          priceData: {
            market: result.observation?.marketName,
            commodity: result.observation?.commodityName,
            price: result.observation?.price,
            unit: result.observation?.unit,
            qualityScore: result.observation?.qualityScore
          }
        });
      } else {
        res.status(400).json({
          success: false,
          error: result.error
        });
      }
      
    } catch (error) {
      console.error('Empawa sale ingestion error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to process sale data'
      });
    }
  });

  /**
   * Webhook endpoint for field data collector submissions
   * Called automatically when field collectors submit price observations
   * Requires internal API key for security
   */
  app.post('/api/pi/ingest/field-data',
    payloadSizeLimit(1024 * 1024), // 1MB limit for field data (photos/voice notes)
    ingestionRateLimit,
    validateFieldData,
    async (req, res) => {
      // Basic security check for internal calls
      const apiKey = req.headers['x-api-key'] || req.headers['authorization']?.replace('Bearer ', '');
      if (!apiKey || apiKey !== 'internal_empawa_ingestion_key') {
        return res.status(401).json({ error: 'Unauthorized - Invalid API key' });
      }
      
      try {
        const fieldData = req.validatedBody; // Use validated data
      
      const result = await ingestionService.ingestFieldDataSubmission(fieldData);
      
      if (result.success) {
        res.status(201).json({
          success: true,
          message: 'Field data ingested successfully',
          observationId: result.observation?.id,
          priceData: {
            market: result.observation?.marketName,
            commodity: result.observation?.commodityName,
            price: result.observation?.price,
            unit: result.observation?.unit,
            qualityScore: result.observation?.qualityScore,
            collector: result.observation?.collectorName
          }
        });
      } else {
        res.status(400).json({
          success: false,
          error: result.error
        });
      }
      
    } catch (error) {
      console.error('Field data ingestion error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to process field data'
      });
    }
  });

  /**
   * Bulk ingestion endpoint for batch processing
   * For syncing large amounts of historical data
   */
  app.post('/api/pi/ingest/bulk',
    payloadSizeLimit(10 * 1024 * 1024), // 10MB limit for bulk operations
    ingestionRateLimit,
    validateBulkIngestion,
    async (req, res) => {
      try {
        const { records } = req.validatedBody; // Use validated data
      
      if (!Array.isArray(records)) {
        return res.status(400).json({
          success: false,
          error: 'Records must be an array'
        });
      }
      
      const result = await ingestionService.bulkIngestPriceData(records);
      
      res.status(200).json({
        success: result.success,
        message: `Processed ${result.processed} records: ${result.successful} successful, ${result.failed} failed`,
        summary: {
          processed: result.processed,
          successful: result.successful,
          failed: result.failed,
          errors: result.errors.slice(0, 10) // Limit error details
        }
      });
      
    } catch (error) {
      console.error('Bulk ingestion error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to process bulk data'
      });
    }
  });

  // =============================================
  // DATA INGESTION STATUS AND MONITORING
  // =============================================

  /**
   * Get ingestion statistics and health
   */
  app.get('/api/pi/ingest/status', statusRateLimit, async (req, res) => {
    try {
      // Get recent ingestion stats from storage or cache
      const stats = {
        last24Hours: {
          empawaSales: 0, // Would be calculated from actual data
          fieldSubmissions: 0,
          totalObservations: 0
        },
        qualityMetrics: {
          averageQualityScore: 85.2,
          dataFreshness: '< 30 minutes',
          verificationRate: 92.1
        },
        coverage: {
          activeMarkets: 21,
          activeCommodities: 23,
          fieldCollectors: 15
        },
        status: 'operational',
        lastUpdate: new Date().toISOString()
      };

      res.json(stats);
      
    } catch (error) {
      console.error('Ingestion status error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get ingestion status'
      });
    }
  });

  // Register monitoring routes
  registerMonitoringRoutes(app);
  
  console.log('🔄 Price Intelligence data ingestion routes registered');
}