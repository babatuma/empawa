// Reference Integration Service - Deep integration with seller tiers, credit scoring, and mobile money
import { storage } from '../storage';
import { creditScoringEngine } from '../creditScoring';
import { mobileMoneyService } from '../mobileMoneyService';
import { ReferenceTransaction } from '@shared/schema';

export interface IntegratedReferenceProfile {
  userId: number;
  referenceActivity: {
    totalCreated: number;
    successfulDeals: number;
    averageDealValue: number;
    preferredProducts: string[];
    reliabilityScore: number;
  };
  creditImpact: {
    currentScore: number;
    referenceBehaviorContribution: number;
    paymentPatterns: 'excellent' | 'good' | 'fair' | 'poor';
    riskLevel: 'low' | 'medium' | 'high';
  };
  sellerTierBenefits: {
    currentTier: 'bronze' | 'silver' | 'gold';
    referenceQuota: number;
    priorityMatching: boolean;
    reducedFees: boolean;
  };
  mobileMoneyIntegration: {
    linkedAccounts: string[];
    autoPaymentEnabled: boolean;
    transactionHistory: any[];
  };
}

export class ReferenceIntegrationService {
  
  // Integrate reference code creation with seller tier system
  static async createTierAwareReference(params: {
    sellerId: number;
    buyerId: number;
    productName: string;
    estimatedPrice?: number;
  }): Promise<{ referenceCode: string; tierBenefits: any } | null> {
    try {
      const seller = await storage.getUser(params.sellerId);
      if (!seller || seller.role !== 'seller') {
        throw new Error('Invalid seller');
      }
      
      // Get seller tier and benefits
      const tierInfo = await this.getSellerTierInfo(params.sellerId);
      
      // Check if seller has remaining reference quota
      if (!await this.checkReferenceQuota(params.sellerId, tierInfo.currentTier)) {
        throw new Error('Reference quota exceeded for current tier');
      }
      
      // Create reference with tier-specific benefits
      const referenceCode = await this.createReferenceWithTierBenefits(params, tierInfo);
      
      // Update seller metrics
      await this.updateSellerReferenceMetrics(params.sellerId);
      
      console.log(`⭐ Created tier-aware reference ${referenceCode} for ${tierInfo.currentTier} seller`);
      
      return {
        referenceCode,
        tierBenefits: tierInfo
      };
      
    } catch (error) {
      console.error('❌ Error creating tier-aware reference:', error);
      return null;
    }
  }

  // Deep credit scoring integration
  static async updateCreditScoreFromReferenceActivity(
    userId: number,
    referenceActivity: {
      type: 'created' | 'completed' | 'cancelled';
      dealValue?: number;
      responseTime?: number;
      sellerRating?: number;
    }
  ): Promise<void> {
    try {
      const user = await storage.getUser(userId);
      if (!user) return;
      
      // Calculate reference behavior score
      const behaviorScore = await this.calculateReferenceBehaviorScore(userId, referenceActivity);
      
      // Update credit score with reference component
      await creditScoringEngine.updateScore(userId, {
        referenceActivity: {
          behaviorScore,
          recentActivity: referenceActivity.type,
          dealValue: referenceActivity.dealValue,
          reliability: this.calculateReliabilityFromResponse(referenceActivity.responseTime)
        }
      });
      
      console.log(`📊 Updated credit score for user ${userId} based on reference activity`);
      
    } catch (error) {
      console.error('❌ Error updating credit score from reference activity:', error);
    }
  }

  // Mobile money integration for reference transactions
  static async setupMobileMoneyForReference(params: {
    referenceCode: string;
    buyerPhone: string;
    sellerPhone: string;
    amount: number;
    escrowEnabled?: boolean;
  }): Promise<{ transactionId: string; escrowId?: string } | null> {
    try {
      const transaction = await storage.getReferenceTransactionByCode(params.referenceCode);
      if (!transaction) return null;
      
      if (params.escrowEnabled) {
        // Set up escrow payment
        const escrowResult = await this.setupEscrowPayment(params);
        if (escrowResult) {
          await storage.updateReferenceTransaction(transaction.id!, {
            paymentStatus: 'escrowed',
            paymentTransactionId: escrowResult.transactionId,
            metadata: JSON.stringify({
              ...JSON.parse(transaction.metadata || '{}'),
              escrowId: escrowResult.escrowId,
              mobileMoneySetup: true
            })
          });
          
          return escrowResult;
        }
      } else {
        // Regular mobile money setup
        const paymentResult = await mobileMoneyService.initializePayment({
          amount: params.amount,
          fromPhone: params.buyerPhone,
          toPhone: params.sellerPhone,
          reference: params.referenceCode,
          description: `Payment for reference ${params.referenceCode}`
        });
        
        if (paymentResult.success) {
          await storage.updateReferenceTransaction(transaction.id!, {
            paymentStatus: 'initialized',
            paymentTransactionId: paymentResult.transactionId
          });
          
          return { transactionId: paymentResult.transactionId };
        }
      }
      
      return null;
      
    } catch (error) {
      console.error('❌ Error setting up mobile money for reference:', error);
      return null;
    }
  }

  // Complete payment processing for references
  static async processReferencePayment(
    referenceCode: string,
    paymentConfirmation: any
  ): Promise<boolean> {
    try {
      const transaction = await storage.getReferenceTransactionByCode(referenceCode);
      if (!transaction) return false;
      
      // Verify payment with mobile money service
      const paymentVerified = await mobileMoneyService.verifyPayment(
        transaction.paymentTransactionId!
      );
      
      if (paymentVerified) {
        // Update transaction status
        await storage.updateReferenceTransaction(transaction.id!, {
          status: 'completed',
          paymentStatus: 'completed',
          completedAt: new Date()
        });
        
        // Update credit scores for both parties
        await this.updateCreditScoreFromReferenceActivity(transaction.buyerId, {
          type: 'completed',
          dealValue: parseFloat(transaction.actualPrice || '0'),
          responseTime: this.calculateResponseTime(transaction)
        });
        
        if (transaction.sellerId) {
          await this.updateCreditScoreFromReferenceActivity(transaction.sellerId, {
            type: 'completed',
            dealValue: parseFloat(transaction.actualPrice || '0'),
            responseTime: this.calculateResponseTime(transaction)
          });
        }
        
        console.log(`💳 Completed payment processing for reference ${referenceCode}`);
        return true;
      }
      
      return false;
      
    } catch (error) {
      console.error('❌ Error processing reference payment:', error);
      return false;
    }
  }

  // Get comprehensive user profile with all integrations
  static async getIntegratedUserProfile(userId: number): Promise<IntegratedReferenceProfile | null> {
    try {
      const user = await storage.getUser(userId);
      if (!user) return null;
      
      // Get reference activity
      const referenceActivity = await this.getUserReferenceActivity(userId);
      
      // Get credit information
      const creditInfo = await this.getUserCreditInfo(userId);
      
      // Get seller tier info (if applicable)
      const tierInfo = user.role === 'seller' 
        ? await this.getSellerTierInfo(userId)
        : this.getDefaultTierInfo();
      
      // Get mobile money integration
      const mobileMoneyInfo = await this.getUserMobileMoneyInfo(userId);
      
      return {
        userId,
        referenceActivity,
        creditImpact: creditInfo,
        sellerTierBenefits: tierInfo,
        mobileMoneyIntegration: mobileMoneyInfo
      };
      
    } catch (error) {
      console.error('❌ Error getting integrated user profile:', error);
      return null;
    }
  }

  // Analytics for integrated systems
  static async getIntegrationAnalytics(): Promise<any> {
    try {
      return {
        tierDistribution: await this.getTierDistribution(),
        creditImpactMetrics: await this.getCreditImpactMetrics(),
        mobileMoneyAdoption: await this.getMobileMoneyAdoption(),
        crossSystemConversion: await this.getCrossSystemConversion()
      };
    } catch (error) {
      console.error('❌ Error getting integration analytics:', error);
      return {};
    }
  }

  // Helper methods
  private static async getSellerTierInfo(sellerId: number): Promise<any> {
    // This would integrate with seller tier system
    return {
      currentTier: 'bronze' as const,
      referenceQuota: 50,
      priorityMatching: false,
      reducedFees: false,
      tierProgress: {
        currentPoints: 100,
        nextTierRequirement: 500,
        progressPercentage: 20
      }
    };
  }

  private static getDefaultTierInfo(): any {
    return {
      currentTier: 'bronze' as const,
      referenceQuota: 10,
      priorityMatching: false,
      reducedFees: false
    };
  }

  private static async checkReferenceQuota(sellerId: number, tier: string): Promise<boolean> {
    // Check monthly quota based on tier
    const quotas = { bronze: 50, silver: 200, gold: 500 };
    const maxQuota = quotas[tier as keyof typeof quotas] || 50;
    
    // Get current month usage
    const currentUsage = await this.getCurrentMonthReferenceUsage(sellerId);
    
    return currentUsage < maxQuota;
  }

  private static async getCurrentMonthReferenceUsage(sellerId: number): Promise<number> {
    // This would count references created this month
    return 0;
  }

  private static async createReferenceWithTierBenefits(params: any, tierInfo: any): Promise<string> {
    // Enhanced reference creation with tier benefits
    const referenceCode = `${tierInfo.currentTier.toUpperCase()}${Date.now().toString().slice(-6)}`;
    return referenceCode;
  }

  private static async updateSellerReferenceMetrics(sellerId: number): Promise<void> {
    console.log(`📊 Updating reference metrics for seller ${sellerId}`);
  }

  private static async calculateReferenceBehaviorScore(userId: number, activity: any): Promise<number> {
    // Calculate behavior score based on reference activity
    let score = 50; // Base score
    
    if (activity.type === 'completed') score += 20;
    if (activity.type === 'cancelled') score -= 10;
    if (activity.responseTime && activity.responseTime < 60) score += 10;
    if (activity.sellerRating && activity.sellerRating > 4) score += 5;
    
    return Math.max(0, Math.min(100, score));
  }

  private static calculateReliabilityFromResponse(responseTime?: number): number {
    if (!responseTime) return 0.5;
    
    if (responseTime < 30) return 1.0;
    if (responseTime < 60) return 0.8;
    if (responseTime < 120) return 0.6;
    return 0.3;
  }

  private static async setupEscrowPayment(params: any): Promise<{ transactionId: string; escrowId: string } | null> {
    try {
      // Set up escrow through mobile money service
      const result = await mobileMoneyService.setupEscrow({
        amount: params.amount,
        buyerPhone: params.buyerPhone,
        sellerPhone: params.sellerPhone,
        reference: params.referenceCode,
        releaseConditions: ['delivery_confirmed', 'dispute_resolved']
      });
      
      return result.success ? {
        transactionId: result.transactionId,
        escrowId: result.escrowId
      } : null;
      
    } catch (error) {
      console.error('❌ Error setting up escrow payment:', error);
      return null;
    }
  }

  private static calculateResponseTime(transaction: ReferenceTransaction): number {
    if (!transaction.sellerContactedAt || !transaction.createdAt) return 0;
    
    const contacted = new Date(transaction.sellerContactedAt).getTime();
    const created = new Date(transaction.createdAt).getTime();
    return (contacted - created) / (1000 * 60); // minutes
  }

  private static async getUserReferenceActivity(userId: number): Promise<any> {
    const transactions = await storage.getReferenceTransactionsByBuyer(userId);
    
    return {
      totalCreated: transactions.length,
      successfulDeals: transactions.filter(t => t.status === 'completed').length,
      averageDealValue: this.calculateAverageDealValue(transactions),
      preferredProducts: this.getPreferredProducts(transactions),
      reliabilityScore: this.calculateUserReliabilityScore(transactions)
    };
  }

  private static async getUserCreditInfo(userId: number): Promise<any> {
    // This would integrate with credit scoring engine
    return {
      currentScore: 650,
      referenceBehaviorContribution: 15,
      paymentPatterns: 'good' as const,
      riskLevel: 'low' as const
    };
  }

  private static async getUserMobileMoneyInfo(userId: number): Promise<any> {
    return {
      linkedAccounts: [],
      autoPaymentEnabled: false,
      transactionHistory: []
    };
  }

  private static calculateAverageDealValue(transactions: ReferenceTransaction[]): number {
    const completed = transactions.filter(t => t.status === 'completed' && t.actualPrice);
    if (completed.length === 0) return 0;
    
    const total = completed.reduce((sum, t) => sum + parseFloat(t.actualPrice!), 0);
    return total / completed.length;
  }

  private static getPreferredProducts(transactions: ReferenceTransaction[]): string[] {
    const productCounts: { [key: string]: number } = {};
    
    transactions.forEach(t => {
      productCounts[t.productType] = (productCounts[t.productType] || 0) + 1;
    });
    
    return Object.entries(productCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([product]) => product);
  }

  private static calculateUserReliabilityScore(transactions: ReferenceTransaction[]): number {
    if (transactions.length === 0) return 50;
    
    const completed = transactions.filter(t => t.status === 'completed').length;
    const cancelled = transactions.filter(t => t.status === 'cancelled').length;
    
    return Math.round(((completed - cancelled * 2) / transactions.length) * 100);
  }

  private static async getTierDistribution(): Promise<any> {
    return { bronze: 70, silver: 25, gold: 5 };
  }

  private static async getCreditImpactMetrics(): Promise<any> {
    return {
      averageScoreImprovement: 15,
      referenceBehaviorWeight: 0.2,
      paymentReliabilityCorrelation: 0.85
    };
  }

  private static async getMobileMoneyAdoption(): Promise<any> {
    return {
      linkedUsers: 45,
      activeTransactions: 230,
      escrowUsage: 12
    };
  }

  private static async getCrossSystemConversion(): Promise<any> {
    return {
      referenceToPayment: 65,
      creditScoreImpact: 23,
      tierUpgrades: 8
    };
  }
}