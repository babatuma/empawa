// Voice Celebrations Service - Authentic Ghana Expressions
// Transforms functional achievements into emotionally engaging experiences

interface CelebrationType {
  type: 'savings' | 'milestone' | 'achievement' | 'purchase' | 'trust_score' | 'community';
  amount?: number;
  currency?: string;
  achievement?: string;
  milestone?: string;
  context?: any;
}

interface CelebrationResponse {
  message: string;
  voiceText: string;
  audioUrl?: string;
  animation?: string;
  followUpActions?: string[];
}

class VoiceCelebrationService {
  
  // Authentic Ghana celebration expressions with context
  private savingsCelebrations = [
    {
      threshold: 50,
      expressions: [
        "Eiii! You save GH₵{amount} this month-o! Chale, you dey do well paa!",
        "Herh! {amount} cedis saved? You be economist for real! 🎉",
        "Ayekoo! This {amount} cedis wey you save fit buy plenty things-o!",
        "Wow! GH₵{amount} in savings? Your future self go thank you well well!"
      ]
    },
    {
      threshold: 20,
      expressions: [
        "Nice one! GH₵{amount} saved means you dey think smart-o!",
        "Chale, {amount} cedis saved? Small small, you go reach your target!",
        "Keep am up! This GH₵{amount} na good progress paa!",
        "You dey save {amount} cedis? Ei, you sabi plan your money well!"
      ]
    },
    {
      threshold: 5,
      expressions: [
        "Every cedi counts! {amount} cedis saved na progress-o!",
        "Start small, dream big! GH₵{amount} na good beginning!",
        "Chale, even {amount} cedis savings na something! Continue!",
        "You save {amount}? Eiii, every little bit matters paa!"
      ]
    }
  ];

  private milestoneExpressions = {
    first_purchase: [
      "Akwaaba to the Empawa family! Your first purchase done complete! 🎉",
      "Congratulations-o! You don market for first time with Empawa!",
      "Welcome! Your market journey with us don start proper!"
    ],
    trust_score_up: [
      "Your trust score don improve! People go trust you more now-o! ⭐",
      "Chale, your reputation dey shine! Score don go up paa!",
      "Ayekoo! Your trust level don increase - keep the good work!"
    ],
    month_savings: [
      "One month of smart shopping! You don save plenty money-o! 📊",
      "Herh! Full month you dey save money with Empawa! Well done!",
      "Monthly milestone reached! Your wallet dey thank you!"
    ],
    seller_verification: [
      "Congratulations! You be verified seller now! People go trust you more! ✅",
      "Ayekoo! Verification complete - you ready for serious business!",
      "Welcome to verified sellers! Your business go grow now-o!"
    ]
  };

  private purchaseCelebrations = [
    "Transaction successful! Market done settle! Go collect your goods-o! 🛒",
    "Payment don enter! Go meet {sellerName} make you collect am!",
    "Eiii! Business done finish! Your {product} dey wait for you!",
    "Chale, money don reach seller! Time to go collect your purchase!"
  ];

  private communityMilestones = {
    users_joined: [
      "Chale! {count} people join Empawa today! Community dey grow-o! 🎉",
      "Herh! {count} new members today? We dey multiply paa!",
      "Ayekoo! {count} people discover better market prices today!"
    ],
    total_savings: [
      "Eiii! Empawa users save GH₵{amount} this week! We all dey benefit! 💰",
      "Community power! Together we save {amount} cedis this week!",
      "Chale! All of us together don save {amount} this week-o!"
    ],
    market_activity: [
      "{count} successful transactions today! Market dey flow well! 📈",
      "Business dey boom! {count} people buy things today through Empawa!",
      "Market activity high today - {count} successful purchases!"
    ]
  };

  // Generate celebration response with authentic Ghana context
  generateCelebration(celebration: CelebrationType): CelebrationResponse {
    switch (celebration.type) {
      case 'savings':
        return this.generateSavingsCelebration(celebration.amount || 0);
      
      case 'milestone':
        return this.generateMilestoneCelebration(celebration.milestone || '');
      
      case 'purchase':
        return this.generatePurchaseCelebration(celebration.context);
      
      case 'trust_score':
        return this.generateTrustScoreCelebration(celebration.context);
      
      case 'community':
        return this.generateCommunityMilestone(celebration.context);
      
      default:
        return this.getDefaultCelebration();
    }
  }

  private generateSavingsCelebration(amount: number): CelebrationResponse {
    // Find appropriate threshold
    const category = this.savingsCelebrations.find(cat => amount >= cat.threshold) || 
                    this.savingsCelebrations[this.savingsCelebrations.length - 1];
    
    const expressions = category.expressions;
    const randomExpression = expressions[Math.floor(Math.random() * expressions.length)];
    const message = randomExpression.replace('{amount}', amount.toFixed(2));
    
    // Convert to voice-optimized text (slower pace, clear pronunciation)
    const voiceText = this.optimizeForVoice(message);
    
    return {
      message,
      voiceText,
      animation: amount >= 50 ? 'confetti' : amount >= 20 ? 'sparkle' : 'glow',
      followUpActions: [
        'View detailed savings breakdown',
        'Set next savings goal',
        'Share achievement with friends',
        'Explore more deals'
      ]
    };
  }

  private generateMilestoneCelebration(milestone: string): CelebrationResponse {
    const expressions = this.milestoneExpressions[milestone as keyof typeof this.milestoneExpressions] || 
                       this.milestoneExpressions.first_purchase;
    
    const randomExpression = expressions[Math.floor(Math.random() * expressions.length)];
    const voiceText = this.optimizeForVoice(randomExpression);
    
    return {
      message: randomExpression,
      voiceText,
      animation: 'celebration',
      followUpActions: [
        'Continue your journey',
        'Explore new features',
        'Share with community'
      ]
    };
  }

  private generatePurchaseCelebration(context: any): CelebrationResponse {
    const expressions = this.purchaseCelebrations;
    const randomExpression = expressions[Math.floor(Math.random() * expressions.length)];
    
    let message = randomExpression;
    if (context?.sellerName) {
      message = message.replace('{sellerName}', context.sellerName);
    }
    if (context?.product) {
      message = message.replace('{product}', context.product);
    }
    
    const voiceText = this.optimizeForVoice(message);
    
    return {
      message,
      voiceText,
      animation: 'success',
      followUpActions: [
        'Rate your experience',
        'Set up next order',
        'Explore similar products',
        'Contact seller directly'
      ]
    };
  }

  private generateTrustScoreCelebration(context: any): CelebrationResponse {
    const scoreChange = context?.scoreChange || 0;
    const newScore = context?.newScore || 0;
    
    let message = '';
    if (scoreChange > 0) {
      message = `Ayekoo! Your trust score don improve by ${scoreChange} points! Now you get ${newScore}/100 - people go trust you more-o! ⭐`;
    } else {
      message = `Your trust score na ${newScore}/100. Keep doing good business, e go improve!`;
    }
    
    const voiceText = this.optimizeForVoice(message);
    
    return {
      message,
      voiceText,
      animation: scoreChange > 0 ? 'score_up' : 'neutral',
      followUpActions: [
        'See how to improve score',
        'View trust history',
        'Learn about benefits'
      ]
    };
  }

  private generateCommunityMilestone(context: any): CelebrationResponse {
    const { type, count, amount } = context;
    const milestones = this.communityMilestones[type as keyof typeof this.communityMilestones];
    
    if (!milestones) return this.getDefaultCelebration();
    
    const randomExpression = milestones[Math.floor(Math.random() * milestones.length)];
    let message = randomExpression
      .replace('{count}', count || '0')
      .replace('{amount}', amount?.toFixed(2) || '0');
    
    const voiceText = this.optimizeForVoice(message);
    
    return {
      message,
      voiceText,
      animation: 'community',
      followUpActions: [
        'View community stats',
        'Invite friends to join',
        'Explore trending deals'
      ]
    };
  }

  private getDefaultCelebration(): CelebrationResponse {
    const defaultMessage = "Ayekoo! You dey do well for Empawa! Keep up the good work-o! 🎉";
    return {
      message: defaultMessage,
      voiceText: this.optimizeForVoice(defaultMessage),
      animation: 'default',
      followUpActions: ['Continue exploring', 'Check new features']
    };
  }

  // Optimize text for Ghana English voice synthesis
  private optimizeForVoice(text: string): string {
    return text
      // Slow down key Ghana expressions
      .replace(/Eiii!/g, 'Eiii!')
      .replace(/Herh!/g, 'Herh!')
      .replace(/Ayekoo!/g, 'A-ye-koo!')
      .replace(/Chale/g, 'Cha-le')
      .replace(/-o!/g, ' oh!')
      .replace(/paa!/g, ' paa!')
      .replace(/cedis/g, 'see-deez')
      .replace(/GH₵/g, 'Ghana cedis ')
      // Add pauses for emotional impact
      .replace(/!/g, '! ... ')
      .replace(/\?/g, '? ... ')
      // Emphasize savings amounts
      .replace(/(\d+(?:\.\d{2})?)/g, '$1')
      .trim();
  }

  // Get celebration triggers based on user actions
  getCelebrationTriggers() {
    return {
      savings: {
        weekly_milestone: 'User reaches weekly savings milestone',
        monthly_milestone: 'User reaches monthly savings milestone',
        target_achieved: 'User achieves savings target'
      },
      engagement: {
        first_week: 'User completes first week',
        daily_streak: 'User maintains daily usage streak',
        feature_discovery: 'User discovers new feature'
      },
      social: {
        first_review: 'User writes first review',
        referral_success: 'User successfully refers someone',
        community_contribution: 'User contributes to community'
      },
      business: {
        transaction_milestone: 'User completes transaction milestones',
        trust_improvement: 'User trust score improves',
        seller_success: 'Seller achieves business milestones'
      }
    };
  }
}

export const voiceCelebrationService = new VoiceCelebrationService();