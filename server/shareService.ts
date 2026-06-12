import { nanoid } from "nanoid";

/**
 * Share Service for Attribution Tracking
 * Tracks price check shares and generates shareable links
 */

interface ShareData {
  id: string;
  type: 'price_check' | 'product' | 'store';
  productName?: string;
  city?: string;
  price?: string;
  originalUrl: string;
  createdAt: Date;
  clicks: number;
  lastClickedAt?: Date;
  sharedBy?: string; // User ID who shared
  referrer?: string;
}

// In-memory storage for MVP (replace with database later)
const shareData = new Map<string, ShareData>();

export class ShareService {
  
  /**
   * Create a shareable link for price check data
   */
  createPriceShareLink(productName: string, city: string, price: string, originalUrl: string, sharedBy?: string): string {
    const shareId = nanoid(8); // Short, URL-friendly ID
    
    const data: ShareData = {
      id: shareId,
      type: 'price_check',
      productName,
      city,
      price,
      originalUrl,
      createdAt: new Date(),
      clicks: 0,
      sharedBy,
    };
    
    shareData.set(shareId, data);
    
    return shareId;
  }
  
  /**
   * Create a shareable link for a product or store
   */
  createGenericShareLink(type: 'product' | 'store', originalUrl: string, sharedBy?: string): string {
    const shareId = nanoid(8);
    
    const data: ShareData = {
      id: shareId,
      type,
      originalUrl,
      createdAt: new Date(),
      clicks: 0,
      sharedBy,
    };
    
    shareData.set(shareId, data);
    
    return shareId;
  }
  
  /**
   * Track a click on a shared link
   */
  trackClick(shareId: string, referrer?: string): ShareData | null {
    const data = shareData.get(shareId);
    
    if (!data) {
      return null;
    }
    
    // Update click tracking
    data.clicks += 1;
    data.lastClickedAt = new Date();
    if (referrer) {
      data.referrer = referrer;
    }
    
    shareData.set(shareId, data);
    
    console.log(`📊 Share link clicked: ${shareId} (${data.clicks} total clicks)`);
    
    return data;
  }
  
  /**
   * Get share data by ID
   */
  getShareData(shareId: string): ShareData | null {
    return shareData.get(shareId) || null;
  }
  
  /**
   * Get all share analytics for a user
   */
  getUserShareAnalytics(userId: string): ShareData[] {
    const allShares: ShareData[] = [];
    for (const data of shareData.values()) {
      if (data.sharedBy === userId) {
        allShares.push(data);
      }
    }
    return allShares;
  }
  
  /**
   * Get share analytics summary
   */
  getShareAnalytics() {
    const shares: ShareData[] = [];
    for (const data of shareData.values()) {
      shares.push(data);
    }
    
    return {
      totalShares: shares.length,
      totalClicks: shares.reduce((sum, data) => sum + data.clicks, 0),
      priceCheckShares: shares.filter(s => s.type === 'price_check').length,
      productShares: shares.filter(s => s.type === 'product').length,
      storeShares: shares.filter(s => s.type === 'store').length,
      averageClicksPerShare: shares.length > 0 ? shares.reduce((sum, data) => sum + data.clicks, 0) / shares.length : 0,
      topSharedProducts: this.getTopSharedProducts(),
      topSharedCities: this.getTopSharedCities(),
    };
  }
  
  /**
   * Get top shared products
   */
  private getTopSharedProducts(): Array<{ product: string; shares: number; clicks: number }> {
    const products = new Map<string, { shares: number; clicks: number }>();
    
    for (const data of shareData.values()) {
      if (data.type === 'price_check' && data.productName) {
        const existing = products.get(data.productName) || { shares: 0, clicks: 0 };
        products.set(data.productName, {
          shares: existing.shares + 1,
          clicks: existing.clicks + data.clicks
        });
      }
    }
    
    return Array.from(products.entries())
      .map(([product, stats]) => ({ product, ...stats }))
      .sort((a, b) => b.shares - a.shares)
      .slice(0, 10);
  }
  
  /**
   * Get top shared cities
   */
  private getTopSharedCities(): Array<{ city: string; shares: number; clicks: number }> {
    const cities = new Map<string, { shares: number; clicks: number }>();
    
    for (const data of shareData.values()) {
      if (data.type === 'price_check' && data.city) {
        const existing = cities.get(data.city) || { shares: 0, clicks: 0 };
        cities.set(data.city, {
          shares: existing.shares + 1,
          clicks: existing.clicks + data.clicks
        });
      }
    }
    
    return Array.from(cities.entries())
      .map(([city, stats]) => ({ city, ...stats }))
      .sort((a, b) => b.shares - a.shares)
      .slice(0, 10);
  }
  
  /**
   * Generate share URL for price check
   */
  generatePriceShareUrl(baseUrl: string, productName: string, city: string, price: string, sharedBy?: string): string {
    const shareId = this.createPriceShareLink(productName, city, price, 
      `${baseUrl}/price/${productName.toLowerCase().replace(/\s+/g, '-')}-${city.toLowerCase()}`, sharedBy);
    
    return `${baseUrl}/s/${shareId}`;
  }
  
  /**
   * Clean up old share data (older than 30 days)
   */
  cleanupOldShares(): number {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    let deletedCount = 0;
    const keysToDelete: string[] = [];
    
    for (const [id, data] of shareData.entries()) {
      if (data.createdAt < thirtyDaysAgo && data.clicks === 0) {
        keysToDelete.push(id);
      }
    }
    
    for (const key of keysToDelete) {
      shareData.delete(key);
      deletedCount++;
    }
    
    console.log(`🧹 Cleaned up ${deletedCount} old unused share links`);
    return deletedCount;
  }
}

export const shareService = new ShareService();

// Clean up old shares daily
setInterval(() => {
  shareService.cleanupOldShares();
}, 24 * 60 * 60 * 1000); // Every 24 hours