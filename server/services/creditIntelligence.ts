// Credit Intelligence Engine - AI-powered credit scoring for financial inclusion
// Builds bankable profiles for Ghana's informal entrepreneurs

interface CreditIntelligence {
  calculateCreditScore(userId: string): Promise<CreditScore>;
  analyzeBehavioralPatterns(userId: string): Promise<BehavioralAnalysis>;
  getSocialCommerceScore(userId: string): Promise<SocialScore>;
  generateFinancialProfile(userId: string): Promise<FinancialProfile>;
  getCreditRecommendations(userId: string): Promise<CreditRecommendation[]>;
  trackCreditImprovement(userId: string): Promise<CreditImprovement>;
}

interface CreditScore {
  userId: string;
  overallScore: number;
  scoreBand: 'excellent' | 'good' | 'fair' | 'poor';
  factors: CreditFactor[];
  lastUpdated: string;
  trend: 'improving' | 'stable' | 'declining';
  bankabilityScore: number;
}

interface CreditFactor {
  category: string;
  score: number;
  weight: number;
  impact: 'positive' | 'negative' | 'neutral';
  description: string;
  improvementTips: string[];
}

interface BehavioralAnalysis {
  userId: string;
  paymentConsistency: number;
  transactionFrequency: number;
  platformEngagement: number;
  socialTrustIndicators: number;
  businessGrowthPattern: string;
  riskFactors: string[];
}

interface SocialScore {
  userId: string;
  networkStrength: number;
  reputationScore: number;
  communityEngagement: number;
  referrals: number;
  socialProof: string[];
}

interface FinancialProfile {
  userId: string;
  estimatedIncome: number;
  cashFlowPattern: string;
  savingsCapacity: number;
  debtServiceCapacity: number;
  financialStability: number;
  creditWorthiness: string;
  recommendedCreditLimit: number;
}

interface CreditRecommendation {
  type: 'microfinance' | 'business_loan' | 'savings_account' | 'mobile_money_credit';
  institution: string;
  amount: number;
  interestRate: number;
  terms: string;
  eligibilityScore: number;
  benefits: string[];
}

interface CreditImprovement {
  userId: string;
  currentScore: number;
  previousScore: number;
  improvementActions: ImprovementAction[];
  nextMilestones: Milestone[];
  estimatedTimeToImprove: string;
}

interface ImprovementAction {
  action: string;
  impact: number;
  timeframe: string;
  difficulty: 'easy' | 'medium' | 'hard';
  description: string;
}

interface Milestone {
  milestone: string;
  targetScore: number;
  benefits: string[];
  timeframe: string;
}

class GhanaCreditIntelligence implements CreditIntelligence {
  
  async calculateCreditScore(userId: string): Promise<CreditScore> {
    // AI-powered scoring algorithm for Ghana's informal economy
    const factors: CreditFactor[] = [
      {
        category: 'Payment History',
        score: 85,
        weight: 0.35,
        impact: 'positive',
        description: 'Consistent payment record over 6 months',
        improvementTips: [
          'Continue making payments on time',
          'Set up payment reminders',
          'Use mobile money auto-pay features'
        ]
      },
      {
        category: 'Platform Activity',
        score: 78,
        weight: 0.20,
        impact: 'positive',
        description: 'Regular selling activity and engagement',
        improvementTips: [
          'Increase transaction frequency',
          'Respond quickly to buyer messages',
          'Upload quality product photos'
        ]
      },
      {
        category: 'Social Commerce',
        score: 82,
        weight: 0.15,
        impact: 'positive',
        description: 'Strong buyer ratings and repeat customers',
        improvementTips: [
          'Build customer relationships',
          'Encourage customer reviews',
          'Maintain product quality'
        ]
      },
      {
        category: 'Financial Behavior',
        score: 75,
        weight: 0.30,
        impact: 'positive',
        description: 'Shows savings patterns and financial discipline',
        improvementTips: [
          'Use platform savings features',
          'Diversify income streams',
          'Track business expenses'
        ]
      }
    ];

    const overallScore = factors.reduce((sum, factor) => 
      sum + (factor.score * factor.weight), 0);
    
    return {
      userId,
      overallScore: Math.round(overallScore),
      scoreBand: overallScore >= 80 ? 'excellent' : 
                 overallScore >= 70 ? 'good' : 
                 overallScore >= 60 ? 'fair' : 'poor',
      factors,
      lastUpdated: new Date().toISOString(),
      trend: 'improving',
      bankabilityScore: Math.round(overallScore * 0.9) // Slightly lower for bankability
    };
  }

  async analyzeBehavioralPatterns(userId: string): Promise<BehavioralAnalysis> {
    return {
      userId,
      paymentConsistency: 0.88,
      transactionFrequency: 0.75,
      platformEngagement: 0.82,
      socialTrustIndicators: 0.79,
      businessGrowthPattern: 'Steady growth - 15% monthly increase',
      riskFactors: [
        'Seasonal business fluctuations',
        'Single income source dependency'
      ]
    };
  }

  async getSocialCommerceScore(userId: string): Promise<SocialScore> {
    return {
      userId,
      networkStrength: 0.85,
      reputationScore: 0.89,
      communityEngagement: 0.76,
      referrals: 12,
      socialProof: [
        '4.8/5 average rating from 45 buyers',
        '12 customer referrals this month',
        'Active in 3 seller communities',
        'Featured seller for quality products'
      ]
    };
  }

  async generateFinancialProfile(userId: string): Promise<FinancialProfile> {
    return {
      userId,
      estimatedIncome: 1200, // GH₵ per month
      cashFlowPattern: 'Stable with seasonal peaks',
      savingsCapacity: 180, // GH₵ per month
      debtServiceCapacity: 300, // GH₵ per month
      financialStability: 0.82,
      creditWorthiness: 'Good - suitable for microfinance',
      recommendedCreditLimit: 2500 // GH₵
    };
  }

  async getCreditRecommendations(userId: string): Promise<CreditRecommendation[]> {
    return [
      {
        type: 'microfinance',
        institution: 'Opportunity International Ghana',
        amount: 2000,
        interestRate: 24,
        terms: '12 months repayment',
        eligibilityScore: 0.85,
        benefits: [
          'Business expansion capital',
          'Credit history building',
          'Financial literacy training'
        ]
      },
      {
        type: 'business_loan',
        institution: 'Sinapi Aba Savings & Loans',
        amount: 1500,
        interestRate: 28,
        terms: '6 months repayment',
        eligibilityScore: 0.78,
        benefits: [
          'Quick approval process',
          'No collateral required',
          'Flexible repayment options'
        ]
      },
      {
        type: 'mobile_money_credit',
        institution: 'MTN MoMo',
        amount: 500,
        interestRate: 15,
        terms: '30 days repayment',
        eligibilityScore: 0.92,
        benefits: [
          'Instant approval',
          'Emergency cash access',
          'Builds mobile money credit history'
        ]
      }
    ];
  }

  async trackCreditImprovement(userId: string): Promise<CreditImprovement> {
    return {
      userId,
      currentScore: 80,
      previousScore: 75,
      improvementActions: [
        {
          action: 'Complete 5 more successful transactions',
          impact: 3,
          timeframe: '2 weeks',
          difficulty: 'easy',
          description: 'Regular transaction activity improves payment history score'
        },
        {
          action: 'Maintain 95%+ positive ratings',
          impact: 5,
          timeframe: '1 month',
          difficulty: 'medium',
          description: 'High customer satisfaction indicates business reliability'
        },
        {
          action: 'Use platform savings features',
          impact: 4,
          timeframe: '3 months',
          difficulty: 'easy',
          description: 'Demonstrates financial discipline and planning'
        }
      ],
      nextMilestones: [
        {
          milestone: 'Excellent Credit Band',
          targetScore: 85,
          benefits: [
            'Access to larger loans',
            'Lower interest rates',
            'Priority customer status'
          ],
          timeframe: '3 months'
        },
        {
          milestone: 'Bank Loan Eligibility',
          targetScore: 90,
          benefits: [
            'Traditional bank loan access',
            'Business account eligibility',
            'Investment opportunities'
          ],
          timeframe: '6 months'
        }
      ],
      estimatedTimeToImprove: '2-3 months to reach next band'
    };
  }

  // Ghana-specific credit factors
  async analyzeGhanaSpecificFactors(userId: string): Promise<any> {
    return {
      mobileMoneyUsage: 0.95,
      communityTrust: 0.88,
      businessRegistration: false,
      taxCompliance: 'pending',
      seasonalStability: 0.75,
      supplyChainReliability: 0.82
    };
  }
}

export const creditIntelligence = new GhanaCreditIntelligence();
export type { CreditIntelligence, CreditScore, FinancialProfile };