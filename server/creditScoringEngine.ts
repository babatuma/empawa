import { storage } from "./storage";
import type { CreditProfile, LedgerEntry, User } from "@shared/schema";
import { behavioralAnalytics, type CreditBehaviorInsights } from "./services/behavioralAnalytics";

export interface CreditScoreFactors {
  paymentHistory: number;        // 40% weight - on-time payment rate
  creditUtilization: number;     // 25% weight - credit vs cash sales ratio
  accountAge: number;            // 15% weight - how long selling on platform
  salesVolume: number;           // 10% weight - total sales volume
  socialEngagement: number;      // 5% weight - followers, ratings
  kycVerification: number;       // 5% weight - verification level
}

export class CreditScoringEngine {
  // Main credit score calculation (enhanced with behavioral analytics)
  async calculateCreditScore(sellerId: number): Promise<number> {
    const factors = await this.calculateScoreFactors(sellerId);
    
    // Get behavioral insights to enhance scoring
    let behavioralBonus = 0;
    try {
      const behaviorInsights = await behavioralAnalytics.getCreditBehaviorInsights(sellerId);
      behavioralBonus = this.calculateBehavioralBonus(behaviorInsights);
    } catch (error) {
      console.warn(`Could not get behavioral insights for user ${sellerId}:`, error);
    }
    
    // Weighted score calculation (0-100 scale) + behavioral enhancement
    const baseScore = Math.round(
      factors.paymentHistory * 0.40 +
      factors.creditUtilization * 0.25 +
      factors.accountAge * 0.15 +
      factors.salesVolume * 0.10 +
      factors.socialEngagement * 0.05 +
      factors.kycVerification * 0.05
    );

    const enhancedScore = baseScore + behavioralBonus;
    return Math.min(Math.max(enhancedScore, 0), 100); // Clamp between 0-100
  }

  // Calculate individual scoring factors (public for API access)
  async calculateScoreFactors(sellerId: number): Promise<CreditScoreFactors> {
    const user = await storage.getUser(sellerId);
    const ledgerEntries = await storage.getLedgerEntriesBySeller(sellerId);
    const sellerProfile = await storage.getSellerProfile(sellerId);
    
    if (!user) {
      throw new Error(`User ${sellerId} not found`);
    }

    const now = new Date();
    const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);

    // Filter recent entries (90 days)
    const recentEntries = ledgerEntries.filter(entry => 
      new Date(entry.createdAt) >= ninetyDaysAgo
    );

    return {
      paymentHistory: await this.calculatePaymentHistoryScore(ledgerEntries),
      creditUtilization: this.calculateCreditUtilizationScore(recentEntries),
      accountAge: this.calculateAccountAgeScore(user.createdAt),
      salesVolume: this.calculateSalesVolumeScore(recentEntries),
      socialEngagement: this.calculateSocialEngagementScore(sellerProfile),
      kycVerification: this.calculateKycScore(user)
    };
  }

  // Payment History Score (40% weight) - Most important factor
  private async calculatePaymentHistoryScore(entries: LedgerEntry[]): Promise<number> {
    const creditSales = entries.filter(entry => entry.entryType === 'sale_credit');
    
    if (creditSales.length === 0) {
      return 50; // Neutral score for sellers with no credit history
    }

    let onTimePayments = 0;
    let totalPayments = 0;

    for (const sale of creditSales) {
      if (sale.status === 'closed') {
        totalPayments++;
        
        // Find corresponding repayment entry
        const repayments = entries.filter(entry => 
          entry.entryType === 'repayment' && 
          entry.createdAt > sale.createdAt &&
          entry.createdAt <= new Date(sale.createdAt.getTime() + (7 * 24 * 60 * 60 * 1000)) // Within 7 days of sale
        );

        if (repayments.length > 0) {
          const repayment = repayments[0];
          if (sale.dueDate && new Date(repayment.createdAt) <= new Date(sale.dueDate)) {
            onTimePayments++;
          }
        }
      } else if (sale.status === 'overdue') {
        totalPayments++;
        // Overdue payments don't count as on-time
      }
    }

    if (totalPayments === 0) return 50;
    
    const onTimeRate = onTimePayments / totalPayments;
    return Math.round(onTimeRate * 100);
  }

  // Credit Utilization Score (25% weight)
  private calculateCreditUtilizationScore(entries: LedgerEntry[]): number {
    const sales = entries.filter(entry => 
      entry.entryType === 'sale_cash' || entry.entryType === 'sale_credit'
    );

    if (sales.length === 0) return 50;

    const cashSales = sales.filter(entry => entry.entryType === 'sale_cash');
    const creditSales = sales.filter(entry => entry.entryType === 'sale_credit');

    const totalSalesValue = sales.reduce((sum, entry) => sum + parseFloat(entry.amount), 0);
    const creditSalesValue = creditSales.reduce((sum, entry) => sum + parseFloat(entry.amount), 0);

    if (totalSalesValue === 0) return 50;

    const creditRatio = creditSalesValue / totalSalesValue;
    
    // Optimal credit utilization is 20-30% of total sales
    if (creditRatio >= 0.20 && creditRatio <= 0.30) {
      return 100;
    } else if (creditRatio < 0.20) {
      return Math.round(80 + (creditRatio / 0.20) * 20);
    } else {
      // Penalize high credit utilization (risky)
      const excessRatio = Math.min((creditRatio - 0.30) / 0.40, 1); // Cap at 70%
      return Math.round(80 - (excessRatio * 50));
    }
  }

  // Account Age Score (15% weight)
  private calculateAccountAgeScore(createdAt: Date): number {
    const now = new Date();
    const accountAgeMs = now.getTime() - new Date(createdAt).getTime();
    const accountAgeDays = accountAgeMs / (1000 * 60 * 60 * 24);

    // Score increases over time, plateauing at 365 days
    if (accountAgeDays >= 365) {
      return 100;
    } else if (accountAgeDays >= 180) {
      return 85;
    } else if (accountAgeDays >= 90) {
      return 70;
    } else if (accountAgeDays >= 30) {
      return 55;
    } else {
      return Math.round(30 + (accountAgeDays / 30) * 25);
    }
  }

  // Sales Volume Score (10% weight)
  private calculateSalesVolumeScore(entries: LedgerEntry[]): number {
    const sales = entries.filter(entry => 
      entry.entryType === 'sale_cash' || entry.entryType === 'sale_credit'
    );

    const totalVolume = sales.reduce((sum, entry) => sum + parseFloat(entry.amount), 0);

    // Score based on total sales volume (GHS)
    if (totalVolume >= 5000) {
      return 100;
    } else if (totalVolume >= 2000) {
      return 85;
    } else if (totalVolume >= 1000) {
      return 70;
    } else if (totalVolume >= 500) {
      return 55;
    } else if (totalVolume >= 100) {
      return 40;
    } else {
      return Math.round((totalVolume / 100) * 40);
    }
  }

  // Social Engagement Score (5% weight)
  private calculateSocialEngagementScore(profile: any): number {
    if (!profile) return 0;

    let score = 0;
    
    // Followers count (up to 30 points)
    const followers = profile.followersCount || 0;
    score += Math.min(followers / 100 * 30, 30);
    
    // Ratings (up to 40 points)
    const rating = parseFloat(profile.ratingAvg || '0');
    score += (rating / 5) * 40;
    
    // Verification badge (30 points)
    if (profile.isVerified) {
      score += 30;
    }

    return Math.round(score);
  }

  // KYC Verification Score (5% weight)
  private calculateKycScore(user: User): number {
    switch (user.kycLevel) {
      case 'none':
        return 0;
      case 'phone':
        return 50;
      case 'ghana_card':
        return 100;
      default:
        return 0;
    }
  }

  // Update credit profile for a seller
  async updateCreditProfile(sellerId: number): Promise<CreditProfile> {
    const score = await this.calculateCreditScore(sellerId);
    const factors = await this.calculateScoreFactors(sellerId);
    const ledgerEntries = await storage.getLedgerEntriesBySeller(sellerId);
    
    const now = new Date();
    const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    
    const recentEntries = ledgerEntries.filter(entry => 
      new Date(entry.createdAt) >= ninetyDaysAgo
    );

    const totalSales90d = recentEntries
      .filter(entry => entry.entryType === 'sale_cash' || entry.entryType === 'sale_credit')
      .reduce((sum, entry) => sum + parseFloat(entry.amount), 0);

    const creditSales90d = recentEntries
      .filter(entry => entry.entryType === 'sale_credit')
      .reduce((sum, entry) => sum + parseFloat(entry.amount), 0);

    const creditSales = ledgerEntries.filter(entry => entry.entryType === 'sale_credit');
    const closedCreditSales = creditSales.filter(entry => entry.status === 'closed');
    const onTimeRate = creditSales.length > 0 ? closedCreditSales.length / creditSales.length : 0;
    
    const profileUpdate = {
      scoreV1: score,
      totalSales90d: totalSales90d.toString(),
      creditSales90d: creditSales90d.toString(),
      onTimeRepaymentsRate: (onTimeRate * 100).toString(),
      disputesRate: '0', // TODO: Calculate from reports/disputes
      lastCalcAt: now,
    };

    return await storage.updateCreditProfile(sellerId, profileUpdate);
  }

  // Batch job to update all seller credit profiles
  async updateAllCreditProfiles(): Promise<void> {
    console.log('Starting batch credit score calculation...');
    
    // Get all sellers with recent activity
    const users = await storage.getAllUsers();
    const sellers = users.filter(user => user.role === 'seller');
    
    for (const seller of sellers) {
      try {
        await this.updateCreditProfile(seller.id);
        console.log(`Updated credit profile for seller ${seller.id}`);
      } catch (error) {
        console.error(`Failed to update credit profile for seller ${seller.id}:`, error);
      }
    }
    
    console.log(`Completed batch credit score calculation for ${sellers.length} sellers`);
  }

  // Calculate behavioral bonus from behavioral analytics
  private calculateBehavioralBonus(insights: CreditBehaviorInsights): number {
    let bonus = 0;
    
    // Payment consistency bonus/penalty
    if (insights.paymentConsistency >= 90) bonus += 5;
    else if (insights.paymentConsistency <= 50) bonus -= 5;
    
    // Engagement stability bonus
    if (insights.engagementStability >= 80) bonus += 3;
    
    // Community trust bonus
    if (insights.communityTrust >= 70) bonus += 2;
    
    // Risk penalty
    if (insights.riskFlags.length > 0) bonus -= insights.riskFlags.length * 2;
    if (insights.fraudIndicators > 50) bonus -= 10;
    
    // Credit worthiness adjustment
    switch (insights.creditWorthiness) {
      case 'high': bonus += 5; break;
      case 'low': bonus -= 5; break;
      case 'insufficient_data': bonus += 0; break;
    }
    
    return Math.max(-20, Math.min(20, bonus)); // Cap bonus/penalty at ±20 points
  }

  // Check if seller is loan-ready (score >= 70)
  async isLoanReady(sellerId: number): Promise<boolean> {
    const score = await this.calculateCreditScore(sellerId);
    return score >= 70;
  }
}

export const creditScoringEngine = new CreditScoringEngine();