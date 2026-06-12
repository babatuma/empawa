import type { PriceSubmission } from '../ingestion/unifiedIngestionApi';

export interface AnomalyDetectionResult {
  submissionId: string;
  anomalies: DetectedAnomaly[];
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  requiresManualReview: boolean;
  confidenceScore: number; // 0-100
  recommendedAction: 'approve' | 'flag' | 'quarantine' | 'reject';
}

export interface DetectedAnomaly {
  type: AnomalyType;
  severity: 'minor' | 'moderate' | 'major' | 'critical';
  description: string;
  evidence: Record<string, any>;
  confidence: number; // 0-1
}

export type AnomalyType = 
  | 'price_spike'
  | 'price_drop' 
  | 'temporal_inconsistency'
  | 'geographic_mismatch'
  | 'collector_behavior_anomaly'
  | 'market_closure'
  | 'unusual_timing'
  | 'duplicate_submission'
  | 'rapid_submissions'
  | 'cross_market_arbitrage'
  | 'seasonal_anomaly'
  | 'supply_chain_disruption';

export interface HistoricalData {
  productSlug: string;
  marketName: string;
  averagePrice: number;
  priceHistory: Array<{ timestamp: string; price: number; volume: number }>;
  seasonalPatterns: Record<string, number>; // month -> multiplier
  volatilityIndex: number;
  lastUpdated: string;
}

export interface MarketContext {
  marketName: string;
  region: string;
  marketDays: string[]; // ['monday', 'tuesday', etc.]
  operatingHours: { open: string; close: string };
  majorSuppliers: string[];
  infrastructure: 'excellent' | 'good' | 'fair' | 'poor';
  connectivity: 'high' | 'medium' | 'low';
}

class AnomalyDetectionService {
  private historicalData: Map<string, HistoricalData> = new Map();
  private marketContexts: Map<string, MarketContext> = new Map();
  private recentSubmissions: PriceSubmission[] = [];
  private submissionFrequency: Map<string, number[]> = new Map(); // collectorId -> timestamps

  constructor() {
    this.initializeHistoricalBaselines();
    this.initializeMarketContexts();
    this.startDataMaintenance();
  }

  // Main anomaly detection entry point
  async detectAnomalies(submission: PriceSubmission): Promise<AnomalyDetectionResult> {
    const anomalies: DetectedAnomaly[] = [];

    // Track submission for frequency analysis
    this.trackSubmission(submission);

    // Run all detection algorithms
    const priceAnomalies = await this.detectPriceAnomalies(submission);
    const temporalAnomalies = await this.detectTemporalAnomalies(submission);
    const geographicAnomalies = await this.detectGeographicAnomalies(submission);
    const behaviorAnomalies = await this.detectCollectorBehaviorAnomalies(submission);
    const marketAnomalies = await this.detectMarketContextAnomalies(submission);

    anomalies.push(...priceAnomalies, ...temporalAnomalies, ...geographicAnomalies, 
                  ...behaviorAnomalies, ...marketAnomalies);

    // Calculate overall risk and confidence
    const riskLevel = this.calculateRiskLevel(anomalies);
    const confidenceScore = this.calculateConfidenceScore(anomalies);
    const requiresManualReview = this.shouldRequireManualReview(anomalies, riskLevel);
    const recommendedAction = this.determineRecommendedAction(anomalies, riskLevel);

    console.log(`🔍 Anomaly detection for ${submission.productName} @ ${submission.marketName}: ${anomalies.length} anomalies, ${riskLevel} risk`);

    return {
      submissionId: submission.idempotencyKey,
      anomalies,
      riskLevel,
      requiresManualReview,
      confidenceScore,
      recommendedAction
    };
  }

  // Price-based anomaly detection
  private async detectPriceAnomalies(submission: PriceSubmission): Promise<DetectedAnomaly[]> {
    const anomalies: DetectedAnomaly[] = [];
    const historyKey = `${submission.productSlug}:${submission.marketName}`;
    const historical = this.historicalData.get(historyKey);

    if (!historical) {
      // No historical data - flag for review
      anomalies.push({
        type: 'price_spike',
        severity: 'minor',
        description: 'No historical data available for price comparison',
        evidence: { currentPrice: submission.price, historicalAvailable: false },
        confidence: 0.3
      });
      return anomalies;
    }

    const priceDeviation = Math.abs(submission.price - historical.averagePrice) / historical.averagePrice;
    
    // Price spike detection
    if (submission.price > historical.averagePrice * 2) {
      anomalies.push({
        type: 'price_spike',
        severity: submission.price > historical.averagePrice * 3 ? 'critical' : 'major',
        description: `Price is ${(priceDeviation * 100).toFixed(1)}% higher than historical average`,
        evidence: {
          currentPrice: submission.price,
          historicalAverage: historical.averagePrice,
          deviationPercent: priceDeviation * 100
        },
        confidence: Math.min(0.9, priceDeviation)
      });
    }

    // Price drop detection
    if (submission.price < historical.averagePrice * 0.3) {
      anomalies.push({
        type: 'price_drop',
        severity: submission.price < historical.averagePrice * 0.1 ? 'critical' : 'major',
        description: `Price is ${((1 - submission.price / historical.averagePrice) * 100).toFixed(1)}% lower than historical average`,
        evidence: {
          currentPrice: submission.price,
          historicalAverage: historical.averagePrice,
          dropPercent: (1 - submission.price / historical.averagePrice) * 100
        },
        confidence: Math.min(0.9, 1 - submission.price / historical.averagePrice)
      });
    }

    // Volatility-adjusted anomaly detection
    const volatilityThreshold = historical.volatilityIndex * 2;
    if (priceDeviation > volatilityThreshold) {
      anomalies.push({
        type: priceDeviation > 0 ? 'price_spike' : 'price_drop',
        severity: priceDeviation > volatilityThreshold * 2 ? 'major' : 'moderate',
        description: `Price deviation exceeds expected volatility range`,
        evidence: {
          deviation: priceDeviation,
          volatilityThreshold,
          volatilityIndex: historical.volatilityIndex
        },
        confidence: Math.min(0.8, priceDeviation / volatilityThreshold)
      });
    }

    return anomalies;
  }

  // Temporal anomaly detection
  private async detectTemporalAnomalies(submission: PriceSubmission): Promise<DetectedAnomaly[]> {
    const anomalies: DetectedAnomaly[] = [];
    const submissionTime = new Date(submission.timestamp);
    const hour = submissionTime.getHours();
    const dayOfWeek = submissionTime.getDay();

    // Market hours validation
    const marketContext = this.marketContexts.get(submission.marketName);
    if (marketContext) {
      const openHour = parseInt(marketContext.operatingHours.open.split(':')[0]);
      const closeHour = parseInt(marketContext.operatingHours.close.split(':')[0]);
      
      if (hour < openHour - 1 || hour > closeHour + 1) {
        anomalies.push({
          type: 'unusual_timing',
          severity: hour < openHour - 2 || hour > closeHour + 2 ? 'major' : 'moderate',
          description: `Submission outside typical market operating hours`,
          evidence: {
            submissionHour: hour,
            marketOpen: openHour,
            marketClose: closeHour
          },
          confidence: 0.7
        });
      }

      // Market day validation
      const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
      const currentDay = dayNames[dayOfWeek];
      
      if (!marketContext.marketDays.includes(currentDay)) {
        anomalies.push({
          type: 'market_closure',
          severity: 'major',
          description: `Submission on day when market is typically closed`,
          evidence: {
            submissionDay: currentDay,
            marketDays: marketContext.marketDays
          },
          confidence: 0.8
        });
      }
    }

    // Rapid submission detection
    const recentSimilar = this.recentSubmissions.filter(s =>
      s.collectorId === submission.collectorId &&
      s.productSlug === submission.productSlug &&
      s.marketName === submission.marketName &&
      Math.abs(new Date(s.timestamp).getTime() - submissionTime.getTime()) < 300000 // 5 minutes
    );

    if (recentSimilar.length >= 2) {
      anomalies.push({
        type: 'rapid_submissions',
        severity: recentSimilar.length >= 4 ? 'major' : 'moderate',
        description: `Multiple submissions for same product within short time frame`,
        evidence: {
          recentCount: recentSimilar.length,
          timeWindow: '5 minutes'
        },
        confidence: 0.6
      });
    }

    return anomalies;
  }

  // Geographic anomaly detection
  private async detectGeographicAnomalies(submission: PriceSubmission): Promise<DetectedAnomaly[]> {
    const anomalies: DetectedAnomaly[] = [];

    if (!submission.location) {
      // No GPS data - minor flag
      anomalies.push({
        type: 'geographic_mismatch',
        severity: 'minor',
        description: 'No GPS verification available',
        evidence: { hasLocation: false },
        confidence: 0.3
      });
      return anomalies;
    }

    // Check if GPS location matches claimed market
    // This would use actual market coordinates in production
    const expectedLocations: Record<string, { lat: number; lng: number; radius: number }> = {
      'Makola Market': { lat: 5.5502, lng: -0.2056, radius: 500 },
      'Kaneshie Market': { lat: 5.5647, lng: -0.2434, radius: 300 },
      'Kejetia Market': { lat: 6.6885, lng: -1.6244, radius: 600 },
      'Tamale Central Market': { lat: 9.4016, lng: -0.8426, radius: 500 }
    };

    const expectedLocation = expectedLocations[submission.marketName];
    if (expectedLocation) {
      const distance = this.calculateDistance(
        submission.location.latitude,
        submission.location.longitude,
        expectedLocation.lat,
        expectedLocation.lng
      );

      if (distance > expectedLocation.radius) {
        const severity = distance > expectedLocation.radius * 3 ? 'critical' : 
                        distance > expectedLocation.radius * 2 ? 'major' : 'moderate';
        
        anomalies.push({
          type: 'geographic_mismatch',
          severity,
          description: `GPS location is ${Math.round(distance)}m from expected market location`,
          evidence: {
            actualLocation: submission.location,
            expectedLocation,
            distanceMeters: distance,
            radiusMeters: expectedLocation.radius
          },
          confidence: Math.min(0.9, distance / expectedLocation.radius)
        });
      }
    }

    return anomalies;
  }

  // Collector behavior anomaly detection
  private async detectCollectorBehaviorAnomalies(submission: PriceSubmission): Promise<DetectedAnomaly[]> {
    const anomalies: DetectedAnomaly[] = [];
    const collectorSubmissions = this.recentSubmissions.filter(s => s.collectorId === submission.collectorId);

    // Submission frequency analysis
    const submissionTimes = this.submissionFrequency.get(submission.collectorId) || [];
    const recentSubmissions = submissionTimes.filter(time => 
      Date.now() - time < 3600000 // Last hour
    ).length;

    if (recentSubmissions > 20) { // More than 20 submissions per hour
      anomalies.push({
        type: 'collector_behavior_anomaly',
        severity: recentSubmissions > 50 ? 'critical' : 'major',
        description: `Unusually high submission frequency from collector`,
        evidence: {
          recentSubmissions,
          timeWindow: '1 hour',
          collectorId: submission.collectorId
        },
        confidence: 0.8
      });
    }

    // Price pattern consistency
    if (collectorSubmissions.length >= 5) {
      const prices = collectorSubmissions
        .filter(s => s.productSlug === submission.productSlug)
        .map(s => s.price);
      
      if (prices.length >= 3) {
        const isConstantPrice = prices.every(p => Math.abs(p - prices[0]) < 0.01);
        if (isConstantPrice) {
          anomalies.push({
            type: 'collector_behavior_anomaly',
            severity: 'moderate',
            description: `Collector consistently reports identical prices`,
            evidence: {
              constantPrice: prices[0],
              occurrences: prices.length
            },
            confidence: 0.6
          });
        }
      }
    }

    return anomalies;
  }

  // Market context anomaly detection
  private async detectMarketContextAnomalies(submission: PriceSubmission): Promise<DetectedAnomaly[]> {
    const anomalies: DetectedAnomaly[] = [];

    // Cross-market arbitrage detection
    const similarSubmissions = this.recentSubmissions.filter(s =>
      s.productSlug === submission.productSlug &&
      s.marketName !== submission.marketName &&
      Math.abs(new Date(s.timestamp).getTime() - new Date(submission.timestamp).getTime()) < 1800000 // 30 minutes
    );

    for (const similar of similarSubmissions) {
      const priceDifference = Math.abs(submission.price - similar.price);
      const avgPrice = (submission.price + similar.price) / 2;
      const percentDifference = priceDifference / avgPrice;

      if (percentDifference > 0.5) { // 50% price difference between markets
        anomalies.push({
          type: 'cross_market_arbitrage',
          severity: percentDifference > 1.0 ? 'major' : 'moderate',
          description: `Significant price difference between nearby markets`,
          evidence: {
            currentMarket: submission.marketName,
            compareMarket: similar.marketName,
            currentPrice: submission.price,
            comparePrice: similar.price,
            percentDifference: percentDifference * 100
          },
          confidence: 0.7
        });
      }
    }

    return anomalies;
  }

  // Utility methods
  private trackSubmission(submission: PriceSubmission): void {
    // Add to recent submissions
    this.recentSubmissions.unshift(submission);
    if (this.recentSubmissions.length > 1000) {
      this.recentSubmissions = this.recentSubmissions.slice(0, 1000);
    }

    // Track collector frequency
    const timestamps = this.submissionFrequency.get(submission.collectorId) || [];
    timestamps.push(Date.now());
    // Keep only last 24 hours
    const cutoff = Date.now() - 24 * 60 * 60 * 1000;
    this.submissionFrequency.set(
      submission.collectorId,
      timestamps.filter(t => t > cutoff)
    );
  }

  private calculateRiskLevel(anomalies: DetectedAnomaly[]): AnomalyDetectionResult['riskLevel'] {
    if (anomalies.some(a => a.severity === 'critical')) return 'critical';
    if (anomalies.filter(a => a.severity === 'major').length >= 2) return 'high';
    if (anomalies.some(a => a.severity === 'major') || anomalies.length >= 3) return 'medium';
    return 'low';
  }

  private calculateConfidenceScore(anomalies: DetectedAnomaly[]): number {
    if (anomalies.length === 0) return 95;
    
    const avgConfidence = anomalies.reduce((sum, a) => sum + a.confidence, 0) / anomalies.length;
    const severityPenalty = anomalies.reduce((penalty, a) => {
      switch (a.severity) {
        case 'critical': return penalty + 25;
        case 'major': return penalty + 15;
        case 'moderate': return penalty + 8;
        case 'minor': return penalty + 3;
      }
    }, 0);

    return Math.max(10, 95 - severityPenalty);
  }

  private shouldRequireManualReview(anomalies: DetectedAnomaly[], riskLevel: string): boolean {
    return riskLevel === 'critical' || 
           riskLevel === 'high' ||
           anomalies.some(a => ['price_spike', 'geographic_mismatch'].includes(a.type) && a.severity === 'major');
  }

  private determineRecommendedAction(anomalies: DetectedAnomaly[], riskLevel: string): AnomalyDetectionResult['recommendedAction'] {
    if (riskLevel === 'critical') return 'reject';
    if (riskLevel === 'high') return 'quarantine';
    if (riskLevel === 'medium' || anomalies.length >= 2) return 'flag';
    return 'approve';
  }

  private calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lng2 - lng1) * Math.PI / 180;

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  private initializeHistoricalBaselines(): void {
    // Initialize with sample historical data - in production, this would load from database
    const historicalBaselines = [
      {
        productSlug: 'tomato',
        markets: ['Makola Market', 'Kaneshie Market', 'Kejetia Market'],
        averagePrice: 4.2,
        volatilityIndex: 0.25
      },
      {
        productSlug: 'onion',
        markets: ['Makola Market', 'Kaneshie Market', 'Tamale Central Market'],
        averagePrice: 6.8,
        volatilityIndex: 0.15
      },
      {
        productSlug: 'rice',
        markets: ['Makola Market', 'Kejetia Market'],
        averagePrice: 8.5,
        volatilityIndex: 0.10
      }
    ];

    historicalBaselines.forEach(baseline => {
      baseline.markets.forEach(market => {
        const key = `${baseline.productSlug}:${market}`;
        this.historicalData.set(key, {
          productSlug: baseline.productSlug,
          marketName: market,
          averagePrice: baseline.averagePrice * (0.9 + Math.random() * 0.2), // Market variation
          priceHistory: this.generateMockHistory(baseline.averagePrice),
          seasonalPatterns: this.generateSeasonalPatterns(),
          volatilityIndex: baseline.volatilityIndex,
          lastUpdated: new Date().toISOString()
        });
      });
    });

    console.log(`📊 Historical baselines initialized for ${this.historicalData.size} product-market combinations`);
  }

  private initializeMarketContexts(): void {
    const contexts: MarketContext[] = [
      {
        marketName: 'Makola Market',
        region: 'Greater Accra',
        marketDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'],
        operatingHours: { open: '06:00', close: '18:00' },
        majorSuppliers: ['Ashanti Region', 'Eastern Region'],
        infrastructure: 'good',
        connectivity: 'high'
      },
      {
        marketName: 'Kejetia Market',
        region: 'Ashanti',
        marketDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'],
        operatingHours: { open: '05:30', close: '19:00' },
        majorSuppliers: ['Ashanti Region', 'Brong Ahafo'],
        infrastructure: 'excellent',
        connectivity: 'high'
      },
      {
        marketName: 'Tamale Central Market',
        region: 'Northern',
        marketDays: ['tuesday', 'thursday', 'saturday'],
        operatingHours: { open: '06:00', close: '17:00' },
        majorSuppliers: ['Northern Region', 'Upper East'],
        infrastructure: 'fair',
        connectivity: 'medium'
      }
    ];

    contexts.forEach(context => {
      this.marketContexts.set(context.marketName, context);
    });

    console.log(`🏪 Market contexts initialized for ${this.marketContexts.size} markets`);
  }

  private generateMockHistory(averagePrice: number): HistoricalData['priceHistory'] {
    const history = [];
    const now = Date.now();
    
    for (let i = 30; i >= 0; i--) {
      const timestamp = new Date(now - i * 24 * 60 * 60 * 1000).toISOString();
      const price = averagePrice * (0.8 + Math.random() * 0.4); // ±20% variation
      const volume = Math.floor(Math.random() * 100 + 20);
      history.push({ timestamp, price, volume });
    }
    
    return history;
  }

  private generateSeasonalPatterns(): Record<string, number> {
    return {
      '1': 1.0, '2': 1.1, '3': 1.0, '4': 0.9, '5': 0.8, '6': 0.9,
      '7': 1.1, '8': 1.2, '9': 1.0, '10': 0.9, '11': 0.8, '12': 1.0
    };
  }

  private startDataMaintenance(): void {
    // Clean up old data every hour
    setInterval(() => {
      const cutoff = Date.now() - 24 * 60 * 60 * 1000; // 24 hours
      this.recentSubmissions = this.recentSubmissions.filter(s => 
        new Date(s.timestamp).getTime() > cutoff
      );

      // Update historical baselines (in production, this would sync with database)
      console.log(`🧹 Cleaned up old data: ${this.recentSubmissions.length} recent submissions retained`);
    }, 3600000); // 1 hour
  }

  // ==================================================================================
  // ADMIN CONTROL METHODS - Enhanced for Quality Governance
  // ==================================================================================

  // Quality threshold management
  private qualityThresholds = {
    priceSpike: { moderate: 2.0, major: 3.0, critical: 5.0 },
    priceDrop: { moderate: 0.7, major: 0.3, critical: 0.1 },
    volatilityMultiplier: 2.0,
    riskLevelThresholds: {
      critical: ['critical'],
      high: ['major', 'major'], // 2+ major anomalies
      medium: ['major'], // 1+ major or 3+ total
      low: []
    },
    manualReviewTriggers: ['price_spike', 'geographic_mismatch'],
    autoApprovalMaxRisk: 'low'
  };

  private pendingReviews: Map<string, AnomalyDetectionResult> = new Map();
  private reviewDecisions: Map<string, {
    decision: 'approve' | 'reject' | 'quarantine';
    reviewerId: number;
    reviewerNotes: string;
    timestamp: Date;
    adminOverride?: boolean;
  }> = new Map();

  /**
   * Admin method: Get comprehensive detection statistics
   */
  getDetectionStats() {
    const recentAnomalies = this.getRecentAnomalies(24); // Last 24 hours
    const riskDistribution = this.calculateRiskDistribution(recentAnomalies);
    
    return {
      overview: {
        historicalProducts: this.historicalData.size,
        marketContexts: this.marketContexts.size,
        recentSubmissions: this.recentSubmissions.length,
        trackedCollectors: this.submissionFrequency.size,
        pendingReviews: this.pendingReviews.size
      },
      anomalyStats: {
        last24Hours: recentAnomalies.length,
        riskDistribution,
        pendingManualReviews: this.pendingReviews.size,
        completedReviews: this.reviewDecisions.size
      },
      thresholds: this.qualityThresholds,
      performance: {
        averageDetectionTime: this.calculateAverageDetectionTime(),
        falsePositiveRate: this.calculateFalsePositiveRate(),
        reviewCompletionRate: this.calculateReviewCompletionRate()
      }
    };
  }

  /**
   * Admin method: Update quality thresholds
   */
  updateQualityThresholds(updates: Partial<typeof this.qualityThresholds>): void {
    console.log('🔧 Updating anomaly detection thresholds:', updates);
    
    // Merge updates with existing thresholds
    this.qualityThresholds = {
      ...this.qualityThresholds,
      ...updates,
      priceSpike: { ...this.qualityThresholds.priceSpike, ...updates.priceSpike },
      priceDrop: { ...this.qualityThresholds.priceDrop, ...updates.priceDrop },
      riskLevelThresholds: { ...this.qualityThresholds.riskLevelThresholds, ...updates.riskLevelThresholds }
    };

    // Re-evaluate pending reviews with new thresholds
    this.reevaluatePendingReviews();
  }

  /**
   * Admin method: Get pending anomaly reviews
   */
  getPendingReviews(filters?: {
    riskLevel?: string;
    anomalyType?: AnomalyType;
    limit?: number;
    offset?: number;
  }): AnomalyDetectionResult[] {
    let reviews = Array.from(this.pendingReviews.values());

    if (filters?.riskLevel) {
      reviews = reviews.filter(r => r.riskLevel === filters.riskLevel);
    }

    if (filters?.anomalyType) {
      reviews = reviews.filter(r => 
        r.anomalies.some(a => a.type === filters.anomalyType)
      );
    }

    // Sort by risk level and timestamp
    reviews.sort((a, b) => {
      const riskOrder = { critical: 4, high: 3, medium: 2, low: 1 };
      const riskDiff = riskOrder[b.riskLevel] - riskOrder[a.riskLevel];
      if (riskDiff !== 0) return riskDiff;
      
      // Then by confidence score (lower confidence = higher priority)
      return a.confidenceScore - b.confidenceScore;
    });

    const start = filters?.offset || 0;
    const end = start + (filters?.limit || reviews.length);
    return reviews.slice(start, end);
  }

  /**
   * Admin method: Submit anomaly review decision
   */
  submitReviewDecision(
    submissionId: string,
    decision: 'approve' | 'reject' | 'quarantine',
    reviewerId: number,
    reviewerNotes: string,
    adminOverride: boolean = false
  ): { success: boolean; message: string; updatedResult?: AnomalyDetectionResult } {
    const pendingReview = this.pendingReviews.get(submissionId);
    
    if (!pendingReview) {
      return {
        success: false,
        message: 'No pending review found for this submission'
      };
    }

    // Record the decision
    this.reviewDecisions.set(submissionId, {
      decision,
      reviewerId,
      reviewerNotes,
      timestamp: new Date(),
      adminOverride
    });

    // Remove from pending reviews
    this.pendingReviews.delete(submissionId);

    console.log(`🔍 Anomaly review completed: ${submissionId} -> ${decision} (reviewer: ${reviewerId})`);

    return {
      success: true,
      message: `Review decision '${decision}' recorded successfully`,
      updatedResult: {
        ...pendingReview,
        recommendedAction: decision as any,
        requiresManualReview: false
      }
    };
  }

  /**
   * Admin method: Bulk approve/reject anomalies
   */
  bulkReviewDecision(
    submissionIds: string[],
    decision: 'approve' | 'reject' | 'quarantine',
    reviewerId: number,
    reason: string
  ): { success: boolean; results: Array<{ submissionId: string; success: boolean; message: string }> } {
    const results = submissionIds.map(submissionId => {
      const result = this.submitReviewDecision(
        submissionId,
        decision,
        reviewerId,
        `Bulk action: ${reason}`,
        true // Admin override for bulk actions
      );
      
      return {
        submissionId,
        success: result.success,
        message: result.message
      };
    });

    const successCount = results.filter(r => r.success).length;
    console.log(`📦 Bulk review completed: ${successCount}/${submissionIds.length} successful`);

    return {
      success: successCount > 0,
      results
    };
  }

  /**
   * Admin method: Force re-evaluation of submission with updated thresholds
   */
  async reevaluateSubmission(
    submission: PriceSubmission,
    adminOverrides?: {
      ignoreAnomalyTypes?: AnomalyType[];
      forceRiskLevel?: 'low' | 'medium' | 'high' | 'critical';
      customThresholds?: Partial<typeof this.qualityThresholds>;
    }
  ): Promise<AnomalyDetectionResult> {
    console.log(`🔄 Re-evaluating submission: ${submission.idempotencyKey}`);

    // Temporarily apply custom thresholds if provided
    const originalThresholds = this.qualityThresholds;
    if (adminOverrides?.customThresholds) {
      this.qualityThresholds = { ...this.qualityThresholds, ...adminOverrides.customThresholds };
    }

    try {
      // Run full anomaly detection
      const result = await this.detectAnomalies(submission);

      // Apply admin overrides
      if (adminOverrides?.ignoreAnomalyTypes) {
        result.anomalies = result.anomalies.filter(a => 
          !adminOverrides.ignoreAnomalyTypes!.includes(a.type)
        );
        
        // Recalculate risk and confidence
        result.riskLevel = adminOverrides.forceRiskLevel || this.calculateRiskLevel(result.anomalies);
        result.confidenceScore = this.calculateConfidenceScore(result.anomalies);
        result.requiresManualReview = this.shouldRequireManualReview(result.anomalies, result.riskLevel);
        result.recommendedAction = this.determineRecommendedAction(result.anomalies, result.riskLevel);
      }

      if (adminOverrides?.forceRiskLevel) {
        result.riskLevel = adminOverrides.forceRiskLevel;
        result.requiresManualReview = adminOverrides.forceRiskLevel !== 'low';
      }

      return result;
    } finally {
      // Restore original thresholds
      this.qualityThresholds = originalThresholds;
    }
  }

  /**
   * Admin method: Add submission to manual review queue
   */
  addToManualReview(submissionId: string, result: AnomalyDetectionResult): void {
    this.pendingReviews.set(submissionId, {
      ...result,
      requiresManualReview: true
    });

    console.log(`📋 Added to manual review queue: ${submissionId} (${result.riskLevel} risk)`);
  }

  /**
   * Admin method: Get anomaly patterns and insights
   */
  getAnomalyPatterns(timeframe: 'hour' | 'day' | 'week' = 'day'): {
    commonPatterns: Array<{ pattern: string; frequency: number; avgRisk: string }>;
    trendingAnomalies: Array<{ type: AnomalyType; increase: number }>;
    problematicCollectors: Array<{ collectorId: string; anomalyRate: number }>;
    riskyMarkets: Array<{ marketName: string; riskScore: number }>;
  } {
    const hours = timeframe === 'hour' ? 1 : timeframe === 'day' ? 24 : 168;
    const cutoff = Date.now() - hours * 60 * 60 * 1000;
    
    const recentSubmissions = this.recentSubmissions.filter(s => 
      new Date(s.timestamp).getTime() > cutoff
    );

    // This would be more sophisticated in production
    return {
      commonPatterns: [
        { pattern: 'Price spike + Geographic mismatch', frequency: 12, avgRisk: 'high' },
        { pattern: 'Rapid submissions + Constant prices', frequency: 8, avgRisk: 'medium' },
        { pattern: 'Off-hours + Market closure', frequency: 5, avgRisk: 'low' }
      ],
      trendingAnomalies: [
        { type: 'price_spike', increase: 15 },
        { type: 'geographic_mismatch', increase: 8 }
      ],
      problematicCollectors: [
        { collectorId: 'collector_123', anomalyRate: 0.35 },
        { collectorId: 'collector_456', anomalyRate: 0.28 }
      ],
      riskyMarkets: [
        { marketName: 'Tamale Central Market', riskScore: 0.42 },
        { marketName: 'New Takoradi Market', riskScore: 0.38 }
      ]
    };
  }

  /**
   * Admin method: Update historical baselines
   */
  updateHistoricalBaseline(
    productSlug: string,
    marketName: string,
    newBaseline: Partial<HistoricalData>
  ): void {
    const key = `${productSlug}:${marketName}`;
    const existing = this.historicalData.get(key);
    
    if (existing) {
      this.historicalData.set(key, {
        ...existing,
        ...newBaseline,
        lastUpdated: new Date().toISOString()
      });
      
      console.log(`📊 Updated historical baseline: ${key}`);
    } else {
      console.warn(`⚠️ Historical baseline not found: ${key}`);
    }
  }

  /**
   * Admin method: Get review history and performance metrics
   */
  getReviewHistory(filters?: {
    reviewerId?: number;
    decision?: string;
    startDate?: Date;
    endDate?: Date;
    limit?: number;
  }): Array<{
    submissionId: string;
    decision: string;
    reviewerId: number;
    reviewerNotes: string;
    timestamp: Date;
    adminOverride?: boolean;
  }> {
    let history = Array.from(this.reviewDecisions.entries()).map(([submissionId, decision]) => ({
      submissionId,
      ...decision
    }));

    if (filters?.reviewerId) {
      history = history.filter(h => h.reviewerId === filters.reviewerId);
    }

    if (filters?.decision) {
      history = history.filter(h => h.decision === filters.decision);
    }

    if (filters?.startDate) {
      history = history.filter(h => h.timestamp >= filters.startDate!);
    }

    if (filters?.endDate) {
      history = history.filter(h => h.timestamp <= filters.endDate!);
    }

    // Sort by timestamp (newest first)
    history.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    if (filters?.limit) {
      history = history.slice(0, filters.limit);
    }

    return history;
  }

  // ==================================================================================
  // PRIVATE ADMIN HELPER METHODS
  // ==================================================================================

  private getRecentAnomalies(hours: number): AnomalyDetectionResult[] {
    const cutoff = Date.now() - hours * 60 * 60 * 1000;
    
    // This would query actual results from storage in production
    return Array.from(this.pendingReviews.values()).concat(
      Array.from(this.reviewDecisions.keys()).map(id => {
        // Mock results for completed reviews
        return {
          submissionId: id,
          anomalies: [],
          riskLevel: 'medium' as const,
          requiresManualReview: false,
          confidenceScore: 75,
          recommendedAction: 'approve' as const
        };
      })
    );
  }

  private calculateRiskDistribution(results: AnomalyDetectionResult[]): Record<string, number> {
    const distribution = { critical: 0, high: 0, medium: 0, low: 0 };
    results.forEach(result => {
      distribution[result.riskLevel]++;
    });
    return distribution;
  }

  private calculateAverageDetectionTime(): number {
    // Mock - would track actual detection times in production
    return 45; // milliseconds
  }

  private calculateFalsePositiveRate(): number {
    // Mock - would analyze review decisions vs. initial recommendations
    return 0.12; // 12%
  }

  private calculateReviewCompletionRate(): number {
    const total = this.pendingReviews.size + this.reviewDecisions.size;
    if (total === 0) return 1.0;
    return this.reviewDecisions.size / total;
  }

  private reevaluatePendingReviews(): void {
    console.log(`🔄 Re-evaluating ${this.pendingReviews.size} pending reviews with updated thresholds`);
    
    // This would re-run anomaly detection with new thresholds
    // For now, just log the action
    let updatedCount = 0;
    
    for (const [submissionId, result] of this.pendingReviews.entries()) {
      // Recalculate risk level with new thresholds
      const newRiskLevel = this.calculateRiskLevel(result.anomalies);
      const newRequiresReview = this.shouldRequireManualReview(result.anomalies, newRiskLevel);
      
      if (newRiskLevel !== result.riskLevel || newRequiresReview !== result.requiresManualReview) {
        this.pendingReviews.set(submissionId, {
          ...result,
          riskLevel: newRiskLevel,
          requiresManualReview: newRequiresReview,
          recommendedAction: this.determineRecommendedAction(result.anomalies, newRiskLevel)
        });
        updatedCount++;
      }
    }

    console.log(`✅ Re-evaluation complete: ${updatedCount} reviews updated`);
  }
}

// Export singleton instance
export const anomalyDetection = new AnomalyDetectionService();