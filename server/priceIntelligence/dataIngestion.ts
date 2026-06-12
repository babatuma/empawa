import type { IStorage } from '../storage';
import { GhanaPriceIntelligenceAuthority, PriceObservation } from './dataInfrastructure';
import { productTaxonomyMapper } from './productTaxonomy';
import { ingestionMonitoringService } from './ingestionMonitoring';
import { z } from 'zod';

/**
 * Data Ingestion Service for Ghana Price Intelligence API
 * 
 * Converts data from Empawa consumer app and field collectors 
 * into authoritative price observations for the API
 */

// Validation schemas for incoming data
const empawaSaleSchema = z.object({
  sellerId: z.number(),
  buyerId: z.number().optional(),
  productSlug: z.string(),
  productName: z.string(),
  priceMinor: z.number(), // Price in cedis minor (pesewas)
  quantity: z.number(),
  unit: z.string(),
  location: z.string(),
  marketName: z.string().optional(),
  saleType: z.enum(['cash', 'credit']),
  timestamp: z.string().optional(),
  gpsCoordinates: z.object({
    lat: z.number(),
    lng: z.number()
  }).optional()
});

const fieldDataSchema = z.object({
  collectorId: z.string(),
  productSlug: z.string(),
  productName: z.string(),
  pricePerKg: z.number(),
  marketName: z.string(),
  city: z.string(),
  region: z.string(),
  qualityGrade: z.string(),
  availabilityStatus: z.string(),
  marketConditions: z.string(),
  observationNotes: z.string().optional(),
  timestamp: z.string().optional(),
  gpsCoordinates: z.object({
    lat: z.number(),
    lng: z.number()
  }).optional()
});

export class PriceDataIngestionService {
  private static instance: PriceDataIngestionService | null = null;
  private priceAuthority: GhanaPriceIntelligenceAuthority;

  private constructor(private storage: IStorage) {
    this.priceAuthority = GhanaPriceIntelligenceAuthority.getInstance(storage);
  }

  public static getInstance(storage: IStorage): PriceDataIngestionService {
    if (!PriceDataIngestionService.instance) {
      PriceDataIngestionService.instance = new PriceDataIngestionService(storage);
    }
    return PriceDataIngestionService.instance;
  }

  /**
   * Process sale record from Empawa consumer app
   * Convert transaction data into price observation
   */
  async ingestEmpawaSale(saleData: any): Promise<{ success: boolean; observation?: PriceObservation; error?: string }> {
    try {
      const validatedSale = empawaSaleSchema.parse(saleData);
      
      // Enhanced product mapping with taxonomy system
      const productMapping = productTaxonomyMapper.mapProduct(validatedSale.productName);
      let mappedProductSlug = validatedSale.productSlug;
      let standardProductName = validatedSale.productName;
      let standardUnit = validatedSale.unit || 'per kg';
      let standardPrice = validatedSale.priceMinor / 100; // Convert pesewas to cedis
      
      if (productMapping && productMapping.confidence > 0.7) {
        mappedProductSlug = productMapping.productSlug;
        standardProductName = productMapping.standardName;
        
        // Convert to standard units if possible
        const unitConversion = productTaxonomyMapper.convertToStandardUnit(
          mappedProductSlug, 
          validatedSale.quantity, 
          validatedSale.unit
        );
        
        if (unitConversion.conversionUsed) {
          standardUnit = `per ${unitConversion.standardUnit}`;
          // Adjust price per standard unit
          standardPrice = (validatedSale.priceMinor / 100) / validatedSale.quantity * unitConversion.standardQuantity;
        }
        
        console.log(`🔄 Product mapped: "${validatedSale.productName}" → "${standardProductName}" (confidence: ${productMapping.confidence.toFixed(2)})`);
      }
      
      // Convert sale to price observation
      const observation: PriceObservation = {
        id: `empawa_sale_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        marketId: this.normalizeMarketId(validatedSale.location),
        marketName: validatedSale.marketName || this.getMarketNameFromLocation(validatedSale.location),
        region: this.getRegionFromLocation(validatedSale.location),
        commodityId: this.normalizeCommodityId(mappedProductSlug),
        commodityName: standardProductName,
        price: standardPrice,
        unit: standardUnit,
        qualityGrade: 'standard', // Default for consumer transactions
        observedAt: validatedSale.timestamp ? new Date(validatedSale.timestamp) : new Date(),
        collectorName: 'Empawa Consumer Network',
        collectorId: `empawa_seller_${validatedSale.sellerId}`,
        qualityScore: this.calculateSaleQualityScore(validatedSale, productMapping),
        verificationMethod: 'receipt_verification',
        gpsCoordinates: validatedSale.gpsCoordinates || this.getDefaultCoordinates(validatedSale.location),
        marketConditions: 'normal',
        reliability: 'medium',
        sourceType: 'verified_secondary'
      };

      const startTime = Date.now();
      
      // Ingest into Price Intelligence Authority
      await this.priceAuthority.ingestPriceObservation(observation);
      
      const processingTime = Date.now() - startTime;
      
      // Record ingestion metrics
      ingestionMonitoringService.recordIngestion('empawa_sale', observation, processingTime, productMapping);
      
      console.log(`💳 Ingested Empawa sale: ${observation.commodityName} at ${observation.marketName}`);
      
      return { success: true, observation };
      
    } catch (error) {
      console.error('Failed to ingest Empawa sale:', error);
      
      // Record error metrics
      ingestionMonitoringService.recordError(
        'empawa_sale', 
        'processing', 
        error instanceof Error ? error.message : 'Unknown error',
        saleData
      );
      
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  /**
   * Process field data submission from collectors
   * Convert field observation into authoritative price data
   */
  async ingestFieldDataSubmission(fieldData: any): Promise<{ success: boolean; observation?: PriceObservation; error?: string }> {
    try {
      const validatedData = fieldDataSchema.parse(fieldData);
      
      // Enhanced product mapping with taxonomy system
      const productMapping = productTaxonomyMapper.mapProduct(validatedData.productName);
      let mappedProductSlug = validatedData.productSlug;
      let standardProductName = validatedData.productName;
      
      if (productMapping && productMapping.confidence > 0.8) { // Higher confidence threshold for field data
        mappedProductSlug = productMapping.productSlug;
        standardProductName = productMapping.standardName;
        
        console.log(`🔄 Field product mapped: "${validatedData.productName}" → "${standardProductName}" (confidence: ${productMapping.confidence.toFixed(2)})`);
      }
      
      // Get collector information for quality scoring
      const collector = await this.storage.getFieldDataCollector?.(validatedData.collectorId);
      
      const observation: PriceObservation = {
        id: `field_data_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        marketId: this.normalizeMarketId(validatedData.marketName),
        marketName: validatedData.marketName,
        region: validatedData.region,
        commodityId: this.normalizeCommodityId(mappedProductSlug),
        commodityName: standardProductName,
        price: validatedData.pricePerKg,
        unit: 'per kg',
        qualityGrade: validatedData.qualityGrade,
        observedAt: validatedData.timestamp ? new Date(validatedData.timestamp) : new Date(),
        collectorName: collector?.collectorId || 'Field Data Collector',
        collectorId: validatedData.collectorId,
        qualityScore: this.calculateFieldDataQualityScore(validatedData, collector, productMapping),
        verificationMethod: 'field_observation',
        gpsCoordinates: validatedData.gpsCoordinates || this.getDefaultCoordinates(validatedData.city),
        weatherConditions: this.getWeatherConditions(validatedData.region),
        marketConditions: this.normalizeMarketConditions(validatedData.marketConditions),
        reliability: 'high', // Field data is highest reliability
        sourceType: 'primary'
      };

      const startTime = Date.now();
      
      // Ingest into Price Intelligence Authority
      await this.priceAuthority.ingestPriceObservation(observation);
      
      const processingTime = Date.now() - startTime;
      
      // Record ingestion metrics
      ingestionMonitoringService.recordIngestion('field_data', observation, processingTime, productMapping);
      
      console.log(`🏪 Ingested field data: ${observation.commodityName} at ${observation.marketName}`);
      
      return { success: true, observation };
      
    } catch (error) {
      console.error('Failed to ingest field data:', error);
      
      // Record error metrics
      ingestionMonitoringService.recordError(
        'field_data', 
        'processing', 
        error instanceof Error ? error.message : 'Unknown error',
        fieldData
      );
      
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  /**
   * Bulk ingest price data from multiple sources
   */
  async bulkIngestPriceData(records: Array<{ source: 'empawa_sale' | 'field_data', data: any }>): Promise<{
    success: boolean;
    processed: number;
    successful: number;
    failed: number;
    errors: string[];
  }> {
    const results = {
      success: true,
      processed: records.length,
      successful: 0,
      failed: 0,
      errors: [] as string[]
    };

    for (const record of records) {
      try {
        let result;
        
        if (record.source === 'empawa_sale') {
          result = await this.ingestEmpawaSale(record.data);
        } else if (record.source === 'field_data') {
          result = await this.ingestFieldDataSubmission(record.data);
        } else {
          throw new Error(`Unknown source type: ${record.source}`);
        }

        if (result.success) {
          results.successful++;
        } else {
          results.failed++;
          if (result.error) results.errors.push(result.error);
        }
        
      } catch (error) {
        results.failed++;
        results.errors.push(error instanceof Error ? error.message : 'Unknown error');
      }
    }

    results.success = results.failed === 0;
    
    console.log(`📊 Bulk ingestion completed: ${results.successful}/${results.processed} successful`);
    
    return results;
  }

  // Helper methods for data transformation and quality scoring

  private calculateSaleQualityScore(saleData: any, productMapping?: any): number {
    let score = 60; // Base score for sale records
    
    // GPS coordinates add reliability
    if (saleData.gpsCoordinates) score += 10;
    
    // Cash sales are more reliable than credit
    if (saleData.saleType === 'cash') score += 15;
    
    // Recent transactions are more valuable
    if (saleData.timestamp) {
      const hoursSinceTransaction = (Date.now() - new Date(saleData.timestamp).getTime()) / (1000 * 60 * 60);
      if (hoursSinceTransaction < 24) score += 10;
    }
    
    // Product mapping confidence affects quality
    if (productMapping && productMapping.confidence) {
      score += Math.round(productMapping.confidence * 10); // Up to 10 points for good mapping
    }
    
    return Math.min(score, 100);
  }

  private calculateFieldDataQualityScore(fieldData: any, collector: any, productMapping?: any): number {
    let score = 80; // Base score for field observations (higher than sales)
    
    // Collector performance history
    if (collector?.verificationScore) {
      score += Math.min(collector.verificationScore / 5, 15); // Up to 15 points from collector reputation
    }
    
    // GPS coordinates add precision
    if (fieldData.gpsCoordinates) score += 5;
    
    // Detailed notes indicate thorough observation
    if (fieldData.observationNotes && fieldData.observationNotes.length > 20) score += 5;
    
    // Product mapping confidence affects quality
    if (productMapping && productMapping.confidence) {
      score += Math.round(productMapping.confidence * 5); // Up to 5 points for good mapping
    }
    
    return Math.min(score, 100);
  }

  private normalizeMarketId(marketName: string): string {
    return marketName.toLowerCase()
      .replace(/\s+/g, '_')
      .replace(/[^a-z0-9_]/g, '');
  }

  private normalizeCommodityId(productSlug: string): string {
    return productSlug.toLowerCase().replace(/-/g, '_');
  }

  private getMarketNameFromLocation(location: string): string {
    const marketMappings: Record<string, string> = {
      'accra': 'Makola Market',
      'kumasi': 'Kejetia Market', 
      'tamale': 'Tamale Central Market',
      'cape_coast': 'Cape Coast Market',
      'tema': 'Tema Community 1 Market'
    };
    
    return marketMappings[location.toLowerCase()] || `${location} Market`;
  }

  private getRegionFromLocation(location: string): string {
    const regionMappings: Record<string, string> = {
      'accra': 'Greater Accra',
      'tema': 'Greater Accra',
      'kumasi': 'Ashanti',
      'tamale': 'Northern',
      'cape_coast': 'Central',
      'takoradi': 'Western',
      'ho': 'Volta',
      'koforidua': 'Eastern',
      'sunyani': 'Brong Ahafo',
      'bolgatanga': 'Upper East',
      'wa': 'Upper West'
    };
    
    return regionMappings[location.toLowerCase()] || 'Greater Accra';
  }

  private getDefaultCoordinates(location: string): { lat: number; lng: number } {
    const coordinateMappings: Record<string, { lat: number; lng: number }> = {
      'accra': { lat: 5.6037, lng: -0.1870 },
      'kumasi': { lat: 6.6885, lng: -1.6244 },
      'tamale': { lat: 9.4034, lng: -0.8424 },
      'cape_coast': { lat: 5.1053, lng: -1.2466 },
      'tema': { lat: 5.6698, lng: -0.0165 }
    };
    
    return coordinateMappings[location.toLowerCase()] || { lat: 5.6037, lng: -0.1870 }; // Default to Accra
  }

  private normalizeMarketConditions(conditions: string): 'normal' | 'high_activity' | 'low_activity' | 'closed' {
    const normalized = conditions.toLowerCase();
    
    if (normalized.includes('busy') || normalized.includes('crowded')) return 'high_activity';
    if (normalized.includes('quiet') || normalized.includes('slow')) return 'low_activity';
    if (normalized.includes('closed')) return 'closed';
    
    return 'normal';
  }

  private getWeatherConditions(region: string): string {
    // Simple weather simulation based on region and season
    const conditions = ['sunny', 'partly_cloudy', 'cloudy', 'light_rain'];
    return conditions[Math.floor(Math.random() * conditions.length)];
  }
}