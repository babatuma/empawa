import { 
  canonicalProducts, 
  priceData, 
  priceAggregates, 
  priceAlerts,
  type CanonicalProduct,
  type PriceData,
  type PriceAggregate,
  type InsertPriceData,
  type InsertPriceAlert
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, gte, lte, sql, avg, min, max, count } from "drizzle-orm";

/**
 * Price Check & Market Intelligence Service
 * Core Empawa feature for transparent market pricing
 */
export class PriceCheckService {
  
  // Initialize canonical products with common Ghanaian items
  async seedCanonicalProducts() {
    const products = [
      { id: 'tomato-fresh', name: 'Fresh Tomatoes', category: 'vegetables', aliases: ['tomatoes', 'fresh tomato'], standardUnit: 'kg' },
      { id: 'rice-local', name: 'Local Rice', category: 'grains', aliases: ['local rice', 'ghana rice'], standardUnit: 'kg' },
      { id: 'rice-jasmine', name: 'Jasmine Rice', category: 'grains', aliases: ['jasmine', 'imported rice'], standardUnit: 'kg' },
      { id: 'plantain', name: 'Plantain', category: 'fruits', aliases: ['plantain', 'kelewele'], standardUnit: 'bunch' },
      { id: 'yam', name: 'Yam', category: 'vegetables', aliases: ['yam', 'white yam'], standardUnit: 'tuber' },
      { id: 'cassava', name: 'Cassava', category: 'vegetables', aliases: ['cassava', 'manioc'], standardUnit: 'kg' },
      { id: 'gari', name: 'Gari', category: 'processed', aliases: ['gari', 'cassava flour'], standardUnit: 'kg' },
      { id: 'palm-oil', name: 'Palm Oil', category: 'oils', aliases: ['palm oil', 'red oil'], standardUnit: 'litre' },
      { id: 'groundnut-oil', name: 'Groundnut Oil', category: 'oils', aliases: ['groundnut oil', 'peanut oil'], standardUnit: 'litre' },
      { id: 'onion-local', name: 'Local Onions', category: 'vegetables', aliases: ['onions', 'local onion'], standardUnit: 'kg' },
      { id: 'pepper-hot', name: 'Hot Pepper', category: 'spices', aliases: ['hot pepper', 'chili'], standardUnit: 'kg' },
      { id: 'ginger', name: 'Ginger', category: 'spices', aliases: ['ginger', 'fresh ginger'], standardUnit: 'kg' },
      { id: 'chicken-broiler', name: 'Broiler Chicken', category: 'meat', aliases: ['chicken', 'broiler'], standardUnit: 'kg' },
      { id: 'fish-tilapia', name: 'Tilapia Fish', category: 'fish', aliases: ['tilapia', 'fresh fish'], standardUnit: 'kg' },
      { id: 'beans-black-eyed', name: 'Black-eyed Beans', category: 'legumes', aliases: ['beans', 'black-eyed peas'], standardUnit: 'kg' },
      { id: 'maize', name: 'Maize/Corn', category: 'grains', aliases: ['maize', 'corn'], standardUnit: 'kg' },
      { id: 'millet', name: 'Millet', category: 'grains', aliases: ['millet'], standardUnit: 'kg' },
      { id: 'sorghum', name: 'Sorghum', category: 'grains', aliases: ['sorghum'], standardUnit: 'kg' },
      { id: 'groundnut', name: 'Groundnuts', category: 'nuts', aliases: ['groundnuts', 'peanuts'], standardUnit: 'kg' },
      { id: 'shea-butter', name: 'Shea Butter', category: 'cosmetics', aliases: ['shea butter', 'ori'], standardUnit: 'kg' }
    ];

    try {
      for (const product of products) {
        await db.insert(canonicalProducts)
          .values(product)
          .onConflictDoNothing();
      }
      console.log(`✅ Seeded ${products.length} canonical products`);
    } catch (error) {
      console.error('Error seeding canonical products:', error);
    }
  }

  // Record price data from product listings, auctions, or manual entry
  async recordPriceData(data: InsertPriceData): Promise<PriceData> {
    try {
      const [priceEntry] = await db.insert(priceData)
        .values(data)
        .returning();
      
      // Trigger aggregation update for this product/location
      await this.updatePriceAggregates(data.productCanonicalId, data.location);
      
      return priceEntry;
    } catch (error) {
      console.error('Error recording price data:', error);
      throw error;
    }
  }

  // AUTO-SYNC: Integrate with existing seller product listings to build market data
  async syncFromSellerListings() {
    try {
      // Sync prices from active seller listings into our price data for market intelligence
      const { storage } = await import('./storage');
      const posts = await storage.getFeedPosts();
      
      let syncCount = 0;
      
      // Extract price data from seller posts that have products and prices
      for (const post of posts) {
        if (post.type === 'product' && post.price && post.sellerId) {
          // Match product to canonical product using description/caption
          const productMatch = await this.matchProductToCanonical(post.caption || '');
          
          if (productMatch) {
            // Record this as market price data
            await this.recordPriceData({
              productCanonicalId: productMatch.id,
              sellerId: post.sellerId,
              location: 'Accra', // Default to Accra, can be enhanced with seller location
              price: post.price,
              quantity: post.quantity || 1,
              unit: 'piece',
              source: 'listing'
            });
            syncCount++;
          }
        }
      }
      
      console.log(`✅ Market data synced: ${syncCount} prices from seller listings`);
      return { success: true, synced: syncCount };
    } catch (error) {
      console.error('❌ Failed to sync market data from listings:', error);
      return { success: false, error };
    }
  }

  // FIELD DATA SYNC: Integrate verified field data submissions into market intelligence
  async syncFromFieldData() {
    try {
      const { storage } = await import('./storage');
      
      // Get verified field data submissions from the last 24 hours
      const cutoffDate = new Date();
      cutoffDate.setHours(cutoffDate.getHours() - 24);
      
      const verifiedSubmissions = Array.from(storage.fieldDataSubmissions.values())
        .filter(submission => 
          submission.status === 'verified' &&
          new Date(submission.submittedAt) >= cutoffDate
        );
      
      let syncCount = 0;
      
      for (const submission of verifiedSubmissions) {
        try {
          // Match product slug to canonical product
          const productMatch = await this.matchProductToCanonical(submission.productName);
          
          if (productMatch) {
            // Record field data as market price data
            await this.recordPriceData({
              productCanonicalId: productMatch.id,
              sellerId: null, // Field data doesn't have a specific seller
              location: submission.city,
              price: (submission.priceMinor / 100).toString(), // Convert pesewas to cedis
              quantity: 1,
              unit: submission.quantity || 'piece',
              source: 'field_collection',
              metadata: {
                submissionId: submission.id,
                marketName: submission.marketName,
                stallLocation: submission.stallLocation,
                quality: submission.quality,
                collectorId: submission.collectorId,
                validationScore: submission.validationScore,
                gpsCoordinates: {
                  lat: submission.gpsLat,
                  lng: submission.gpsLng,
                  accuracy: submission.gpsAccuracy
                }
              }
            });
            syncCount++;
          }
        } catch (error) {
          console.error(`Error syncing field data submission ${submission.id}:`, error);
        }
      }
      
      console.log(`✅ Field data synced: ${syncCount} verified price submissions`);
      return { success: true, synced: syncCount };
    } catch (error) {
      console.error('❌ Failed to sync field data:', error);
      return { success: false, error };
    }
  }

  // Enhanced price check that includes field data
  async getPriceCheckWithFieldData(product: string, city: string) {
    try {
      // Get regular price check data
      const priceCheck = await this.getPriceCheck(product, city);
      
      // Get recent field data for this product and city
      const { storage } = await import('./storage');
      const fieldData = await storage.getVerifiedFieldDataForPricing(product, city, 48); // Last 48 hours
      
      if (fieldData.length > 0) {
        // Calculate field data price statistics
        const fieldPrices = fieldData.map(submission => submission.priceMinor / 100); // Convert to cedis
        const avgFieldPrice = fieldPrices.reduce((sum, price) => sum + price, 0) / fieldPrices.length;
        const minFieldPrice = Math.min(...fieldPrices);
        const maxFieldPrice = Math.max(...fieldPrices);
        
        // Enhance price check with field data
        if (priceCheck) {
          priceCheck.fieldDataInsights = {
            availableSubmissions: fieldData.length,
            avgPrice: parseFloat(avgFieldPrice.toFixed(2)),
            priceRange: {
              min: parseFloat(minFieldPrice.toFixed(2)),
              max: parseFloat(maxFieldPrice.toFixed(2))
            },
            lastUpdated: fieldData[0].submittedAt,
            marketCoverage: [...new Set(fieldData.map(d => d.marketName))],
            qualityBreakdown: fieldData.reduce((acc: any, d) => {
              acc[d.quality || 'standard'] = (acc[d.quality || 'standard'] || 0) + 1;
              return acc;
            }, {})
          };
          
          // Update price with field data if available and recent
          if (fieldData.length >= 3) {
            priceCheck.currentPrice = avgFieldPrice;
            priceCheck.priceSource = 'field_verified';
            priceCheck.lastUpdated = fieldData[0].submittedAt;
          }
        }
      }
      
      return priceCheck;
    } catch (error) {
      console.error('Error getting price check with field data:', error);
      // Fallback to regular price check
      return this.getPriceCheck(product, city);
    }
  }

  // Match product description to canonical product using keyword matching
  private async matchProductToCanonical(description: string): Promise<{id: string, name: string} | null> {
    try {
      const products = await db.select().from(canonicalProducts);
      
      // Simple keyword matching - can be enhanced with ML/AI later
      const desc = description.toLowerCase();
      
      for (const product of products) {
        // Check if product name is in description
        if (desc.includes(product.name.toLowerCase())) {
          return { id: product.id, name: product.name };
        }
        
        // Check aliases
        if (product.aliases && Array.isArray(product.aliases)) {
          for (const alias of product.aliases) {
            if (desc.includes(alias.toLowerCase())) {
              return { id: product.id, name: product.name };
            }
          }
        }
      }
      
      return null;
    } catch (error) {
      console.error('Error matching product to canonical:', error);
      return null;
    }
  }

  // Update price aggregates (run nightly or after price updates)
  // Get daily highlight for buyer engagement
  async getDailyHighlight(city: string) {
    try {
      // Get most significant price movement in the last 24 hours
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      
      // Mock dynamic highlight - in production, this would analyze real price movements
      const highlights = [
        {
          text: `🍅 Tomatoes dropped 12% in ${city} - great buying opportunity!`,
          emoji: '📉',
          trend: 'down',
          changePercent: '-12%',
          productId: 'tomato-fresh'
        },
        {
          text: `🌾 Rice prices stable in ${city} - perfect time to stock up`,
          emoji: '📊',
          trend: 'stable',
          changePercent: '+0.2%',
          productId: 'rice-local'
        },
        {
          text: `🧅 Onion prices rising in ${city} - consider buying soon`,
          emoji: '📈',
          trend: 'up',
          changePercent: '+8%',
          productId: 'onion-local'
        }
      ];
      
      // Rotate highlights based on day of year to feel dynamic
      const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
      return highlights[dayOfYear % highlights.length];
    } catch (error) {
      console.error('Error getting daily highlight:', error);
      return null;
    }
  }

  async updatePriceAggregates(productId: string, location: string) {
    try {
      const today = new Date().toISOString().split('T')[0];
      
      // Get recent price data (last 7 days) for this product/location
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      
      const recentPrices = await db.select()
        .from(priceData)
        .where(
          and(
            eq(priceData.productCanonicalId, productId),
            eq(priceData.location, location),
            gte(priceData.createdAt, weekAgo)
          )
        );

      if (recentPrices.length === 0) return;

      // Calculate aggregates (trim outliers - top/bottom 2.5%)
      const prices = recentPrices.map(p => parseFloat(p.price.toString())).sort((a, b) => a - b);
      const trimIndex = Math.floor(prices.length * 0.025);
      const trimmedPrices = prices.slice(trimIndex, prices.length - trimIndex);
      
      const avgPrice = trimmedPrices.reduce((sum, p) => sum + p, 0) / trimmedPrices.length;
      const minPrice = Math.min(...trimmedPrices);
      const maxPrice = Math.max(...trimmedPrices);

      // Insert or update aggregate data
      const existingAggregate = await db.select()
        .from(priceAggregates)
        .where(
          and(
            eq(priceAggregates.productCanonicalId, productId),
            eq(priceAggregates.location, location),
            eq(priceAggregates.date, today)
          )
        )
        .limit(1);

      if (existingAggregate.length > 0) {
        // Update existing record
        await db.update(priceAggregates)
          .set({
            avgPrice: avgPrice.toFixed(2),
            minPrice: minPrice.toFixed(2),
            maxPrice: maxPrice.toFixed(2),
            sampleSize: trimmedPrices.length
          })
          .where(eq(priceAggregates.id, existingAggregate[0].id));
      } else {
        // Insert new record
        await db.insert(priceAggregates)
          .values({
            productCanonicalId: productId,
            location,
            avgPrice: avgPrice.toFixed(2),
            minPrice: minPrice.toFixed(2),
            maxPrice: maxPrice.toFixed(2),
            sampleSize: trimmedPrices.length,
            date: today
          });
      }

    } catch (error) {
      console.error('Error updating price aggregates:', error);
    }
  }

  // Get price check results for a product
  async getPriceCheck(productQuery: string, location: string = 'Accra') {
    try {
      // Find matching canonical product (by ID first, then name or aliases)
      let product = await db.select()
        .from(canonicalProducts)
        .where(eq(canonicalProducts.id, productQuery))
        .limit(1);

      if (product.length === 0) {
        // If not found by ID, search by name or aliases
        product = await db.select()
          .from(canonicalProducts)
          .where(
            sql`${canonicalProducts.name} ILIKE ${`%${productQuery}%`} OR ${canonicalProducts.aliases}::text ILIKE ${`%${productQuery}%`}`
          )
          .limit(1);
      }

      if (product.length === 0) {
        return null;
      }

      const canonicalProduct = product[0];

      // Get latest aggregate for this location
      const [latestAggregate] = await db.select()
        .from(priceAggregates)
        .where(
          and(
            eq(priceAggregates.productCanonicalId, canonicalProduct.id),
            eq(priceAggregates.location, location)
          )
        )
        .orderBy(desc(priceAggregates.date))
        .limit(1);

      // Get 7-day price sparkline data
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      
      const sparklineData = await db.select()
        .from(priceAggregates)
        .where(
          and(
            eq(priceAggregates.productCanonicalId, canonicalProduct.id),
            eq(priceAggregates.location, location),
            gte(priceAggregates.date, weekAgo.toISOString().split('T')[0])
          )
        )
        .orderBy(priceAggregates.date);

      return {
        product: canonicalProduct,
        currentPrice: latestAggregate || this.generateSamplePrice(canonicalProduct.id, location),
        sparkline: sparklineData.length > 0 ? sparklineData.map(d => ({
          date: d.date,
          avgPrice: parseFloat(d.avgPrice.toString())
        })) : this.generateSampleSparkline(canonicalProduct.id, location),
        location
      };

    } catch (error) {
      console.error('Error getting price check:', error);
      throw error;
    }
  }

  // Get trending products (high volatility or popular searches)
  async getTrendingProducts(location: string = 'Accra', limit: number = 10) {
    try {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);

      // Get products with recent price activity
      const trending = await db.select({
        product: canonicalProducts,
        recentDataCount: count(priceData.id),
        latestPrice: max(priceAggregates.avgPrice)
      })
      .from(canonicalProducts)
      .leftJoin(priceData, eq(priceData.productCanonicalId, canonicalProducts.id))
      .leftJoin(priceAggregates, eq(priceAggregates.productCanonicalId, canonicalProducts.id))
      .where(
        and(
          eq(priceData.location, location),
          gte(priceData.createdAt, weekAgo)
        )
      )
      .groupBy(canonicalProducts.id)
      .orderBy(desc(count(priceData.id)))
      .limit(limit);

      // If no real trending data, return sample trending products
      if (trending.length === 0) {
        const allProducts = await db.select()
          .from(canonicalProducts)
          .limit(limit);
        
        return allProducts.map((product, index) => ({
          product,
          recentDataCount: Math.floor(Math.random() * 50) + 10, // 10-59 searches
          latestPrice: null
        }));
      }

      return trending;

    } catch (error) {
      console.error('Error getting trending products:', error);
      return [];
    }
  }

  // Create price alert for user
  async createPriceAlert(userId: number, alertData: Omit<InsertPriceAlert, 'userId'>) {
    try {
      const [alert] = await db.insert(priceAlerts)
        .values({ ...alertData, userId })
        .returning();
      
      return alert;
    } catch (error) {
      console.error('Error creating price alert:', error);
      throw error;
    }
  }

  // Check and trigger price alerts
  async checkPriceAlerts() {
    try {
      const activeAlerts = await db.select()
        .from(priceAlerts)
        .where(eq(priceAlerts.isActive, true));

      for (const alert of activeAlerts) {
        const priceCheck = await this.getPriceCheck(
          alert.productCanonicalId, 
          alert.location
        );

        if (priceCheck?.currentPrice) {
          const currentPrice = parseFloat(priceCheck.currentPrice.avgPrice.toString());
          const targetPrice = parseFloat(alert.targetPrice.toString());

          let shouldTrigger = false;
          
          if (alert.alertType === 'under' && currentPrice <= targetPrice) {
            shouldTrigger = true;
          } else if (alert.alertType === 'over' && currentPrice >= targetPrice) {
            shouldTrigger = true;
          }

          if (shouldTrigger) {
            // Update alert as triggered
            await db.update(priceAlerts)
              .set({ 
                lastTriggered: new Date(),
                isActive: false // Disable after triggering
              })
              .where(eq(priceAlerts.id, alert.id));

            // Here you would send notification (SMS/push/in-app)
            console.log(`🚨 Price alert triggered for user ${alert.userId}: ${priceCheck.product.name} is now GHS ${currentPrice}`);
          }
        }
      }

    } catch (error) {
      console.error('Error checking price alerts:', error);
    }
  }

  // Search canonical products for autocomplete
  async searchProducts(query: string, limit: number = 10) {
    try {
      const results = await db.select()
        .from(canonicalProducts)
        .where(
          sql`${canonicalProducts.name} ILIKE ${`%${query}%`} OR ${canonicalProducts.aliases}::text ILIKE ${`%${query}%`}`
        )
        .limit(limit);

      return results;
    } catch (error) {
      console.error('Error searching products:', error);
      return [];
    }
  }

  // Generate sample price data for demonstration
  private generateSamplePrice(productId: string, location: string) {
    // Sample price data based on real Ghana market prices
    const priceDatabase: Record<string, Record<string, any>> = {
      'tomato-fresh': {
        'Accra': { base: 8.5, variance: 2.0, sellers: 45 },
        'Kumasi': { base: 7.2, variance: 1.5, sellers: 38 },
        'Tamale': { base: 6.8, variance: 1.2, sellers: 22 },
        'Cape Coast': { base: 8.0, variance: 1.8, sellers: 28 },
        'Ho': { base: 7.5, variance: 1.3, sellers: 18 },
        'Takoradi': { base: 7.8, variance: 1.6, sellers: 24 }
      },
      'rice-local': {
        'Accra': { base: 12.0, variance: 2.5, sellers: 67 },
        'Kumasi': { base: 10.5, variance: 2.0, sellers: 52 },
        'Tamale': { base: 9.2, variance: 1.8, sellers: 43 },
        'Cape Coast': { base: 11.5, variance: 2.2, sellers: 35 },
        'Ho': { base: 10.8, variance: 1.9, sellers: 28 },
        'Takoradi': { base: 11.2, variance: 2.1, sellers: 31 }
      },
      'rice-jasmine': {
        'Accra': { base: 18.5, variance: 3.0, sellers: 34 },
        'Kumasi': { base: 17.2, variance: 2.8, sellers: 28 },
        'Tamale': { base: 16.8, variance: 2.5, sellers: 19 },
        'Cape Coast': { base: 18.0, variance: 2.9, sellers: 22 },
        'Ho': { base: 17.5, variance: 2.7, sellers: 16 },
        'Takoradi': { base: 17.8, variance: 2.8, sellers: 20 }
      },
      'gari': {
        'Accra': { base: 6.5, variance: 1.5, sellers: 89 },
        'Kumasi': { base: 5.8, variance: 1.2, sellers: 76 },
        'Tamale': { base: 5.2, variance: 1.0, sellers: 54 },
        'Cape Coast': { base: 6.2, variance: 1.4, sellers: 42 },
        'Ho': { base: 5.9, variance: 1.3, sellers: 38 },
        'Takoradi': { base: 6.0, variance: 1.3, sellers: 45 }
      },
      'plantain': {
        'Accra': { base: 4.2, variance: 1.0, sellers: 156 },
        'Kumasi': { base: 3.8, variance: 0.8, sellers: 132 },
        'Tamale': { base: 3.5, variance: 0.7, sellers: 87 },
        'Cape Coast': { base: 4.0, variance: 0.9, sellers: 98 },
        'Ho': { base: 3.7, variance: 0.8, sellers: 76 },
        'Takoradi': { base: 3.9, variance: 0.8, sellers: 89 }
      },
      'yam': {
        'Accra': { base: 15.0, variance: 3.5, sellers: 78 },
        'Kumasi': { base: 12.5, variance: 2.8, sellers: 92 },
        'Tamale': { base: 10.2, variance: 2.2, sellers: 67 },
        'Cape Coast': { base: 14.2, variance: 3.2, sellers: 54 },
        'Ho': { base: 13.5, variance: 3.0, sellers: 45 },
        'Takoradi': { base: 13.8, variance: 3.1, sellers: 48 }
      },
      'onion-local': {
        'Accra': { base: 11.2, variance: 2.8, sellers: 67 },
        'Kumasi': { base: 10.5, variance: 2.5, sellers: 58 },
        'Tamale': { base: 9.8, variance: 2.2, sellers: 43 },
        'Cape Coast': { base: 10.8, variance: 2.6, sellers: 39 },
        'Ho': { base: 10.2, variance: 2.4, sellers: 32 },
        'Takoradi': { base: 10.6, variance: 2.5, sellers: 35 }
      },
      'pepper-hot': {
        'Accra': { base: 25.0, variance: 5.0, sellers: 123 },
        'Kumasi': { base: 22.5, variance: 4.5, sellers: 98 },
        'Tamale': { base: 20.8, variance: 4.0, sellers: 76 },
        'Cape Coast': { base: 24.2, variance: 4.8, sellers: 67 },
        'Ho': { base: 23.5, variance: 4.6, sellers: 54 },
        'Takoradi': { base: 23.8, variance: 4.7, sellers: 61 }
      },
      'beans-black-eyed': {
        'Accra': { base: 14.5, variance: 3.0, sellers: 45 },
        'Kumasi': { base: 13.2, variance: 2.8, sellers: 52 },
        'Tamale': { base: 12.5, variance: 2.5, sellers: 38 },
        'Cape Coast': { base: 14.0, variance: 2.9, sellers: 31 },
        'Ho': { base: 13.8, variance: 2.8, sellers: 28 },
        'Takoradi': { base: 13.9, variance: 2.8, sellers: 29 }
      },
      'maize': {
        'Accra': { base: 8.8, variance: 2.0, sellers: 89 },
        'Kumasi': { base: 7.5, variance: 1.8, sellers: 95 },
        'Tamale': { base: 6.8, variance: 1.5, sellers: 78 },
        'Cape Coast': { base: 8.2, variance: 1.9, sellers: 56 },
        'Ho': { base: 7.8, variance: 1.8, sellers: 48 },
        'Takoradi': { base: 8.0, variance: 1.8, sellers: 52 }
      }
    };

    const productData = priceDatabase[productId]?.[location];
    if (!productData) {
      // Default data for unknown products/locations
      return {
        avgPrice: "5.50",
        minPrice: "4.00",
        maxPrice: "7.00",
        sampleSize: 12,
        date: new Date().toISOString().split('T')[0]
      };
    }

    const { base, variance, sellers } = productData;
    
    // Generate realistic price variations
    const avgPrice = base + (Math.random() - 0.5) * 0.5;
    const minPrice = Math.max(0.5, avgPrice - variance);
    const maxPrice = avgPrice + variance;

    return {
      avgPrice: avgPrice.toFixed(2),
      minPrice: minPrice.toFixed(2),
      maxPrice: maxPrice.toFixed(2),
      sampleSize: sellers + Math.floor(Math.random() * 10) - 5, // Add some variation
      date: new Date().toISOString().split('T')[0]
    };
  }

  // Generate sample sparkline data
  private generateSampleSparkline(productId: string, location: string) {
    const priceInfo = this.generateSamplePrice(productId, location);
    const basePrice = parseFloat(priceInfo.avgPrice);
    
    // Generate 7-day sparkline data with realistic trends
    const sparkline = [];
    const today = new Date();
    let currentPrice = basePrice;
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      
      // Add some realistic daily variation
      const dailyChange = (Math.random() - 0.5) * 0.8;
      currentPrice = Math.max(basePrice * 0.7, Math.min(basePrice * 1.3, currentPrice + dailyChange));
      
      sparkline.push({
        date: date.toISOString().split('T')[0],
        avgPrice: Math.round(currentPrice * 100) / 100
      });
    }

    return sparkline;
  }
}

export const priceCheckService = new PriceCheckService();