import { PriceDataIngestionService } from '../priceIntelligence/dataIngestion';
import { unifiedIngestion } from '../ingestion/unifiedIngestionApi';
import { collectorRegistry } from '../collectors/collectorRegistry';

export interface WhatsAppMessage {
  from: string;
  body: string;
  timestamp: string;
  messageId: string;
  profileName?: string;
}

export interface WhatsAppCollector {
  id: string;
  phone: string;
  name: string;
  profileName: string;
  markets: string[];
  totalReports: number;
  accuracyScore: number;
  lastReportDate: string;
  status: 'active' | 'inactive' | 'suspended';
  preferredLanguage: 'english' | 'twi' | 'hausa';
}

export interface ParsedWhatsAppReport {
  product: string;
  price: number;
  market: string;
  unit?: string;
  confidence: number;
  isValid: boolean;
  language: 'english' | 'twi' | 'hausa';
  validationErrors: string[];
}

class WhatsAppCollectionService {
  private collectors: Map<string, WhatsAppCollector> = new Map();
  private reports: WhatsAppMessage[] = [];
  
  constructor() {
    this.initializeSampleCollectors();
    
    // Only start demo data generation in development mode
    // PRODUCTION SAFETY: Disable demo simulators to prevent data contamination
    if (process.env.NODE_ENV === 'development') {
      console.log('🎭 WhatsApp Collection Service: Demo mode - starting dummy report generation');
      this.startDummyReportGeneration();
    } else {
      console.log('🏭 WhatsApp Collection Service: Production mode - demo simulators disabled');
    }
  }

  private initializeSampleCollectors() {
    const sampleCollectors: WhatsAppCollector[] = [
      {
        id: 'WA_001',
        phone: '+233501234567',
        name: 'Akua Mensah',
        profileName: 'Akua Trader',
        markets: ['Makola Market', 'Kaneshie Market'],
        totalReports: 423,
        accuracyScore: 94.8,
        lastReportDate: new Date().toISOString(),
        status: 'active',
        preferredLanguage: 'twi'
      },
      {
        id: 'WA_002', 
        phone: '+233201234568',
        name: 'Mohammed Alhassan',
        profileName: 'Mohammed Alhassan',
        markets: ['Tamale Central Market'],
        totalReports: 312,
        accuracyScore: 97.2,
        lastReportDate: new Date().toISOString(),
        status: 'active',
        preferredLanguage: 'hausa'
      },
      {
        id: 'WA_003',
        phone: '+233241234569', 
        name: 'Grace Asante',
        profileName: 'Grace A',
        markets: ['Kumasi Central Market', 'Kejetia Market'],
        totalReports: 567,
        accuracyScore: 92.1,
        lastReportDate: new Date().toISOString(),
        status: 'active',
        preferredLanguage: 'english'
      }
    ];

    sampleCollectors.forEach(collector => {
      this.collectors.set(collector.phone, collector);
    });
  }

  private parseWhatsAppMessage(message: string, language: 'english' | 'twi' | 'hausa' = 'english'): ParsedWhatsAppReport {
    const result: ParsedWhatsAppReport = {
      product: '',
      price: 0,
      market: '',
      confidence: 0,
      isValid: false,
      language,
      validationErrors: []
    };

    // Multi-language patterns
    const patterns = {
      english: /(?:PRICE|price)\s+([A-Za-z\s]+?)\s+(\d+\.?\d*)\s+(?:GHS|Ghc|cedis?|@)?\s*([A-Z][A-Za-z\s]+(?:MARKET|market))/i,
      twi: /(?:ABO|abo)\s+([A-Za-z\s]+?)\s+(\d+\.?\d*)\s+(?:GHS|Ghc|@)?\s*([A-Z][A-Za-z\s]+)/i,
      hausa: /(?:KUDI|kudi)\s+([A-Za-z\s]+?)\s+(\d+\.?\d*)\s+(?:GHS|Ghc|@)?\s*([A-Z][A-Za-z\s]+)/i
    };

    let match = null;
    for (const [lang, pattern] of Object.entries(patterns)) {
      match = message.match(pattern);
      if (match) {
        result.language = lang as 'english' | 'twi' | 'hausa';
        break;
      }
    }

    if (!match) {
      result.validationErrors.push('Message format not recognized');
      return result;
    }

    // Extract data
    result.product = match[1].trim().toLowerCase();
    result.price = parseFloat(match[2]);
    result.market = match[3].trim();

    // Validation
    if (result.price <= 0 || result.price > 1000) {
      result.validationErrors.push('Price out of reasonable range');
    }

    if (result.product.length < 2) {
      result.validationErrors.push('Product name too short');
    }

    if (result.market.length < 5) {
      result.validationErrors.push('Market name too short');
    }

    result.confidence = result.validationErrors.length === 0 ? 0.95 : 0.6;
    result.isValid = result.validationErrors.length === 0;

    return result;
  }

  async processIncomingMessage(message: WhatsAppMessage): Promise<void> {
    console.log(`📱 WhatsApp message from ${message.profileName || message.from}: ${message.body}`);
    
    // Store message
    this.reports.unshift(message);
    if (this.reports.length > 100) {
      this.reports = this.reports.slice(0, 100);
    }

    // Get collector info
    const collector = this.collectors.get(message.from);
    const language = collector?.preferredLanguage || 'english';
    
    // Parse message
    const parsed = this.parseWhatsAppMessage(message.body, language);
    
    if (parsed.isValid) {
      // Prepare ingestion data
      const ingestionData = {
        source: 'whatsapp_collection' as const,
        timestamp: message.timestamp,
        data: {
          productName: parsed.product,
          price: parsed.price,
          marketName: parsed.market,
          collectorId: collector?.id || 'unknown',
          qualityScore: parsed.confidence * 100,
          metadata: {
            messageId: message.messageId,
            collectorPhone: message.from,
            collectorName: collector?.name || message.profileName,
            language: parsed.language,
            whatsappProfileName: message.profileName
          }
        },
        qualityMetrics: {
          confidence: parsed.confidence,
          validationFlags: [],
          riskLevel: 'low' as const,
          verificationRequired: false
        },
        isTestData: true
      };

      // Get collector info from registry
      const registryCollector = collectorRegistry.getCollectorByPhone(message.from);
      if (!registryCollector) {
        console.log(`⚠️ Unknown collector: ${message.from}`);
        this.sendHelpMessage(message.from, language);
        return;
      }

      try {
        // Submit to unified ingestion API
        const unifiedResult = await unifiedIngestion.ingestPriceSubmission({
          productSlug: parsed.product.toLowerCase().replace(/\s+/g, '-'),
          productName: parsed.product,
          price: parsed.price,
          unit: 'kg', // WhatsApp assumes kg for now
          marketName: parsed.market,
          confidence: parsed.confidence,
          qualityFlags: ['whatsapp_verified', 'auto_parsed'],
          collectorId: registryCollector.id,
          collectorPhone: message.from,
          source: 'whatsapp',
          sourceMessageId: message.messageId,
          timestamp: new Date().toISOString(),
          language: parsed.language,
          idempotencyKey: `whatsapp-${message.messageId}-${message.from}`,
          clientVersion: 'whatsapp-v1.0'
        });

        // Also submit to legacy system for continuity
        const ingestionService = new PriceDataIngestionService();
        await ingestionService.bulkIngestPriceData([ingestionData]);
        
        console.log(`✅ WhatsApp price data ingested: ${parsed.product} - GHS ${parsed.price} at ${parsed.market}`);
        
        // Send confirmation back to WhatsApp (in production)
        this.sendConfirmationMessage(message.from, parsed, collector);
      } catch (error) {
        console.error('❌ Failed to ingest WhatsApp price data:', error);
      }
    } else {
      console.log(`❌ Invalid WhatsApp message: ${parsed.validationErrors.join(', ')}`);
      this.sendHelpMessage(message.from, language);
    }
  }

  private sendConfirmationMessage(phone: string, parsed: ParsedWhatsAppReport, collector?: WhatsAppCollector): void {
    // In production, this would send actual WhatsApp messages
    const messages = {
      english: `✅ Price recorded: ${parsed.product.toUpperCase()} - GHS ${parsed.price} at ${parsed.market}. Thank you!`,
      twi: `✅ Abo a wɔatwerɛ: ${parsed.product.toUpperCase()} - GHS ${parsed.price} wɔ ${parsed.market}. Meda wo ase!`,
      hausa: `✅ An rubuta farashin: ${parsed.product.toUpperCase()} - GHS ${parsed.price} a ${parsed.market}. Na gode!`
    };
    
    const language = collector?.preferredLanguage || 'english';
    console.log(`📱 Would send WhatsApp confirmation to ${phone}: ${messages[language]}`);
  }

  private sendHelpMessage(phone: string, language: 'english' | 'twi' | 'hausa'): void {
    const helpMessages = {
      english: `❓ Please use format: PRICE [PRODUCT] [PRICE] [MARKET]\nExample: PRICE TOMATO 4.50 MAKOLA MARKET`,
      twi: `❓ Fa nhyehyɛe yi di dwuma: ABO [ADUAN] [ABO] [DWASO]\nNhwɛsoɔ: ABO NTOMATO 4.50 MAKOLA MARKET`,
      hausa: `❓ Amfani da wannan tsari: KUDI [ABINCI] [FARASHI] [KASUWA]\nMisali: KUDI TUMATIR 4.50 MAKOLA MARKET`
    };
    
    console.log(`📱 Would send WhatsApp help to ${phone}: ${helpMessages[language]}`);
  }

  private detectLanguage(message: string): 'english' | 'twi' | 'hausa' {
    if (/(?:ABO|abo)/.test(message)) return 'twi';
    if (/(?:KUDI|kudi)/.test(message)) return 'hausa';
    return 'english';
  }

  getStats() {
    const now = new Date();
    const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const lastHour = new Date(now.getTime() - 60 * 60 * 1000);

    const reports24h = this.reports.filter(r => new Date(r.timestamp) > last24h);
    const reportsLastHour = this.reports.filter(r => new Date(r.timestamp) > lastHour);

    return {
      totalReports: this.reports.length,
      reports24h: reports24h.length,
      reportsLastHour: reportsLastHour.length,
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

  getRecentMessages(limit: number = 20): WhatsAppMessage[] {
    return this.reports.slice(0, limit);
  }

  getCollectors(): WhatsAppCollector[] {
    return Array.from(this.collectors.values());
  }

  private startDummyReportGeneration(): void {
    // Generate realistic WhatsApp messages for demo
    const products = ['tomato', 'maize', 'rice', 'yam', 'cassava', 'onion', 'pepper', 'plantain'];
    const markets = ['Makola Market', 'Kejetia Market', 'Tamale Central Market', 'Kaneshie Market'];
    const collectors = Array.from(this.collectors.values());

    setInterval(() => {
      if (Math.random() > 0.7) { // 30% chance every 30 seconds
        const collector = collectors[Math.floor(Math.random() * collectors.length)];
        const product = products[Math.floor(Math.random() * products.length)];
        const price = (Math.random() * 15 + 1).toFixed(2);
        const market = collector.markets[Math.floor(Math.random() * collector.markets.length)];

        const messages = {
          english: `PRICE ${product.toUpperCase()} ${price} ${market.toUpperCase()}`,
          twi: `ABO ${product.toUpperCase()} ${price} ${market.toUpperCase()}`,
          hausa: `KUDI ${product.toUpperCase()} ${price} ${market.toUpperCase()}`
        };

        const message: WhatsAppMessage = {
          from: collector.phone,
          body: messages[collector.preferredLanguage],
          timestamp: new Date().toISOString(),
          messageId: `wa_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          profileName: collector.profileName
        };

        this.processIncomingMessage(message);
      }
    }, 30000); // Every 30 seconds
  }
}

// Export singleton instance
export const whatsappCollectionService = new WhatsAppCollectionService();