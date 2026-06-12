/**
 * FATIMA AI PUBLISHING SERVICE
 * 
 * Comprehensive dataset approval workflow, version control, and publication pipeline
 * for Ghana's AI-powered market intelligence system.
 * 
 * Key Features:
 * - Dataset approval workflow with multi-stage review
 * - Version control for dataset iterations
 * - Publication pipeline with access control
 * - Content lifecycle management
 * - Quality assurance integration
 */

import { storage } from '../storage';
import { 
  type SelectFatimaDataset, 
  type InsertFatimaDataset,
  type SelectFatimaPublication,
  type InsertFatimaPublication,
  type SelectFatimaApiEndpoint,
  type InsertFatimaApiEndpoint 
} from '@shared/schema';

export interface DatasetValidationResult {
  isValid: boolean;
  qualityScore: number; // 0-100
  validationErrors: Array<{
    field: string;
    error: string;
    severity: 'error' | 'warning' | 'info';
  }>;
  dataQuality: 'high' | 'medium' | 'low' | 'unverified';
  recommendations: string[];
}

export interface PublicationPreview {
  title: string;
  summary: string;
  estimatedSize: number;
  apiEndpoints: string[];
  webPageUrl: string;
  mobileFriendly: boolean;
}

export interface VersionComparison {
  additions: number;
  deletions: number;
  modifications: number;
  qualityChange: number;
  significantChanges: string[];
  backwardsCompatible: boolean;
}

/**
 * Main Fatima AI Publishing Service
 * Handles the complete dataset-to-publication lifecycle
 */
export class FatimaPublishingService {
  private static instance: FatimaPublishingService;

  public static getInstance(): FatimaPublishingService {
    if (!FatimaPublishingService.instance) {
      FatimaPublishingService.instance = new FatimaPublishingService();
    }
    return FatimaPublishingService.instance;
  }

  // ==================================================================================
  // DATASET MANAGEMENT AND APPROVAL WORKFLOW
  // ==================================================================================

  /**
   * Submit a new dataset for review
   */
  async submitDataset(params: {
    name: string;
    description: string;
    datasetType: string;
    dataPayload: any;
    metadata: any;
    generatedBy: string;
    sourceDataPoints: number;
    geographicScope: string;
    timeRange: string;
  }): Promise<{ dataset: SelectFatimaDataset; validation: DatasetValidationResult }> {
    console.log(`📊 Submitting dataset for review: ${params.name}`);

    // Validate the dataset first
    const validation = await this.validateDataset(params.dataPayload, params.datasetType);

    const dataset: InsertFatimaDataset = {
      name: params.name,
      description: params.description,
      datasetType: params.datasetType as any,
      status: 'pending_review',
      qualityScore: validation.qualityScore,
      dataQuality: validation.dataQuality as any,
      dataPayload: params.dataPayload,
      metadata: params.metadata,
      validationResults: {
        ...validation,
        validatedAt: new Date().toISOString(),
        validatedBy: 'fatima_validation_engine'
      },
      generatedBy: params.generatedBy,
      sourceDataPoints: params.sourceDataPoints,
      geographicScope: params.geographicScope,
      timeRange: params.timeRange,
      version: '1.0.0'
    };

    const createdDataset = await storage.createFatimaDataset(dataset);

    console.log(`✅ Dataset submitted successfully: ID ${createdDataset.id}, Quality Score: ${validation.qualityScore}`);

    return { dataset: createdDataset, validation };
  }

  /**
   * Review a dataset (first approval stage)
   */
  async reviewDataset(params: {
    datasetId: number;
    reviewedBy: number;
    reviewNotes: string;
    status: 'approved' | 'rejected';
    qualityOverride?: number;
  }): Promise<SelectFatimaDataset | undefined> {
    console.log(`🔍 Reviewing dataset ${params.datasetId} by user ${params.reviewedBy}`);

    const dataset = await storage.getFatimaDataset(params.datasetId);
    if (!dataset) {
      throw new Error(`Dataset ${params.datasetId} not found`);
    }

    if (dataset.status !== 'pending_review') {
      throw new Error(`Dataset ${params.datasetId} is not in pending_review status`);
    }

    const updates: Partial<InsertFatimaDataset> = {
      status: params.status === 'approved' ? 'approved' : 'rejected',
      reviewedBy: params.reviewedBy,
      reviewNotes: params.reviewNotes
    };

    if (params.qualityOverride !== undefined) {
      updates.qualityScore = params.qualityOverride;
    }

    const updatedDataset = await storage.updateFatimaDataset(params.datasetId, updates);

    console.log(`✅ Dataset ${params.datasetId} ${params.status} by reviewer`);

    return updatedDataset;
  }

  /**
   * Simple dataset approval workflow - marks dataset as approved
   */
  async approveDataset(datasetId: string): Promise<SelectFatimaDataset | undefined> {
    console.log(`✅ Approving dataset ${datasetId}`);

    const numericId = parseInt(datasetId);
    if (isNaN(numericId)) {
      throw new Error(`Invalid dataset ID: ${datasetId}`);
    }

    const dataset = await storage.getFatimaDataset(numericId);
    if (!dataset) {
      throw new Error(`Dataset ${datasetId} not found`);
    }

    if (dataset.status !== 'pending_review') {
      throw new Error(`Dataset ${datasetId} is not in pending_review status`);
    }

    const updatedDataset = await storage.updateFatimaDataset(numericId, {
      status: 'approved'
    });

    console.log(`✅ Dataset ${datasetId} has been approved`);
    return updatedDataset;
  }

  /**
   * Final approval for publication (second approval stage)
   */
  async approveDatasetForPublication(params: {
    datasetId: number;
    approvedBy: number;
    approvalNotes: string;
    publishImmediately?: boolean;
  }): Promise<{ dataset: SelectFatimaDataset; publication?: SelectFatimaPublication }> {
    console.log(`✅ Final approval for dataset ${params.datasetId} by user ${params.approvedBy}`);

    const dataset = await storage.getFatimaDataset(params.datasetId);
    if (!dataset) {
      throw new Error(`Dataset ${params.datasetId} not found`);
    }

    if (dataset.status !== 'approved') {
      throw new Error(`Dataset ${params.datasetId} must be reviewed and approved first`);
    }

    // Update dataset status to published
    const updatedDataset = await storage.updateFatimaDataset(params.datasetId, {
      status: 'published',
      approvedBy: params.approvedBy,
      approvalNotes: params.approvalNotes,
      publishedAt: new Date()
    });

    if (!updatedDataset) {
      throw new Error(`Failed to update dataset ${params.datasetId}`);
    }

    let publication: SelectFatimaPublication | undefined;

    // Create publication if requested
    if (params.publishImmediately) {
      publication = await this.createPublication({
        datasetId: params.datasetId,
        publishedBy: params.approvedBy,
        autoGenerateContent: true
      });
    }

    console.log(`🚀 Dataset ${params.datasetId} approved for publication`);

    return { dataset: updatedDataset, publication };
  }

  /**
   * Create a new version of an existing dataset
   */
  async createDatasetVersion(params: {
    parentDatasetId: number;
    newVersion: string;
    dataPayload: any;
    metadata: any;
    versionNotes: string;
    updatedBy: number;
  }): Promise<{ dataset: SelectFatimaDataset; comparison: VersionComparison }> {
    console.log(`📝 Creating new version ${params.newVersion} for dataset ${params.parentDatasetId}`);

    const parentDataset = await storage.getFatimaDataset(params.parentDatasetId);
    if (!parentDataset) {
      throw new Error(`Parent dataset ${params.parentDatasetId} not found`);
    }

    // Compare with parent version
    const comparison = await this.compareDatasetVersions(parentDataset.dataPayload, params.dataPayload);

    // Validate new version
    const validation = await this.validateDataset(params.dataPayload, parentDataset.datasetType);

    const newDataset: InsertFatimaDataset = {
      name: `${parentDataset.name} v${params.newVersion}`,
      description: parentDataset.description,
      datasetType: parentDataset.datasetType,
      status: 'pending_review',
      qualityScore: validation.qualityScore,
      dataQuality: validation.dataQuality as any,
      dataPayload: params.dataPayload,
      metadata: {
        ...params.metadata,
        versionNotes: params.versionNotes,
        versionComparison: comparison
      },
      validationResults: validation,
      generatedBy: parentDataset.generatedBy,
      sourceDataPoints: this.countDataPoints(params.dataPayload),
      geographicScope: parentDataset.geographicScope,
      timeRange: parentDataset.timeRange,
      version: params.newVersion,
      parentDatasetId: params.parentDatasetId
    };

    const createdDataset = await storage.createFatimaDataset(newDataset);

    console.log(`✅ Created dataset version ${params.newVersion}: ID ${createdDataset.id}`);

    return { dataset: createdDataset, comparison };
  }

  // ==================================================================================
  // PUBLICATION MANAGEMENT
  // ==================================================================================

  /**
   * Create a publication from an approved dataset
   */
  async createPublication(params: {
    datasetId: number;
    publishedBy: number;
    autoGenerateContent?: boolean;
    customTitle?: string;
    customSummary?: string;
    accessLevel?: string;
    contentType?: string;
  }): Promise<SelectFatimaPublication> {
    console.log(`📖 Creating publication for dataset ${params.datasetId}`);

    const dataset = await storage.getFatimaDataset(params.datasetId);
    if (!dataset) {
      throw new Error(`Dataset ${params.datasetId} not found`);
    }

    if (dataset.status !== 'published') {
      throw new Error(`Dataset ${params.datasetId} must be published first`);
    }

    let publicationContent = dataset.dataPayload;
    let apiEndpoints: string[] = [];

    // Auto-generate publication content if requested
    if (params.autoGenerateContent) {
      const generatedContent = await this.generatePublicationContent(dataset);
      publicationContent = generatedContent.content;
      apiEndpoints = generatedContent.apiEndpoints;
    }

    const publication: InsertFatimaPublication = {
      datasetId: params.datasetId,
      title: params.customTitle || `${dataset.name} - Market Intelligence`,
      summary: params.customSummary || this.generateSummary(dataset),
      contentType: (params.contentType as any) || 'api_response',
      status: 'draft',
      accessLevel: (params.accessLevel as any) || 'public',
      publishedContent: publicationContent as any,
      apiEndpoints: apiEndpoints as any,
      webPageUrl: `/intelligence/${dataset.datasetType}/${dataset.id}`,
      publicFormat: {
        displayFormat: 'cards',
        chartTypes: ['line', 'bar', 'map'],
        exportFormats: ['json', 'csv', 'pdf']
      },
      mobileFriendly: true,
      embedOptions: {
        allowEmbed: true,
        embedWidth: '100%',
        embedHeight: '400px'
      },
      publishedBy: params.publishedBy,
      tags: this.generateTags(dataset),
      categories: [dataset.datasetType, dataset.geographicScope || 'unknown']
    };

    const createdPublication = await storage.createFatimaPublication(publication);

    // Create API endpoints if auto-generated
    if (apiEndpoints.length > 0) {
      await this.createApiEndpoints(createdPublication.id, apiEndpoints);
    }

    console.log(`✅ Publication created: ID ${createdPublication.id}`);

    return createdPublication;
  }

  /**
   * Publish a publication (make it live) - simplified for admin workflow
   */
  async publishPublication(publicationId: string): Promise<SelectFatimaPublication | undefined> {
    console.log(`🚀 Publishing publication ${publicationId}`);

    const numericId = parseInt(publicationId);
    if (isNaN(numericId)) {
      throw new Error(`Invalid publication ID: ${publicationId}`);
    }

    const publication = await storage.getFatimaPublication(numericId);
    if (!publication) {
      throw new Error(`Publication ${publicationId} not found`);
    }

    if (publication.status === 'published') {
      throw new Error(`Publication ${publicationId} is already published`);
    }

    const updatedPublication = await storage.updateFatimaPublication(numericId, {
      status: 'published',
      publishedAt: new Date()
    });

    console.log(`✅ Publication ${publicationId} is now live`);

    return updatedPublication;
  }

  /**
   * Advanced publish publication with full options (legacy method)
   */
  async publishPublicationAdvanced(publicationId: number, publishedBy: number): Promise<SelectFatimaPublication | undefined> {
    console.log(`🚀 Publishing publication ${publicationId} with advanced options`);

    const publication = await storage.getFatimaPublication(publicationId);
    if (!publication) {
      throw new Error(`Publication ${publicationId} not found`);
    }

    if (publication.status === 'published') {
      throw new Error(`Publication ${publicationId} is already published`);
    }

    const updatedPublication = await storage.updateFatimaPublication(publicationId, {
      status: 'published',
      publishedAt: new Date()
    });

    console.log(`✅ Publication ${publicationId} is now live`);

    return updatedPublication;
  }

  /**
   * Generate publication preview
   */
  async generatePublicationPreview(datasetId: number): Promise<PublicationPreview> {
    const dataset = await storage.getFatimaDataset(datasetId);
    if (!dataset) {
      throw new Error(`Dataset ${datasetId} not found`);
    }

    const generatedContent = await this.generatePublicationContent(dataset);

    return {
      title: `${dataset.name} - Market Intelligence`,
      summary: this.generateSummary(dataset),
      estimatedSize: JSON.stringify(generatedContent.content).length,
      apiEndpoints: generatedContent.apiEndpoints,
      webPageUrl: `/intelligence/${dataset.datasetType}/${dataset.id}`,
      mobileFriendly: true
    };
  }

  // ==================================================================================
  // VALIDATION AND QUALITY ASSURANCE
  // ==================================================================================

  /**
   * Validate dataset content and structure
   */
  private async validateDataset(dataPayload: any, datasetType: string): Promise<DatasetValidationResult> {
    const errors: Array<{ field: string; error: string; severity: 'error' | 'warning' | 'info' }> = [];
    const recommendations: string[] = [];
    let qualityScore = 100;

    // Basic structure validation
    if (!dataPayload || typeof dataPayload !== 'object') {
      errors.push({ field: 'dataPayload', error: 'Invalid data structure', severity: 'error' });
      qualityScore -= 30;
    }

    // Type-specific validation
    switch (datasetType) {
      case 'price_intelligence':
        qualityScore = await this.validatePriceIntelligence(dataPayload, errors, recommendations);
        break;
      case 'market_analysis':
        qualityScore = await this.validateMarketAnalysis(dataPayload, errors, recommendations);
        break;
      case 'trend_forecast':
        qualityScore = await this.validateTrendForecast(dataPayload, errors, recommendations);
        break;
      default:
        qualityScore = await this.validateGenericDataset(dataPayload, errors, recommendations);
    }

    // Determine data quality level
    let dataQuality: 'high' | 'medium' | 'low' | 'unverified' = 'unverified';
    if (qualityScore >= 90) dataQuality = 'high';
    else if (qualityScore >= 70) dataQuality = 'medium';
    else if (qualityScore >= 50) dataQuality = 'low';

    return {
      isValid: errors.filter(e => e.severity === 'error').length === 0,
      qualityScore: Math.max(0, qualityScore),
      validationErrors: errors,
      dataQuality,
      recommendations
    };
  }

  /**
   * Validate price intelligence data
   */
  private async validatePriceIntelligence(data: any, errors: any[], recommendations: string[]): Promise<number> {
    let score = 100;

    // Check for required fields
    const requiredFields = ['products', 'markets', 'prices', 'timestamps'];
    for (const field of requiredFields) {
      if (!data[field]) {
        errors.push({ field, error: `Missing required field: ${field}`, severity: 'error' });
        score -= 20;
      }
    }

    // Check data completeness
    if (data.prices && data.prices.length < 10) {
      errors.push({ field: 'prices', error: 'Insufficient price data points', severity: 'warning' });
      recommendations.push('Include more price data points for better accuracy');
      score -= 10;
    }

    // Check for geographic coverage
    if (data.markets && data.markets.length < 3) {
      recommendations.push('Consider including more markets for comprehensive coverage');
      score -= 5;
    }

    return score;
  }

  /**
   * Validate market analysis data
   */
  private async validateMarketAnalysis(data: any, errors: any[], recommendations: string[]): Promise<number> {
    let score = 100;

    if (!data.analysis || !data.trends) {
      errors.push({ field: 'structure', error: 'Missing analysis or trends data', severity: 'error' });
      score -= 25;
    }

    if (data.confidence && data.confidence < 0.7) {
      errors.push({ field: 'confidence', error: 'Low confidence score', severity: 'warning' });
      score -= 15;
    }

    return score;
  }

  /**
   * Validate trend forecast data
   */
  private async validateTrendForecast(data: any, errors: any[], recommendations: string[]): Promise<number> {
    let score = 100;

    if (!data.forecasts || !Array.isArray(data.forecasts)) {
      errors.push({ field: 'forecasts', error: 'Invalid forecasts structure', severity: 'error' });
      score -= 30;
    }

    if (data.timeHorizon && data.timeHorizon < 7) {
      recommendations.push('Consider extending forecast horizon for better strategic value');
      score -= 5;
    }

    return score;
  }

  /**
   * Validate generic dataset
   */
  private async validateGenericDataset(data: any, errors: any[], recommendations: string[]): Promise<number> {
    let score = 80; // Start lower for generic datasets

    if (!data.metadata) {
      errors.push({ field: 'metadata', error: 'Missing metadata', severity: 'warning' });
      score -= 10;
    }

    return score;
  }

  // ==================================================================================
  // CONTENT GENERATION AND FORMATTING
  // ==================================================================================

  /**
   * Generate publication content from dataset
   */
  private async generatePublicationContent(dataset: SelectFatimaDataset): Promise<{
    content: any;
    apiEndpoints: string[];
  }> {
    const baseEndpoint = `/api/fatima/${dataset.datasetType}`;
    
    const apiEndpoints = [
      `${baseEndpoint}/${dataset.id}`,
      `${baseEndpoint}/${dataset.id}/summary`,
      `${baseEndpoint}/${dataset.id}/trends`,
      `${baseEndpoint}/${dataset.id}/export`
    ];

    // Format content for public consumption
    const content = {
      id: dataset.id,
      name: dataset.name,
      description: dataset.description,
      type: dataset.datasetType,
      qualityScore: dataset.qualityScore,
      geographicScope: dataset.geographicScope,
      timeRange: dataset.timeRange,
      lastUpdated: dataset.updatedAt,
      data: this.formatForPublic(dataset.dataPayload, dataset.datasetType),
      metadata: {
        sourceDataPoints: dataset.sourceDataPoints,
        generatedBy: dataset.generatedBy,
        version: dataset.version
      }
    };

    return { content, apiEndpoints };
  }

  /**
   * Format raw data for public consumption
   */
  private formatForPublic(rawData: any, datasetType: string): any {
    switch (datasetType) {
      case 'price_intelligence':
        return this.formatPriceIntelligence(rawData);
      case 'market_analysis':
        return this.formatMarketAnalysis(rawData);
      case 'trend_forecast':
        return this.formatTrendForecast(rawData);
      default:
        return rawData;
    }
  }

  private formatPriceIntelligence(data: any): any {
    return {
      summary: {
        totalProducts: data.products?.length || 0,
        totalMarkets: data.markets?.length || 0,
        averagePrice: this.calculateAveragePrice(data.prices),
        priceRange: this.calculatePriceRange(data.prices)
      },
      trends: this.extractTrends(data),
      topMarkets: this.getTopMarkets(data),
      recommendations: this.generatePriceRecommendations(data)
    };
  }

  private formatMarketAnalysis(data: any): any {
    return {
      insights: data.analysis || {},
      trends: data.trends || [],
      confidence: data.confidence || 0,
      keyFindings: data.keyFindings || [],
      recommendations: data.recommendations || []
    };
  }

  private formatTrendForecast(data: any): any {
    return {
      forecasts: data.forecasts || [],
      timeHorizon: data.timeHorizon || '30d',
      confidence: data.confidence || 0,
      methodology: data.methodology || 'AI-powered analysis',
      keyDrivers: data.keyDrivers || []
    };
  }

  // ==================================================================================
  // VERSION CONTROL AND COMPARISON
  // ==================================================================================

  /**
   * Compare two dataset versions
   */
  private async compareDatasetVersions(oldData: any, newData: any): Promise<VersionComparison> {
    // Simplified comparison logic - in production, this would be more sophisticated
    const oldStr = JSON.stringify(oldData);
    const newStr = JSON.stringify(newData);
    
    const oldKeys = Object.keys(oldData || {});
    const newKeys = Object.keys(newData || {});
    
    const additions = newKeys.filter(k => !oldKeys.includes(k)).length;
    const deletions = oldKeys.filter(k => !newKeys.includes(k)).length;
    const modifications = oldKeys.filter(k => 
      newKeys.includes(k) && JSON.stringify(oldData[k]) !== JSON.stringify(newData[k])
    ).length;

    const sizeDiff = newStr.length - oldStr.length;
    const qualityChange = Math.round((sizeDiff / oldStr.length) * 100);

    return {
      additions,
      deletions,
      modifications,
      qualityChange,
      significantChanges: modifications > 5 ? ['Major data updates'] : ['Minor adjustments'],
      backwardsCompatible: deletions === 0
    };
  }

  // ==================================================================================
  // UTILITY METHODS
  // ==================================================================================

  private generateSummary(dataset: SelectFatimaDataset): string {
    return `${dataset.description} - AI-generated market intelligence for ${dataset.geographicScope || 'unknown region'} covering ${dataset.timeRange || 'unknown period'}. Quality score: ${dataset.qualityScore || 0}/100.`;
  }

  private generateTags(dataset: SelectFatimaDataset): string[] {
    const tags = [
      dataset.datasetType,
      (dataset.geographicScope || 'unknown').toLowerCase(),
      'ai-generated',
      'market-intelligence'
    ];

    if ((dataset.qualityScore || 0) >= 90) tags.push('high-quality');
    if ((dataset.timeRange || '').includes('7d')) tags.push('recent');
    if ((dataset.timeRange || '').includes('30d')) tags.push('monthly');

    return tags;
  }

  private countDataPoints(dataPayload: any): number {
    if (Array.isArray(dataPayload)) return dataPayload.length;
    if (dataPayload.prices) return dataPayload.prices.length;
    if (dataPayload.data) return Array.isArray(dataPayload.data) ? dataPayload.data.length : 1;
    return 1;
  }

  private async createApiEndpoints(publicationId: number, endpoints: string[]): Promise<void> {
    for (const endpoint of endpoints) {
      await storage.createFatimaApiEndpoint({
        publicationId,
        path: endpoint,
        method: 'GET',
        description: `API endpoint for publication ${publicationId}`,
        accessLevel: 'public',
        rateLimitPerMinute: 60,
        rateLimitPerHour: 1000,
        rateLimitPerDay: 10000,
        requiresAuthentication: false,
        requiresApiKey: false,
        responseFormat: 'json',
        cacheTimeout: 300,
        maxResponseSize: 1048576,
        isActive: true,
        version: 'v1'
      });
    }
  }

  // Price intelligence helper methods
  private calculateAveragePrice(prices: any[]): number {
    if (!prices || prices.length === 0) return 0;
    const sum = prices.reduce((total, price) => total + (price.value || price), 0);
    return Math.round((sum / prices.length) * 100) / 100;
  }

  private calculatePriceRange(prices: any[]): { min: number; max: number } {
    if (!prices || prices.length === 0) return { min: 0, max: 0 };
    const values = prices.map(p => p.value || p);
    return {
      min: Math.min(...values),
      max: Math.max(...values)
    };
  }

  private extractTrends(data: any): any[] {
    return data.trends || data.sparkline || [];
  }

  private getTopMarkets(data: any): any[] {
    return (data.markets || []).slice(0, 5);
  }

  private generatePriceRecommendations(data: any): string[] {
    const recommendations = [];
    const avgPrice = this.calculateAveragePrice(data.prices);
    
    if (avgPrice > 0) {
      recommendations.push(`Average price: GH₵${avgPrice} per unit`);
      recommendations.push('Monitor price trends for optimal buying opportunities');
    }

    return recommendations;
  }
}

// Export singleton instance
export const fatimaPublishingService = FatimaPublishingService.getInstance();