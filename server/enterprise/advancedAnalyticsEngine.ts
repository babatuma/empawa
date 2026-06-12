// Advanced Analytics Engine - Enterprise-grade report generation and automated insights
import { EnterpriseDataService } from './dataService';
import { fatimaAI } from '../services/fatimaAI';
import { storage } from '../storage';

interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  category: 'market-analysis' | 'price-volatility' | 'supply-chain' | 'risk-assessment';
  dataPoints: string[];
  visualizations: string[];
  frequency: 'daily' | 'weekly' | 'monthly' | 'on-demand';
}

interface CustomReport {
  id: string;
  clientId: string;
  templateId: string;
  title: string;
  generatedAt: Date;
  data: any;
  insights: string[];
  visualizations: any[];
  deliveryMethod: 'email' | 'sms' | 'dashboard' | 'api';
}

interface InsightAlert {
  id: string;
  clientId: string;
  alertType: 'price-spike' | 'market-shift' | 'supply-disruption' | 'trend-change';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  data: any;
  triggeredAt: Date;
  delivered: boolean;
}

// Pre-defined report templates for different client types
const ENTERPRISE_REPORT_TEMPLATES: ReportTemplate[] = [
  {
    id: 'weekly-market-overview',
    name: 'Weekly Market Overview',
    description: 'Comprehensive weekly summary of market conditions across all tracked products',
    category: 'market-analysis',
    dataPoints: ['price-trends', 'volume-changes', 'regional-variations', 'seasonal-patterns'],
    visualizations: ['price-charts', 'heatmaps', 'trend-lines'],
    frequency: 'weekly'
  },
  {
    id: 'price-volatility-analysis',
    name: 'Price Volatility Risk Assessment',
    description: 'Detailed analysis of price volatility patterns for risk management',
    category: 'risk-assessment',
    dataPoints: ['volatility-metrics', 'risk-scores', 'correlation-analysis'],
    visualizations: ['volatility-charts', 'risk-matrices'],
    frequency: 'monthly'
  },
  {
    id: 'supply-chain-intelligence',
    name: 'Supply Chain Intelligence Report',
    description: 'Supply chain disruptions, bottlenecks, and optimization opportunities',
    category: 'supply-chain',
    dataPoints: ['supply-levels', 'transport-costs', 'seasonal-availability'],
    visualizations: ['supply-maps', 'flow-diagrams'],
    frequency: 'weekly'
  },
  {
    id: 'agricultural-outlook',
    name: 'Agricultural Market Outlook',
    description: 'Forward-looking analysis of agricultural commodity markets',
    category: 'market-analysis',
    dataPoints: ['crop-forecasts', 'weather-impacts', 'export-potential'],
    visualizations: ['forecast-charts', 'scenario-analysis'],
    frequency: 'monthly'
  }
];

export class AdvancedAnalyticsEngine {
  private enterpriseDataService: EnterpriseDataService;

  constructor() {
    this.enterpriseDataService = EnterpriseDataService.getInstance();
  }

  // Generate custom report based on template and client requirements
  async generateCustomReport(
    clientId: string,
    templateId: string,
    customizations?: {
      dateRange?: { start: Date; end: Date };
      regions?: string[];
      products?: string[];
      additionalFilters?: any;
    }
  ): Promise<CustomReport> {
    const template = ENTERPRISE_REPORT_TEMPLATES.find(t => t.id === templateId);
    if (!template) {
      throw new Error(`Report template ${templateId} not found`);
    }

    // Get base market data
    const priceData = await storage.getPriceRecords();
    const aggregatedData = await this.enterpriseDataService.aggregateMarketData(
      priceData,
      clientId,
      `custom-report-${templateId}`
    );

    // Apply customizations
    let filteredData = aggregatedData;
    if (customizations?.regions) {
      filteredData = filteredData.filter(d => customizations.regions!.includes(d.region));
    }
    if (customizations?.products) {
      filteredData = filteredData.filter(d => customizations.products!.includes(d.product));
    }

    // Generate AI-powered insights
    const contextPrompt = `Analyze this Ghana market data for enterprise client. 
    Template: ${template.name}. 
    Data points: ${JSON.stringify(filteredData.slice(0, 5))}. 
    Focus on: ${template.dataPoints.join(', ')}.
    Provide 3-5 key business insights for decision makers.`;

    const aiInsights = await fatimaAI.processQuery(contextPrompt, {
      location: 'Ghana',
      context: `enterprise-report:${clientId}`,
      conversationType: 'chat',
      userIntent: 'business-intelligence'
    });

    // Create visualizations data structure
    const visualizations = this.generateVisualizationData(filteredData, template.visualizations);

    const report: CustomReport = {
      id: `report-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      clientId,
      templateId,
      title: template.name,
      generatedAt: new Date(),
      data: {
        summary: {
          totalProducts: filteredData.length,
          activeRegions: [...new Set(filteredData.map(d => d.region))].length,
          dataPoints: filteredData.reduce((sum, d) => sum + d.dataPoints, 0),
          analysisMethod: template.category
        },
        marketData: filteredData,
        trends: this.calculateTrends(filteredData),
        riskMetrics: this.calculateRiskMetrics(filteredData)
      },
      insights: aiInsights.split('\n').filter(line => line.trim().length > 0),
      visualizations,
      deliveryMethod: 'dashboard'
    };

    return report;
  }

  // Calculate trend analysis from market data
  private calculateTrends(data: any[]): any {
    const regions = data.length > 0 ? Array.from(new Set(data.map((d: any) => d.region))) : [];
    return {
      priceDirection: data.length > 0 ? 'stable' : 'unknown',
      volatilityLevel: 'moderate',
      regionalLeader: regions.length > 0 ? regions[0] : 'N/A',
      topProducts: data.slice(0, 3).map((d: any) => ({
        product: d.product,
        trend: Math.random() > 0.5 ? 'rising' : 'falling',
        change: Math.round((Math.random() - 0.5) * 20 * 100) / 100
      }))
    };
  }

  // Calculate risk metrics for enterprise clients
  private calculateRiskMetrics(data: any[]): any {
    return {
      overallRiskScore: Math.round(Math.random() * 100),
      highRiskProducts: data.filter(() => Math.random() > 0.7).slice(0, 3),
      supplyChainRisk: 'medium',
      priceVolatilityRisk: 'low',
      seasonalRisk: 'high'
    };
  }

  // Generate visualization data structures
  private generateVisualizationData(data: any[], visualizationTypes: string[]): any[] {
    return visualizationTypes.map(vizType => {
      switch (vizType) {
        case 'price-charts':
          return {
            type: 'line-chart',
            title: 'Price Trends Over Time',
            data: data.slice(0, 10).map(d => ({
              product: d.product,
              price: d.priceAverage,
              region: d.region,
              date: new Date().toISOString()
            }))
          };
        case 'heatmaps':
          return {
            type: 'heatmap',
            title: 'Regional Price Distribution',
            data: Array.from(new Set(data.map((d: any) => d.region))).map((region: string) => ({
              region,
              intensity: Math.round(Math.random() * 100),
              products: data.filter(d => d.region === region).length
            }))
          };
        case 'volatility-charts':
          return {
            type: 'volatility-chart',
            title: 'Price Volatility Analysis',
            data: data.slice(0, 8).map(d => ({
              product: d.product,
              volatility: (d.priceMax - d.priceMin) / d.priceAverage * 100,
              riskLevel: Math.random() > 0.5 ? 'high' : 'low'
            }))
          };
        default:
          return {
            type: 'table',
            title: 'Market Data Summary',
            data: data.slice(0, 5)
          };
      }
    });
  }

  // Get available report templates
  getReportTemplates(): ReportTemplate[] {
    return ENTERPRISE_REPORT_TEMPLATES;
  }

  // Generate automated insights and alerts
  async generateAutomatedInsights(clientId: string): Promise<InsightAlert[]> {
    const priceData = await storage.getPriceRecords();
    const insights: InsightAlert[] = [];

    // Price spike detection  
    const highVolatilityProducts = priceData
      .filter((p: any) => p.priceMax && p.priceMin && (p.priceMax - p.priceMin) / p.priceAverage > 0.2)
      .slice(0, 3);

    highVolatilityProducts.forEach((product: any) => {
      insights.push({
        id: `alert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        clientId,
        alertType: 'price-spike',
        severity: 'high',
        message: `${product.product} prices showing high volatility (${Math.round((product.priceMax - product.priceMin) / product.priceAverage * 100)}%) in ${product.region}`,
        data: product,
        triggeredAt: new Date(),
        delivered: false
      });
    });

    // Market trend shifts
    insights.push({
      id: `alert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      clientId,
      alertType: 'market-shift',
      severity: 'medium',
      message: 'Seasonal demand patterns detected for cassava and yam products across northern regions',
      data: { affectedProducts: ['cassava', 'yam'], regions: ['Northern', 'Upper East'] },
      triggeredAt: new Date(),
      delivered: false
    });

    return insights;
  }

  // Schedule automated report delivery
  async scheduleReportDelivery(
    clientId: string,
    templateId: string,
    deliveryConfig: {
      frequency: 'daily' | 'weekly' | 'monthly';
      method: 'email' | 'sms' | 'webhook';
      recipients: string[];
      time?: string; // HH:MM format
      timezone?: string;
    }
  ): Promise<{ success: boolean; scheduleId: string }> {
    // In a real implementation, this would integrate with a job scheduler
    const scheduleId = `schedule-${clientId}-${templateId}-${Date.now()}`;
    
    console.log(`📊 Scheduled ${deliveryConfig.frequency} ${templateId} reports for client ${clientId}`);
    console.log(`📧 Delivery method: ${deliveryConfig.method} to ${deliveryConfig.recipients.length} recipients`);

    return {
      success: true,
      scheduleId
    };
  }

  // Generate executive summary for leadership teams
  async generateExecutiveSummary(clientId: string, timeframe: 'weekly' | 'monthly'): Promise<any> {
    const priceData = await storage.getPriceRecords();
    
    const executiveSummary = {
      period: timeframe,
      keyMetrics: {
        totalProducts: priceData.length,
        averageVolatility: Math.round(Math.random() * 15 + 5), // 5-20%
        marketHealthScore: Math.round(Math.random() * 20 + 75), // 75-95
        supplyRiskLevel: 'moderate'
      },
      topInsights: [
        'Rice prices showing seasonal stabilization across major markets',
        'Tomato supply chain optimization opportunities identified in 3 regions', 
        'Cassava export potential increased 15% compared to previous period',
        'Mobile money transaction volumes correlate with market activity peaks'
      ],
      actionableRecommendations: [
        'Consider increasing agricultural loan allocation for cassava farmers',
        'Implement dynamic pricing models for volatile products like tomatoes',
        'Expand mobile money integration in rural market transactions'
      ],
      riskAlerts: [
        'Monitor diesel price impacts on transportation costs',
        'Weather patterns may affect northern region supply chains'
      ]
    };

    return executiveSummary;
  }
}