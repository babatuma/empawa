import { storage } from "./storage";
import type { User, LedgerEntry, Order, BuyerProfile } from "@shared/schema";

interface CreditScore {
  userId: number;
  overallScore: number; // 0-1000 scale
  riskLevel: 'low' | 'medium' | 'high';
  factors: {
    paymentHistory: number;
    orderFrequency: number;
    averageOrderValue: number;
    accountAge: number;
    socialEngagement: number;
    kycVerification: number;
    loyaltyMetrics: number;
  };
  bankableProfile: {
    isEligible: boolean;
    creditLimit: number;
    riskScore: number;
    lastUpdated: Date;
  };
  trends: {
    scoreChange30d: number;
    riskTrend: 'improving' | 'stable' | 'declining';
  };
}

interface BehavioralMetrics {
  totalOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  averageOrderValue: number;
  totalSpent: number;
  onTimePaymentRate: number;
  accountAgeDays: number;
  socialEngagementScore: number;
  kycLevel: number;
  streakDays: number;
  empawaCoins: number;
}

export class CreditScoringEngine {
  // Weight factors for different scoring components
  private static readonly WEIGHTS = {
    paymentHistory: 0.35,      // Most important - payment reliability
    orderFrequency: 0.20,      // Transaction frequency indicates stability
    averageOrderValue: 0.15,   // Economic capacity
    accountAge: 0.10,          // Relationship length
    socialEngagement: 0.10,    // Platform engagement
    kycVerification: 0.05,     // Identity verification
    loyaltyMetrics: 0.05,      // Platform loyalty
  };

  // Credit scoring thresholds
  private static readonly THRESHOLDS = {
    excellentScore: 800,
    goodScore: 650,
    fairScore: 500,
    poorScore: 300,
    maxCreditLimit: 5000,      // GH₵ 5,000 max credit limit
    minCreditLimit: 100,       // GH₵ 100 min credit limit
  };

  /**
   * Calculate comprehensive credit score for a user
   */
  async calculateCreditScore(userId: number): Promise<CreditScore> {
    const user = await storage.getUser(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const metrics = await this.getBehavioralMetrics(userId);
    const factors = this.calculateScoringFactors(metrics);
    const overallScore = this.calculateOverallScore(factors);
    const riskLevel = this.determineRiskLevel(overallScore);
    const bankableProfile = this.generateBankableProfile(overallScore, metrics);
    const trends = await this.calculateTrends(userId, overallScore);

    return {
      userId,
      overallScore: Math.round(overallScore),
      riskLevel,
      factors,
      bankableProfile,
      trends
    };
  }

  /**
   * Get behavioral metrics from user activity
   */
  private async getBehavioralMetrics(userId: number): Promise<BehavioralMetrics> {
    const user = await storage.getUser(userId);
    const orders = await storage.getUserOrders(userId);
    const ledgerEntries = await storage.getUserLedgerEntries(userId);
    const buyerProfile = await storage.getBuyerProfile(userId);

    const totalOrders = orders.length;
    const completedOrders = orders.filter((o: Order) => o.status === 'delivered').length;
    const cancelledOrders = orders.filter((o: Order) => o.status === 'cancelled').length;
    
    const orderValues = orders
      .filter((o: Order) => o.status === 'delivered')
      .map((o: Order) => parseFloat(o.totalAmount));
    
    const averageOrderValue = orderValues.length > 0 
      ? orderValues.reduce((sum: number, val: number) => sum + val, 0) / orderValues.length 
      : 0;
    
    const totalSpent = orderValues.reduce((sum: number, val: number) => sum + val, 0);
    
    // Calculate on-time payment rate from ledger entries
    const paymentEntries = ledgerEntries.filter((e: LedgerEntry) => 
      e.entryType === 'repayment' && e.status === 'closed'
    );
    const latePayments = ledgerEntries.filter((e: LedgerEntry) => 
      e.entryType === 'repayment' && e.status === 'overdue'
    );
    const onTimePaymentRate = paymentEntries.length > 0 
      ? (paymentEntries.length - latePayments.length) / paymentEntries.length 
      : 1.0;

    const accountAgeDays = Math.floor(
      (Date.now() - new Date(user!.createdAt!).getTime()) / (1000 * 60 * 60 * 24)
    );

    // Social engagement score based on platform activity
    const socialEngagementScore = this.calculateSocialEngagement(userId);

    // KYC level scoring
    const kycLevel = this.mapKycLevel(user!.kycLevel || 'none');

    return {
      totalOrders,
      completedOrders,
      cancelledOrders,
      averageOrderValue,
      totalSpent,
      onTimePaymentRate,
      accountAgeDays,
      socialEngagementScore: await socialEngagementScore,
      kycLevel,
      streakDays: buyerProfile?.dailyStreak || 0,
      empawaCoins: buyerProfile?.empawaCoins || 0,
    };
  }

  /**
   * Calculate individual scoring factors
   */
  private calculateScoringFactors(metrics: BehavioralMetrics): CreditScore['factors'] {
    return {
      paymentHistory: this.scorePaymentHistory(metrics),
      orderFrequency: this.scoreOrderFrequency(metrics),
      averageOrderValue: this.scoreAverageOrderValue(metrics),
      accountAge: this.scoreAccountAge(metrics),
      socialEngagement: metrics.socialEngagementScore,
      kycVerification: this.scoreKycVerification(metrics),
      loyaltyMetrics: this.scoreLoyaltyMetrics(metrics),
    };
  }

  /**
   * Score payment history (0-100)
   */
  private scorePaymentHistory(metrics: BehavioralMetrics): number {
    const { onTimePaymentRate, completedOrders, cancelledOrders } = metrics;
    
    // Base score from on-time payment rate
    let score = onTimePaymentRate * 70;
    
    // Bonus for order completion rate
    const completionRate = metrics.totalOrders > 0 
      ? completedOrders / metrics.totalOrders 
      : 0;
    score += completionRate * 20;
    
    // Penalty for cancellations
    const cancellationRate = metrics.totalOrders > 0 
      ? cancelledOrders / metrics.totalOrders 
      : 0;
    score -= cancellationRate * 10;
    
    return Math.max(0, Math.min(100, score));
  }

  /**
   * Score order frequency (0-100)
   */
  private scoreOrderFrequency(metrics: BehavioralMetrics): number {
    const { totalOrders, accountAgeDays } = metrics;
    
    if (accountAgeDays === 0) return 0;
    
    const ordersPerMonth = (totalOrders / accountAgeDays) * 30;
    
    // Score based on activity level
    if (ordersPerMonth >= 4) return 100;      // Very active (4+ orders/month)
    if (ordersPerMonth >= 2) return 80;       // Active (2-4 orders/month)
    if (ordersPerMonth >= 1) return 60;       // Regular (1-2 orders/month)
    if (ordersPerMonth >= 0.5) return 40;     // Occasional (0.5-1 order/month)
    if (ordersPerMonth >= 0.25) return 20;    // Rare (0.25-0.5 order/month)
    return 10;                                // Very rare (<0.25 order/month)
  }

  /**
   * Score average order value (0-100)
   */
  private scoreAverageOrderValue(metrics: BehavioralMetrics): number {
    const { averageOrderValue } = metrics;
    
    // Score based on spending capacity (GH₵)
    if (averageOrderValue >= 500) return 100;   // High value orders
    if (averageOrderValue >= 200) return 80;    // Medium-high value
    if (averageOrderValue >= 100) return 60;    // Medium value
    if (averageOrderValue >= 50) return 40;     // Low-medium value
    if (averageOrderValue >= 20) return 20;     // Low value
    return 10;                                  // Very low value
  }

  /**
   * Score account age (0-100)
   */
  private scoreAccountAge(metrics: BehavioralMetrics): number {
    const { accountAgeDays } = metrics;
    
    // Score based on relationship length
    if (accountAgeDays >= 365) return 100;      // 1+ years
    if (accountAgeDays >= 180) return 80;       // 6+ months
    if (accountAgeDays >= 90) return 60;        // 3+ months
    if (accountAgeDays >= 30) return 40;        // 1+ month
    if (accountAgeDays >= 7) return 20;         // 1+ week
    return 10;                                  // Less than a week
  }

  /**
   * Score KYC verification level (0-100)
   */
  private scoreKycVerification(metrics: BehavioralMetrics): number {
    return metrics.kycLevel * 25; // 0-4 scale to 0-100
  }

  /**
   * Score loyalty metrics (0-100)
   */
  private scoreLoyaltyMetrics(metrics: BehavioralMetrics): number {
    const { streakDays, empawaCoins } = metrics;
    
    let score = 0;
    
    // Streak contribution (0-50)
    if (streakDays >= 90) score += 50;
    else if (streakDays >= 30) score += 40;
    else if (streakDays >= 14) score += 30;
    else if (streakDays >= 7) score += 20;
    else if (streakDays >= 3) score += 10;
    
    // Empawa coins contribution (0-50)
    if (empawaCoins >= 10000) score += 50;
    else if (empawaCoins >= 5000) score += 40;
    else if (empawaCoins >= 2000) score += 30;
    else if (empawaCoins >= 1000) score += 20;
    else if (empawaCoins >= 500) score += 10;
    
    return Math.min(100, score);
  }

  /**
   * Calculate social engagement score
   */
  private async calculateSocialEngagement(userId: number): Promise<number> {
    // This would typically analyze:
    // - Channel follows
    // - Post likes/shares
    // - Comment activity
    // - Message responsiveness
    // - Platform usage frequency
    
    // Simplified implementation
    const follows = await storage.getUserFollows(userId);
    const messages = await storage.getUserMessages(userId);
    
    let score = 0;
    
    // Following activity (0-30)
    if (follows.length >= 20) score += 30;
    else if (follows.length >= 10) score += 20;
    else if (follows.length >= 5) score += 15;
    else if (follows.length >= 1) score += 10;
    
    // Messaging activity (0-40)
    if (messages.length >= 100) score += 40;
    else if (messages.length >= 50) score += 30;
    else if (messages.length >= 20) score += 20;
    else if (messages.length >= 5) score += 10;
    
    // Platform engagement bonus (0-30)
    // This would include likes, shares, comments, etc.
    score += 15; // Base engagement score
    
    return Math.min(100, score);
  }

  /**
   * Map KYC level to numeric score
   */
  private mapKycLevel(kycLevel: string): number {
    switch (kycLevel) {
      case 'none': return 0;
      case 'phone': return 1;
      case 'basic': return 2;
      case 'enhanced': return 3;
      case 'full': return 4;
      default: return 0;
    }
  }

  /**
   * Calculate overall weighted score
   */
  private calculateOverallScore(factors: CreditScore['factors']): number {
    const weighted = 
      factors.paymentHistory * CreditScoringEngine.WEIGHTS.paymentHistory +
      factors.orderFrequency * CreditScoringEngine.WEIGHTS.orderFrequency +
      factors.averageOrderValue * CreditScoringEngine.WEIGHTS.averageOrderValue +
      factors.accountAge * CreditScoringEngine.WEIGHTS.accountAge +
      factors.socialEngagement * CreditScoringEngine.WEIGHTS.socialEngagement +
      factors.kycVerification * CreditScoringEngine.WEIGHTS.kycVerification +
      factors.loyaltyMetrics * CreditScoringEngine.WEIGHTS.loyaltyMetrics;

    // Convert to 0-1000 scale
    return weighted * 10;
  }

  /**
   * Determine risk level based on score
   */
  private determineRiskLevel(score: number): 'low' | 'medium' | 'high' {
    if (score >= CreditScoringEngine.THRESHOLDS.goodScore) return 'low';
    if (score >= CreditScoringEngine.THRESHOLDS.fairScore) return 'medium';
    return 'high';
  }

  /**
   * Generate bankable profile information
   */
  private generateBankableProfile(score: number, metrics: BehavioralMetrics): CreditScore['bankableProfile'] {
    const isEligible = score >= CreditScoringEngine.THRESHOLDS.fairScore && 
                      metrics.kycLevel >= 2 &&
                      metrics.accountAgeDays >= 30;

    let creditLimit = 0;
    if (isEligible) {
      // Calculate credit limit based on score and spending patterns
      const baseLimit = (score / 1000) * CreditScoringEngine.THRESHOLDS.maxCreditLimit;
      const spendingMultiplier = Math.min(3, metrics.averageOrderValue / 100);
      creditLimit = Math.max(
        CreditScoringEngine.THRESHOLDS.minCreditLimit,
        Math.min(CreditScoringEngine.THRESHOLDS.maxCreditLimit, baseLimit * spendingMultiplier)
      );
    }

    const riskScore = 1000 - score; // Inverse of credit score

    return {
      isEligible,
      creditLimit: Math.round(creditLimit),
      riskScore: Math.round(riskScore),
      lastUpdated: new Date(),
    };
  }

  /**
   * Calculate scoring trends
   */
  private async calculateTrends(userId: number, currentScore: number): Promise<CreditScore['trends']> {
    // This would typically compare with historical scores
    // For now, we'll simulate trend analysis
    
    const scoreChange30d = Math.floor(Math.random() * 100 - 50); // Simulated change
    
    let riskTrend: 'improving' | 'stable' | 'declining';
    if (scoreChange30d > 20) riskTrend = 'improving';
    else if (scoreChange30d < -20) riskTrend = 'declining';
    else riskTrend = 'stable';

    return {
      scoreChange30d,
      riskTrend,
    };
  }

  /**
   * Generate credit report for partners (banks/insurers)
   */
  async generatePartnerCreditReport(userId: number): Promise<{
    userId: number;
    score: number;
    riskLevel: string;
    eligibility: boolean;
    creditLimit: number;
    keyFactors: string[];
    lastUpdated: Date;
  }> {
    const creditScore = await this.calculateCreditScore(userId);
    
    const keyFactors = [];
    if (creditScore.factors.paymentHistory > 80) keyFactors.push('Excellent payment history');
    if (creditScore.factors.orderFrequency > 70) keyFactors.push('High transaction frequency');
    if (creditScore.factors.averageOrderValue > 60) keyFactors.push('Strong spending capacity');
    if (creditScore.factors.accountAge > 50) keyFactors.push('Established account');
    if (creditScore.factors.kycVerification === 100) keyFactors.push('Fully verified identity');

    return {
      userId,
      score: creditScore.overallScore,
      riskLevel: creditScore.riskLevel,
      eligibility: creditScore.bankableProfile.isEligible,
      creditLimit: creditScore.bankableProfile.creditLimit,
      keyFactors,
      lastUpdated: creditScore.bankableProfile.lastUpdated,
    };
  }

  /**
   * Update user's credit score in storage
   */
  async updateStoredCreditScore(userId: number): Promise<void> {
    const creditScore = await this.calculateCreditScore(userId);
    await storage.updateUserCreditScore(userId, {
      score: creditScore.overallScore,
      riskLevel: creditScore.riskLevel,
      creditLimit: creditScore.bankableProfile.creditLimit,
      lastUpdated: new Date(),
    });
  }
}

export const creditScoringEngine = new CreditScoringEngine();