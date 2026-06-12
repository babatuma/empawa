import { PriceDataIngestionService } from '../priceIntelligence/dataIngestion';
import { z } from 'zod';

export interface VoiceCall {
  id: string;
  from: string;
  callSid: string;
  timestamp: string;
  duration: number;
  transcription?: string;
  language: 'english' | 'twi' | 'hausa';
  status: 'completed' | 'failed' | 'processing';
}

export interface VoiceCollector {
  id: string;
  phone: string;
  name: string;
  markets: string[];
  totalCalls: number;
  accuracyScore: number;
  preferredLanguage: 'english' | 'twi' | 'hausa';
  lastCallDate: string;
  status: 'active' | 'inactive';
}

// Zod schema for voice transcription validation
export const voiceTranscriptionSchema = z.object({
  product: z.string().min(1, 'Product name required').max(100, 'Product name too long'),
  price: z.number().positive('Price must be positive').max(10000, 'Price unreasonably high'),
  market: z.string().min(3, 'Market name too short').max(200, 'Market name too long'),
  language: z.enum(['english', 'twi', 'hausa']),
  confidence: z.number().min(0).max(1),
  currency: z.enum(['GHS', 'cedis', 'naira']).optional().default('GHS')
});

export type VoiceTranscriptionData = z.infer<typeof voiceTranscriptionSchema>;

export interface ParsedVoiceReport {
  product: string;
  price: number;
  market: string;
  confidence: number;
  isValid: boolean;
  language: 'english' | 'twi' | 'hausa';
  validationErrors: string[];
  normalizedText?: string;
  rawConfidence?: number;
  fallbackUsed?: boolean;
}

class VoiceCollectionService {
  private collectors: Map<string, VoiceCollector> = new Map();
  private calls: VoiceCall[] = [];
  
  // Ghana-specific dictionaries for fuzzy matching
  private readonly ghanaProducts = [
    'maize', 'corn', 'masara', 'adewa',
    'rice', 'mo', 'shinkafa', 
    'tomato', 'tomatoes', 'ntomato', 'tomatur',
    'onion', 'onions', 'gyeene', 'albasa',
    'yam', 'ɛde', 'doya',
    'cassava', 'bankye', 'rogo',
    'plantain', 'borɔdɛ', 'ayaba',
    'cocoyam', 'mankani', 'ede ofe',
    'gari', 'attieké', 'tapioca',
    'groundnut', 'peanut', 'nkate', 'gyedua',
    'beans', 'adewe', 'wake',
    'palm oil', 'abe', 'mai',
    'pepper', 'mako', 'barkono'
  ];
  
  private readonly ghanaMarkets = [
    'makola market', 'makola', 'makola mkt',
    'kejetia market', 'kejetia', 'kejetia mkt', 'kumasi central market',
    'kaneshie market', 'kaneshie', 'kaneshie mkt',
    'tema market', 'tema', 'tema community 1 market', 'tema station',
    'tamale central market', 'tamale market', 'tamale central', 'tamale',
    'suame magazine market', 'suame', 'suame magazine',
    'madina market', 'madina', 'madina mkt',
    'dome market', 'dome', 'dome mkt',
    'okaishie market', 'okaishie',
    'techiman market', 'techiman',
    'bolgatanga market', 'bolgatanga', 'bolga market',
    'wa market', 'wa central market',
    'ho market', 'ho central market',
    'cape coast market', 'cape coast central market',
    'takoradi market', 'takoradi central market'
  ];
  
  private readonly numberWords = {
    'zero': 0, 'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
    'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
    'eleven': 11, 'twelve': 12, 'thirteen': 13, 'fourteen': 14, 'fifteen': 15,
    'sixteen': 16, 'seventeen': 17, 'eighteen': 18, 'nineteen': 19, 'twenty': 20,
    'thirty': 30, 'forty': 40, 'fifty': 50, 'sixty': 60, 'seventy': 70, 'eighty': 80, 'ninety': 90,
    'hundred': 100, 'thousand': 1000
  };
  
  private readonly commonTranscriptionErrors = {
    // Common voice recognition errors
    'sees': 'cedis', 'seed is': 'cedis', 'cities': 'cedis', 'cd is': 'cedis',
    'ghs': 'cedis', 'ghana cedis': 'cedis', 'ghana cities': 'cedis',
    'at the': 'at', 'in the': 'at', 'from the': 'at',
    'market place': 'market', 'market area': 'market', 'mkt': 'market',
    'cost': 'costs', 'price': 'costs', 'is': 'costs',
    'dollar': 'cedis', 'naira': 'cedis' // Normalize to Ghana currency
  };

  constructor() {
    this.initializeSampleCollectors();
    
    // Only start demo data generation in development mode
    // PRODUCTION SAFETY: Disable demo simulators to prevent data contamination
    if (process.env.NODE_ENV === 'development') {
      console.log('🎭 Voice Collection Service: Demo mode - starting dummy call generation');
      this.startDummyCallGeneration();
    } else {
      console.log('🏭 Voice Collection Service: Production mode - demo simulators disabled');
    }
  }

  private initializeSampleCollectors() {
    const sampleCollectors: VoiceCollector[] = [
      {
        id: 'VC_001',
        phone: '+233501234567',
        name: 'Yaw Boateng',
        markets: ['Makola Market', 'Kejetia Market'],
        totalCalls: 156,
        accuracyScore: 91.3,
        preferredLanguage: 'twi',
        lastCallDate: new Date().toISOString(),
        status: 'active'
      },
      {
        id: 'VC_002',
        phone: '+233201234568',
        name: 'Amina Yakubu',
        markets: ['Tamale Central Market'],
        totalCalls: 203,
        accuracyScore: 94.7,
        preferredLanguage: 'hausa',
        lastCallDate: new Date().toISOString(),
        status: 'active'
      },
      {
        id: 'VC_003',
        phone: '+233241234569',
        name: 'Emmanuel Asante',
        markets: ['Kaneshie Market', 'Tema Community 1 Market'],
        totalCalls: 87,
        accuracyScore: 88.2,
        preferredLanguage: 'english',
        lastCallDate: new Date().toISOString(),
        status: 'active'
      }
    ];

    sampleCollectors.forEach(collector => {
      this.collectors.set(collector.phone, collector);
    });
  }

  // Generate Twilio TwiML response for voice calls
  generateTwiMLResponse(language: 'english' | 'twi' | 'hausa' = 'english'): string {
    const prompts = {
      english: "Hello! Welcome to Ghana Price Intelligence. Please say the product name, price in cedis, and market name. For example: 'Tomato four cedis fifty at Makola Market'. Press any key when finished.",
      twi: "Akwaaba! Yɛpɛ sɛ woka aduan no din, ne bo wɔ sika kɛseɛ mu, ne dwaso no din. Sɛ nhwɛsoɔ: 'Ntomato sika ɛnan ne fa wɔ Makola dwaso'. Mia key biara sɛ wowie a.",
      hausa: "Sannu! Barka da zuwa Ghana Price Intelligence. Don Allah fada sunan abinci, farashin cikin naira, da sunan kasuwa. Misali: 'Tumatir naira hudu da rabi a kasuwar Makola'. Danna kowane key idan ka gama."
    };

    return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="alice" language="en-US">${prompts[language]}</Say>
  <Gather input="speech" timeout="60" action="/api/voice/process" method="POST">
    <Say>Speak now.</Say>
  </Gather>
  <Say>I didn't receive any speech. Please try again.</Say>
  <Hangup/>
</Response>`;
  }

  // Enhanced text normalization with Ghana-specific preprocessing
  private normalizeTranscriptionText(text: string): string {
    let normalized = text.toLowerCase().trim();
    
    // Fix common transcription errors BEFORE other processing
    for (const [error, correction] of Object.entries(this.commonTranscriptionErrors)) {
      normalized = normalized.replace(new RegExp(error, 'gi'), correction);
    }
    
    // Preserve decimal numbers during processing
    const numberPlaceholders: Map<string, string> = new Map();
    let placeholderIndex = 0;
    
    // Replace decimal numbers with placeholders
    normalized = normalized.replace(/(\d+\.\d{1,2})/g, (match) => {
      const placeholder = `__DECIMAL_${placeholderIndex++}__`;
      numberPlaceholders.set(placeholder, match);
      return placeholder;
    });
    
    // Convert number words to digits (only for non-decimal numbers)
    for (const [word, num] of Object.entries(this.numberWords)) {
      normalized = normalized.replace(new RegExp(`\\b${word}\\b`, 'gi'), num.toString());
    }
    
    // Restore decimal numbers
    for (const [placeholder, original] of numberPlaceholders) {
      normalized = normalized.replace(placeholder, original);
    }
    
    // Clean up extra spaces and minimal punctuation (preserve structure)
    normalized = normalized.replace(/[!?;:]/g, ' '); // Remove these
    normalized = normalized.replace(/[,]/g, ''); // Remove commas
    normalized = normalized.replace(/\s+/g, ' '); // Normalize spaces
    normalized = normalized.trim();
    
    return normalized;
  }
  
  // Fuzzy match product names using Ghana products dictionary
  private findBestProductMatch(productText: string): { product: string; confidence: number } {
    const cleanProduct = productText.toLowerCase().trim();
    
    // Exact match first
    for (const product of this.ghanaProducts) {
      if (cleanProduct === product || cleanProduct.includes(product)) {
        return { product, confidence: 1.0 };
      }
    }
    
    // Partial match with Levenshtein-like scoring
    let bestMatch = cleanProduct;
    let bestScore = 0;
    
    for (const product of this.ghanaProducts) {
      const score = this.calculateSimilarity(cleanProduct, product);
      if (score > bestScore && score > 0.6) {
        bestMatch = product;
        bestScore = score;
      }
    }
    
    return { product: bestMatch, confidence: bestScore };
  }
  
  // Fuzzy match market names using Ghana markets dictionary
  private findBestMarketMatch(marketText: string): { market: string; confidence: number } {
    const cleanMarket = marketText.toLowerCase().trim();
    
    // Exact match first
    for (const market of this.ghanaMarkets) {
      if (cleanMarket === market || cleanMarket.includes(market)) {
        return { market, confidence: 1.0 };
      }
    }
    
    // Partial match
    let bestMatch = cleanMarket;
    let bestScore = 0;
    
    for (const market of this.ghanaMarkets) {
      const score = this.calculateSimilarity(cleanMarket, market);
      if (score > bestScore && score > 0.5) {
        bestMatch = market;
        bestScore = score;
      }
    }
    
    return { market: bestMatch, confidence: bestScore };
  }
  
  // Simple similarity calculation
  private calculateSimilarity(str1: string, str2: string): number {
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;
    
    if (longer.length === 0) return 1.0;
    
    const distance = this.levenshteinDistance(longer, shorter);
    return (longer.length - distance) / longer.length;
  }
  
  // Levenshtein distance calculation
  private levenshteinDistance(str1: string, str2: string): number {
    const matrix = [];
    
    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }
    
    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }
    
    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1, // substitution
            matrix[i][j - 1] + 1,     // insertion
            matrix[i - 1][j] + 1      // deletion
          );
        }
      }
    }
    
    return matrix[str2.length][str1.length];
  }
  
  // Extract price from text with multiple pattern support and decimal preservation
  private extractPrice(text: string): { price: number; confidence: number } | null {
    // Multiple price patterns to handle various formats, prioritizing decimal preservation
    const patterns = [
      // High priority: decimal numbers with currency
      /(\d+\.\d{1,2})\s*(?:cedis?|ghs|ghana\s*cedis?)/i,
      // High priority: currency before decimal
      /(?:cedis?|ghs|ghana\s*cedis?)\s*(\d+\.\d{1,2})/i,
      // Medium priority: whole numbers with currency
      /(\d+)\s*(?:cedis?|ghs|ghana\s*cedis?)/i,
      // Medium priority: currency before whole numbers
      /(?:cedis?|ghs|ghana\s*cedis?)\s*(\d+)/i,
      // Lower priority: decimal numbers without explicit currency (in price context)
      /(\d+\.\d{1,2})\s*(?=\s*(?:at|from|in|wɔ|a|market|mkt))/i,
      // Lower priority: whole numbers without explicit currency
      /(\d+)\s*(?=\s*(?:at|from|in|wɔ|a|market|mkt))/i,
      // Fallback: any decimal number
      /(\d+\.\d{1,2})/,
      // Last resort: any number
      /(\d+)/
    ];
    
    for (let i = 0; i < patterns.length; i++) {
      const pattern = patterns[i];
      const match = text.match(pattern);
      if (match) {
        const price = parseFloat(match[1]);
        if (price > 0 && price <= 10000) { // Reasonable price range
          // Higher confidence for patterns with explicit currency and decimals
          const confidence = i < 2 ? 0.95 : i < 4 ? 0.9 : i < 6 ? 0.8 : 0.7;
          return { price, confidence };
        }
      }
    }
    
    return null;
  }
  
  // Process speech transcription from Twilio with enhanced parsing
  processVoiceTranscription(transcription: string, language: 'english' | 'twi' | 'hausa'): ParsedVoiceReport {
    const result: ParsedVoiceReport = {
      product: '',
      price: 0,
      market: '',
      confidence: 0,
      isValid: false,
      language,
      validationErrors: [],
      normalizedText: '',
      rawConfidence: 0,
      fallbackUsed: false
    };

    // Enhanced text normalization
    const normalizedText = this.normalizeTranscriptionText(transcription);
    result.normalizedText = normalizedText;
    
    console.log(`🎤 Processing voice: "${transcription}" -> "${normalizedText}"`);

    // Try multiple parsing strategies with fallbacks
    let parseSuccess = false;
    
    // Strategy 1: Enhanced pattern-based parsing with improved decimal support
    const enhancedPatterns = [
      // Prioritize decimal number patterns
      /([a-z\s]+?)\s+(?:costs?|is|at|for)?\s*(\d+\.\d{1,2})\s*(?:cedis?|ghs|ghana\s*cedis?)?\s+(?:at|from|in|@)\s+([a-z\s]+?(?:market|mkt))/i,
      /([a-z\s]+?)\s+(\d+\.\d{1,2})\s*(?:cedis?|ghs)?\s+(?:at|from|in|@)\s+([a-z\s]+?(?:market|mkt))/i,
      // Then whole number patterns
      /([a-z\s]+?)\s+(?:costs?|is|at|for)?\s*(\d+)\s*(?:cedis?|ghs|ghana\s*cedis?)?\s+(?:at|from|in|@)\s+([a-z\s]+?(?:market|mkt))/i,
      /([a-z\s]+?)\s+(\d+)\s*(?:cedis?|ghs)?\s+(?:at|from|in|@)\s+([a-z\s]+?(?:market|mkt))/i,
      // Flexible order patterns
      /(?:at|from|in|@)\s+([a-z\s]+?(?:market|mkt))\s+([a-z\s]+?)\s+(\d+(?:\.\d{1,2})?)\s*(?:cedis?|ghs)?/i,
      // Local language patterns
      /([a-z\s]+?)\s+(?:sika|bo)\s+(\d+(?:\.\d{1,2})?)\s+(?:wo|wɔ)\s+([a-z\s]+?(?:dwaso|market))/i,
      /([a-z\s]+?)\s+(?:naira|kudi)\s+(\d+(?:\.\d{1,2})?)\s+(?:a|da)\s+([a-z\s]+?(?:kasuwa|market))/i,
      // Very loose fallback with 3+ word constraint
      /([a-z\s]{3,})\s+(\d+(?:\.\d{1,2})?)\s+([a-z\s]{4,})/i
    ];
    
    for (const pattern of enhancedPatterns) {
      const match = normalizedText.match(pattern);
      if (match) {
        // Handle different match group orders based on pattern structure
        if (pattern.source.includes('(?:at|from|in|@)\\s+([')) {
          // Market comes first in this pattern: market, product, price
          result.market = match[1].trim();
          result.product = match[2].trim();
          result.price = parseFloat(match[3]);
        } else {
          // Standard order: product, price, market
          result.product = match[1].trim();
          result.price = parseFloat(match[2]);
          result.market = match[3].trim();
        }
        
        // Validate that we got reasonable values
        if (result.product.length >= 2 && result.market.length >= 3 && result.price > 0) {
          parseSuccess = true;
          break;
        }
      }
    }
    
    // Strategy 2: Component-based parsing if pattern matching fails
    if (!parseSuccess) {
      result.fallbackUsed = true;
      
      // Extract price using dedicated price extraction
      const priceMatch = this.extractPrice(normalizedText);
      if (priceMatch) {
        result.price = priceMatch.price;
        result.rawConfidence = priceMatch.confidence;
      }
      
      // Extract market and product using fuzzy matching
      const words = normalizedText.split(/\s+/);
      let productWords: string[] = [];
      let marketWords: string[] = [];
      
      // Simple heuristic: words near 'market' are market name, others are product
      for (let i = 0; i < words.length; i++) {
        if (words[i].includes('market') || words[i].includes('mkt')) {
          // Include surrounding words as market name
          marketWords = words.slice(Math.max(0, i - 2), i + 1);
          break;
        }
      }
      
      // Remaining words likely contain product name
      productWords = words.filter(word => 
        !marketWords.includes(word) && 
        !word.match(/\d/) && 
        !['cedis', 'ghs', 'at', 'from', 'in', 'wo', 'wɔ', 'a'].includes(word)
      );
      
      if (productWords.length > 0) {
        result.product = productWords.join(' ');
      }
      
      if (marketWords.length > 0) {
        result.market = marketWords.join(' ');
      }
      
      parseSuccess = result.price > 0 && result.product && result.market;
    }
    
    // Strategy 3: Final fallback with minimal requirements
    if (!parseSuccess) {
      const numbers = normalizedText.match(/\d+(?:\.\d{1,2})?/g);
      if (numbers && numbers.length > 0) {
        result.price = parseFloat(numbers[0]);
        
        // Extract any text that might be product/market
        const textWithoutNumbers = normalizedText.replace(/\d+(?:\.\d{1,2})?/g, '').trim();
        const words = textWithoutNumbers.split(/\s+/).filter(w => w.length > 2);
        
        if (words.length >= 2) {
          result.product = words[0];
          result.market = words.slice(1).join(' ');
          parseSuccess = true;
        }
      }
    }

    if (!parseSuccess) {
      result.validationErrors.push('Could not extract price, product, and market from transcription');
      return result;
    }
    
    // Enhanced validation with fuzzy matching
    let overallConfidence = 0.7; // Base confidence
    
    // Validate and enhance product name with better fuzzy matching
    if (result.product && result.product.length >= 2) {
      const productMatch = this.findBestProductMatch(result.product);
      if (productMatch.confidence > 0.7) {
        // High confidence match - use the standardized name
        console.log(`🔍 Product match: "${result.product}" -> "${productMatch.product}" (${(productMatch.confidence * 100).toFixed(1)}%)`);
        result.product = productMatch.product;
        overallConfidence += productMatch.confidence * 0.2;
      } else if (productMatch.confidence > 0.5) {
        // Medium confidence - keep original but note the match
        console.log(`🔍 Partial product match: "${result.product}" ~= "${productMatch.product}" (${(productMatch.confidence * 100).toFixed(1)}%)`);
        overallConfidence += productMatch.confidence * 0.1;
      } else if (result.product.length < 3) {
        result.validationErrors.push('Product name unclear or too short');
        overallConfidence -= 0.2;
      }
    } else {
      result.validationErrors.push('No product name found');
      overallConfidence -= 0.3;
    }
    
    // Validate and enhance market name with better fuzzy matching
    if (result.market && result.market.length >= 3) {
      const marketMatch = this.findBestMarketMatch(result.market);
      if (marketMatch.confidence > 0.6) {
        // Good confidence match - use the standardized name
        console.log(`🏢 Market match: "${result.market}" -> "${marketMatch.market}" (${(marketMatch.confidence * 100).toFixed(1)}%)`);
        result.market = marketMatch.market;
        overallConfidence += marketMatch.confidence * 0.2;
      } else if (marketMatch.confidence > 0.4) {
        // Lower confidence - keep original but note the match
        console.log(`🏢 Partial market match: "${result.market}" ~= "${marketMatch.market}" (${(marketMatch.confidence * 100).toFixed(1)}%)`);
        overallConfidence += marketMatch.confidence * 0.1;
      } else if (result.market.length < 5) {
        result.validationErrors.push('Market name unclear or too short');
        overallConfidence -= 0.1;
      }
    } else {
      result.validationErrors.push('No market name found');
      overallConfidence -= 0.3;
    }
    
    // Validate price range
    if (result.price <= 0) {
      result.validationErrors.push('Price must be positive');
      overallConfidence -= 0.4;
    } else if (result.price > 10000) {
      result.validationErrors.push('Price unreasonably high (>10,000 cedis)');
      overallConfidence -= 0.3;
    } else if (result.price > 1000) {
      result.validationErrors.push('Price very high (>1,000 cedis) - please verify');
      overallConfidence -= 0.1;
    }
    
    // Adjust confidence based on fallback usage
    if (result.fallbackUsed) {
      overallConfidence *= 0.8;
    }
    
    // Final validation using Zod schema
    try {
      const validatedData = voiceTranscriptionSchema.parse({
        product: result.product,
        price: result.price,
        market: result.market,
        language: result.language,
        confidence: Math.max(0, Math.min(1, overallConfidence))
      });
      
      // Update with validated data
      result.product = validatedData.product;
      result.price = validatedData.price;
      result.market = validatedData.market;
      result.confidence = validatedData.confidence;
      result.isValid = result.validationErrors.length === 0;
      
    } catch (zodError) {
      result.validationErrors.push(`Validation failed: ${zodError.message}`);
      result.confidence = Math.max(0, overallConfidence - 0.3);
      result.isValid = false;
    }
    
    // Log processing result
    console.log(`🎯 Parse result: ${result.isValid ? '✅' : '❌'} ${result.product} - GHS ${result.price} @ ${result.market} (confidence: ${(result.confidence * 100).toFixed(1)}%)`);
    if (result.validationErrors.length > 0) {
      console.log(`⚠️  Validation issues: ${result.validationErrors.join(', ')}`);
    }

    return result;
  }

  async processIncomingCall(callData: {
    CallSid: string;
    From: string;
    SpeechResult?: string;
    Confidence?: string;
  }): Promise<string> {
    console.log(`📞 Voice call from ${callData.From}: ${callData.SpeechResult || 'No speech'}`);

    const collector = this.collectors.get(callData.From);
    const language = collector?.preferredLanguage || 'english';

    if (!callData.SpeechResult) {
      return this.generateTwiMLResponse(language);
    }

    // Store call record
    const call: VoiceCall = {
      id: `voice_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      from: callData.From,
      callSid: callData.CallSid,
      timestamp: new Date().toISOString(),
      duration: 0, // Will be updated when call ends
      transcription: callData.SpeechResult,
      language: language,
      status: 'processing'
    };

    this.calls.unshift(call);
    if (this.calls.length > 100) {
      this.calls = this.calls.slice(0, 100);
    }

    // Parse transcription
    const parsed = this.processVoiceTranscription(callData.SpeechResult, language);

    if (parsed.isValid) {
      // Prepare ingestion data
      const ingestionData = {
        source: 'voice_collection' as const,
        timestamp: call.timestamp,
        data: {
          productName: parsed.product,
          price: parsed.price,
          marketName: parsed.market,
          collectorId: collector?.id || 'unknown',
          qualityScore: parsed.confidence * 100,
          metadata: {
            callSid: callData.CallSid,
            collectorPhone: callData.From,
            collectorName: collector?.name,
            language: parsed.language,
            transcription: callData.SpeechResult,
            confidence: callData.Confidence
          }
        },
        qualityMetrics: {
          confidence: parsed.confidence,
          validationFlags: [],
          riskLevel: 'medium' as const,
          verificationRequired: false
        },
        isTestData: true
      };

      try {
        const ingestionService = new PriceDataIngestionService();
        await ingestionService.bulkIngestPriceData([ingestionData]);
        console.log(`✅ Voice price data ingested: ${parsed.product} - GHS ${parsed.price} at ${parsed.market}`);
        call.status = 'completed';

        // Generate success response
        return this.generateSuccessResponse(parsed, language);
      } catch (error) {
        console.error('❌ Failed to ingest voice price data:', error);
        call.status = 'failed';
        return this.generateErrorResponse(language);
      }
    } else {
      call.status = 'failed';
      console.log(`❌ Invalid voice transcription: ${parsed.validationErrors.join(', ')}`);
      return this.generateRetryResponse(language);
    }
  }

  private generateSuccessResponse(parsed: ParsedVoiceReport, language: 'english' | 'twi' | 'hausa'): string {
    const messages = {
      english: `Thank you! I recorded ${parsed.product} for ${parsed.price} cedis at ${parsed.market}. Your report has been saved successfully.`,
      twi: `Meda wo ase! Matwerɛ ${parsed.product} ${parsed.price} sika kɛseɛ wɔ ${parsed.market}. Wo amanneɛbɔ no akɔ so yiye.`,
      hausa: `Na gode! Na rubuta ${parsed.product} naira ${parsed.price} a ${parsed.market}. An adana rahoton ku da nasara.`
    };

    return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="alice" language="en-US">${messages[language]}</Say>
  <Hangup/>
</Response>`;
  }

  private generateRetryResponse(language: 'english' | 'twi' | 'hausa'): string {
    const messages = {
      english: "I couldn't understand your report clearly. Please try again with the format: product name, price in cedis, and market name.",
      twi: "Mantumi ante wo amanneɛbɔ no yiye. Yɛ bio: ka aduan no din, ne bo sika kɛseɛ mu, ne dwaso no din.",
      hausa: "Ban iya fahimtar rahoton ku ba. Don Allah a sake yi: sunan abinci, farashi cikin naira, da sunan kasuwa."
    };

    return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="alice" language="en-US">${messages[language]}</Say>
  <Gather input="speech" timeout="30" action="/api/voice/process" method="POST">
    <Say>Try again now.</Say>
  </Gather>
  <Say>Please call back when ready. Thank you.</Say>
  <Hangup/>
</Response>`;
  }

  private generateErrorResponse(language: 'english' | 'twi' | 'hausa'): string {
    const messages = {
      english: "Sorry, there was a problem saving your report. Please try calling again later.",
      twi: "Kafra, ɔhaw bi baa wo amanneɛbɔ no akwankyerɛ mu. Yɛ bio akyiri yi.",
      hausa: "Yi hakuri, akwai matsala wajen adana rahoton ku. Don Allah a sake kira daga baya."
    };

    return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="alice" language="en-US">${messages[language]}</Say>
  <Hangup/>
</Response>`;
  }

  getStats() {
    const now = new Date();
    const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const lastHour = new Date(now.getTime() - 60 * 60 * 1000);

    const calls24h = this.calls.filter(c => new Date(c.timestamp) > last24h);
    const callsLastHour = this.calls.filter(c => new Date(c.timestamp) > lastHour);
    const completedCalls = this.calls.filter(c => c.status === 'completed');

    return {
      totalCalls: this.calls.length,
      calls24h: calls24h.length,
      callsLastHour: callsLastHour.length,
      successRate: this.calls.length > 0 ? (completedCalls.length / this.calls.length) * 100 : 0,
      activeCollectors: Array.from(this.collectors.values()).filter(c => c.status === 'active').length,
      avgAccuracy: Array.from(this.collectors.values())
        .reduce((sum, c) => sum + c.accuracyScore, 0) / this.collectors.size,
      languageDistribution: {
        english: Array.from(this.collectors.values()).filter(c => c.preferredLanguage === 'english').length,
        twi: Array.from(this.collectors.values()).filter(c => c.preferredLanguage === 'twi').length,
        hausa: Array.from(this.collectors.values()).filter(c => c.preferredLanguage === 'hausa').length
      }
    };
  }

  getRecentCalls(limit: number = 20): VoiceCall[] {
    return this.calls.slice(0, limit);
  }

  getCollectors(): VoiceCollector[] {
    return Array.from(this.collectors.values());
  }

  private startDummyCallGeneration(): void {
    // Generate realistic voice calls for demo
    const products = ['tomato', 'maize', 'rice', 'yam', 'cassava', 'onion'];
    const collectors = Array.from(this.collectors.values());

    setInterval(() => {
      if (Math.random() > 0.8) { // 20% chance every 45 seconds
        const collector = collectors[Math.floor(Math.random() * collectors.length)];
        const product = products[Math.floor(Math.random() * products.length)];
        const price = (Math.random() * 15 + 1).toFixed(2);
        const market = collector.markets[Math.floor(Math.random() * collector.markets.length)];

        const transcriptions = {
          english: `${product} ${price} cedis at ${market}`,
          twi: `${product} sika ${price} wɔ ${market}`,
          hausa: `${product} naira ${price} a ${market}`
        };

        const callData = {
          CallSid: `CA${Date.now()}${Math.random().toString(36).substr(2, 5)}`,
          From: collector.phone,
          SpeechResult: transcriptions[collector.preferredLanguage],
          Confidence: '0.85'
        };

        this.processIncomingCall(callData);
      }
    }, 45000); // Every 45 seconds
  }
}

// Export singleton instance
export const voiceCollectionService = new VoiceCollectionService();