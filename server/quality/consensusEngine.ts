import { collectorRegistry } from '../collectors/collectorRegistry';
import type { PriceSubmission } from '../ingestion/unifiedIngestionApi';

export interface ConsensusGroup {
  productSlug: string;
  marketName: string;
  timeWindow: string; // ISO datetime for grouping window
  submissions: PriceSubmission[];
  consensusResult?: ConsensusResult;
}

export interface ConsensusResult {
  consensusPrice: number;
  priceRange: { min: number; max: number };
  confidence: number;
  participantCount: number;
  outliers: string[]; // submission IDs
  consensusType: 'unanimous' | 'majority' | 'weighted' | 'conflicted' | 'insufficient_data';
  qualityScore: number;
  verificationMethod: 'cross_agent' | 'temporal' | 'market_comparison' | 'historical_baseline';
  flags: string[];
}

export interface QualityMetrics {
  submissionId: string;
  consensusScore: number; // 0-100
  anomalyFlags: string[];
  collectorReputationWeight: number;
  geoVerificationScore: number;
  temporalConsistencyScore: number;
  priceReasonabilityScore: number;
  overallQualityScore: number;
  recommendedAction: 'approve' | 'review' | 'reject' | 'quarantine';
}

class ConsensusEngine {
  private consensusGroups: Map<string, ConsensusGroup> = new Map();
  private qualityAssessments: Map<string, QualityMetrics> = new Map();
  private timeWindowMinutes: number = 30; // Group submissions within 30 minutes
  private minConsensusSubmissions: number = 2;
  private priceVarianceThreshold: number = 0.20; // 20% variance tolerance

  constructor() {
    this.startConsensusProcessor();
  }

  // Add submission to consensus processing
  async addSubmission(submission: PriceSubmission): Promise<QualityMetrics> {
    const groupKey = this.getGroupKey(
      submission.productSlug,
      submission.marketName,
      submission.timestamp
    );

    // Get or create consensus group
    let group = this.consensusGroups.get(groupKey);
    if (!group) {
      group = {
        productSlug: submission.productSlug,
        marketName: submission.marketName,
        timeWindow: this.getTimeWindow(submission.timestamp),
        submissions: []
      };
      this.consensusGroups.set(groupKey, group);
    }

    // Add submission to group
    group.submissions.push(submission);

    // Run immediate quality assessment
    const qualityMetrics = await this.assessSubmissionQuality(submission, group);
    this.qualityAssessments.set(submission.idempotencyKey, qualityMetrics);

    // Check if group is ready for consensus
    if (group.submissions.length >= this.minConsensusSubmissions) {
      await this.processConsensus(group);
    }

    console.log(`📊 Consensus: Added submission to group ${groupKey} (${group.submissions.length} total)`);
    return qualityMetrics;
  }

  // Assess individual submission quality
  private async assessSubmissionQuality(
    submission: PriceSubmission,
    group: ConsensusGroup
  ): Promise<QualityMetrics> {
    
    let anomalyFlags: string[] = [];
    let scores = {
      consensus: 50, // Default neutral score
      collectorReputation: 50,
      geoVerification: 50,
      temporalConsistency: 50,
      priceReasonability: 50
    };

    // 1. Collector Reputation Assessment
    const collector = collectorRegistry.getCollector(submission.collectorId);
    if (collector) {
      scores.collectorReputation = collector.qualityMetrics.accuracyScore;
      
      if (collector.trustTier === 'platinum') {
        scores.collectorReputation += 10;
      } else if (collector.trustTier === 'bronze') {
        scores.collectorReputation -= 10;
        anomalyFlags.push('low_collector_tier');
      }
    } else {
      scores.collectorReputation = 20;
      anomalyFlags.push('unknown_collector');
    }

    // 2. Geographic Verification
    if (submission.location) {
      scores.geoVerification = 90; // High score for GPS-verified submissions
      if (submission.qualityFlags?.includes('geo_verified')) {
        scores.geoVerification = 95;
      } else if (submission.qualityFlags?.includes('geo_suspicious')) {
        scores.geoVerification = 30;
        anomalyFlags.push('location_suspicious');
      }
    } else {
      scores.geoVerification = 60; // Moderate score without GPS
    }

    // 3. Temporal Consistency Check
    const recentSubmissions = group.submissions.filter(s => 
      s.idempotencyKey !== submission.idempotencyKey &&
      Math.abs(new Date(s.timestamp).getTime() - new Date(submission.timestamp).getTime()) < 3600000 // 1 hour
    );

    if (recentSubmissions.length > 0) {
      const avgRecentPrice = recentSubmissions.reduce((sum, s) => sum + s.price, 0) / recentSubmissions.length;
      const priceDeviation = Math.abs(submission.price - avgRecentPrice) / avgRecentPrice;
      
      if (priceDeviation < 0.1) { // Within 10%
        scores.temporalConsistency = 95;
      } else if (priceDeviation < 0.2) { // Within 20%
        scores.temporalConsistency = 80;
      } else if (priceDeviation < 0.4) { // Within 40%
        scores.temporalConsistency = 60;
      } else {
        scores.temporalConsistency = 30;
        anomalyFlags.push('temporal_price_anomaly');
      }
    }

    // 4. Price Reasonability (using historical baselines)
    const priceRange = this.getExpectedPriceRange(submission.productSlug, submission.marketName);
    if (priceRange) {
      if (submission.price >= priceRange.min && submission.price <= priceRange.max) {
        scores.priceReasonability = 90;
      } else if (submission.price < priceRange.min * 0.5 || submission.price > priceRange.max * 2) {
        scores.priceReasonability = 20;
        anomalyFlags.push('extreme_price_outlier');
      } else {
        scores.priceReasonability = 50;
        anomalyFlags.push('moderate_price_outlier');
      }
    }

    // 5. Source-specific adjustments
    switch (submission.source) {
      case 'mobile_app':
        scores.consensus += 10; // Bonus for app submissions (photos, GPS)
        break;
      case 'sms':
        scores.consensus += 5; // Slight bonus for structured SMS
        break;
      case 'ussd':
        scores.consensus -= 5; // Slight penalty for USSD (limited validation)
        break;
    }

    // Calculate weighted overall score
    const weights = {
      consensus: 0.15,
      collectorReputation: 0.25,
      geoVerification: 0.20,
      temporalConsistency: 0.25,
      priceReasonability: 0.15
    };

    const overallScore = Object.entries(scores).reduce((sum, [key, score]) => {
      return sum + (score * weights[key as keyof typeof weights]);
    }, 0);

    // Determine recommended action
    let recommendedAction: QualityMetrics['recommendedAction'] = 'approve';
    if (overallScore < 40 || anomalyFlags.length >= 3) {
      recommendedAction = 'reject';
    } else if (overallScore < 60 || anomalyFlags.length >= 2) {
      recommendedAction = 'review';
    } else if (anomalyFlags.some(flag => ['extreme_price_outlier', 'unknown_collector'].includes(flag))) {
      recommendedAction = 'quarantine';
    }

    return {
      submissionId: submission.idempotencyKey,
      consensusScore: scores.consensus,
      anomalyFlags,
      collectorReputationWeight: scores.collectorReputation / 100,
      geoVerificationScore: scores.geoVerification,
      temporalConsistencyScore: scores.temporalConsistency,
      priceReasonabilityScore: scores.priceReasonability,
      overallQualityScore: overallScore,
      recommendedAction
    };
  }

  // Process consensus for a group of submissions
  private async processConsensus(group: ConsensusGroup): Promise<void> {
    if (group.submissions.length < this.minConsensusSubmissions) {
      return;
    }

    // Filter out low-quality submissions
    const qualitySubmissions = group.submissions.filter(s => {
      const quality = this.qualityAssessments.get(s.idempotencyKey);
      return quality && quality.overallQualityScore >= 50;
    });

    if (qualitySubmissions.length < 2) {
      group.consensusResult = {
        consensusPrice: 0,
        priceRange: { min: 0, max: 0 },
        confidence: 0,
        participantCount: group.submissions.length,
        outliers: [],
        consensusType: 'insufficient_data',
        qualityScore: 0,
        verificationMethod: 'cross_agent',
        flags: ['insufficient_quality_data']
      };
      return;
    }

    // Calculate price statistics
    const prices = qualitySubmissions.map(s => s.price);
    const sortedPrices = [...prices].sort((a, b) => a - b);
    const median = this.calculateMedian(sortedPrices);
    const mean = prices.reduce((sum, p) => sum + p, 0) / prices.length;
    const standardDev = this.calculateStandardDeviation(prices, mean);

    // Weighted average based on collector reputation
    let weightedSum = 0;
    let totalWeight = 0;
    
    qualitySubmissions.forEach(submission => {
      const quality = this.qualityAssessments.get(submission.idempotencyKey)!;
      const weight = quality.collectorReputationWeight;
      weightedSum += submission.price * weight;
      totalWeight += weight;
    });
    
    const weightedAverage = totalWeight > 0 ? weightedSum / totalWeight : mean;

    // Identify outliers (beyond 2 standard deviations or 30% from median)
    const outlierThreshold = Math.max(standardDev * 2, median * 0.3);
    const outliers = group.submissions
      .filter(s => Math.abs(s.price - median) > outlierThreshold)
      .map(s => s.idempotencyKey);

    // Determine consensus type
    let consensusType: ConsensusResult['consensusType'];
    const priceVariance = standardDev / mean;
    
    if (priceVariance < 0.05) {
      consensusType = 'unanimous';
    } else if (priceVariance < this.priceVarianceThreshold) {
      consensusType = 'majority';
    } else if (outliers.length < qualitySubmissions.length / 2) {
      consensusType = 'weighted';
    } else {
      consensusType = 'conflicted';
    }

    // Calculate confidence
    let confidence = 100;
    if (consensusType === 'conflicted') {
      confidence = 30;
    } else if (consensusType === 'weighted') {
      confidence = 70;
    } else if (consensusType === 'majority') {
      confidence = 85;
    }

    // Adjust confidence based on participant count and reputation
    const participantBonus = Math.min(qualitySubmissions.length * 5, 20);
    const avgReputation = qualitySubmissions.reduce((sum, s) => {
      const quality = this.qualityAssessments.get(s.idempotencyKey)!;
      return sum + quality.collectorReputationWeight;
    }, 0) / qualitySubmissions.length;
    
    confidence = Math.min(100, confidence + participantBonus + (avgReputation * 10));

    // Set consensus result
    group.consensusResult = {
      consensusPrice: consensusType === 'conflicted' ? median : weightedAverage,
      priceRange: { 
        min: Math.min(...qualitySubmissions.map(s => s.price)), 
        max: Math.max(...qualitySubmissions.map(s => s.price)) 
      },
      confidence,
      participantCount: qualitySubmissions.length,
      outliers,
      consensusType,
      qualityScore: avgReputation * 100,
      verificationMethod: 'cross_agent',
      flags: consensusType === 'conflicted' ? ['price_disagreement'] : []
    };

    console.log(`✅ Consensus processed: ${group.productSlug} @ ${group.marketName} = GHS ${group.consensusResult.consensusPrice.toFixed(2)} (${consensusType}, ${confidence}% confidence)`);
  }

  // Utility methods
  private getGroupKey(productSlug: string, marketName: string, timestamp: string): string {
    const timeWindow = this.getTimeWindow(timestamp);
    return `${productSlug}:${marketName}:${timeWindow}`;
  }

  private getTimeWindow(timestamp: string): string {
    const date = new Date(timestamp);
    const windowStart = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
      date.getHours(),
      Math.floor(date.getMinutes() / this.timeWindowMinutes) * this.timeWindowMinutes
    );
    return windowStart.toISOString();
  }

  private calculateMedian(sortedPrices: number[]): number {
    const mid = Math.floor(sortedPrices.length / 2);
    return sortedPrices.length % 2 === 0
      ? (sortedPrices[mid - 1] + sortedPrices[mid]) / 2
      : sortedPrices[mid];
  }

  private calculateStandardDeviation(prices: number[], mean: number): number {
    const variance = prices.reduce((sum, price) => sum + Math.pow(price - mean, 2), 0) / prices.length;
    return Math.sqrt(variance);
  }

  private getExpectedPriceRange(productSlug: string, marketName: string): { min: number; max: number } | null {
    // Simplified historical ranges - in production, this would query historical data
    const priceRanges: Record<string, { min: number; max: number }> = {
      'tomato': { min: 1.5, max: 12.0 },
      'onion': { min: 3.0, max: 15.0 },
      'rice': { min: 5.0, max: 20.0 },
      'maize': { min: 2.0, max: 10.0 },
      'yam': { min: 4.0, max: 18.0 },
      'cassava': { min: 1.0, max: 8.0 },
      'plantain': { min: 2.5, max: 12.0 },
      'pepper': { min: 8.0, max: 25.0 }
    };

    return priceRanges[productSlug] || null;
  }

  // Run consensus processing every 5 minutes
  private startConsensusProcessor(): void {
    setInterval(() => {
      this.processAllGroups();
    }, 300000); // 5 minutes
  }

  private async processAllGroups(): Promise<void> {
    const groups = Array.from(this.consensusGroups.values());
    
    for (const group of groups) {
      if (!group.consensusResult && group.submissions.length >= this.minConsensusSubmissions) {
        await this.processConsensus(group);
      }
    }

    // Clean up old groups (older than 4 hours)
    const cutoff = new Date(Date.now() - 4 * 60 * 60 * 1000);
    for (const [key, group] of this.consensusGroups.entries()) {
      if (new Date(group.timeWindow) < cutoff) {
        this.consensusGroups.delete(key);
      }
    }
  }

  // Admin and monitoring methods
  getConsensusStats() {
    const groups = Array.from(this.consensusGroups.values());
    const processedGroups = groups.filter(g => g.consensusResult);
    
    const consensusTypes = processedGroups.reduce((acc, g) => {
      const type = g.consensusResult!.consensusType;
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      activeGroups: groups.length,
      processedGroups: processedGroups.length,
      avgConfidence: processedGroups.reduce((sum, g) => sum + g.consensusResult!.confidence, 0) / processedGroups.length || 0,
      consensusTypes,
      totalSubmissions: groups.reduce((sum, g) => sum + g.submissions.length, 0)
    };
  }

  getQualityMetrics(submissionId: string): QualityMetrics | undefined {
    return this.qualityAssessments.get(submissionId);
  }

  getConsensusResult(productSlug: string, marketName: string, timeWindow?: string): ConsensusResult | undefined {
    if (timeWindow) {
      const key = `${productSlug}:${marketName}:${timeWindow}`;
      return this.consensusGroups.get(key)?.consensusResult;
    }

    // Find most recent consensus for this product-market combination
    const relevantGroups = Array.from(this.consensusGroups.values())
      .filter(g => g.productSlug === productSlug && g.marketName === marketName && g.consensusResult)
      .sort((a, b) => new Date(b.timeWindow).getTime() - new Date(a.timeWindow).getTime());
    
    return relevantGroups[0]?.consensusResult;
  }
}

// Export singleton instance
export const consensusEngine = new ConsensusEngine();