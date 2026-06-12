import { PriceDataIngestionService } from '../priceIntelligence/dataIngestion';

export interface USSDSession {
  sessionId: string;
  phoneNumber: string;
  currentStep: 'start' | 'product' | 'price' | 'market' | 'confirm' | 'complete';
  data: {
    product?: string;
    price?: number;
    market?: string;
  };
  timestamp: string;
  language: 'english' | 'twi' | 'hausa';
}

export interface USSDCollector {
  id: string;
  phone: string;
  name: string;
  markets: string[];
  totalSubmissions: number;
  accuracyScore: number;
  preferredLanguage: 'english' | 'twi' | 'hausa';
  lastSubmissionDate: string;
  status: 'active' | 'inactive';
  deviceType: 'feature_phone' | 'basic_phone';
}

class USSDCollectionService {
  private sessions: Map<string, USSDSession> = new Map();
  private collectors: Map<string, USSDCollector> = new Map();
  private completedSessions: USSDSession[] = [];

  // Product and market mappings for USSD (numbered for easy selection)
  private products = [
    { id: '1', name: 'Tomato', twi: 'Ntomato', hausa: 'Tumatir' },
    { id: '2', name: 'Maize', twi: 'Aburo', hausa: 'Masara' },
    { id: '3', name: 'Rice', twi: 'Emo', hausa: 'Shinkafa' },
    { id: '4', name: 'Yam', twi: 'Bayere', hausa: 'Doya' },
    { id: '5', name: 'Cassava', twi: 'Bankye', hausa: 'Rogo' },
    { id: '6', name: 'Onion', twi: 'Gyeene', hausa: 'Albasa' },
    { id: '7', name: 'Pepper', twi: 'Mako', hausa: 'Barkono' },
    { id: '8', name: 'Plantain', twi: 'Borode', hausa: 'Ayaba' },
    { id: '9', name: 'Cocoyam', twi: 'Mankani', hausa: 'Kasu' },
    { id: '0', name: 'Gari', twi: 'Gari', hausa: 'Garin rogo' }
  ];

  private markets = [
    { id: '1', name: 'Makola Market', region: 'Accra' },
    { id: '2', name: 'Kejetia Market', region: 'Kumasi' },
    { id: '3', name: 'Tamale Central Market', region: 'Tamale' },
    { id: '4', name: 'Kaneshie Market', region: 'Accra' },
    { id: '5', name: 'Tema Community 1 Market', region: 'Tema' },
    { id: '6', name: 'Central Market', region: 'Cape Coast' },
    { id: '7', name: 'Suame Magazine Market', region: 'Kumasi' },
    { id: '8', name: 'Ho Central Market', region: 'Ho' },
    { id: '9', name: 'Takoradi Market Circle', region: 'Takoradi' }
  ];

  constructor() {
    this.initializeSampleCollectors();
    
    // Only start demo data generation in development mode
    // PRODUCTION SAFETY: Disable demo simulators to prevent data contamination
    if (process.env.NODE_ENV === 'development') {
      console.log('🎭 USSD Collection Service: Demo mode - starting dummy session generation');
      this.startDummySessionGeneration();
    } else {
      console.log('🏭 USSD Collection Service: Production mode - demo simulators disabled');
    }
  }

  private initializeSampleCollectors() {
    const sampleCollectors: USSDCollector[] = [
      {
        id: 'USSD_001',
        phone: '+233501234567',
        name: 'Kojo Asante',
        markets: ['Makola Market', 'Kaneshie Market'],
        totalSubmissions: 89,
        accuracyScore: 87.3,
        preferredLanguage: 'twi',
        lastSubmissionDate: new Date().toISOString(),
        status: 'active',
        deviceType: 'feature_phone'
      },
      {
        id: 'USSD_002',
        phone: '+233201234568',
        name: 'Hajia Zainab',
        markets: ['Tamale Central Market'],
        totalSubmissions: 156,
        accuracyScore: 91.7,
        preferredLanguage: 'hausa',
        lastSubmissionDate: new Date().toISOString(),
        status: 'active',
        deviceType: 'basic_phone'
      },
      {
        id: 'USSD_003',
        phone: '+233241234569',
        name: 'Mary Osei',
        markets: ['Kejetia Market', 'Suame Magazine Market'],
        totalSubmissions: 203,
        accuracyScore: 89.1,
        preferredLanguage: 'english',
        lastSubmissionDate: new Date().toISOString(),
        status: 'active',
        deviceType: 'feature_phone'
      }
    ];

    sampleCollectors.forEach(collector => {
      this.collectors.set(collector.phone, collector);
    });
  }

  // Process USSD request and generate response
  processUSSDRequest(sessionId: string, phoneNumber: string, text: string): string {
    let session = this.sessions.get(sessionId);
    const collector = this.collectors.get(phoneNumber);
    const language = collector?.preferredLanguage || 'english';

    if (!session) {
      // New session
      session = {
        sessionId,
        phoneNumber,
        currentStep: 'start',
        data: {},
        timestamp: new Date().toISOString(),
        language
      };
      this.sessions.set(sessionId, session);
    }

    // Process user input based on current step
    switch (session.currentStep) {
      case 'start':
        return this.handleStartStep(session);
      
      case 'product':
        return this.handleProductStep(session, text);
      
      case 'price':
        return this.handlePriceStep(session, text);
      
      case 'market':
        return this.handleMarketStep(session, text);
      
      case 'confirm':
        return this.handleConfirmStep(session, text);
      
      default:
        return this.generateErrorMessage(language);
    }
  }

  private handleStartStep(session: USSDSession): string {
    session.currentStep = 'product';
    
    const messages = {
      english: 'CON Welcome to Ghana Price Intel\nSelect product:\n',
      twi: 'CON Akwaaba Ghana Price Intel\nYi aduan:\n',
      hausa: 'CON Sannu zuwa Ghana Price Intel\nZabar abinci:\n'
    };

    let response = messages[session.language];
    
    // Add product options
    this.products.forEach(product => {
      const productName = session.language === 'english' ? product.name :
                         session.language === 'twi' ? product.twi : product.hausa;
      response += `${product.id}. ${productName}\n`;
    });
    
    return response;
  }

  private handleProductStep(session: USSDSession, text: string): string {
    const productId = text.trim();
    const product = this.products.find(p => p.id === productId);
    
    if (!product) {
      const messages = {
        english: 'CON Invalid selection. Try again:\n',
        twi: 'CON Mpaɛ. Sane bio:\n', 
        hausa: 'CON Ba daidai ba. Sake gwadawa:\n'
      };
      return messages[session.language] + this.getProductList(session.language);
    }

    session.data.product = product.name;
    session.currentStep = 'price';

    const messages = {
      english: `CON Enter price for ${product.name} (GHS):\n*Back to products`,
      twi: `CON Twerɛ ${product.twi} bo (GHS):\n*San kɔ aduan ho`,
      hausa: `CON Rubuta farashin ${product.hausa} (GHS):\n*Koma ga abinci`
    };

    return messages[session.language];
  }

  private handlePriceStep(session: USSDSession, text: string): string {
    if (text === '*') {
      // Go back to products
      session.currentStep = 'product';
      return this.handleStartStep(session);
    }

    const price = parseFloat(text.trim());
    
    if (isNaN(price) || price <= 0 || price > 1000) {
      const messages = {
        english: 'CON Invalid price. Enter valid amount:\n*Back',
        twi: 'CON Bo no nyɛ. Twerɛ bo pa:\n*San',
        hausa: 'CON Farashin ba daidai ba. Rubuta farashi mai dacewa:\n*Koma'
      };
      return messages[session.language];
    }

    session.data.price = price;
    session.currentStep = 'market';

    const messages = {
      english: 'CON Select market:\n',
      twi: 'CON Yi dwaso:\n',
      hausa: 'CON Zabar kasuwa:\n'
    };

    let response = messages[session.language];
    
    // Add market options
    this.markets.forEach(market => {
      response += `${market.id}. ${market.name}\n`;
    });
    response += '*Back to price';
    
    return response;
  }

  private handleMarketStep(session: USSDSession, text: string): string {
    if (text === '*') {
      // Go back to price
      session.currentStep = 'price';
      const messages = {
        english: `CON Enter price for ${session.data.product} (GHS):\n*Back to products`,
        twi: `CON Twerɛ ${session.data.product} bo (GHS):\n*San kɔ aduan ho`,
        hausa: `CON Rubuta farashin ${session.data.product} (GHS):\n*Koma ga abinci`
      };
      return messages[session.language];
    }

    const marketId = text.trim();
    const market = this.markets.find(m => m.id === marketId);
    
    if (!market) {
      const messages = {
        english: 'CON Invalid selection. Select market:\n',
        twi: 'CON Mpaɛ. Yi dwaso:\n',
        hausa: 'CON Ba daidai ba. Zabar kasuwa:\n'
      };
      let response = messages[session.language];
      this.markets.forEach(m => {
        response += `${m.id}. ${m.name}\n`;
      });
      response += '*Back';
      return response;
    }

    session.data.market = market.name;
    session.currentStep = 'confirm';

    const messages = {
      english: `CON Confirm details:\n${session.data.product}\nGHS ${session.data.price}\n${session.data.market}\n\n1. Submit\n2. Edit\n0. Cancel`,
      twi: `CON Hwɛ nsɛm yi:\n${session.data.product}\nGHS ${session.data.price}\n${session.data.market}\n\n1. Fa kɔ\n2. Sesa\n0. Gyae`,
      hausa: `CON Tabbatar da bayanai:\n${session.data.product}\nGHS ${session.data.price}\n${session.data.market}\n\n1. Aika\n2. Gyara\n0. Soke`
    };

    return messages[session.language];
  }

  private handleConfirmStep(session: USSDSession, text: string): string {
    switch (text.trim()) {
      case '1':
        // Submit the report
        return this.submitReport(session);
      
      case '2':
        // Edit - go back to start
        session.currentStep = 'product';
        session.data = {};
        return this.handleStartStep(session);
      
      case '0':
        // Cancel
        this.sessions.delete(session.sessionId);
        const cancelMessages = {
          english: 'END Report cancelled. Thank you.',
          twi: 'END Wɔagyae amanneɛbɔ no. Meda wo ase.',
          hausa: 'END An soke rahoto. Na gode.'
        };
        return cancelMessages[session.language];
      
      default:
        const messages = {
          english: 'CON Invalid option. Choose:\n1. Submit\n2. Edit\n0. Cancel',
          twi: 'CON Mpaɛ. Yi:\n1. Fa kɔ\n2. Sesa\n0. Gyae',
          hausa: 'CON Ba daidai ba. Zabar:\n1. Aika\n2. Gyara\n0. Soke'
        };
        return messages[session.language];
    }
  }

  private async submitReport(session: USSDSession): Promise<string> {
    try {
      const collector = this.collectors.get(session.phoneNumber);
      
      // Prepare ingestion data
      const ingestionData = {
        source: 'ussd_collection' as const,
        timestamp: new Date().toISOString(),
        data: {
          productName: session.data.product!,
          price: session.data.price!,
          marketName: session.data.market!,
          collectorId: collector?.id || 'unknown',
          qualityScore: 85, // USSD has moderate quality due to limited validation
          metadata: {
            sessionId: session.sessionId,
            collectorPhone: session.phoneNumber,
            collectorName: collector?.name,
            language: session.language,
            deviceType: collector?.deviceType,
            submissionMethod: 'ussd'
          }
        },
        qualityMetrics: {
          confidence: 0.85,
          validationFlags: ['ussd_entry'],
          riskLevel: 'medium' as const,
          verificationRequired: true
        },
        isTestData: true
      };

      const ingestionService = new PriceDataIngestionService();
      await ingestionService.bulkIngestPriceData([ingestionData]);
      
      console.log(`✅ USSD price data ingested: ${session.data.product} - GHS ${session.data.price} at ${session.data.market}`);
      
      // Store completed session
      session.currentStep = 'complete';
      this.completedSessions.unshift(session);
      if (this.completedSessions.length > 100) {
        this.completedSessions = this.completedSessions.slice(0, 100);
      }
      
      // Clean up active session
      this.sessions.delete(session.sessionId);

      const successMessages = {
        english: 'END Report submitted successfully! Thank you for contributing to Ghana Price Intelligence.',
        twi: 'END Amanneɛbɔ no akɔ so! Meda wo ase sɛ woboa Ghana Price Intelligence.',
        hausa: 'END An aika rahoto da nasara! Na gode da taimakon ku ga Ghana Price Intelligence.'
      };

      return successMessages[session.language];
    } catch (error) {
      console.error('❌ Failed to submit USSD report:', error);
      
      const errorMessages = {
        english: 'END Error submitting report. Please try again later.',
        twi: 'END Mfomsoɔ bi baa amanneɛbɔ no kwan mu. Yɛ bio akyiri yi.',
        hausa: 'END Kuskure wajen aika rahoto. Don Allah a sake gwadawa daga baya.'
      };
      
      return errorMessages[session.language];
    }
  }

  private getProductList(language: 'english' | 'twi' | 'hausa'): string {
    let list = '';
    this.products.forEach(product => {
      const productName = language === 'english' ? product.name :
                         language === 'twi' ? product.twi : product.hausa;
      list += `${product.id}. ${productName}\n`;
    });
    return list;
  }

  private generateErrorMessage(language: 'english' | 'twi' | 'hausa'): string {
    const messages = {
      english: 'END Service error. Please try again.',
      twi: 'END Adwumayɛ mfomsoɔ. Yɛ bio.',
      hausa: 'END Kuskuren sabis. Don Allah a sake gwadawa.'
    };
    return messages[language];
  }

  getStats() {
    const now = new Date();
    const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    
    const sessions24h = this.completedSessions.filter(s => new Date(s.timestamp) > last24h);
    const activeSessions = this.sessions.size;

    return {
      totalSessions: this.completedSessions.length,
      sessions24h: sessions24h.length,
      activeSessions: activeSessions,
      activeCollectors: Array.from(this.collectors.values()).filter(c => c.status === 'active').length,
      avgAccuracy: Array.from(this.collectors.values())
        .reduce((sum, c) => sum + c.accuracyScore, 0) / this.collectors.size,
      languageDistribution: {
        english: Array.from(this.collectors.values()).filter(c => c.preferredLanguage === 'english').length,
        twi: Array.from(this.collectors.values()).filter(c => c.preferredLanguage === 'twi').length,
        hausa: Array.from(this.collectors.values()).filter(c => c.preferredLanguage === 'hausa').length
      },
      deviceDistribution: {
        feature_phone: Array.from(this.collectors.values()).filter(c => c.deviceType === 'feature_phone').length,
        basic_phone: Array.from(this.collectors.values()).filter(c => c.deviceType === 'basic_phone').length
      }
    };
  }

  getRecentSessions(limit: number = 20): USSDSession[] {
    return this.completedSessions.slice(0, limit);
  }

  getCollectors(): USSDCollector[] {
    return Array.from(this.collectors.values());
  }

  private startDummySessionGeneration(): void {
    // Generate realistic USSD sessions for demo
    const collectors = Array.from(this.collectors.values());

    setInterval(() => {
      if (Math.random() > 0.75) { // 25% chance every minute
        const collector = collectors[Math.floor(Math.random() * collectors.length)];
        const product = this.products[Math.floor(Math.random() * this.products.length)];
        const price = (Math.random() * 15 + 1).toFixed(2);
        const market = this.markets[Math.floor(Math.random() * this.markets.length)];

        const session: USSDSession = {
          sessionId: `ussd_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          phoneNumber: collector.phone,
          currentStep: 'complete',
          data: {
            product: product.name,
            price: parseFloat(price),
            market: market.name
          },
          timestamp: new Date().toISOString(),
          language: collector.preferredLanguage
        };

        this.submitReport(session);
      }
    }, 60000); // Every minute
  }
}

// Export singleton instance
export const ussdCollectionService = new USSDCollectionService();