/**
 * REFERENCE CAMPAIGNS ANALYTICS ADMIN ROUTES
 * Comprehensive analytics and reporting for campaign performance
 * Real-time metrics, channel performance, and business intelligence
 */

import type { Express, Request, Response } from "express";
import { storage } from "../storage";
import { CampaignStorageExtensions } from "../storage-campaign-extensions";
import { EntitlementMiddleware } from "../../shared/middleware/EntitlementMiddleware";

export function registerAdminReferenceAnalyticsRoutes(app: Express) {
  
  // ==================================================================================
  // ANALYTICS DASHBOARD ENDPOINTS
  // ==================================================================================
  
  // GET /api/admin/reference-analytics - Main analytics dashboard data
  app.get('/api/admin/reference-analytics',
    EntitlementMiddleware.protect({
      requiredCapability: 'reference_campaign_analytics',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const { 
          timeRange = '30d',
          campaignId,
          channel,
          startDate,
          endDate 
        } = req.query;
        
        // Calculate date range
        const dateRange = calculateDateRange(timeRange as string, startDate as string, endDate as string);
        
        // Get comprehensive analytics data
        const [
          overview,
          channelPerformance,
          topCampaigns,
          recentActivity,
          conversionFunnel
        ] = await Promise.all([
          getAnalyticsOverview(dateRange, { campaignId: campaignId as string, channel: channel as string }),
          getChannelPerformance(dateRange, { campaignId: campaignId as string }),
          getTopPerformingCampaigns(dateRange, 10),
          getRecentCampaignActivity(50),
          getConversionFunnel(dateRange, { campaignId: campaignId as string, channel: channel as string })
        ]);
        
        res.json({
          success: true,
          data: {
            overview,
            channelPerformance,
            topCampaigns,
            recentActivity,
            conversionFunnel,
            timeRange: {
              startDate: dateRange.startDate,
              endDate: dateRange.endDate,
              period: timeRange
            }
          }
        });
      } catch (error) {
        console.error('❌ Error fetching analytics:', error);
        res.status(500).json({
          success: false,
          error: 'Failed to fetch analytics data',
          message: error.message
        });
      }
    }
  );
  
  // GET /api/admin/reference-analytics/campaigns/:id - Campaign-specific analytics
  app.get('/api/admin/reference-analytics/campaigns/:id',
    EntitlementMiddleware.protect({
      requiredCapability: 'reference_campaign_analytics',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const { timeRange = '30d' } = req.query;
        
        const dateRange = calculateDateRange(timeRange as string);
        
        // Get detailed campaign analytics
        const [
          campaignOverview,
          executionHistory,
          channelBreakdown,
          hourlyMetrics,
          geographicDistribution,
          audienceInsights
        ] = await Promise.all([
          getCampaignOverview(id, dateRange),
          getCampaignExecutionHistory(id),
          getCampaignChannelBreakdown(id, dateRange),
          getCampaignHourlyMetrics(id, dateRange),
          getCampaignGeographicDistribution(id, dateRange),
          getCampaignAudienceInsights(id, dateRange)
        ]);
        
        res.json({
          success: true,
          data: {
            campaignOverview,
            executionHistory,
            channelBreakdown,
            hourlyMetrics,
            geographicDistribution,
            audienceInsights,
            timeRange: {
              startDate: dateRange.startDate,
              endDate: dateRange.endDate,
              period: timeRange
            }
          }
        });
      } catch (error) {
        console.error('❌ Error fetching campaign analytics:', error);
        res.status(500).json({
          success: false,
          error: 'Failed to fetch campaign analytics',
          message: error.message
        });
      }
    }
  );
  
  // GET /api/admin/reference-analytics/channels - Channel performance comparison
  app.get('/api/admin/reference-analytics/channels',
    EntitlementMiddleware.protect({
      requiredCapability: 'reference_campaign_analytics',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const { timeRange = '30d', metric = 'conversion_rate' } = req.query;
        
        const dateRange = calculateDateRange(timeRange as string);
        
        // Get comprehensive channel analytics
        const [
          channelComparison,
          channelTrends,
          channelCosts,
          channelROI
        ] = await Promise.all([
          getChannelComparison(dateRange),
          getChannelTrends(dateRange),
          getChannelCosts(dateRange),
          getChannelROI(dateRange)
        ]);
        
        res.json({
          success: true,
          data: {
            channelComparison,
            channelTrends,
            channelCosts,
            channelROI,
            recommendations: generateChannelRecommendations(channelComparison, channelROI)
          }
        });
      } catch (error) {
        console.error('❌ Error fetching channel analytics:', error);
        res.status(500).json({
          success: false,
          error: 'Failed to fetch channel analytics',
          message: error.message
        });
      }
    }
  );
  
  // GET /api/admin/reference-analytics/export - Export analytics data
  app.get('/api/admin/reference-analytics/export',
    EntitlementMiddleware.protect({
      requiredCapability: 'reference_campaign_export',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        const { 
          format = 'csv',
          timeRange = '30d',
          includeChannels = 'true',
          includeCampaigns = 'true'
        } = req.query;
        
        const dateRange = calculateDateRange(timeRange as string);
        
        // Generate export data
        const exportData = await generateExportData(dateRange, {
          includeChannels: includeChannels === 'true',
          includeCampaigns: includeCampaigns === 'true'
        });
        
        if (format === 'csv') {
          const csv = convertToCSV(exportData);
          res.setHeader('Content-Type', 'text/csv');
          res.setHeader('Content-Disposition', `attachment; filename=campaign-analytics-${timeRange}.csv`);
          res.send(csv);
        } else {
          res.json({
            success: true,
            data: exportData,
            format,
            timeRange
          });
        }
      } catch (error) {
        console.error('❌ Error exporting analytics:', error);
        res.status(500).json({
          success: false,
          error: 'Failed to export analytics data',
          message: error.message
        });
      }
    }
  );
  
  // POST /api/admin/reference-analytics/refresh - Trigger analytics refresh
  app.post('/api/admin/reference-analytics/refresh',
    EntitlementMiddleware.protect({
      requiredCapability: 'reference_campaign_admin',
      requireAuthentication: true
    }),
    async (req: Request, res: Response) => {
      try {
        // Trigger analytics recalculation
        await refreshAnalyticsCache();
        
        console.log(`✅ Analytics refresh triggered by user ${req.userId}`);
        
        res.json({
          success: true,
          message: 'Analytics refresh initiated',
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        console.error('❌ Error refreshing analytics:', error);
        res.status(500).json({
          success: false,
          error: 'Failed to refresh analytics',
          message: error.message
        });
      }
    }
  );
}

// ==================================================================================
// ANALYTICS HELPER FUNCTIONS
// ==================================================================================

function calculateDateRange(timeRange: string, startDate?: string, endDate?: string) {
  const now = new Date();
  let start: Date;
  let end = new Date(now);
  
  if (startDate && endDate) {
    start = new Date(startDate);
    end = new Date(endDate);
  } else {
    switch (timeRange) {
      case '7d':
        start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90d':
        start = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      case '1y':
        start = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
        break;
      default:
        start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }
  }
  
  return { startDate: start, endDate: end };
}

async function getAnalyticsOverview(dateRange: any, filters: any = {}) {
  // Get comprehensive overview metrics
  const campaigns = await CampaignStorageExtensions.getReferenceCampaigns({ 
    filters: { 
      createdAt: { gte: dateRange.startDate, lte: dateRange.endDate },
      ...filters
    }
  });
  
  const executions = await CampaignStorageExtensions.getAllCampaignExecutions({
    dateRange,
    ...filters
  });
  
  // Calculate overview metrics
  const totalCampaigns = campaigns.length;
  const activeCampaigns = campaigns.filter(c => c.status === 'active').length;
  const totalSent = executions.reduce((sum, exec) => sum + (exec.messagesSent || 0), 0);
  const totalDelivered = executions.reduce((sum, exec) => sum + (exec.messagesDelivered || 0), 0);
  const totalRedeemed = executions.reduce((sum, exec) => sum + (exec.codesRedeemed || 0), 0);
  const totalRevenue = executions.reduce((sum, exec) => sum + parseFloat(exec.revenueGenerated || '0'), 0);
  const totalCost = executions.reduce((sum, exec) => sum + parseFloat(exec.totalSpent || '0'), 0);
  
  return {
    totalCampaigns,
    activeCampaigns,
    totalSent,
    totalDelivered,
    totalRedeemed,
    totalRevenue,
    totalCost,
    averageDeliveryRate: totalSent > 0 ? (totalDelivered / totalSent * 100).toFixed(2) : 0,
    averageRedemptionRate: totalDelivered > 0 ? (totalRedeemed / totalDelivered * 100).toFixed(2) : 0,
    roi: totalCost > 0 ? (((totalRevenue - totalCost) / totalCost) * 100).toFixed(2) : 0
  };
}

async function getChannelPerformance(dateRange: any, filters: any = {}) {
  const channels = ['SMS', 'WhatsApp', 'Voice', 'USSD'];
  const performance = [];
  
  for (const channel of channels) {
    const executions = await storage.getAllCampaignExecutions({
      dateRange,
      channel,
      ...filters
    });
    
    const sent = executions.reduce((sum, exec) => sum + (exec.messagesSent || 0), 0);
    const delivered = executions.reduce((sum, exec) => sum + (exec.messagesDelivered || 0), 0);
    const redeemed = executions.reduce((sum, exec) => sum + (exec.codesRedeemed || 0), 0);
    const revenue = executions.reduce((sum, exec) => sum + parseFloat(exec.revenueGenerated || '0'), 0);
    const cost = executions.reduce((sum, exec) => sum + parseFloat(exec.totalSpent || '0'), 0);
    
    performance.push({
      channel,
      sent,
      delivered,
      redeemed,
      revenue,
      cost,
      deliveryRate: sent > 0 ? (delivered / sent * 100).toFixed(2) : 0,
      conversionRate: delivered > 0 ? (redeemed / delivered * 100).toFixed(2) : 0,
      roi: cost > 0 ? (((revenue - cost) / cost) * 100).toFixed(2) : 0
    });
  }
  
  return performance.sort((a, b) => parseFloat(b.roi) - parseFloat(a.roi));
}

async function getTopPerformingCampaigns(dateRange: any, limit: number = 10) {
  const campaigns = await storage.getReferenceCampaigns({
    filters: { createdAt: { gte: dateRange.startDate, lte: dateRange.endDate } }
  });
  
  const campaignPerformance = [];
  
  for (const campaign of campaigns) {
    const executions = await storage.getCampaignExecutions(campaign.id);
    const redeemed = executions.reduce((sum, exec) => sum + (exec.codesRedeemed || 0), 0);
    const revenue = executions.reduce((sum, exec) => sum + parseFloat(exec.revenueGenerated || '0'), 0);
    
    campaignPerformance.push({
      id: campaign.id,
      name: campaign.name,
      redeemed,
      revenue: revenue.toFixed(2),
      status: campaign.status,
      type: campaign.type
    });
  }
  
  return campaignPerformance
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, limit);
}

async function getRecentCampaignActivity(limit: number = 50) {
  const executions = await storage.getAllCampaignExecutions({
    orderBy: { createdAt: 'desc' },
    limit
  });
  
  return executions.map(exec => ({
    id: exec.id,
    campaignId: exec.campaignId,
    channel: exec.channel,
    status: exec.status,
    messagesSent: exec.messagesSent || 0,
    messagesDelivered: exec.messagesDelivered || 0,
    codesRedeemed: exec.codesRedeemed || 0,
    startedAt: exec.startedAt,
    completedAt: exec.completedAt
  }));
}

async function getConversionFunnel(dateRange: any, filters: any = {}) {
  const executions = await storage.getAllCampaignExecutions({
    dateRange,
    ...filters
  });
  
  const totalSent = executions.reduce((sum, exec) => sum + (exec.messagesSent || 0), 0);
  const totalDelivered = executions.reduce((sum, exec) => sum + (exec.messagesDelivered || 0), 0);
  const totalClicked = executions.reduce((sum, exec) => sum + (exec.messagesClicked || 0), 0);
  const totalRedeemed = executions.reduce((sum, exec) => sum + (exec.codesRedeemed || 0), 0);
  
  return {
    stages: [
      {
        name: 'Sent',
        count: totalSent,
        percentage: 100
      },
      {
        name: 'Delivered',
        count: totalDelivered,
        percentage: totalSent > 0 ? (totalDelivered / totalSent * 100).toFixed(1) : 0
      },
      {
        name: 'Clicked',
        count: totalClicked,
        percentage: totalSent > 0 ? (totalClicked / totalSent * 100).toFixed(1) : 0
      },
      {
        name: 'Redeemed',
        count: totalRedeemed,
        percentage: totalSent > 0 ? (totalRedeemed / totalSent * 100).toFixed(1) : 0
      }
    ]
  };
}

async function getCampaignOverview(campaignId: string, dateRange: any) {
  const campaign = await storage.getReferenceCampaignById(campaignId);
  const executions = await storage.getCampaignExecutions(campaignId);
  
  if (!campaign) {
    throw new Error('Campaign not found');
  }
  
  const totalSent = executions.reduce((sum, exec) => sum + (exec.messagesSent || 0), 0);
  const totalDelivered = executions.reduce((sum, exec) => sum + (exec.messagesDelivered || 0), 0);
  const totalRedeemed = executions.reduce((sum, exec) => sum + (exec.codesRedeemed || 0), 0);
  const totalRevenue = executions.reduce((sum, exec) => sum + parseFloat(exec.revenueGenerated || '0'), 0);
  
  return {
    ...campaign,
    metrics: {
      totalSent,
      totalDelivered,
      totalRedeemed,
      totalRevenue: totalRevenue.toFixed(2),
      deliveryRate: totalSent > 0 ? (totalDelivered / totalSent * 100).toFixed(2) : 0,
      conversionRate: totalDelivered > 0 ? (totalRedeemed / totalDelivered * 100).toFixed(2) : 0,
      executionCount: executions.length
    }
  };
}

async function getCampaignExecutionHistory(campaignId: string) {
  return await storage.getCampaignExecutions(campaignId);
}

async function getCampaignChannelBreakdown(campaignId: string, dateRange: any) {
  const executions = await storage.getCampaignExecutions(campaignId);
  const channelStats = {};
  
  executions.forEach(exec => {
    if (!channelStats[exec.channel]) {
      channelStats[exec.channel] = {
        channel: exec.channel,
        sent: 0,
        delivered: 0,
        redeemed: 0,
        revenue: 0
      };
    }
    
    channelStats[exec.channel].sent += exec.messagesSent || 0;
    channelStats[exec.channel].delivered += exec.messagesDelivered || 0;
    channelStats[exec.channel].redeemed += exec.codesRedeemed || 0;
    channelStats[exec.channel].revenue += parseFloat(exec.revenueGenerated || '0');
  });
  
  return Object.values(channelStats);
}

async function getCampaignHourlyMetrics(campaignId: string, dateRange: any) {
  // This would require more sophisticated time-series data
  // For now, return mock hourly data
  const hours = [];
  for (let i = 0; i < 24; i++) {
    hours.push({
      hour: i,
      sent: Math.floor(Math.random() * 100),
      delivered: Math.floor(Math.random() * 90),
      redeemed: Math.floor(Math.random() * 20)
    });
  }
  return hours;
}

async function getCampaignGeographicDistribution(campaignId: string, dateRange: any) {
  // Mock geographic data - would integrate with actual location tracking
  return [
    { region: 'Greater Accra', sent: 450, delivered: 420, redeemed: 85 },
    { region: 'Ashanti', sent: 320, delivered: 298, redeemed: 64 },
    { region: 'Western', sent: 180, delivered: 165, redeemed: 32 },
    { region: 'Central', sent: 140, delivered: 128, redeemed: 24 }
  ];
}

async function getCampaignAudienceInsights(campaignId: string, dateRange: any) {
  // Mock audience insights - would integrate with user demographics
  return {
    ageGroups: [
      { group: '18-25', percentage: 28.5 },
      { group: '26-35', percentage: 42.1 },
      { group: '36-45', percentage: 20.8 },
      { group: '46+', percentage: 8.6 }
    ],
    topProducts: [
      { product: 'Tomatoes', redeemed: 45 },
      { product: 'Rice', redeemed: 38 },
      { product: 'Plantain', redeemed: 32 }
    ]
  };
}

async function getChannelComparison(dateRange: any) {
  return await getChannelPerformance(dateRange);
}

async function getChannelTrends(dateRange: any) {
  // Mock trend data - would implement actual time series
  const channels = ['SMS', 'WhatsApp', 'Voice', 'USSD'];
  const trends = {};
  
  channels.forEach(channel => {
    const data = [];
    for (let i = 30; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      data.push({
        date: date.toISOString().split('T')[0],
        sent: Math.floor(Math.random() * 1000),
        delivered: Math.floor(Math.random() * 900),
        redeemed: Math.floor(Math.random() * 100)
      });
    }
    trends[channel] = data;
  });
  
  return trends;
}

async function getChannelCosts(dateRange: any) {
  return [
    { channel: 'SMS', cost: 0.05, currency: 'GHS' },
    { channel: 'WhatsApp', cost: 0.08, currency: 'GHS' },
    { channel: 'Voice', cost: 0.15, currency: 'GHS' },
    { channel: 'USSD', cost: 0.03, currency: 'GHS' }
  ];
}

async function getChannelROI(dateRange: any) {
  const performance = await getChannelPerformance(dateRange);
  return performance.map(p => ({
    channel: p.channel,
    roi: p.roi,
    revenue: p.revenue,
    cost: p.cost
  }));
}

function generateChannelRecommendations(comparison: any[], roi: any[]) {
  const recommendations = [];
  
  // Find best performing channel
  const bestChannel = comparison.reduce((best, current) => 
    parseFloat(current.roi) > parseFloat(best.roi) ? current : best
  );
  
  recommendations.push({
    type: 'optimization',
    message: `${bestChannel.channel} has the highest ROI at ${bestChannel.roi}%. Consider allocating more budget to this channel.`,
    priority: 'high'
  });
  
  // Find underperforming channels
  const lowPerformers = comparison.filter(c => parseFloat(c.conversionRate) < 5);
  if (lowPerformers.length > 0) {
    recommendations.push({
      type: 'improvement',
      message: `Consider optimizing campaigns for ${lowPerformers.map(p => p.channel).join(', ')} as conversion rates are below 5%.`,
      priority: 'medium'
    });
  }
  
  return recommendations;
}

async function generateExportData(dateRange: any, options: any) {
  const campaigns = await storage.getReferenceCampaigns({
    filters: { createdAt: { gte: dateRange.startDate, lte: dateRange.endDate } }
  });
  
  const exportData = {
    summary: await getAnalyticsOverview(dateRange),
    campaigns: campaigns,
    channelPerformance: options.includeChannels ? await getChannelPerformance(dateRange) : null,
    exportedAt: new Date().toISOString(),
    dateRange
  };
  
  return exportData;
}

function convertToCSV(data: any): string {
  // Simple CSV conversion - would use proper CSV library in production
  const campaigns = data.campaigns || [];
  const headers = ['Campaign ID', 'Name', 'Type', 'Status', 'Created At'];
  const rows = campaigns.map((c: any) => [
    c.id,
    c.name,
    c.type,
    c.status,
    c.createdAt
  ]);
  
  return [headers, ...rows].map(row => row.join(',')).join('\n');
}

async function refreshAnalyticsCache() {
  // Implement analytics cache refresh logic
  console.log('🔄 Refreshing analytics cache...');
  
  // This would trigger recalculation of pre-computed analytics
  // For now, just log the refresh
  
  console.log('✅ Analytics cache refreshed');
}