// Seller-Buyer Matching Service - Smart matching of reference codes with relevant sellers
import { storage } from '../storage';
import { ReferenceTransaction } from '@shared/schema';

export interface SellerProfile {
  id: number;
  name: string;
  phone: string;
  location: string;
  specialties: string[];
  tier: 'bronze' | 'silver' | 'gold';
  rating: number;
  responseTime: number; // Average response time in minutes
  priceCompetitiveness: number; // Score 1-100
  reliabilityScore: number; // Score 1-100
  lastActive: Date;
}

export interface MatchingCriteria {
  productType: string;
  buyerLocation?: string;
  maxDistance?: number; // in kilometers
  priceRange?: { min: number; max: number };
  urgency?: 'low' | 'medium' | 'high';
  tierPreference?: 'bronze' | 'silver' | 'gold';
}

export interface SellerMatch {
  seller: SellerProfile;
  matchScore: number;
  reasons: string[];
  estimatedResponseTime: number;
  estimatedPrice?: number;
}

export class SellerBuyerMatchingService {
  
  // Find matching sellers for a reference code
  static async findMatchingSellers(
    transaction: ReferenceTransaction,
    criteria: MatchingCriteria
  ): Promise<SellerMatch[]> {
    try {
      console.log(`🔍 Finding sellers for ${transaction.referenceCode}: ${criteria.productType}`);
      
      // Get all active sellers
      const allSellers = await storage.getActiveSellers();
      
      // Score and rank sellers
      const matches: SellerMatch[] = [];
      
      for (const seller of allSellers) {
        const match = await this.scoreSeller(seller, transaction, criteria);
        if (match.matchScore > 0.3) { // Minimum threshold
          matches.push(match);
        }
      }
      
      // Sort by match score (highest first)
      matches.sort((a, b) => b.matchScore - a.matchScore);
      
      // Return top matches based on urgency
      const maxResults = this.getMaxResults(criteria.urgency);
      const topMatches = matches.slice(0, maxResults);
      
      console.log(`✅ Found ${topMatches.length} matching sellers for ${transaction.referenceCode}`);
      return topMatches;
      
    } catch (error) {
      console.error('❌ Error finding matching sellers:', error);
      return [];
    }
  }

  // Score individual seller against criteria
  private static async scoreSeller(
    seller: any,
    transaction: ReferenceTransaction,
    criteria: MatchingCriteria
  ): Promise<SellerMatch> {
    const reasons: string[] = [];
    let score = 0;
    
    // Product specialty match (30% of score)
    const specialtyScore = this.calculateSpecialtyScore(seller, criteria.productType);
    score += specialtyScore * 0.3;
    if (specialtyScore > 0.7) {
      reasons.push(`Specializes in ${criteria.productType}`);
    }
    
    // Location proximity (25% of score)
    const locationScore = await this.calculateLocationScore(seller, criteria.buyerLocation, criteria.maxDistance);
    score += locationScore * 0.25;
    if (locationScore > 0.8) {
      reasons.push('Close to your location');
    }
    
    // Seller tier and rating (20% of score)
    const qualityScore = this.calculateQualityScore(seller, criteria.tierPreference);
    score += qualityScore * 0.2;
    if (seller.tier === 'gold' || seller.rating > 4.5) {
      reasons.push('High-rated seller');
    }
    
    // Price competitiveness (15% of score)
    const priceScore = this.calculatePriceScore(seller, criteria.priceRange);
    score += priceScore * 0.15;
    if (priceScore > 0.8) {
      reasons.push('Competitive pricing');
    }
    
    // Response time and reliability (10% of score)
    const responseScore = this.calculateResponseScore(seller, criteria.urgency);
    score += responseScore * 0.1;
    if (seller.responseTime < 30) {
      reasons.push('Quick response time');
    }
    
    return {
      seller: {
        id: seller.id,
        name: seller.name || `Seller ${seller.id}`,
        phone: seller.phone,
        location: seller.location || 'Local Market',
        specialties: seller.specialties || [],
        tier: seller.tier || 'bronze',
        rating: seller.rating || 3.0,
        responseTime: seller.responseTime || 60,
        priceCompetitiveness: seller.priceCompetitiveness || 70,
        reliabilityScore: seller.reliabilityScore || 70,
        lastActive: seller.lastActive || new Date()
      },
      matchScore: Math.min(score, 1.0),
      reasons,
      estimatedResponseTime: seller.responseTime || 60,
      estimatedPrice: this.estimatePrice(seller, criteria.productType, transaction.estimatedPrice)
    };
  }

  // Calculate specialty match score
  private static calculateSpecialtyScore(seller: any, productType: string): number {
    const specialties = seller.specialties || [];
    
    // Direct specialty match
    if (specialties.includes(productType.toLowerCase())) {
      return 1.0;
    }
    
    // Category match
    const productCategories = this.getProductCategories();
    const productCategory = this.findProductCategory(productType, productCategories);
    
    if (productCategory) {
      for (const specialty of specialties) {
        if (productCategories[productCategory].includes(specialty.toLowerCase())) {
          return 0.8;
        }
      }
    }
    
    // General seller (no specific specialties)
    if (specialties.length === 0) {
      return 0.5;
    }
    
    return 0.2; // Minimal match
  }

  // Calculate location proximity score
  private static async calculateLocationScore(
    seller: any, 
    buyerLocation?: string, 
    maxDistance?: number
  ): Promise<number> {
    if (!buyerLocation || !seller.location) {
      return 0.5; // Neutral score for unknown locations
    }
    
    try {
      // Simple location matching for MVP (can be enhanced with actual coordinates)
      const sellerLoc = seller.location.toLowerCase();
      const buyerLoc = buyerLocation.toLowerCase();
      
      // Exact location match
      if (sellerLoc === buyerLoc) {
        return 1.0;
      }
      
      // Same market/area
      if (sellerLoc.includes(buyerLoc) || buyerLoc.includes(sellerLoc)) {
        return 0.9;
      }
      
      // Same city (basic matching)
      const commonCities = ['accra', 'kumasi', 'tamale', 'tema', 'takoradi'];
      for (const city of commonCities) {
        if (sellerLoc.includes(city) && buyerLoc.includes(city)) {
          return 0.7;
        }
      }
      
      return 0.3; // Different areas
      
    } catch (error) {
      return 0.5; // Default on error
    }
  }

  // Calculate seller quality score
  private static calculateQualityScore(seller: any, tierPreference?: string): number {
    let score = 0;
    
    // Tier scoring
    const tierScores = { bronze: 0.5, silver: 0.7, gold: 1.0 };
    const tierScore = tierScores[seller.tier as keyof typeof tierScores] || 0.3;
    score += tierScore * 0.5;
    
    // Rating scoring (1-5 scale)
    const ratingScore = (seller.rating || 3) / 5;
    score += ratingScore * 0.3;
    
    // Reliability scoring
    const reliabilityScore = (seller.reliabilityScore || 70) / 100;
    score += reliabilityScore * 0.2;
    
    // Preference bonus
    if (tierPreference && seller.tier === tierPreference) {
      score += 0.2;
    }
    
    return Math.min(score, 1.0);
  }

  // Calculate price competitiveness score
  private static calculatePriceScore(seller: any, priceRange?: { min: number; max: number }): number {
    const competitiveness = seller.priceCompetitiveness || 70;
    let score = competitiveness / 100;
    
    // Bonus for being in price range (would need historical data)
    if (priceRange) {
      // This would use historical pricing data for the seller
      score += 0.1; // Placeholder bonus
    }
    
    return Math.min(score, 1.0);
  }

  // Calculate response time score
  private static calculateResponseScore(seller: any, urgency?: string): number {
    const responseTime = seller.responseTime || 60; // minutes
    
    let thresholds: { [key: string]: number };
    switch (urgency) {
      case 'high':
        thresholds = { excellent: 15, good: 30, acceptable: 60 };
        break;
      case 'medium':
        thresholds = { excellent: 30, good: 60, acceptable: 120 };
        break;
      default:
        thresholds = { excellent: 60, good: 120, acceptable: 240 };
    }
    
    if (responseTime <= thresholds.excellent) return 1.0;
    if (responseTime <= thresholds.good) return 0.8;
    if (responseTime <= thresholds.acceptable) return 0.6;
    return 0.3;
  }

  // Estimate price based on seller history
  private static estimatePrice(seller: any, productType: string, basePrice?: number): number | undefined {
    if (!basePrice) return undefined;
    
    const competitiveness = seller.priceCompetitiveness || 70;
    const variance = (100 - competitiveness) / 100 * 0.2; // Max 20% variance
    
    return basePrice * (1 + (Math.random() - 0.5) * variance);
  }

  // Get maximum results based on urgency
  private static getMaxResults(urgency?: string): number {
    switch (urgency) {
      case 'high': return 3;
      case 'medium': return 5;
      default: return 8;
    }
  }

  // Product categorization
  private static getProductCategories(): { [category: string]: string[] } {
    return {
      grains: ['rice', 'maize', 'millet', 'sorghum', 'wheat'],
      vegetables: ['tomatoes', 'onions', 'peppers', 'okra', 'carrots'],
      fruits: ['plantain', 'bananas', 'oranges', 'pineapple', 'mangoes'],
      proteins: ['fish', 'chicken', 'beef', 'eggs', 'beans'],
      staples: ['yam', 'cassava', 'cocoyam', 'gari', 'fufu']
    };
  }

  private static findProductCategory(productType: string, categories: { [key: string]: string[] }): string | null {
    const product = productType.toLowerCase();
    for (const [category, products] of Object.entries(categories)) {
      if (products.includes(product)) {
        return category;
      }
    }
    return null;
  }

  // Auto-distribute reference codes to matched sellers
  static async distributeReferenceToSellers(
    transaction: ReferenceTransaction,
    notificationService: any
  ): Promise<void> {
    try {
      const criteria: MatchingCriteria = {
        productType: transaction.productType,
        buyerLocation: await this.getBuyerLocation(transaction.buyerId),
        urgency: 'medium'
      };
      
      const matches = await this.findMatchingSellers(transaction, criteria);
      
      if (matches.length > 0) {
        console.log(`📬 Distributing ${transaction.referenceCode} to ${matches.length} sellers`);
        
        const sellers = matches.map(match => match.seller);
        await notificationService.notifySellerNewRequest(transaction, sellers);
        
        // Track distribution
        await storage.updateReferenceTransaction(transaction.id!, {
          distributedToSellers: sellers.map(s => s.id),
          distributedAt: new Date()
        });
      }
      
    } catch (error) {
      console.error('❌ Error distributing reference to sellers:', error);
    }
  }

  // Get buyer location from user profile
  private static async getBuyerLocation(buyerId: number): Promise<string | undefined> {
    try {
      const buyer = await storage.getUser(buyerId);
      return buyer?.location;
    } catch (error) {
      return undefined;
    }
  }

  // Analytics for seller matching
  static async getMatchingAnalytics(timeframe: 'daily' | 'weekly' | 'monthly' = 'daily'): Promise<any> {
    try {
      // This would integrate with analytics service
      return {
        timeframe,
        totalMatches: 0,
        averageMatchScore: 0,
        averageResponseTime: 0,
        conversionRate: 0,
        topPerformingSellers: [],
        popularProducts: []
      };
    } catch (error) {
      console.error('❌ Error getting matching analytics:', error);
      return null;
    }
  }

  // Update seller performance metrics
  static async updateSellerMetrics(sellerId: number, metrics: {
    responseTime?: number;
    priceCompetitiveness?: number;
    reliabilityScore?: number;
  }): Promise<void> {
    try {
      // Update seller profile with new metrics
      await storage.updateSellerMetrics(sellerId, metrics);
      console.log(`📊 Updated metrics for seller ${sellerId}`);
    } catch (error) {
      console.error(`❌ Error updating seller metrics for ${sellerId}:`, error);
    }
  }
}