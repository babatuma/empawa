/**
 * Behavioral Analytics Service - User Behavior Intelligence for Ghana Market
 * Tracks and analyzes user behavior patterns for credit scoring, personalization, and business intelligence
 */

export interface UserBehaviorEvent {
  userId: number;
  sessionId: string;
  eventType: BehaviorEventType;
  eventData: Record<string, any>;
  timestamp: Date;
  channel: 'web' | 'mobile' | 'sms' | 'whatsapp' | 'ussd' | 'voice';
  location?: {
    lat: number;
    lng: number;
    accuracy?: number;
  };
  deviceInfo?: {
    platform: string;
    version: string;
    deviceId: string;
  };
}

export type BehaviorEventType = 
  // Commerce Events
  | 'product_view' | 'product_search' | 'add_to_cart' | 'remove_from_cart'
  | 'purchase_attempt' | 'purchase_completed' | 'purchase_failed'
  | 'payment_method_selected' | 'payment_completed' | 'payment_failed'
  
  // Credit & Financial Events
  | 'credit_request' | 'credit_approved' | 'credit_declined'
  | 'payment_on_time' | 'payment_late' | 'payment_missed'
  | 'savings_deposit' | 'savings_withdrawal'
  
  // Social & Engagement Events
  | 'seller_follow' | 'seller_unfollow' | 'product_like' | 'product_share'
  | 'review_written' | 'message_sent' | 'referral_made'
  
  // Platform Usage Events
  | 'login' | 'logout' | 'session_start' | 'session_end'
  | 'feature_used' | 'page_visit' | 'time_spent'
  
  // Market Intelligence Events
  | 'price_check' | 'market_search' | 'fatima_query'
  | 'price_alert_set' | 'seller_discovery' | 'location_shared';

export interface BehaviorAnalytics {
  userId: number;
  timeframe: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  
  // Engagement Metrics
  sessionCount: number;
  avgSessionDuration: number;
  totalTimeSpent: number;
  featureUsage: Record<string, number>;
  channelPreference: Record<string, number>;
  
  // Commerce Behavior
  productsViewed: number;
  searchesPerformed: number;
  purchaseAttempts: number;
  purchaseCompletions: number;
  conversionRate: number;
  avgOrderValue: number;
  
  // Financial Behavior
  creditRequests: number;
  onTimePayments: number;
  latePayments: number;
  missedPayments: number;
  paymentReliability: number; // 0-100 score
  savingsActivity: number;
  
  // Social Behavior
  sellersFollowed: number;
  reviewsWritten: number;
  referralsMade: number;
  socialEngagement: number; // 0-100 score
  
  // Risk Indicators
  suspiciousActivity: number;
  patternAnomalies: number;
  riskScore: number; // 0-100, higher = more risky
}

export interface BehaviorPattern {
  patternId: string;
  userId: number;
  patternType: 'positive' | 'negative' | 'neutral' | 'suspicious';
  description: string;
  frequency: number;
  confidence: number; // 0-100
  impactScore: number; // Impact on credit/trust score
  firstObserved: Date;
  lastObserved: Date;
  examples: UserBehaviorEvent[];
}

export interface CreditBehaviorInsights {
  userId: number;
  overallScore: number; // 0-100
  
  // Payment Behavior
  paymentConsistency: number;
  paymentTiming: number;
  paymentMethodPreference: Record<string, number>;
  
  // Platform Usage
  engagementStability: number;
  featureMastery: number;
  loyaltyIndicators: number;
  
  // Social Trust
  communityTrust: number;
  referralNetwork: number;
  reputationBuilding: number;
  
  // Risk Factors
  riskFlags: string[];
  fraudIndicators: number;
  
  // Recommendations
  creditWorthiness: 'high' | 'medium' | 'low' | 'insufficient_data';
  recommendedCreditLimit: number;
  confidenceLevel: number;
}

/**
 * Comprehensive Behavioral Analytics Service for Ghana Market
 */
export class BehavioralAnalyticsService {
  private static instance: BehavioralAnalyticsService;
  private userEvents: Map<number, UserBehaviorEvent[]> = new Map();
  private behaviorPatterns: Map<number, BehaviorPattern[]> = new Map();

  private constructor() {
    console.log('📊 Behavioral Analytics Service initialized');
  }

  static getInstance(): BehavioralAnalyticsService {
    if (!BehavioralAnalyticsService.instance) {
      BehavioralAnalyticsService.instance = new BehavioralAnalyticsService();
    }
    return BehavioralAnalyticsService.instance;
  }

  // ==================================================================================
  // EVENT TRACKING & COLLECTION
  // ==================================================================================

  /**
   * Track a user behavior event
   */
  async trackEvent(event: Omit<UserBehaviorEvent, 'timestamp'>): Promise<void> {
    const fullEvent: UserBehaviorEvent = {
      ...event,
      timestamp: new Date()
    };

    // Store event
    if (!this.userEvents.has(event.userId)) {
      this.userEvents.set(event.userId, []);
    }
    this.userEvents.get(event.userId)!.push(fullEvent);

    // Analyze for patterns
    await this.analyzeEventForPatterns(fullEvent);

    console.log(`📈 Tracked ${event.eventType} for user ${event.userId} via ${event.channel}`);
  }

  /**
   * Track multiple events in batch
   */
  async trackEventBatch(events: Omit<UserBehaviorEvent, 'timestamp'>[]): Promise<void> {
    const promises = events.map(event => this.trackEvent(event));
    await Promise.all(promises);
    console.log(`📊 Batch tracked ${events.length} events`);
  }

  // ==================================================================================
  // BEHAVIOR ANALYTICS & INSIGHTS
  // ==================================================================================

  /**
   * Get comprehensive behavior analytics for a user
   */
  async getUserBehaviorAnalytics(userId: number, timeframe: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly' = 'monthly'): Promise<BehaviorAnalytics> {
    const events = this.getUserEventsInTimeframe(userId, timeframe);
    
    if (events.length === 0) {
      return this.getEmptyAnalytics(userId, timeframe);
    }

    // Calculate session metrics
    const sessions = this.groupEventsBySessions(events);
    const sessionDurations = sessions.map(session => this.calculateSessionDuration(session));
    
    // Commerce metrics
    const commerceEvents = events.filter(e => this.isCommerceEvent(e.eventType));
    const purchaseAttempts = events.filter(e => e.eventType === 'purchase_attempt').length;
    const purchaseCompletions = events.filter(e => e.eventType === 'purchase_completed').length;
    
    // Financial metrics
    const onTimePayments = events.filter(e => e.eventType === 'payment_on_time').length;
    const latePayments = events.filter(e => e.eventType === 'payment_late').length;
    const missedPayments = events.filter(e => e.eventType === 'payment_missed').length;
    
    // Social metrics
    const socialEvents = events.filter(e => this.isSocialEvent(e.eventType));
    
    return {
      userId,
      timeframe,
      
      // Engagement Metrics
      sessionCount: sessions.length,
      avgSessionDuration: sessionDurations.length > 0 ? sessionDurations.reduce((a, b) => a + b, 0) / sessionDurations.length : 0,
      totalTimeSpent: sessionDurations.reduce((a, b) => a + b, 0),
      featureUsage: this.calculateFeatureUsage(events),
      channelPreference: this.calculateChannelPreference(events),
      
      // Commerce Behavior
      productsViewed: events.filter(e => e.eventType === 'product_view').length,
      searchesPerformed: events.filter(e => e.eventType === 'product_search').length,
      purchaseAttempts,
      purchaseCompletions,
      conversionRate: purchaseAttempts > 0 ? (purchaseCompletions / purchaseAttempts) * 100 : 0,
      avgOrderValue: this.calculateAverageOrderValue(events),
      
      // Financial Behavior
      creditRequests: events.filter(e => e.eventType === 'credit_request').length,
      onTimePayments,
      latePayments,
      missedPayments,
      paymentReliability: this.calculatePaymentReliability(onTimePayments, latePayments, missedPayments),
      savingsActivity: events.filter(e => e.eventType === 'savings_deposit' || e.eventType === 'savings_withdrawal').length,
      
      // Social Behavior
      sellersFollowed: events.filter(e => e.eventType === 'seller_follow').length,
      reviewsWritten: events.filter(e => e.eventType === 'review_written').length,
      referralsMade: events.filter(e => e.eventType === 'referral_made').length,
      socialEngagement: this.calculateSocialEngagement(socialEvents),
      
      // Risk Indicators
      suspiciousActivity: await this.detectSuspiciousActivity(userId, events),
      patternAnomalies: await this.detectPatternAnomalies(userId, events),
      riskScore: await this.calculateRiskScore(userId, events)
    };
  }

  /**
   * Get credit behavior insights for credit scoring
   */
  async getCreditBehaviorInsights(userId: number): Promise<CreditBehaviorInsights> {
    const analytics = await this.getUserBehaviorAnalytics(userId, 'quarterly');
    const patterns = this.behaviorPatterns.get(userId) || [];
    
    // Payment behavior analysis
    const paymentConsistency = this.calculatePaymentConsistency(analytics);
    const paymentTiming = this.calculatePaymentTiming(userId);
    
    // Platform usage analysis
    const engagementStability = this.calculateEngagementStability(userId);
    const featureMastery = this.calculateFeatureMastery(analytics);
    
    // Social trust analysis
    const communityTrust = this.calculateCommunityTrust(analytics);
    const referralNetwork = this.calculateReferralNetwork(analytics);
    
    // Risk analysis
    const riskFlags = this.identifyRiskFlags(patterns);
    const fraudIndicators = this.calculateFraudIndicators(patterns);
    
    const overallScore = this.calculateOverallCreditBehaviorScore({
      paymentConsistency,
      engagementStability,
      communityTrust,
      riskFlags: riskFlags.length
    });

    return {
      userId,
      overallScore,
      
      paymentConsistency,
      paymentTiming,
      paymentMethodPreference: this.getPaymentMethodPreference(userId),
      
      engagementStability,
      featureMastery,
      loyaltyIndicators: this.calculateLoyaltyIndicators(analytics),
      
      communityTrust,
      referralNetwork,
      reputationBuilding: this.calculateReputationBuilding(analytics),
      
      riskFlags,
      fraudIndicators,
      
      creditWorthiness: this.determineCreditWorthiness(overallScore, riskFlags.length),
      recommendedCreditLimit: this.calculateRecommendedCreditLimit(overallScore, analytics),
      confidenceLevel: this.calculateConfidenceLevel(userId)
    };
  }

  // ==================================================================================
  // PATTERN DETECTION & ANALYSIS
  // ==================================================================================

  /**
   * Analyze event for behavioral patterns
   */
  private async analyzeEventForPatterns(event: UserBehaviorEvent): Promise<void> {
    const userEvents = this.userEvents.get(event.userId) || [];
    
    // Check for known patterns
    await this.checkForFrequentBehavior(event, userEvents);
    await this.checkForSuspiciousPatterns(event, userEvents);
    await this.checkForPositivePatterns(event, userEvents);
  }

  /**
   * Check for frequent behavior patterns
   */
  private async checkForFrequentBehavior(event: UserBehaviorEvent, userEvents: UserBehaviorEvent[]): Promise<void> {
    const recentEvents = userEvents.filter(e => 
      e.eventType === event.eventType && 
      (Date.now() - e.timestamp.getTime()) < 7 * 24 * 60 * 60 * 1000 // Last 7 days
    );

    if (recentEvents.length >= 10) { // 10+ times in 7 days
      await this.recordPattern({
        patternId: `frequent_${event.eventType}_${event.userId}`,
        userId: event.userId,
        patternType: 'positive',
        description: `Frequent ${event.eventType} activity`,
        frequency: recentEvents.length,
        confidence: 85,
        impactScore: 5,
        firstObserved: recentEvents[0].timestamp,
        lastObserved: event.timestamp,
        examples: recentEvents.slice(0, 3)
      });
    }
  }

  /**
   * Check for suspicious patterns
   */
  private async checkForSuspiciousPatterns(event: UserBehaviorEvent, userEvents: UserBehaviorEvent[]): Promise<void> {
    // Rapid consecutive actions (potential bot behavior)
    const recentSimilar = userEvents.filter(e => 
      e.eventType === event.eventType && 
      (event.timestamp.getTime() - e.timestamp.getTime()) < 60000 // Last minute
    );

    if (recentSimilar.length >= 5) {
      await this.recordPattern({
        patternId: `rapid_${event.eventType}_${event.userId}`,
        userId: event.userId,
        patternType: 'suspicious',
        description: `Rapid consecutive ${event.eventType} actions`,
        frequency: recentSimilar.length,
        confidence: 90,
        impactScore: -15,
        firstObserved: recentSimilar[0].timestamp,
        lastObserved: event.timestamp,
        examples: recentSimilar
      });
    }

    // Unusual time patterns (activity at suspicious hours)
    const hour = event.timestamp.getHours();
    if (hour >= 2 && hour <= 5) { // 2 AM - 5 AM activity
      const midnightActivity = userEvents.filter(e => {
        const eventHour = e.timestamp.getHours();
        return eventHour >= 2 && eventHour <= 5;
      });

      if (midnightActivity.length >= 10) {
        await this.recordPattern({
          patternId: `midnight_activity_${event.userId}`,
          userId: event.userId,
          patternType: 'suspicious',
          description: 'Frequent activity during unusual hours (2-5 AM)',
          frequency: midnightActivity.length,
          confidence: 75,
          impactScore: -10,
          firstObserved: midnightActivity[0].timestamp,
          lastObserved: event.timestamp,
          examples: midnightActivity.slice(0, 3)
        });
      }
    }
  }

  /**
   * Check for positive behavioral patterns
   */
  private async checkForPositivePatterns(event: UserBehaviorEvent, userEvents: UserBehaviorEvent[]): Promise<void> {
    // Consistent payment behavior
    if (event.eventType === 'payment_on_time') {
      const onTimePayments = userEvents.filter(e => e.eventType === 'payment_on_time');
      const latePayments = userEvents.filter(e => e.eventType === 'payment_late');
      
      if (onTimePayments.length >= 5 && latePayments.length === 0) {
        await this.recordPattern({
          patternId: `consistent_payments_${event.userId}`,
          userId: event.userId,
          patternType: 'positive',
          description: 'Consistent on-time payment behavior',
          frequency: onTimePayments.length,
          confidence: 95,
          impactScore: 20,
          firstObserved: onTimePayments[0].timestamp,
          lastObserved: event.timestamp,
          examples: onTimePayments.slice(-3)
        });
      }
    }

    // Active community engagement
    if (['seller_follow', 'review_written', 'referral_made'].includes(event.eventType)) {
      const socialEvents = userEvents.filter(e => this.isSocialEvent(e.eventType));
      
      if (socialEvents.length >= 20) {
        await this.recordPattern({
          patternId: `active_community_${event.userId}`,
          userId: event.userId,
          patternType: 'positive',
          description: 'Active community engagement',
          frequency: socialEvents.length,
          confidence: 85,
          impactScore: 15,
          firstObserved: socialEvents[0].timestamp,
          lastObserved: event.timestamp,
          examples: socialEvents.slice(-3)
        });
      }
    }
  }

  /**
   * Record a behavioral pattern
   */
  private async recordPattern(pattern: BehaviorPattern): Promise<void> {
    if (!this.behaviorPatterns.has(pattern.userId)) {
      this.behaviorPatterns.set(pattern.userId, []);
    }
    
    const userPatterns = this.behaviorPatterns.get(pattern.userId)!;
    
    // Check if pattern already exists
    const existingPattern = userPatterns.find(p => p.patternId === pattern.patternId);
    
    if (existingPattern) {
      // Update existing pattern
      existingPattern.frequency = pattern.frequency;
      existingPattern.lastObserved = pattern.lastObserved;
      existingPattern.examples = pattern.examples;
    } else {
      // Add new pattern
      userPatterns.push(pattern);
    }

    console.log(`🔍 Recorded ${pattern.patternType} pattern: ${pattern.description} for user ${pattern.userId}`);
  }

  // ==================================================================================
  // PRIVATE HELPER METHODS
  // ==================================================================================

  private getUserEventsInTimeframe(userId: number, timeframe: string): UserBehaviorEvent[] {
    const userEvents = this.userEvents.get(userId) || [];
    const now = new Date();
    const cutoffTime = this.getTimeframeCutoff(now, timeframe);
    
    return userEvents.filter(event => event.timestamp >= cutoffTime);
  }

  private getTimeframeCutoff(now: Date, timeframe: string): Date {
    const cutoff = new Date(now);
    
    switch (timeframe) {
      case 'daily':
        cutoff.setDate(cutoff.getDate() - 1);
        break;
      case 'weekly':
        cutoff.setDate(cutoff.getDate() - 7);
        break;
      case 'monthly':
        cutoff.setMonth(cutoff.getMonth() - 1);
        break;
      case 'quarterly':
        cutoff.setMonth(cutoff.getMonth() - 3);
        break;
      case 'yearly':
        cutoff.setFullYear(cutoff.getFullYear() - 1);
        break;
    }
    
    return cutoff;
  }

  private groupEventsBySessions(events: UserBehaviorEvent[]): UserBehaviorEvent[][] {
    if (events.length === 0) return [];
    
    const sessions: UserBehaviorEvent[][] = [];
    let currentSession: UserBehaviorEvent[] = [];
    
    // Sort events by timestamp
    const sortedEvents = [...events].sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    
    for (let i = 0; i < sortedEvents.length; i++) {
      const event = sortedEvents[i];
      
      if (currentSession.length === 0) {
        currentSession.push(event);
      } else {
        const lastEvent = currentSession[currentSession.length - 1];
        const timeDiff = event.timestamp.getTime() - lastEvent.timestamp.getTime();
        
        // If more than 30 minutes between events, start new session
        if (timeDiff > 30 * 60 * 1000) {
          sessions.push(currentSession);
          currentSession = [event];
        } else {
          currentSession.push(event);
        }
      }
    }
    
    if (currentSession.length > 0) {
      sessions.push(currentSession);
    }
    
    return sessions;
  }

  private calculateSessionDuration(session: UserBehaviorEvent[]): number {
    if (session.length < 2) return 0;
    
    const start = session[0].timestamp.getTime();
    const end = session[session.length - 1].timestamp.getTime();
    
    return (end - start) / (1000 * 60); // Duration in minutes
  }

  private calculateFeatureUsage(events: UserBehaviorEvent[]): Record<string, number> {
    const usage: Record<string, number> = {};
    
    events.forEach(event => {
      if (event.eventType === 'feature_used' && event.eventData.feature) {
        const feature = event.eventData.feature;
        usage[feature] = (usage[feature] || 0) + 1;
      }
    });
    
    return usage;
  }

  private calculateChannelPreference(events: UserBehaviorEvent[]): Record<string, number> {
    const preference: Record<string, number> = {};
    
    events.forEach(event => {
      preference[event.channel] = (preference[event.channel] || 0) + 1;
    });
    
    return preference;
  }

  private calculateAverageOrderValue(events: UserBehaviorEvent[]): number {
    const purchaseEvents = events.filter(e => 
      e.eventType === 'purchase_completed' && e.eventData.amount
    );
    
    if (purchaseEvents.length === 0) return 0;
    
    const totalValue = purchaseEvents.reduce((sum, event) => 
      sum + (event.eventData.amount || 0), 0
    );
    
    return totalValue / purchaseEvents.length;
  }

  private calculatePaymentReliability(onTime: number, late: number, missed: number): number {
    const total = onTime + late + missed;
    if (total === 0) return 50; // Neutral score for no payment history
    
    // Weight: on-time = 100%, late = 50%, missed = 0%
    const weightedScore = (onTime * 100 + late * 50 + missed * 0) / total;
    return Math.round(weightedScore);
  }

  private calculateSocialEngagement(socialEvents: UserBehaviorEvent[]): number {
    // Simple engagement score based on activity volume
    const score = Math.min(socialEvents.length * 2, 100);
    return Math.round(score);
  }

  private async detectSuspiciousActivity(userId: number, events: UserBehaviorEvent[]): Promise<number> {
    const suspiciousPatterns = this.behaviorPatterns.get(userId)?.filter(p => 
      p.patternType === 'suspicious'
    ) || [];
    
    return suspiciousPatterns.length;
  }

  private async detectPatternAnomalies(userId: number, events: UserBehaviorEvent[]): Promise<number> {
    // Simple anomaly detection based on timing and frequency
    let anomalies = 0;
    
    // Check for unusual activity spikes
    const dailyActivity = this.groupEventsByDay(events);
    const avgDaily = dailyActivity.reduce((sum, day) => sum + day.length, 0) / dailyActivity.length;
    
    dailyActivity.forEach(day => {
      if (day.length > avgDaily * 3) { // 3x average activity
        anomalies++;
      }
    });
    
    return anomalies;
  }

  private async calculateRiskScore(userId: number, events: UserBehaviorEvent[]): Promise<number> {
    const suspiciousActivity = await this.detectSuspiciousActivity(userId, events);
    const anomalies = await this.detectPatternAnomalies(userId, events);
    
    // Risk factors
    let riskScore = 0;
    
    // Suspicious patterns increase risk
    riskScore += suspiciousActivity * 10;
    
    // Anomalies increase risk
    riskScore += anomalies * 5;
    
    // High-frequency unusual hours activity
    const midnightEvents = events.filter(e => {
      const hour = e.timestamp.getHours();
      return hour >= 2 && hour <= 5;
    });
    riskScore += Math.min(midnightEvents.length, 20);
    
    return Math.min(riskScore, 100);
  }

  private groupEventsByDay(events: UserBehaviorEvent[]): UserBehaviorEvent[][] {
    const days: Map<string, UserBehaviorEvent[]> = new Map();
    
    events.forEach(event => {
      const dayKey = event.timestamp.toISOString().split('T')[0];
      if (!days.has(dayKey)) {
        days.set(dayKey, []);
      }
      days.get(dayKey)!.push(event);
    });
    
    return Array.from(days.values());
  }

  private isCommerceEvent(eventType: BehaviorEventType): boolean {
    return ['product_view', 'product_search', 'add_to_cart', 'remove_from_cart', 
            'purchase_attempt', 'purchase_completed', 'purchase_failed'].includes(eventType);
  }

  private isSocialEvent(eventType: BehaviorEventType): boolean {
    return ['seller_follow', 'seller_unfollow', 'product_like', 'product_share',
            'review_written', 'message_sent', 'referral_made'].includes(eventType);
  }

  private getEmptyAnalytics(userId: number, timeframe: string): BehaviorAnalytics {
    return {
      userId,
      timeframe: timeframe as any,
      sessionCount: 0,
      avgSessionDuration: 0,
      totalTimeSpent: 0,
      featureUsage: {},
      channelPreference: {},
      productsViewed: 0,
      searchesPerformed: 0,
      purchaseAttempts: 0,
      purchaseCompletions: 0,
      conversionRate: 0,
      avgOrderValue: 0,
      creditRequests: 0,
      onTimePayments: 0,
      latePayments: 0,
      missedPayments: 0,
      paymentReliability: 50,
      savingsActivity: 0,
      sellersFollowed: 0,
      reviewsWritten: 0,
      referralsMade: 0,
      socialEngagement: 0,
      suspiciousActivity: 0,
      patternAnomalies: 0,
      riskScore: 0
    };
  }

  // Additional helper methods for credit insights
  private calculatePaymentConsistency(analytics: BehaviorAnalytics): number {
    return analytics.paymentReliability;
  }

  private calculatePaymentTiming(userId: number): number {
    // Simplified implementation
    return 75;
  }

  private calculateEngagementStability(userId: number): number {
    // Simplified implementation
    return 80;
  }

  private calculateFeatureMastery(analytics: BehaviorAnalytics): number {
    const features = Object.keys(analytics.featureUsage);
    return Math.min(features.length * 10, 100);
  }

  private calculateCommunityTrust(analytics: BehaviorAnalytics): number {
    return Math.min(analytics.socialEngagement + (analytics.reviewsWritten * 5), 100);
  }

  private calculateReferralNetwork(analytics: BehaviorAnalytics): number {
    return Math.min(analytics.referralsMade * 10, 100);
  }

  private calculateLoyaltyIndicators(analytics: BehaviorAnalytics): number {
    return Math.min(analytics.sessionCount * 2, 100);
  }

  private calculateReputationBuilding(analytics: BehaviorAnalytics): number {
    return Math.min((analytics.reviewsWritten * 10) + (analytics.referralsMade * 5), 100);
  }

  private identifyRiskFlags(patterns: BehaviorPattern[]): string[] {
    const riskFlags: string[] = [];
    
    patterns.forEach(pattern => {
      if (pattern.patternType === 'suspicious') {
        riskFlags.push(pattern.description);
      }
    });
    
    return riskFlags;
  }

  private calculateFraudIndicators(patterns: BehaviorPattern[]): number {
    const fraudPatterns = patterns.filter(p => 
      p.patternType === 'suspicious' && p.confidence > 80
    );
    
    return Math.min(fraudPatterns.length * 10, 100);
  }

  private calculateOverallCreditBehaviorScore(factors: {
    paymentConsistency: number;
    engagementStability: number;
    communityTrust: number;
    riskFlags: number;
  }): number {
    const baseScore = (
      factors.paymentConsistency * 0.4 +
      factors.engagementStability * 0.3 +
      factors.communityTrust * 0.3
    );
    
    // Deduct for risk flags
    const riskPenalty = factors.riskFlags * 10;
    
    return Math.max(0, Math.min(100, baseScore - riskPenalty));
  }

  private getPaymentMethodPreference(userId: number): Record<string, number> {
    // Simplified implementation
    return { 'mobile_money': 80, 'cash': 20 };
  }

  private determineCreditWorthiness(score: number, riskFlags: number): 'high' | 'medium' | 'low' | 'insufficient_data' {
    if (score < 30) return 'insufficient_data';
    if (riskFlags > 2) return 'low';
    if (score >= 80) return 'high';
    if (score >= 60) return 'medium';
    return 'low';
  }

  private calculateRecommendedCreditLimit(score: number, analytics: BehaviorAnalytics): number {
    const baseLimit = 100; // GHS 100 base
    const scoreMultiplier = score / 100;
    const orderValueMultiplier = Math.min(analytics.avgOrderValue / 50, 2);
    
    return Math.round(baseLimit * scoreMultiplier * orderValueMultiplier);
  }

  private calculateConfidenceLevel(userId: number): number {
    const userEvents = this.userEvents.get(userId) || [];
    const patterns = this.behaviorPatterns.get(userId) || [];
    
    // Confidence based on data volume and pattern consistency
    const dataPoints = userEvents.length;
    const consistentPatterns = patterns.filter(p => p.confidence > 80).length;
    
    let confidence = Math.min(dataPoints * 2, 70); // Max 70 from data volume
    confidence += Math.min(consistentPatterns * 10, 30); // Max 30 from patterns
    
    return Math.min(confidence, 100);
  }
}

// Export singleton instance
export const behavioralAnalytics = BehavioralAnalyticsService.getInstance();