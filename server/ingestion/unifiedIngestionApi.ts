import { randomUUID } from 'crypto';
import { createHmac } from 'crypto';
import { z } from 'zod';
import { collectorRegistry } from '../collectors/collectorRegistry';

// Standardized price submission schema
export const PriceSubmissionSchema = z.object({
  // Core price data
  productSlug: z.string().min(1), // Standardized product identifier
  productName: z.string().min(1), // Original product name from collector
  price: z.number().min(0).max(10000), // Price in GHS
  unit: z.string().min(1), // kg, bag, olonka, mudu, bunch, etc.
  marketName: z.string().min(1),
  
  // Quality and verification
  confidence: z.number().min(0).max(1), // Parser confidence
  qualityFlags: z.array(z.string()).optional(), // parsing_success, geo_verified, etc.
  
  // Collector information
  collectorId: z.string().min(1),
  collectorPhone: z.string().optional(),
  
  // Source tracking
  source: z.enum(['sms', 'whatsapp', 'voice', 'ussd', 'mobile_app', 'web_portal']),
  sourceMessageId: z.string().optional(), // WhatsApp message ID, SMS ID, etc.
  
  // Geographic verification
  location: z.object({
    latitude: z.number(),
    longitude: z.number(),
    accuracy: z.number().optional() // GPS accuracy in meters
  }).optional(),
  
  // Media evidence
  mediaUrls: z.array(z.string()).optional(), // Photo URLs for verification
  
  // Metadata
  notes: z.string().optional(),
  timestamp: z.string(), // ISO string
  language: z.enum(['english', 'twi', 'hausa']).optional(),
  
  // Technical metadata
  idempotencyKey: z.string(), // Prevent duplicates
  clientVersion: z.string().optional(),
  userAgent: z.string().optional()
});

export type PriceSubmission = z.infer<typeof PriceSubmissionSchema>;

export interface IngestionResponse {
  success: boolean;
  submissionId?: string;
  errors?: string[];
  warnings?: string[];
  qualityScore?: number;
  requiresReview?: boolean;
}

export interface QueuedSubmission extends PriceSubmission {
  submissionId: string;
  receivedAt: string;
  processedAt?: string;
  status: 'queued' | 'processing' | 'completed' | 'failed' | 'requires_review';
  attempts: number;
  lastError?: string;
  qualityAssessment?: {
    score: number;
    anomalyFlags: string[];
    consensusStatus: 'pending' | 'confirmed' | 'conflicted' | 'rejected';
    reviewReason?: string;
  };
}

class UnifiedIngestionService {
  private submissionQueue: Map<string, QueuedSubmission> = new Map();
  private processedSubmissions: QueuedSubmission[] = [];
  private hmacSecret: string;
  private productTaxonomy: Map<string, string> = new Map(); // productName -> standardSlug
  private marketGeoBounds: Map<string, { lat: number; lng: number; radius: number }> = new Map();

  constructor() {
    this.hmacSecret = process.env.INGESTION_HMAC_SECRET || 'dev-secret-key';
    this.initializeProductTaxonomy();
    this.initializeMarketGeoBounds();
    this.startQueueProcessor();
  }

  // Initialize product name mappings
  private initializeProductTaxonomy() {
    const mappings = [
      // English variants
      ['tomato', 'tomatoes'], ['onion', 'onions'], ['rice', 'fried rice'],
      ['maize', 'corn', 'sweet corn'], ['yam', 'yams'], ['cassava', 'kassava'],
      ['plantain', 'plantains'], ['pepper', 'peppers', 'hot pepper'],
      ['cocoyam', 'taro'], ['gari', 'cassava flour'],
      
      // Twi variants  
      ['ntomato', 'tomato'], ['gyeene', 'onion'], ['emo', 'rice'],
      ['aburo', 'maize'], ['bayere', 'yam'], ['bankye', 'cassava'],
      ['borode', 'plantain'], ['mako', 'pepper'], ['mankani', 'cocoyam'],
      
      // Hausa variants
      ['tumatir', 'tomato'], ['albasa', 'onion'], ['shinkafa', 'rice'],
      ['masara', 'maize'], ['doya', 'yam'], ['rogo', 'cassava'],
      ['ayaba', 'plantain'], ['barkono', 'pepper'], ['kasu', 'cocoyam']
    ];

    mappings.forEach(variants => {
      const standardSlug = variants[0].toLowerCase().replace(/\s+/g, '-');
      variants.forEach(variant => {
        this.productTaxonomy.set(variant.toLowerCase(), standardSlug);
      });
    });

    console.log(`📦 Product taxonomy initialized with ${this.productTaxonomy.size} mappings`);
  }

  // Initialize market geo boundaries for verification
  private initializeMarketGeoBounds() {
    const markets = [
      { name: 'Makola Market', lat: 5.5502, lng: -0.2056, radius: 500 },
      { name: 'Kaneshie Market', lat: 5.5647, lng: -0.2434, radius: 300 },
      { name: 'Tema Community 1 Market', lat: 5.6698, lng: -0.0166, radius: 400 },
      { name: 'Kejetia Market', lat: 6.6885, lng: -1.6244, radius: 600 },
      { name: 'Tamale Central Market', lat: 9.4016, lng: -0.8426, radius: 500 },
      { name: 'Central Market', lat: 5.1033, lng: -1.2467, radius: 300 }
    ];

    markets.forEach(market => {
      this.marketGeoBounds.set(market.name, {
        lat: market.lat,
        lng: market.lng, 
        radius: market.radius
      });
    });

    console.log(`🗺️ Market geo boundaries initialized for ${this.marketGeoBounds.size} markets`);
  }

  // Verify HMAC signature for webhook security
  verifyHmacSignature(payload: string, signature: string): boolean {
    if (!signature.startsWith('sha256=')) {
      return false;
    }

    const expectedSignature = 'sha256=' + createHmac('sha256', this.hmacSecret)
      .update(payload, 'utf8')
      .digest('hex');
    
    return signature === expectedSignature;
  }

  // Main ingestion endpoint
  async ingestPriceSubmission(submission: PriceSubmission, skipAuth = false): Promise<IngestionResponse> {
    try {
      // 1. Validate schema
      const validated = PriceSubmissionSchema.parse(submission);
      
      // 2. Check for duplicate (idempotency)
      const existingSubmission = Array.from(this.submissionQueue.values())
        .find(s => s.idempotencyKey === validated.idempotencyKey);
      
      if (existingSubmission) {
        return {
          success: true,
          submissionId: existingSubmission.submissionId,
          warnings: ['Duplicate submission ignored (idempotency)']
        };
      }

      // 3. Verify collector exists and is active
      if (!skipAuth) {
        const collector = collectorRegistry.getCollector(validated.collectorId);
        if (!collector) {
          return {
            success: false,
            errors: ['Collector not found or inactive']
          };
        }

        if (collector.status !== 'active') {
          return {
            success: false,
            errors: ['Collector account not active']
          };
        }
      }

      // 4. Standardize and validate data
      const processedSubmission = await this.processSubmission(validated);
      
      // 5. Add to processing queue
      const queuedSubmission: QueuedSubmission = {
        ...processedSubmission,
        submissionId: randomUUID(),
        receivedAt: new Date().toISOString(),
        status: 'queued',
        attempts: 0
      };

      this.submissionQueue.set(queuedSubmission.submissionId, queuedSubmission);

      console.log(`📥 Queued submission ${queuedSubmission.submissionId} from ${queuedSubmission.source}`);

      return {
        success: true,
        submissionId: queuedSubmission.submissionId,
        qualityScore: queuedSubmission.confidence * 100,
        requiresReview: queuedSubmission.confidence < 0.8
      };

    } catch (error) {
      console.error('❌ Ingestion error:', error);
      return {
        success: false,
        errors: [error instanceof Error ? error.message : 'Unknown error']
      };
    }
  }

  // Process and standardize submission data
  private async processSubmission(submission: PriceSubmission): Promise<PriceSubmission> {
    let processed = { ...submission };

    // 1. Standardize product name
    const productKey = submission.productName.toLowerCase().trim();
    const standardSlug = this.productTaxonomy.get(productKey);
    if (standardSlug) {
      processed.productSlug = standardSlug;
    } else {
      processed.productSlug = productKey.replace(/\s+/g, '-');
      console.log(`⚠️ Unknown product: ${submission.productName}`);
    }

    // 2. Validate geographic location if provided
    if (submission.location && submission.marketName) {
      const marketBounds = this.marketGeoBounds.get(submission.marketName);
      if (marketBounds) {
        const distance = this.calculateDistance(
          submission.location.latitude,
          submission.location.longitude,
          marketBounds.lat,
          marketBounds.lng
        );

        const isWithinBounds = distance <= marketBounds.radius;
        processed.qualityFlags = processed.qualityFlags || [];
        
        if (isWithinBounds) {
          processed.qualityFlags.push('geo_verified');
        } else {
          processed.qualityFlags.push('geo_suspicious');
          processed.confidence = Math.min(processed.confidence, 0.7);
          console.log(`📍 Location suspicious: ${distance}m from ${submission.marketName}`);
        }
      }
    }

    // 3. Validate price range for product-market combination
    const priceValidation = this.validatePriceRange(
      processed.productSlug,
      processed.price,
      processed.marketName
    );
    
    if (!priceValidation.isValid) {
      processed.qualityFlags = processed.qualityFlags || [];
      processed.qualityFlags.push('price_anomaly');
      processed.confidence = Math.min(processed.confidence, priceValidation.confidence);
    }

    // 4. Normalize units
    processed.unit = this.normalizeUnit(processed.unit);

    return processed;
  }

  // Price range validation based on historical data
  private validatePriceRange(productSlug: string, price: number, market: string): { isValid: boolean; confidence: number } {
    // Simplified price ranges (in production, this would use historical data)
    const priceRanges: Record<string, { min: number; max: number; typical: number }> = {
      'tomato': { min: 1, max: 15, typical: 4.5 },
      'onion': { min: 2, max: 20, typical: 6.0 },
      'rice': { min: 4, max: 25, typical: 8.5 },
      'maize': { min: 2, max: 12, typical: 4.0 },
      'yam': { min: 3, max: 20, typical: 7.0 },
      'cassava': { min: 1, max: 10, typical: 2.5 },
      'plantain': { min: 2, max: 18, typical: 5.0 },
      'pepper': { min: 5, max: 30, typical: 12.0 }
    };

    const range = priceRanges[productSlug];
    if (!range) {
      return { isValid: true, confidence: 0.8 }; // Unknown product, moderate confidence
    }

    if (price < range.min || price > range.max) {
      return { isValid: false, confidence: 0.3 }; // Extreme outlier
    }

    // Calculate confidence based on distance from typical price
    const deviation = Math.abs(price - range.typical) / range.typical;
    const confidence = Math.max(0.5, 1 - deviation);

    return { isValid: true, confidence };
  }

  // Normalize unit names
  private normalizeUnit(unit: string): string {
    const unitMappings: Record<string, string> = {
      'kg': 'kg', 'kilo': 'kg', 'kilogram': 'kg',
      'bag': 'bag', 'sack': 'bag', 'poly bag': 'bag',
      'olonka': 'olonka', 'mudu': 'mudu', 'bunch': 'bunch',
      'piece': 'piece', 'pcs': 'piece', 'each': 'piece',
      'bowl': 'bowl', 'cup': 'cup', 'tin': 'tin'
    };

    const normalized = unit.toLowerCase().trim();
    return unitMappings[normalized] || normalized;
  }

  // Calculate distance between coordinates (Haversine formula)
  private calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lng2 - lng1) * Math.PI / 180;

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  // Queue processor (runs continuously)
  private startQueueProcessor() {
    setInterval(async () => {
      const queuedItems = Array.from(this.submissionQueue.values())
        .filter(item => item.status === 'queued')
        .slice(0, 10); // Process 10 at a time

      for (const item of queuedItems) {
        await this.processQueuedSubmission(item);
      }
    }, 5000); // Process every 5 seconds
  }

  // Process individual queued submission
  private async processQueuedSubmission(submission: QueuedSubmission) {
    try {
      submission.status = 'processing';
      submission.attempts++;

      // Run quality assessment
      const qualityAssessment = await this.assessQuality(submission);
      submission.qualityAssessment = qualityAssessment;

      // Check if needs manual review
      if (qualityAssessment.score < 70 || qualityAssessment.anomalyFlags.length > 2) {
        submission.status = 'requires_review';
        submission.qualityAssessment.reviewReason = 'Low quality score or multiple anomalies';
      } else {
        // Process normally
        await this.finalizeSubmission(submission);
        submission.status = 'completed';
      }

      submission.processedAt = new Date().toISOString();

      // Move to processed list and clean up queue
      this.processedSubmissions.unshift(submission);
      if (this.processedSubmissions.length > 1000) {
        this.processedSubmissions = this.processedSubmissions.slice(0, 1000);
      }
      this.submissionQueue.delete(submission.submissionId);

      console.log(`✅ Processed submission ${submission.submissionId}: ${submission.status}`);

    } catch (error) {
      submission.attempts++;
      submission.lastError = error instanceof Error ? error.message : 'Unknown error';
      
      if (submission.attempts >= 3) {
        submission.status = 'failed';
        this.submissionQueue.delete(submission.submissionId);
      } else {
        submission.status = 'queued'; // Retry
      }

      console.error(`❌ Processing failed for ${submission.submissionId}:`, error);
    }
  }

  // Assess submission quality
  private async assessQuality(submission: QueuedSubmission): Promise<QueuedSubmission['qualityAssessment']> {
    const anomalyFlags: string[] = [];
    let score = submission.confidence * 100;

    // Check quality flags
    const qualityFlags = submission.qualityFlags || [];
    if (qualityFlags.includes('geo_suspicious')) {
      anomalyFlags.push('location_mismatch');
      score -= 15;
    }
    if (qualityFlags.includes('price_anomaly')) {
      anomalyFlags.push('price_outlier');
      score -= 20;
    }

    // Check collector reputation
    const collector = collectorRegistry.getCollector(submission.collectorId);
    if (collector) {
      if (collector.qualityMetrics.accuracyScore < 80) {
        anomalyFlags.push('low_collector_reputation');
        score -= 10;
      }
      if (collector.trustTier === 'platinum') {
        score += 5; // Bonus for top performers
      }
    }

    // Time-based checks
    const submissionHour = new Date(submission.timestamp).getHours();
    if (submissionHour < 6 || submissionHour > 20) {
      anomalyFlags.push('unusual_timing');
      score -= 5;
    }

    return {
      score: Math.max(0, Math.min(100, score)),
      anomalyFlags,
      consensusStatus: 'pending',
    };
  }

  // Finalize submission (send to main pipeline)
  private async finalizeSubmission(submission: QueuedSubmission) {
    try {
      // Add to consensus engine for quality assessment
      const { consensusEngine } = await import('../quality/consensusEngine');
      await consensusEngine.addSubmission(submission);

      // Run anomaly detection
      const { anomalyDetection } = await import('../quality/anomalyDetection');
      const anomalies = await anomalyDetection.detectAnomalies(submission);
      
      // Update quality assessment with anomaly results
      if (submission.qualityAssessment) {
        submission.qualityAssessment.anomalyFlags.push(...anomalies.anomalies.map(a => a.type));
        if (anomalies.riskLevel === 'critical' || anomalies.riskLevel === 'high') {
          submission.qualityAssessment.reviewReason = `High-risk anomalies detected: ${anomalies.riskLevel}`;
        }
      }

      // Update collector metrics
      if (submission.qualityAssessment) {
        await collectorRegistry.updateQualityMetrics(submission.collectorId, {
          wasVerified: submission.qualityAssessment.score >= 80,
          wasRejected: submission.qualityAssessment.score < 50,
          hadConsensus: submission.qualityAssessment.consensusStatus === 'confirmed',
          qualityScore: submission.qualityAssessment.score
        });
      }

      // In production, this would forward to the main Ghana Price Intelligence system
      console.log(`💾 Finalized: ${submission.productName} - GHS ${submission.price} @ ${submission.marketName} (Quality: ${submission.qualityAssessment?.score || 0})`);
    } catch (error) {
      console.error('Error in finalizeSubmission:', error);
      throw error;
    }
  }

  // Admin methods
  getQueueStatus() {
    const queued = Array.from(this.submissionQueue.values());
    return {
      queuedItems: queued.filter(s => s.status === 'queued').length,
      processingItems: queued.filter(s => s.status === 'processing').length,
      requiresReview: queued.filter(s => s.status === 'requires_review').length,
      recentProcessed: this.processedSubmissions.slice(0, 10),
      totalProcessed: this.processedSubmissions.length
    };
  }

  getSubmission(submissionId: string): QueuedSubmission | undefined {
    return this.submissionQueue.get(submissionId) || 
           this.processedSubmissions.find(s => s.submissionId === submissionId);
  }
}

// Export singleton instance
export const unifiedIngestion = new UnifiedIngestionService();