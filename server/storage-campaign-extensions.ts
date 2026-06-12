/**
 * REFERENCE CAMPAIGNS STORAGE EXTENSIONS
 * Comprehensive storage operations for campaign management
 * Extends the main storage class with campaign-specific functionality
 */

import { 
  SelectReferenceCampaign, 
  InsertReferenceCampaign, 
  SelectCampaignExecution, 
  InsertCampaignExecution,
  SelectCampaignChannelMetric,
  InsertCampaignChannelMetric,
  SelectCampaignAnalytic,
  InsertCampaignAnalytic 
} from '@shared/schema';

// Mock storage implementations for campaign management
// In production, these would integrate with the actual database

export class CampaignStorageExtensions {
  private static campaigns: Map<string, SelectReferenceCampaign> = new Map();
  private static executions: Map<string, SelectCampaignExecution> = new Map();
  private static metrics: Map<string, SelectCampaignChannelMetric> = new Map();
  private static analytics: Map<string, SelectCampaignAnalytic> = new Map();

  // ==================================================================================
  // REFERENCE CAMPAIGN OPERATIONS
  // ==================================================================================

  static async getReferenceCampaigns(options?: { 
    filters?: any; 
    pagination?: { offset: number; limit: number }; 
    sort?: { field: string; order: 'asc' | 'desc' } 
  }): Promise<SelectReferenceCampaign[]> {
    let campaigns = Array.from(this.campaigns.values());

    // Apply filters
    if (options?.filters) {
      const { status, type, searchTerm } = options.filters;
      
      campaigns = campaigns.filter(campaign => {
        if (status && campaign.status !== status) return false;
        if (type && campaign.type !== type) return false;
        if (searchTerm && 
            !campaign.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
            !campaign.description?.toLowerCase().includes(searchTerm.toLowerCase())) {
          return false;
        }
        return true;
      });
    }

    // Apply sorting
    if (options?.sort) {
      const { field, order } = options.sort;
      campaigns.sort((a, b) => {
        const aValue = a[field as keyof SelectReferenceCampaign];
        const bValue = b[field as keyof SelectReferenceCampaign];
        
        if (order === 'desc') {
          return bValue < aValue ? -1 : bValue > aValue ? 1 : 0;
        }
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      });
    }

    // Apply pagination
    if (options?.pagination) {
      const { offset, limit } = options.pagination;
      campaigns = campaigns.slice(offset, offset + limit);
    }

    return campaigns;
  }

  static async getReferenceCampaignsCount(filters?: any): Promise<number> {
    if (!filters) {
      return this.campaigns.size;
    }

    const campaigns = await this.getReferenceCampaigns({ filters });
    return campaigns.length;
  }

  static async getReferenceCampaignById(id: string): Promise<SelectReferenceCampaign | undefined> {
    return this.campaigns.get(id);
  }

  static async createReferenceCampaign(campaign: InsertReferenceCampaign): Promise<SelectReferenceCampaign> {
    const now = new Date();
    const fullCampaign: SelectReferenceCampaign = {
      ...campaign,
      createdAt: now,
      updatedAt: now
    } as SelectReferenceCampaign;

    this.campaigns.set(campaign.id, fullCampaign);
    console.log(`✅ Campaign created: ${campaign.id}`);
    
    return fullCampaign;
  }

  static async updateReferenceCampaign(id: string, updates: Partial<InsertReferenceCampaign>): Promise<SelectReferenceCampaign | undefined> {
    const campaign = this.campaigns.get(id);
    if (!campaign) return undefined;

    const updatedCampaign = {
      ...campaign,
      ...updates,
      updatedAt: new Date()
    };

    this.campaigns.set(id, updatedCampaign);
    console.log(`✅ Campaign updated: ${id}`);
    
    return updatedCampaign;
  }

  static async updateReferenceCampaignStatus(id: string, status: string): Promise<SelectReferenceCampaign | undefined> {
    return this.updateReferenceCampaign(id, { status: status as any });
  }

  static async deleteReferenceCampaign(id: string): Promise<boolean> {
    const deleted = this.campaigns.delete(id);
    if (deleted) {
      console.log(`✅ Campaign deleted: ${id}`);
      // Also delete related executions
      for (const [execId, exec] of this.executions) {
        if (exec.campaignId === id) {
          this.executions.delete(execId);
        }
      }
    }
    return deleted;
  }

  // ==================================================================================
  // CAMPAIGN EXECUTION OPERATIONS
  // ==================================================================================

  static async getCampaignExecutions(campaignId: string): Promise<SelectCampaignExecution[]> {
    return Array.from(this.executions.values())
      .filter(exec => exec.campaignId === campaignId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  static async getAllCampaignExecutions(options?: { 
    dateRange?: any; 
    channel?: string; 
    orderBy?: any; 
    limit?: number 
  }): Promise<SelectCampaignExecution[]> {
    let executions = Array.from(this.executions.values());

    // Apply filters
    if (options?.channel) {
      executions = executions.filter(exec => exec.channel === options.channel);
    }

    if (options?.dateRange) {
      const { startDate, endDate } = options.dateRange;
      executions = executions.filter(exec => {
        const execDate = exec.createdAt;
        return (!startDate || execDate >= startDate) && 
               (!endDate || execDate <= endDate);
      });
    }

    // Apply sorting
    executions.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    // Apply limit
    if (options?.limit) {
      executions = executions.slice(0, options.limit);
    }

    return executions;
  }

  static async createCampaignExecution(execution: InsertCampaignExecution): Promise<SelectCampaignExecution> {
    const now = new Date();
    const fullExecution: SelectCampaignExecution = {
      ...execution,
      createdAt: now,
      updatedAt: now
    } as SelectCampaignExecution;

    this.executions.set(execution.id, fullExecution);
    console.log(`✅ Campaign execution created: ${execution.id} for campaign ${execution.campaignId}`);
    
    return fullExecution;
  }

  static async updateCampaignExecution(id: string, updates: Partial<InsertCampaignExecution>): Promise<SelectCampaignExecution | undefined> {
    const execution = this.executions.get(id);
    if (!execution) return undefined;

    const updatedExecution = {
      ...execution,
      ...updates,
      updatedAt: new Date()
    };

    this.executions.set(id, updatedExecution);
    console.log(`✅ Campaign execution updated: ${id}`);
    
    return updatedExecution;
  }

  // ==================================================================================
  // CAMPAIGN ANALYTICS OPERATIONS
  // ==================================================================================

  static async getCampaignMetrics(campaignId: string): Promise<SelectCampaignChannelMetric[]> {
    return Array.from(this.metrics.values())
      .filter(metric => metric.campaignId === campaignId);
  }

  static async createCampaignMetric(metric: InsertCampaignChannelMetric): Promise<SelectCampaignChannelMetric> {
    const now = new Date();
    const id = `metric_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const fullMetric: SelectCampaignChannelMetric = {
      ...metric,
      id: parseInt(id.replace(/\D/g, '').slice(-8)), // Extract numeric ID
      createdAt: now,
      updatedAt: now
    } as SelectCampaignChannelMetric;

    this.metrics.set(id, fullMetric);
    console.log(`✅ Campaign metric created for campaign ${metric.campaignId}`);
    
    return fullMetric;
  }

  static async getCampaignAnalytics(options?: { 
    campaignId?: string; 
    periodType?: string; 
    dateRange?: any 
  }): Promise<SelectCampaignAnalytic[]> {
    let analytics = Array.from(this.analytics.values());

    if (options?.campaignId) {
      analytics = analytics.filter(analytic => analytic.campaignId === options.campaignId);
    }

    if (options?.periodType) {
      analytics = analytics.filter(analytic => analytic.periodType === options.periodType);
    }

    return analytics.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  static async createCampaignAnalytic(analytic: InsertCampaignAnalytic): Promise<SelectCampaignAnalytic> {
    const now = new Date();
    const id = `analytic_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const fullAnalytic: SelectCampaignAnalytic = {
      ...analytic,
      id: parseInt(id.replace(/\D/g, '').slice(-8)), // Extract numeric ID
      createdAt: now,
      updatedAt: now
    } as SelectCampaignAnalytic;

    this.analytics.set(id, fullAnalytic);
    console.log(`✅ Campaign analytic created for campaign ${analytic.campaignId}`);
    
    return fullAnalytic;
  }

  // ==================================================================================
  // INITIALIZATION WITH DEMO DATA
  // ==================================================================================

  static initializeDemoData() {
    // Create demo campaigns for testing
    const demoCampaigns = [
      {
        id: 'campaign_harvest_2025_q1',
        name: 'Harvest Season 2025 Q1',
        description: 'Promotional campaign for harvest season targeting farmers and buyers',
        type: 'promotional',
        status: 'active',
        trigger: 'manual',
        channels: JSON.stringify(['SMS', 'WhatsApp']),
        targetingType: 'all_users',
        targetCriteria: JSON.stringify({ location: 'Ghana', userType: 'buyer' }),
        smsTemplate: '🌾 Harvest Season is here! Get 10% off bulk orders. Use code: HARVEST10. Reply STOP to opt-out.',
        whatsappTemplate: '🌾 Harvest Season Special! Get 10% off all bulk orders this week. Use reference code: HARVEST10',
        codePrefix: 'HAR',
        codeLength: 8,
        codePattern: 'ALPHANUMERIC',
        incentiveType: 'discount',
        incentiveValue: '10.00',
        incentiveDescription: '10% discount on bulk orders',
        maxRedemptions: 1,
        startDate: new Date('2025-01-01'),
        endDate: new Date('2025-03-31'),
        expiryDays: 30,
        timezone: 'Africa/Accra',
        dailyLimit: 1000,
        totalLimit: 50000,
        isActive: true,
        createdBy: 1,
        tenantId: 'default',
        tags: JSON.stringify(['harvest', 'seasonal', 'discount']),
        metadata: JSON.stringify({ version: '1.0', priority: 'high' })
      },
      {
        id: 'campaign_new_user_welcome',
        name: 'New User Welcome Campaign',
        description: 'Welcome campaign for new user onboarding',
        type: 'acquisition',
        status: 'active',
        trigger: 'event_based',
        channels: JSON.stringify(['SMS', 'WhatsApp', 'Voice']),
        targetingType: 'behavioral',
        targetCriteria: JSON.stringify({ event: 'user_registered', timeframe: '1 day' }),
        smsTemplate: '🎉 Welcome to Empawa! Use code WELCOME5 for 5 GHS credit on your first order.',
        whatsappTemplate: '🎉 Welcome to Empawa! Start with 5 GHS credit using code: WELCOME5',
        voiceTemplate: 'Welcome to Empawa! You have received 5 Ghana Cedis credit for your first order.',
        codePrefix: 'WEL',
        codeLength: 8,
        codePattern: 'ALPHANUMERIC',
        incentiveType: 'credit',
        incentiveValue: '5.00',
        incentiveDescription: '5 GHS welcome credit',
        maxRedemptions: 1,
        startDate: new Date('2025-01-01'),
        expiryDays: 7,
        timezone: 'Africa/Accra',
        dailyLimit: 500,
        isActive: true,
        createdBy: 1,
        tenantId: 'default',
        tags: JSON.stringify(['welcome', 'onboarding', 'credit']),
        metadata: JSON.stringify({ version: '1.0', trigger: 'user_registration' })
      }
    ];

    demoCampaigns.forEach(campaign => {
      const fullCampaign = {
        ...campaign,
        createdAt: new Date(),
        updatedAt: new Date()
      } as SelectReferenceCampaign;
      
      this.campaigns.set(campaign.id, fullCampaign);
    });

    console.log(`✅ Initialized ${demoCampaigns.length} demo campaigns`);
  }
}

// Initialize demo data
CampaignStorageExtensions.initializeDemoData();