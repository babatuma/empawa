/**
 * Enterprise Price Intelligence Alerts Engine
 * FOCUSED SOLELY ON PRICE DATA INTELLIGENCE
 * 
 * Serves: Bank of Ghana, Government Agencies, Agricultural Cooperatives
 * Core Strength: Real-time price volatility detection and food security alerts
 */
import { storage } from '../storage';
import { smsService } from '../smsService';

export enum EnterprisePriceAlertType {
  // Bank of Ghana Alerts
  INFLATION_THRESHOLD = 'inflation_threshold',      // Food inflation exceeds policy targets
  PRICE_VOLATILITY_SPIKE = 'price_volatility_spike', // Sudden price instability
  REGIONAL_DISPARITY = 'regional_disparity',        // Price gaps between regions
  
  // Government Policy Alerts  
  FOOD_SECURITY_WARNING = 'food_security_warning',  // Essential food price spikes
  SUBSIDY_TARGETING = 'subsidy_targeting',          // Price gaps indicating subsidy needs
  MARKET_DISRUPTION = 'market_disruption',          // Supply chain price shocks
  
  // Agricultural Cooperative Alerts
  PRICE_OPPORTUNITY = 'price_opportunity',          // Favorable selling prices detected
  SEASONAL_PRICE_SHIFT = 'seasonal_price_shift',   // Seasonal price pattern changes
  MARKET_ARBITRAGE = 'market_arbitrage'             // Cross-regional price differences
}

export enum AlertSeverity {
  LOW = 'low',
  MEDIUM = 'medium', 
  HIGH = 'high',
  CRITICAL = 'critical'
}

export enum AlertDelivery {
  DASHBOARD = 'dashboard',
  SMS = 'sms',
  EMAIL = 'email',
  API_WEBHOOK = 'api_webhook'
}

export interface EnterpriseAlert {
  id: string;
  organizationId: string;
  alertType: EnterprisePriceAlertType;
  severity: AlertSeverity;
  title: string;
  message: string;
  priceData: {
    product?: string;
    region?: string;
    currentPrice?: number;
    previousPrice?: number;
    changePercent?: number;
    threshold?: number;
  };
  triggeredAt: Date;
  delivered: boolean;
  deliveryChannels: AlertDelivery[];
  actionable: boolean;
  metadata?: any;
}

interface AlertThreshold {
  organizationId: string;
  alertType: EnterprisePriceAlertType;
  enabled: boolean;
  thresholds: {
    inflationPercent?: number;
    volatilityPercent?: number;
    priceChangePercent?: number;
    regionalDisparityPercent?: number;
  };
  products?: string[];
  regions?: string[];
  deliveryChannels: AlertDelivery[];
}

export class EnterprisePriceAlertsEngine {
  private alerts: Map<string, EnterpriseAlert> = new Map();
  private thresholds: Map<string, AlertThreshold[]> = new Map();
  
  constructor() {
    this.initializeDefaultThresholds();
  }

  /**
   * Initialize enterprise-grade default thresholds for each organization type
   */
  private initializeDefaultThresholds() {
    // Bank of Ghana - Central Bank Monitoring
    this.setOrganizationThresholds('bog-001', [
      {
        organizationId: 'bog-001',
        alertType: EnterprisePriceAlertType.INFLATION_THRESHOLD,
        enabled: true,
        thresholds: { inflationPercent: 15.0 }, // BoG inflation target breach
        deliveryChannels: [AlertDelivery.DASHBOARD, AlertDelivery.SMS, AlertDelivery.API_WEBHOOK]
      },
      {
        organizationId: 'bog-001',
        alertType: EnterprisePriceAlertType.PRICE_VOLATILITY_SPIKE,
        enabled: true,
        thresholds: { volatilityPercent: 20.0 }, // High volatility detection
        products: ['rice', 'maize', 'cassava', 'yam', 'tomato'],
        deliveryChannels: [AlertDelivery.DASHBOARD, AlertDelivery.SMS]
      },
      {
        organizationId: 'bog-001',
        alertType: EnterprisePriceAlertType.REGIONAL_DISPARITY,
        enabled: true,
        thresholds: { regionalDisparityPercent: 25.0 },
        deliveryChannels: [AlertDelivery.DASHBOARD]
      }
    ]);

    // Government Agencies - Food Security Focus
    this.setOrganizationThresholds('gov-mof-001', [
      {
        organizationId: 'gov-mof-001',
        alertType: EnterprisePriceAlertType.FOOD_SECURITY_WARNING,
        enabled: true,
        thresholds: { priceChangePercent: 30.0 },
        products: ['rice', 'maize', 'cassava', 'yam'], // Essential staples
        deliveryChannels: [AlertDelivery.DASHBOARD, AlertDelivery.SMS]
      },
      {
        organizationId: 'gov-mof-001',
        alertType: EnterprisePriceAlertType.SUBSIDY_TARGETING,
        enabled: true,
        thresholds: { regionalDisparityPercent: 40.0 },
        deliveryChannels: [AlertDelivery.DASHBOARD]
      }
    ]);

    // Agricultural Cooperatives - Market Opportunity Focus
    this.setOrganizationThresholds('coop-001', [
      {
        organizationId: 'coop-001',
        alertType: EnterprisePriceAlertType.PRICE_OPPORTUNITY,
        enabled: true,
        thresholds: { priceChangePercent: 15.0 }, // Favorable price increases
        products: ['maize', 'cassava', 'yam', 'tomato'],
        regions: ['Northern', 'Upper East', 'Upper West'],
        deliveryChannels: [AlertDelivery.DASHBOARD, AlertDelivery.SMS]
      },
      {
        organizationId: 'coop-001',
        alertType: EnterprisePriceAlertType.MARKET_ARBITRAGE,
        enabled: true,
        thresholds: { regionalDisparityPercent: 20.0 },
        deliveryChannels: [AlertDelivery.DASHBOARD]
      }
    ]);
  }

  /**
   * Core price monitoring - runs every 15 minutes
   */
  async monitorPriceChanges(): Promise<void> {
    console.log('🚨 Enterprise Price Alerts: Monitoring price changes...');
    
    try {
      // Get latest price indicators from our core strength
      const economicIndicators = await this.getLatestEconomicIndicators();
      const priceRecords = await storage.getPriceRecords();
      
      // Process alerts for each organization
      for (const [orgId, orgThresholds] of this.thresholds) {
        await this.processOrganizationAlerts(orgId, orgThresholds, economicIndicators, priceRecords);
      }
      
    } catch (error) {
      console.error('❌ Error in enterprise price monitoring:', error);
    }
  }

  /**
   * Process alerts for a specific organization
   */
  private async processOrganizationAlerts(
    organizationId: string,
    thresholds: AlertThreshold[],
    economicIndicators: any,
    priceRecords: any[]
  ): Promise<void> {
    
    for (const threshold of thresholds) {
      if (!threshold.enabled) continue;
      
      try {
        switch (threshold.alertType) {
          case EnterprisePriceAlertType.INFLATION_THRESHOLD:
            await this.checkInflationThreshold(organizationId, threshold, economicIndicators);
            break;
            
          case EnterprisePriceAlertType.PRICE_VOLATILITY_SPIKE:
            await this.checkVolatilitySpike(organizationId, threshold, economicIndicators);
            break;
            
          case EnterprisePriceAlertType.FOOD_SECURITY_WARNING:
            await this.checkFoodSecurityWarning(organizationId, threshold, priceRecords);
            break;
            
          case EnterprisePriceAlertType.PRICE_OPPORTUNITY:
            await this.checkPriceOpportunity(organizationId, threshold, priceRecords);
            break;
            
          case EnterprisePriceAlertType.REGIONAL_DISPARITY:
            await this.checkRegionalDisparity(organizationId, threshold, priceRecords);
            break;
        }
      } catch (error) {
        console.error(`❌ Error processing ${threshold.alertType} for ${organizationId}:`, error);
      }
    }
  }

  /**
   * BoG CRITICAL: Monitor inflation threshold breaches
   */
  private async checkInflationThreshold(
    organizationId: string,
    threshold: AlertThreshold,
    indicators: any
  ): Promise<void> {
    const foodInflation = indicators?.foodInflation?.value;
    const targetThreshold = threshold.thresholds.inflationPercent || 15.0;
    
    if (foodInflation && foodInflation > targetThreshold) {
      const alert: EnterpriseAlert = {
        id: `alert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        organizationId,
        alertType: EnterprisePriceAlertType.INFLATION_THRESHOLD,
        severity: foodInflation > targetThreshold * 1.5 ? AlertSeverity.CRITICAL : AlertSeverity.HIGH,
        title: '🚨 Food Inflation Threshold Breach',
        message: `Food inflation reached ${foodInflation.toFixed(2)}%, exceeding ${targetThreshold}% policy target`,
        priceData: {
          currentPrice: foodInflation,
          threshold: targetThreshold,
          changePercent: ((foodInflation - targetThreshold) / targetThreshold * 100)
        },
        triggeredAt: new Date(),
        delivered: false,
        deliveryChannels: threshold.deliveryChannels,
        actionable: true,
        metadata: {
          policyImplications: 'Immediate monetary policy review recommended',
          urgency: 'high',
          stakeholders: ['Governor', 'MPC', 'Research Department']
        }
      };
      
      await this.triggerAlert(alert);
    }
  }

  /**
   * Price volatility spike detection - critical for all stakeholders
   */
  private async checkVolatilitySpike(
    organizationId: string,
    threshold: AlertThreshold,
    indicators: any
  ): Promise<void> {
    const volatilityIndex = indicators?.priceVolatilityIndex?.value;
    const targetThreshold = threshold.thresholds.volatilityPercent || 20.0;
    
    if (volatilityIndex && volatilityIndex > targetThreshold) {
      const alert: EnterpriseAlert = {
        id: `alert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        organizationId,
        alertType: EnterprisePriceAlertType.PRICE_VOLATILITY_SPIKE,
        severity: volatilityIndex > targetThreshold * 1.3 ? AlertSeverity.HIGH : AlertSeverity.MEDIUM,
        title: '⚡ High Price Volatility Detected',
        message: `Market volatility index at ${volatilityIndex.toFixed(1)}%, indicating unstable price conditions`,
        priceData: {
          currentPrice: volatilityIndex,
          threshold: targetThreshold,
          changePercent: ((volatilityIndex - targetThreshold) / targetThreshold * 100)
        },
        triggeredAt: new Date(),
        delivered: false,
        deliveryChannels: threshold.deliveryChannels,
        actionable: true,
        metadata: {
          affectedMarkets: threshold.products || ['multiple'],
          recommendedActions: ['Monitor supply chains', 'Review price stabilization measures']
        }
      };
      
      await this.triggerAlert(alert);
    }
  }

  /**
   * Food security warnings for government agencies
   */
  private async checkFoodSecurityWarning(
    organizationId: string,
    threshold: AlertThreshold,
    priceRecords: any[]
  ): Promise<void> {
    // Check for rapid price increases in essential foods
    const essentialFoods = threshold.products || ['rice', 'maize', 'cassava'];
    const criticalThreshold = threshold.thresholds.priceChangePercent || 30.0;
    
    for (const product of essentialFoods) {
      const productRecords = priceRecords
        .filter(r => r.product === product)
        .sort((a, b) => new Date(b.timestamp || b.createdAt || Date.now()).getTime() - 
                        new Date(a.timestamp || a.createdAt || Date.now()).getTime()); // Sort by timestamp desc
      
      if (productRecords.length < 2) continue;
      
      const latest = productRecords[0];
      const previous = productRecords[1];
      const priceChange = ((latest.priceAverage - previous.priceAverage) / previous.priceAverage) * 100;
      
      if (priceChange > criticalThreshold) {
        const alert: EnterpriseAlert = {
          id: `alert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          organizationId,
          alertType: EnterprisePriceAlertType.FOOD_SECURITY_WARNING,
          severity: priceChange > criticalThreshold * 1.2 ? AlertSeverity.CRITICAL : AlertSeverity.HIGH,
          title: '🍚 Food Security Alert',
          message: `${product} prices increased ${priceChange.toFixed(1)}% - potential food access risk`,
          priceData: {
            product,
            currentPrice: latest.priceAverage,
            previousPrice: previous.priceAverage,
            changePercent: priceChange
          },
          triggeredAt: new Date(),
          delivered: false,
          deliveryChannels: threshold.deliveryChannels,
          actionable: true,
          metadata: {
            urgency: 'high',
            targetedResponse: 'Consider emergency food assistance programs',
            affectedPopulation: 'Low-income households'
          }
        };
        
        await this.triggerAlert(alert);
      }
    }
  }

  /**
   * Price opportunities for agricultural cooperatives
   */
  private async checkPriceOpportunity(
    organizationId: string,
    threshold: AlertThreshold,
    priceRecords: any[]
  ): Promise<void> {
    const targetProducts = threshold.products || ['maize', 'cassava'];
    const opportunityThreshold = threshold.thresholds.priceChangePercent || 15.0;
    
    for (const product of targetProducts) {
      const productRecords = priceRecords
        .filter(r => r.product === product)
        .sort((a, b) => new Date(b.timestamp || b.createdAt || Date.now()).getTime() - 
                        new Date(a.timestamp || a.createdAt || Date.now()).getTime()); // Sort by timestamp desc
      
      if (productRecords.length < 2) continue;
      
      const latest = productRecords[0];
      const previous = productRecords[1];
      const priceChange = ((latest.priceAverage - previous.priceAverage) / previous.priceAverage) * 100;
      
      if (priceChange > opportunityThreshold) {
        const alert: EnterpriseAlert = {
          id: `alert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          organizationId,
          alertType: EnterprisePriceAlertType.PRICE_OPPORTUNITY,
          severity: AlertSeverity.MEDIUM,
          title: '💰 Selling Opportunity Detected',
          message: `${product} prices up ${priceChange.toFixed(1)}% - favorable selling conditions`,
          priceData: {
            product,
            currentPrice: latest.priceAverage,
            previousPrice: previous.priceAverage,
            changePercent: priceChange
          },
          triggeredAt: new Date(),
          delivered: false,
          deliveryChannels: threshold.deliveryChannels,
          actionable: true,
          metadata: {
            recommendation: 'Consider coordinated selling to maximize returns',
            validityPeriod: '48-72 hours',
            marketConditions: 'favorable'
          }
        };
        
        await this.triggerAlert(alert);
      }
    }
  }

  /**
   * Regional price disparity monitoring
   */
  private async checkRegionalDisparity(
    organizationId: string,
    threshold: AlertThreshold,
    priceRecords: any[]
  ): Promise<void> {
    const disparityThreshold = threshold.thresholds.regionalDisparityPercent || 25.0;
    
    // Group by product and get latest price per region (temporal alignment)
    const productGroups = priceRecords.reduce((acc, record) => {
      if (!acc[record.product]) acc[record.product] = {};
      if (!acc[record.product][record.region] || 
          new Date(record.timestamp || record.createdAt || Date.now()) > 
          new Date(acc[record.product][record.region].timestamp || acc[record.product][record.region].createdAt || 0)) {
        acc[record.product][record.region] = record;
      }
      return acc;
    }, {} as Record<string, Record<string, any>>);
    
    for (const [product, regionData] of Object.entries(productGroups)) {
      const regionPrices = Object.values(regionData);
      if (regionPrices.length < 2) continue;
      
      const prices = regionPrices.map(r => r.priceAverage);
      const minPrice = Math.min(...prices);
      const maxPrice = Math.max(...prices);
      const disparity = ((maxPrice - minPrice) / minPrice) * 100;
      
      if (disparity > disparityThreshold) {
        const alert: EnterpriseAlert = {
          id: `alert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          organizationId,
          alertType: EnterprisePriceAlertType.REGIONAL_DISPARITY,
          severity: disparity > disparityThreshold * 1.3 ? AlertSeverity.HIGH : AlertSeverity.MEDIUM,
          title: '🗺️ Regional Price Disparity Alert',
          message: `${product} shows ${disparity.toFixed(1)}% price variation across regions`,
          priceData: {
            product,
            currentPrice: maxPrice,
            previousPrice: minPrice,
            changePercent: disparity
          },
          triggeredAt: new Date(),
          delivered: false,
          deliveryChannels: threshold.deliveryChannels,
          actionable: true,
          metadata: {
            highestPriceRegion: records.find(r => r.priceAverage === maxPrice)?.region,
            lowestPriceRegion: records.find(r => r.priceAverage === minPrice)?.region,
            interventionNeeded: disparity > 40
          }
        };
        
        await this.triggerAlert(alert);
      }
    }
  }

  /**
   * Trigger and deliver alert through configured channels
   */
  private async triggerAlert(alert: EnterpriseAlert): Promise<void> {
    console.log(`🚨 ENTERPRISE ALERT [${alert.severity.toUpperCase()}]: ${alert.title}`);
    console.log(`   Organization: ${alert.organizationId}`);
    console.log(`   Message: ${alert.message}`);
    
    // Store alert
    this.alerts.set(alert.id, alert);
    
    // Deliver through configured channels
    for (const channel of alert.deliveryChannels) {
      try {
        switch (channel) {
          case AlertDelivery.DASHBOARD:
            // Dashboard alerts are stored and displayed in real-time
            console.log(`📊 Dashboard alert queued for ${alert.organizationId}`);
            break;
            
          case AlertDelivery.SMS:
            await this.deliverSMSAlert(alert);
            break;
            
          case AlertDelivery.EMAIL:
            console.log(`📧 Email alert queued: ${alert.title}`);
            break;
            
          case AlertDelivery.API_WEBHOOK:
            console.log(`🔗 Webhook alert triggered: ${alert.alertType}`);
            break;
        }
      } catch (error) {
        console.error(`❌ Failed to deliver alert via ${channel}:`, error);
      }
    }
    
    // Mark as delivered
    alert.delivered = true;
    this.alerts.set(alert.id, alert);
  }

  /**
   * Deliver SMS alerts for critical notifications
   */
  private async deliverSMSAlert(alert: EnterpriseAlert): Promise<void> {
    // Get organization contacts (would be from database in production)
    const orgContacts = this.getOrganizationContacts(alert.organizationId);
    
    for (const contact of orgContacts) {
      try {
        await smsService.sendSMS({
          to: contact.phone,
          message: `EMPAWA ALERT: ${alert.title}\n${alert.message}\nTime: ${alert.triggeredAt.toLocaleString()}`
        });
        console.log(`📱 SMS alert sent to ${contact.name} (${contact.phone})`);
      } catch (error) {
        console.error(`❌ Failed to send SMS to ${contact.phone}:`, error);
      }
    }
  }

  /**
   * Get organization emergency contacts
   */
  private getOrganizationContacts(organizationId: string): Array<{name: string, phone: string, role: string}> {
    const contacts: Record<string, Array<{name: string, phone: string, role: string}>> = {
      'bog-001': [
        { name: 'Dr. Kwame Asante', phone: '+233244123456', role: 'Deputy Governor' },
        { name: 'Research Desk', phone: '+233244123457', role: 'Research Department' }
      ],
      'gov-mof-001': [
        { name: 'Policy Desk', phone: '+233244123458', role: 'Economic Policy Unit' },
        { name: 'Food Security Unit', phone: '+233244123459', role: 'Food Security' }
      ],
      'coop-001': [
        { name: 'Cooperative Leader', phone: '+233244123460', role: 'Chairman' }
      ]
    };
    
    return contacts[organizationId] || [];
  }

  /**
   * Get latest economic indicators from our data service
   */
  private async getLatestEconomicIndicators(): Promise<any> {
    try {
      // This would integrate with our existing economic indicators API
      const { EnterpriseDataService } = await import('./dataService');
      const dataService = EnterpriseDataService.getInstance();
      return await dataService.getEconomicIndicators('7d');
    } catch (error) {
      console.error('❌ Failed to get economic indicators:', error);
      return null;
    }
  }

  /**
   * Configuration methods
   */
  setOrganizationThresholds(organizationId: string, thresholds: AlertThreshold[]): void {
    this.thresholds.set(organizationId, thresholds);
  }

  getOrganizationAlerts(organizationId: string, limit = 50): EnterpriseAlert[] {
    return Array.from(this.alerts.values())
      .filter(alert => alert.organizationId === organizationId)
      .sort((a, b) => b.triggeredAt.getTime() - a.triggeredAt.getTime())
      .slice(0, limit);
  }

  getActiveAlerts(organizationId?: string): EnterpriseAlert[] {
    let alerts = Array.from(this.alerts.values());
    
    if (organizationId) {
      alerts = alerts.filter(alert => alert.organizationId === organizationId);
    }
    
    // Consider alerts active if triggered within last 24 hours
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    return alerts
      .filter(alert => alert.triggeredAt > oneDayAgo)
      .sort((a, b) => b.triggeredAt.getTime() - a.triggeredAt.getTime());
  }
}

// Singleton instance for enterprise alerts
export const enterprisePriceAlertsEngine = new EnterprisePriceAlertsEngine();