interface SMSPriceReport {
  id: string;
  from: string;
  body: string;
  timestamp: Date;
  parsed: {
    product: string;
    price: number;
    market: string;
    location?: string;
    isValid: boolean;
    confidence: number;
  } | null;
  qualityScore: number;
  collectorId?: string;
}

interface FieldCollector {
  id: string;
  phoneNumber: string;
  name: string;
  markets: string[];
  accuracyScore: number;
  totalReports: number;
  verifiedReports: number;
  trustLevel: 'bronze' | 'silver' | 'gold' | 'platinum';
  specializations: string[];
  isActive: boolean;
  lastReport?: Date;
}

class SMSCollectionService {
  private reports: SMSPriceReport[] = [];
  private collectors: FieldCollector[] = [];

  constructor() {
    // Only initialize dummy data in development mode - production safety
    if (process.env.NODE_ENV === 'development') {
      this.initializeDummyCollectors();
      this.startDummyDataGenerator();
    }
  }

  private initializeDummyCollectors() {
    this.collectors = [
      {
        id: 'GH_001_ACCRA',
        phoneNumber: '+233241234567',
        name: 'Kwame Asante',
        markets: ['Kaneshie Market', 'Makola Market'],
        accuracyScore: 94.2,
        totalReports: 1247,
        verifiedReports: 1174,
        trustLevel: 'gold',
        specializations: ['vegetables', 'grains'],
        isActive: true,
        lastReport: new Date(Date.now() - 2 * 60 * 60 * 1000) // 2 hours ago
      },
      {
        id: 'GH_002_TEMA',
        phoneNumber: '+233241234568',
        name: 'Akosua Frimpong',
        markets: ['Tema Community 1 Market'],
        accuracyScore: 87.5,
        totalReports: 892,
        verifiedReports: 780,
        trustLevel: 'silver',
        specializations: ['seafood', 'vegetables'],
        isActive: true,
        lastReport: new Date(Date.now() - 30 * 60 * 1000) // 30 mins ago
      },
      {
        id: 'GH_003_KUMASI',
        phoneNumber: '+233241234569',
        name: 'Yaw Osei',
        markets: ['Kejetia Market', 'Central Market'],
        accuracyScore: 91.8,
        totalReports: 1456,
        verifiedReports: 1337,
        trustLevel: 'gold',
        specializations: ['grains', 'tubers'],
        isActive: true,
        lastReport: new Date(Date.now() - 1 * 60 * 60 * 1000) // 1 hour ago
      },
      {
        id: 'GH_004_TAMALE',
        phoneNumber: '+233241234570',
        name: 'Fatima Ibrahim',
        markets: ['Tamale Central Market'],
        accuracyScore: 96.1,
        totalReports: 678,
        verifiedReports: 652,
        trustLevel: 'platinum',
        specializations: ['grains', 'livestock'],
        isActive: true,
        lastReport: new Date(Date.now() - 45 * 60 * 1000) // 45 mins ago
      }
    ];
  }

  private startDummyDataGenerator() {
    // Generate dummy SMS reports every 2-5 minutes
    setInterval(() => {
      this.generateDummySMSReport();
    }, Math.random() * 180000 + 120000); // 2-5 minutes

    // Generate initial batch of reports
    for (let i = 0; i < 15; i++) {
      setTimeout(() => {
        this.generateDummySMSReport();
      }, Math.random() * 30000); // Spread over first 30 seconds
    }
  }

  private generateDummySMSReport() {
    const collector = this.collectors[Math.floor(Math.random() * this.collectors.length)];
    const products = ['RICE', 'TOMATO', 'MAIZE', 'CASSAVA', 'YAM', 'ONION', 'PEPPER', 'GARI', 'PLANTAIN', 'COCOYAM'];
    const product = products[Math.floor(Math.random() * products.length)];
    const market = collector.markets[Math.floor(Math.random() * collector.markets.length)];
    
    // Generate realistic prices for Ghana (in GHS)
    const basePrices: Record<string, number> = {
      RICE: 8.5, TOMATO: 4.2, MAIZE: 3.7, CASSAVA: 2.1, YAM: 6.8,
      ONION: 5.5, PEPPER: 12.3, GARI: 7.2, PLANTAIN: 3.9, COCOYAM: 4.5
    };
    
    const basePrice = basePrices[product] || 5.0;
    const price = +(basePrice * (0.8 + Math.random() * 0.4)).toFixed(2); // ±20% variation
    
    const smsBody = `PRICE ${product} ${price} ${market.toUpperCase()}`;
    
    const report: SMSPriceReport = {
      id: `sms_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      from: collector.phoneNumber,
      body: smsBody,
      timestamp: new Date(),
      parsed: {
        product: product.toLowerCase(),
        price: price,
        market: market,
        isValid: true,
        confidence: 0.85 + Math.random() * 0.15 // 85-100% confidence
      },
      qualityScore: collector.accuracyScore / 100,
      collectorId: collector.id
    };

    this.reports.push(report);
    
    // Keep only last 100 reports
    if (this.reports.length > 100) {
      this.reports = this.reports.slice(-100);
    }

    console.log(`📱 SMS Report received: ${smsBody} from ${collector.name}`);
    
    // Update collector stats
    collector.totalReports++;
    collector.lastReport = new Date();

    return report;
  }

  public parseSMSMessage(body: string): SMSPriceReport['parsed'] {
    // SMS format: "PRICE TOMATO 4.20 KANESHIE MARKET"
    const smsPattern = /^PRICE\s+(\w+)\s+(\d+(?:\.\d{1,2})?)\s+(.+)$/i;
    const match = body.trim().match(smsPattern);

    if (!match) {
      return {
        product: '',
        price: 0,
        market: '',
        isValid: false,
        confidence: 0
      };
    }

    const [, product, priceStr, market] = match;
    const price = parseFloat(priceStr);

    // Basic validation
    const isValid = price > 0 && price < 1000 && product.length > 0 && market.length > 0;
    const confidence = isValid ? 0.9 : 0.3;

    return {
      product: product.toLowerCase(),
      price: price,
      market: market.trim(),
      isValid,
      confidence
    };
  }

  public getRecentReports(limit: number = 20): SMSPriceReport[] {
    return this.reports
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  public getCollectors(): FieldCollector[] {
    return this.collectors;
  }

  public getCollectorById(id: string): FieldCollector | undefined {
    return this.collectors.find(c => c.id === id);
  }

  public getCollectorByPhone(phoneNumber: string): FieldCollector | undefined {
    return this.collectors.find(c => c.phoneNumber === phoneNumber);
  }

  public getCollectionStats() {
    const now = new Date();
    const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const lastHour = new Date(now.getTime() - 60 * 60 * 1000);

    const recent24h = this.reports.filter(r => r.timestamp >= last24h);
    const recentHour = this.reports.filter(r => r.timestamp >= lastHour);
    const validReports = recent24h.filter(r => r.parsed?.isValid);

    return {
      totalReports: this.reports.length,
      reports24h: recent24h.length,
      reportsLastHour: recentHour.length,
      validReports24h: validReports.length,
      avgQualityScore: validReports.reduce((sum, r) => sum + r.qualityScore, 0) / validReports.length || 0,
      activeCollectors: this.collectors.filter(c => c.isActive).length,
      topPerformers: this.collectors
        .sort((a, b) => b.accuracyScore - a.accuracyScore)
        .slice(0, 3)
        .map(c => ({ name: c.name, accuracy: c.accuracyScore, reports: c.totalReports }))
    };
  }

  public processIncomingSMS(from: string, body: string): SMSPriceReport {
    const collector = this.getCollectorByPhone(from);
    const parsed = this.parseSMSMessage(body);
    
    const report: SMSPriceReport = {
      id: `sms_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      from,
      body,
      timestamp: new Date(),
      parsed,
      qualityScore: collector ? collector.accuracyScore / 100 : 0.5,
      collectorId: collector?.id
    };

    this.reports.push(report);
    
    if (collector && parsed && parsed.isValid) {
      collector.totalReports++;
      collector.lastReport = new Date();
      if (parsed.confidence > 0.8) {
        collector.verifiedReports++;
        collector.accuracyScore = (collector.verifiedReports / collector.totalReports) * 100;
      }
    }

    return report;
  }
}

export const smsCollectionService = new SMSCollectionService();
export type { SMSPriceReport, FieldCollector };