import { randomUUID } from 'crypto';

export interface CollectorProfile {
  id: string;
  phone: string;
  name: string;
  email?: string;
  deviceFingerprint?: string;
  status: 'pending' | 'active' | 'suspended' | 'banned';
  trustTier: 'bronze' | 'silver' | 'gold' | 'platinum';
  assignedMarkets: string[];
  preferredLanguage: 'english' | 'twi' | 'hausa';
  specializations: string[]; // Product categories they're expert in
  qualityMetrics: {
    totalSubmissions: number;
    verifiedSubmissions: number;
    rejectedSubmissions: number;
    accuracyScore: number;
    consensusRate: number;
    lastActivity: string;
  };
  onboardingData: {
    referredBy?: string;
    coordinatorApproved: boolean;
    trainingCompleted: boolean;
    verificationMethod: 'phone_otp' | 'in_person' | 'referral';
  };
  paymentInfo: {
    mobileMoneyNumber?: string;
    mobileMoneyProvider?: 'mtn' | 'vodafone' | 'airtel';
    totalEarned: number;
    pendingPayments: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface OTPSession {
  sessionId: string;
  phone: string;
  otp: string;
  expiresAt: string;
  attempts: number;
  verified: boolean;
}

export interface MarketAssignment {
  collectorId: string;
  marketName: string;
  region: string;
  assignedBy: string;
  assignedAt: string;
  isActive: boolean;
  coverageHours?: string; // "09:00-17:00" format
  specializations?: string[];
}

class CollectorRegistryService {
  private collectors: Map<string, CollectorProfile> = new Map();
  private collectorsByPhone: Map<string, string> = new Map(); // phone -> collectorId
  private otpSessions: Map<string, OTPSession> = new Map();
  private marketAssignments: Map<string, MarketAssignment[]> = new Map(); // marketName -> assignments

  constructor() {
    this.initializeExistingCollectors();
  }

  // Initialize with existing mock collectors for continuity
  private initializeExistingCollectors() {
    const existingCollectors = [
      {
        phone: '+233501234567',
        name: 'Kwame Asante',
        markets: ['Makola Market', 'Kaneshie Market'],
        language: 'twi' as const,
        totalSubmissions: 234
      },
      {
        phone: '+233201234568',
        name: 'Fatima Ibrahim', 
        markets: ['Tamale Central Market'],
        language: 'hausa' as const,
        totalSubmissions: 189
      },
      {
        phone: '+233241234569',
        name: 'Akosua Frimpong',
        markets: ['Tema Community 1 Market', 'Kejetia Market'],
        language: 'english' as const,
        totalSubmissions: 156
      }
    ];

    existingCollectors.forEach((collector, index) => {
      const id = `COL_${String(index + 1).padStart(3, '0')}`;
      const profile: CollectorProfile = {
        id,
        phone: collector.phone,
        name: collector.name,
        status: 'active',
        trustTier: 'silver',
        assignedMarkets: collector.markets,
        preferredLanguage: collector.language,
        specializations: ['staples', 'vegetables'],
        qualityMetrics: {
          totalSubmissions: collector.totalSubmissions,
          verifiedSubmissions: Math.floor(collector.totalSubmissions * 0.92),
          rejectedSubmissions: Math.floor(collector.totalSubmissions * 0.03),
          accuracyScore: 92.5 + Math.random() * 5,
          consensusRate: 88.2 + Math.random() * 8,
          lastActivity: new Date().toISOString()
        },
        onboardingData: {
          coordinatorApproved: true,
          trainingCompleted: true,
          verificationMethod: 'phone_otp'
        },
        paymentInfo: {
          mobileMoneyNumber: collector.phone,
          mobileMoneyProvider: 'mtn',
          totalEarned: collector.totalSubmissions * 0.5, // GHS 0.50 per submission
          pendingPayments: Math.floor(Math.random() * 10)
        },
        createdAt: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString()
      };

      this.collectors.set(id, profile);
      this.collectorsByPhone.set(collector.phone, id);

      // Add market assignments
      collector.markets.forEach(market => {
        if (!this.marketAssignments.has(market)) {
          this.marketAssignments.set(market, []);
        }
        this.marketAssignments.get(market)!.push({
          collectorId: id,
          marketName: market,
          region: this.getRegionForMarket(market),
          assignedBy: 'SYSTEM_MIGRATION',
          assignedAt: profile.createdAt,
          isActive: true,
          coverageHours: '08:00-18:00'
        });
      });
    });

    console.log(`🔐 Collector Registry initialized with ${this.collectors.size} collectors`);
  }

  // Generate and send OTP for phone verification
  async initiatePhoneVerification(phone: string, name?: string): Promise<{ sessionId: string; expiresIn: number }> {
    // Normalize phone number
    const normalizedPhone = this.normalizePhoneNumber(phone);
    
    // Generate OTP and session
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const sessionId = randomUUID();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString(); // 10 minutes

    const session: OTPSession = {
      sessionId,
      phone: normalizedPhone,
      otp,
      expiresAt,
      attempts: 0,
      verified: false
    };

    this.otpSessions.set(sessionId, session);

    // In production, send SMS via Ghana SMS service
    console.log(`📱 OTP for ${normalizedPhone}: ${otp} (Session: ${sessionId})`);
    
    // Auto-cleanup expired sessions
    setTimeout(() => {
      this.otpSessions.delete(sessionId);
    }, 10 * 60 * 1000);

    return { sessionId, expiresIn: 600 };
  }

  // Verify OTP and complete registration
  async verifyPhoneAndRegister(sessionId: string, otp: string, registrationData: {
    name: string;
    preferredLanguage: 'english' | 'twi' | 'hausa';
    requestedMarkets?: string[];
    referredBy?: string;
    deviceFingerprint?: string;
  }): Promise<{ success: boolean; collectorId?: string; error?: string }> {
    
    const session = this.otpSessions.get(sessionId);
    if (!session) {
      return { success: false, error: 'Invalid or expired session' };
    }

    if (new Date() > new Date(session.expiresAt)) {
      this.otpSessions.delete(sessionId);
      return { success: false, error: 'OTP expired' };
    }

    session.attempts++;
    if (session.attempts > 3) {
      this.otpSessions.delete(sessionId);
      return { success: false, error: 'Too many attempts' };
    }

    if (session.otp !== otp) {
      return { success: false, error: 'Invalid OTP' };
    }

    // Check if phone already registered
    if (this.collectorsByPhone.has(session.phone)) {
      return { success: false, error: 'Phone number already registered' };
    }

    // Create new collector profile
    const collectorId = `COL_${randomUUID().substring(0, 8).toUpperCase()}`;
    const now = new Date().toISOString();

    const profile: CollectorProfile = {
      id: collectorId,
      phone: session.phone,
      name: registrationData.name,
      deviceFingerprint: registrationData.deviceFingerprint,
      status: 'pending', // Requires coordinator approval
      trustTier: 'bronze',
      assignedMarkets: [], // Will be assigned by coordinator
      preferredLanguage: registrationData.preferredLanguage,
      specializations: [],
      qualityMetrics: {
        totalSubmissions: 0,
        verifiedSubmissions: 0,
        rejectedSubmissions: 0,
        accuracyScore: 0,
        consensusRate: 0,
        lastActivity: now
      },
      onboardingData: {
        referredBy: registrationData.referredBy,
        coordinatorApproved: false,
        trainingCompleted: false,
        verificationMethod: 'phone_otp'
      },
      paymentInfo: {
        totalEarned: 0,
        pendingPayments: 0
      },
      createdAt: now,
      updatedAt: now
    };

    this.collectors.set(collectorId, profile);
    this.collectorsByPhone.set(session.phone, collectorId);
    session.verified = true;

    console.log(`✅ New collector registered: ${registrationData.name} (${collectorId})`);
    
    // Clean up session
    setTimeout(() => this.otpSessions.delete(sessionId), 60000);

    return { success: true, collectorId };
  }

  // Get collector by phone (used by collection channels)
  getCollectorByPhone(phone: string): CollectorProfile | undefined {
    const normalizedPhone = this.normalizePhoneNumber(phone);
    const collectorId = this.collectorsByPhone.get(normalizedPhone);
    return collectorId ? this.collectors.get(collectorId) : undefined;
  }

  // Get collector by ID
  getCollector(collectorId: string): CollectorProfile | undefined {
    return this.collectors.get(collectorId);
  }

  // Update collector quality metrics
  async updateQualityMetrics(collectorId: string, submission: {
    wasVerified: boolean;
    wasRejected: boolean;
    hadConsensus: boolean;
    qualityScore: number;
  }): Promise<void> {
    const collector = this.collectors.get(collectorId);
    if (!collector) return;

    const metrics = collector.qualityMetrics;
    metrics.totalSubmissions++;
    
    if (submission.wasVerified) metrics.verifiedSubmissions++;
    if (submission.wasRejected) metrics.rejectedSubmissions++;
    
    // Update accuracy score (weighted average)
    const totalWeight = metrics.totalSubmissions;
    metrics.accuracyScore = (
      (metrics.accuracyScore * (totalWeight - 1) + submission.qualityScore) / totalWeight
    );

    if (submission.hadConsensus) {
      const currentConsensus = metrics.consensusRate || 0;
      metrics.consensusRate = (currentConsensus * 0.9 + (submission.hadConsensus ? 100 : 0) * 0.1);
    }

    metrics.lastActivity = new Date().toISOString();

    // Update trust tier based on performance
    collector.trustTier = this.calculateTrustTier(metrics);
    collector.updatedAt = new Date().toISOString();

    console.log(`📊 Updated metrics for ${collector.name}: ${metrics.accuracyScore.toFixed(1)}% accuracy`);
  }

  // Market assignment management
  async assignMarkets(collectorId: string, markets: string[], assignedBy: string): Promise<boolean> {
    const collector = this.collectors.get(collectorId);
    if (!collector) return false;

    collector.assignedMarkets = [...new Set([...collector.assignedMarkets, ...markets])];
    collector.status = 'active'; // Activate collector with market assignment
    collector.onboardingData.coordinatorApproved = true;
    collector.updatedAt = new Date().toISOString();

    // Add to market assignments
    markets.forEach(market => {
      if (!this.marketAssignments.has(market)) {
        this.marketAssignments.set(market, []);
      }
      this.marketAssignments.get(market)!.push({
        collectorId,
        marketName: market,
        region: this.getRegionForMarket(market),
        assignedBy,
        assignedAt: new Date().toISOString(),
        isActive: true
      });
    });

    console.log(`🏪 Assigned markets to ${collector.name}: ${markets.join(', ')}`);
    return true;
  }

  // Get all collectors (for admin/coordinator view)
  getAllCollectors(): CollectorProfile[] {
    return Array.from(this.collectors.values());
  }

  // Get collectors by market
  getCollectorsByMarket(market: string): CollectorProfile[] {
    const assignments = this.marketAssignments.get(market) || [];
    return assignments
      .filter(a => a.isActive)
      .map(a => this.collectors.get(a.collectorId))
      .filter(Boolean) as CollectorProfile[];
  }

  // Utility methods
  private normalizePhoneNumber(phone: string): string {
    // Normalize to Ghana format (+233...)
    let normalized = phone.replace(/\s+/g, '').replace(/[^\d+]/g, '');
    if (normalized.startsWith('0')) {
      normalized = '+233' + normalized.substring(1);
    } else if (normalized.startsWith('233')) {
      normalized = '+' + normalized;
    } else if (!normalized.startsWith('+233')) {
      normalized = '+233' + normalized;
    }
    return normalized;
  }

  private calculateTrustTier(metrics: any): CollectorProfile['trustTier'] {
    if (metrics.totalSubmissions < 10) return 'bronze';
    if (metrics.accuracyScore >= 95 && metrics.consensusRate >= 90) return 'platinum';
    if (metrics.accuracyScore >= 90 && metrics.consensusRate >= 85) return 'gold';
    if (metrics.accuracyScore >= 85 && metrics.consensusRate >= 80) return 'silver';
    return 'bronze';
  }

  private getRegionForMarket(market: string): string {
    const regionMap: Record<string, string> = {
      'Makola Market': 'Greater Accra',
      'Kaneshie Market': 'Greater Accra', 
      'Tema Community 1 Market': 'Greater Accra',
      'Kejetia Market': 'Ashanti',
      'Suame Magazine Market': 'Ashanti',
      'Tamale Central Market': 'Northern',
      'Central Market': 'Central',
      'Ho Central Market': 'Volta'
    };
    return regionMap[market] || 'Unknown';
  }

  // Get stats for admin dashboard
  getRegistryStats() {
    const collectors = Array.from(this.collectors.values());
    return {
      totalCollectors: collectors.length,
      activeCollectors: collectors.filter(c => c.status === 'active').length,
      pendingApproval: collectors.filter(c => c.status === 'pending').length,
      byTrustTier: {
        platinum: collectors.filter(c => c.trustTier === 'platinum').length,
        gold: collectors.filter(c => c.trustTier === 'gold').length,
        silver: collectors.filter(c => c.trustTier === 'silver').length,
        bronze: collectors.filter(c => c.trustTier === 'bronze').length
      },
      byLanguage: {
        english: collectors.filter(c => c.preferredLanguage === 'english').length,
        twi: collectors.filter(c => c.preferredLanguage === 'twi').length,
        hausa: collectors.filter(c => c.preferredLanguage === 'hausa').length
      },
      totalMarketsCovered: this.marketAssignments.size,
      avgAccuracyScore: collectors.reduce((sum, c) => sum + c.qualityMetrics.accuracyScore, 0) / collectors.length
    };
  }
}

// Export singleton instance
export const collectorRegistry = new CollectorRegistryService();