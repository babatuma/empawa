/**
 * Campaign Orchestration Service
 * 
 * Handles cross-channel campaign execution and coordination across
 * SMS, WhatsApp, Voice, and USSD channels with real-time delivery
 * orchestration, performance monitoring, and automated optimization.
 * 
 * Features:
 * - Cross-channel campaign planning and execution
 * - Real-time delivery orchestration with provider failover
 * - Campaign performance monitoring and optimization
 * - Automated A/B testing and winner selection
 * - DND compliance checking before message delivery
 * - Cost optimization and budget management
 * - Ghana-specific timing and cultural considerations
 */

import { IStorage } from '../storage.js';
import {
  SelectMessagingCampaign,
  InsertMessagingCampaign,
  SelectMessageTemplate,
  SelectMessagingProvider,
  SelectMessageDeliveryLog,
  InsertMessageDeliveryLog,
  SelectDndList,
  MessageChannel,
  MessageLanguage,
  CampaignStatus,
  CampaignType,
  DeliveryStatus
} from '@shared/schema.js';
import { MultiChannelTemplateService } from './multiChannelTemplateService.js';

export interface CampaignExecution {
  campaignId: string;
  status: 'pending' | 'running' | 'paused' | 'completed' | 'failed';
  totalRecipients: number;
  sentCount: number;
  deliveredCount: number;
  failedCount: number;
  startedAt?: Date;
  completedAt?: Date;
  estimatedCompletion?: Date;
  currentBatch: number;
  totalBatches: number;
}

export interface CampaignRecipient {
  phoneNumber: string;
  preferredChannel?: MessageChannel;
  preferredLanguage?: MessageLanguage;
  variables?: Record<string, any>;
  metadata?: Record<string, any>;
}

export interface ChannelStrategy {
  primary: MessageChannel;
  fallback: MessageChannel[];
  conditions: {
    timeRange?: { start: string; end: string };
    costThreshold?: number;
    deliveryRateThreshold?: number;
  };
}

export interface CampaignScheduling {
  startAt: Date;
  endAt?: Date;
  timezone: string;
  batchSize: number;
  intervalMinutes: number;
  respectQuietHours: boolean;
  quietHours?: { start: string; end: string };
  workingDaysOnly?: boolean;
}

export interface DeliveryOptions {
  maxRetries: number;
  retryIntervalMinutes: number;
  failoverEnabled: boolean;
  costOptimization: boolean;
  dndCompliance: boolean;
  deliveryWindow?: { start: string; end: string };
}

export interface CampaignPerformance {
  deliveryRate: number;
  engagementRate: number;
  costPerMessage: number;
  avgDeliveryTime: number;
  channelBreakdown: Record<MessageChannel, {
    sent: number;
    delivered: number;
    failed: number;
    cost: number;
  }>;
  abTestResults?: {
    variantA: { conversions: number; sample: number };
    variantB: { conversions: number; sample: number };
    winner?: 'A' | 'B';
    confidence: number;
  };
}

export class CampaignOrchestrationService {
  private storage: IStorage;
  private templateService: MultiChannelTemplateService;
  private activeCampaigns: Map<string, CampaignExecution> = new Map();
  private deliveryQueues: Map<MessageChannel, Array<{
    campaignId: string;
    recipient: CampaignRecipient;
    templateId: string;
    scheduledAt: Date;
    priority: number;
  }>> = new Map();

  // Ghana-specific quiet hours and working time configurations
  private ghanaCulturalSettings = {
    quietHours: { start: '22:00', end: '06:00' },
    workingHours: { start: '08:00', end: '18:00' },
    timezone: 'Africa/Accra',
    preferredChannels: {
      urban: ['whatsapp', 'sms', 'voice', 'ussd'],
      rural: ['voice', 'sms', 'ussd', 'whatsapp']
    } as Record<string, MessageChannel[]>,
    languagePreferences: {
      'Greater Accra': ['en', 'ga', 'tw'],
      'Ashanti': ['tw', 'en'],
      'Northern': ['ha', 'en'],
      'Western': ['en', 'tw']
    } as Record<string, MessageLanguage[]>
  };

  constructor(storage: IStorage, templateService: MultiChannelTemplateService) {
    this.storage = storage;
    this.templateService = templateService;
    this.initializeDeliveryQueues();
    this.startCampaignProcessor();
  }

  /**
   * Initialize delivery queues for each channel
   */
  private initializeDeliveryQueues(): void {
    const channels: MessageChannel[] = ['sms', 'whatsapp', 'voice', 'ussd'];
    channels.forEach(channel => {
      this.deliveryQueues.set(channel, []);
    });
  }

  /**
   * Create and schedule a new campaign with cross-channel strategy
   */
  async createCampaign(
    campaignData: Omit<InsertMessagingCampaign, 'id' | 'createdAt' | 'updatedAt'>,
    recipients: CampaignRecipient[],
    channelStrategy: ChannelStrategy,
    scheduling: CampaignScheduling,
    deliveryOptions: DeliveryOptions
  ): Promise<{ campaign: SelectMessagingCampaign; execution: CampaignExecution }> {
    console.log(`🚀 Creating cross-channel campaign: ${campaignData.name}`);

    // Validate campaign configuration
    await this.validateCampaignConfiguration(campaignData, recipients, channelStrategy);

    // Create campaign in storage
    const campaign = await this.storage.createMessagingCampaign({
      ...campaignData,
      status: 'scheduled' as CampaignStatus,
      scheduledAt: scheduling.startAt,
      metadata: {
        ...campaignData.metadata,
        channelStrategy,
        scheduling,
        deliveryOptions,
        totalRecipients: recipients.length,
        culturalSettings: this.ghanaCulturalSettings,
        created: new Date().toISOString()
      }
    });

    // Initialize campaign execution tracking
    const execution: CampaignExecution = {
      campaignId: campaign.id,
      status: 'pending',
      totalRecipients: recipients.length,
      sentCount: 0,
      deliveredCount: 0,
      failedCount: 0,
      currentBatch: 0,
      totalBatches: Math.ceil(recipients.length / scheduling.batchSize),
      estimatedCompletion: this.calculateEstimatedCompletion(recipients.length, scheduling)
    };

    this.activeCampaigns.set(campaign.id, execution);

    // Schedule campaign for execution
    await this.scheduleCampaignExecution(campaign, recipients, channelStrategy, scheduling, deliveryOptions);

    console.log(`📅 Campaign scheduled: ${campaign.name} (${recipients.length} recipients, ${execution.totalBatches} batches)`);

    return { campaign, execution };
  }

  /**
   * Execute a campaign across multiple channels
   */
  async executeCampaign(campaignId: string): Promise<CampaignExecution> {
    const execution = this.activeCampaigns.get(campaignId);
    if (!execution) {
      throw new Error(`Campaign execution not found: ${campaignId}`);
    }

    const campaign = await this.storage.getMessagingCampaign(campaignId);
    if (!campaign) {
      throw new Error(`Campaign not found: ${campaignId}`);
    }

    console.log(`▶️ Starting campaign execution: ${campaign.name}`);

    execution.status = 'running';
    execution.startedAt = new Date();

    // Update campaign status
    await this.storage.updateMessagingCampaign(campaignId, { 
      status: 'active' as CampaignStatus,
      actualStartAt: execution.startedAt
    });

    // Process campaign batches
    await this.processCampaignBatches(campaign, execution);

    return execution;
  }

  /**
   * Pause a running campaign
   */
  async pauseCampaign(campaignId: string): Promise<CampaignExecution> {
    const execution = this.activeCampaigns.get(campaignId);
    if (!execution) {
      throw new Error(`Campaign execution not found: ${campaignId}`);
    }

    console.log(`⏸️ Pausing campaign: ${campaignId}`);

    execution.status = 'paused';
    await this.storage.pauseMessagingCampaign(campaignId);

    return execution;
  }

  /**
   * Resume a paused campaign
   */
  async resumeCampaign(campaignId: string): Promise<CampaignExecution> {
    const execution = this.activeCampaigns.get(campaignId);
    if (!execution) {
      throw new Error(`Campaign execution not found: ${campaignId}`);
    }

    console.log(`▶️ Resuming campaign: ${campaignId}`);

    execution.status = 'running';
    await this.storage.resumeMessagingCampaign(campaignId);

    // Continue processing from where it left off
    const campaign = await this.storage.getMessagingCampaign(campaignId);
    if (campaign) {
      await this.processCampaignBatches(campaign, execution);
    }

    return execution;
  }

  /**
   * Get real-time campaign performance metrics
   */
  async getCampaignPerformance(campaignId: string): Promise<CampaignPerformance> {
    const deliveryStats = await this.storage.getDeliveryStatsByCampaign(campaignId);
    const execution = this.activeCampaigns.get(campaignId);

    if (!execution) {
      throw new Error(`Campaign execution not found: ${campaignId}`);
    }

    // Calculate performance metrics
    const deliveryRate = execution.totalRecipients > 0 ? 
      (execution.deliveredCount / execution.totalRecipients) * 100 : 0;

    const engagementRate = await this.calculateEngagementRate(campaignId);
    const costPerMessage = await this.calculateCostPerMessage(campaignId);
    const avgDeliveryTime = deliveryStats.avgDeliveryTime || 0;

    // Get channel breakdown
    const channelBreakdown = await this.getChannelBreakdown(campaignId);

    // Check for A/B test results
    const abTestResults = await this.getABTestResults(campaignId);

    return {
      deliveryRate,
      engagementRate,
      costPerMessage,
      avgDeliveryTime,
      channelBreakdown,
      abTestResults
    };
  }

  /**
   * Optimize campaign performance in real-time
   */
  async optimizeCampaign(campaignId: string): Promise<{
    optimizations: string[];
    newChannelStrategy?: ChannelStrategy;
    estimatedImprovement: number;
  }> {
    const performance = await this.getCampaignPerformance(campaignId);
    const campaign = await this.storage.getMessagingCampaign(campaignId);
    
    if (!campaign) {
      throw new Error(`Campaign not found: ${campaignId}`);
    }

    const optimizations: string[] = [];
    let estimatedImprovement = 0;

    // Analyze channel performance and suggest optimizations
    const channelPerformance = Object.entries(performance.channelBreakdown)
      .map(([channel, metrics]) => ({
        channel: channel as MessageChannel,
        deliveryRate: metrics.delivered / (metrics.sent || 1),
        costEfficiency: metrics.delivered / (metrics.cost || 1),
        volume: metrics.sent
      }))
      .sort((a, b) => b.deliveryRate - a.deliveryRate);

    // Optimize channel strategy based on performance
    let newChannelStrategy: ChannelStrategy | undefined;

    if (channelPerformance.length > 1) {
      const bestChannel = channelPerformance[0];
      const worstChannel = channelPerformance[channelPerformance.length - 1];

      if (bestChannel.deliveryRate > worstChannel.deliveryRate + 0.2) {
        // Significant performance difference
        newChannelStrategy = {
          primary: bestChannel.channel,
          fallback: channelPerformance.slice(1, 3).map(cp => cp.channel),
          conditions: {
            deliveryRateThreshold: bestChannel.deliveryRate * 0.8,
            costThreshold: bestChannel.costEfficiency * 1.2
          }
        };

        optimizations.push(`Switch primary channel to ${bestChannel.channel} (${(bestChannel.deliveryRate * 100).toFixed(1)}% delivery rate)`);
        estimatedImprovement += 15;
      }
    }

    // Time-based optimizations
    const currentHour = new Date().getHours();
    const isQuietHour = this.isQuietHour(currentHour);
    
    if (isQuietHour && performance.deliveryRate < 80) {
      optimizations.push('Delay delivery until after quiet hours for better engagement');
      estimatedImprovement += 10;
    }

    // Cost optimizations
    if (performance.costPerMessage > 0.05) { // Above optimal cost threshold
      optimizations.push('Switch to more cost-effective channels during low-priority periods');
      estimatedImprovement += 8;
    }

    // A/B test optimizations
    if (performance.abTestResults && performance.abTestResults.confidence > 0.95) {
      const winner = performance.abTestResults.winner;
      if (winner) {
        optimizations.push(`Apply winning variant ${winner} to remaining recipients`);
        estimatedImprovement += 12;
      }
    }

    // Apply optimizations if significant improvement expected
    if (estimatedImprovement > 10 && newChannelStrategy) {
      await this.applyChannelOptimization(campaignId, newChannelStrategy);
    }

    console.log(`🎯 Campaign optimization analysis: ${optimizations.length} optimizations found (${estimatedImprovement}% estimated improvement)`);

    return {
      optimizations,
      newChannelStrategy,
      estimatedImprovement
    };
  }

  /**
   * Process campaign in batches with cross-channel coordination
   */
  private async processCampaignBatches(
    campaign: SelectMessagingCampaign,
    execution: CampaignExecution
  ): Promise<void> {
    const metadata = campaign.metadata as any;
    const recipients = metadata.recipients as CampaignRecipient[];
    const scheduling = metadata.scheduling as CampaignScheduling;
    const channelStrategy = metadata.channelStrategy as ChannelStrategy;
    const deliveryOptions = metadata.deliveryOptions as DeliveryOptions;

    while (execution.currentBatch < execution.totalBatches && execution.status === 'running') {
      const batchStart = execution.currentBatch * scheduling.batchSize;
      const batchEnd = Math.min(batchStart + scheduling.batchSize, recipients.length);
      const batchRecipients = recipients.slice(batchStart, batchEnd);

      console.log(`📦 Processing batch ${execution.currentBatch + 1}/${execution.totalBatches} (${batchRecipients.length} recipients)`);

      // Process batch with channel optimization
      await this.processBatch(campaign, batchRecipients, channelStrategy, deliveryOptions);

      execution.currentBatch++;
      execution.sentCount += batchRecipients.length;

      // Wait for batch interval before processing next batch
      if (execution.currentBatch < execution.totalBatches) {
        await this.delay(scheduling.intervalMinutes * 60 * 1000);
      }

      // Check if we should pause for quiet hours
      if (scheduling.respectQuietHours && this.isQuietHour(new Date().getHours())) {
        console.log(`🌙 Entering quiet hours, pausing campaign until morning`);
        execution.status = 'paused';
        await this.scheduleResumptionAfterQuietHours(campaign.id);
        break;
      }
    }

    // Mark campaign as completed if all batches processed
    if (execution.currentBatch >= execution.totalBatches) {
      execution.status = 'completed';
      execution.completedAt = new Date();
      
      await this.storage.updateMessagingCampaign(campaign.id, {
        status: 'completed' as CampaignStatus,
        actualEndAt: execution.completedAt
      });

      console.log(`✅ Campaign completed: ${campaign.name}`);
    }
  }

  /**
   * Process a single batch with cross-channel coordination
   */
  private async processBatch(
    campaign: SelectMessagingCampaign,
    recipients: CampaignRecipient[],
    channelStrategy: ChannelStrategy,
    deliveryOptions: DeliveryOptions
  ): Promise<void> {
    const deliveryPromises = recipients.map(async (recipient) => {
      try {
        // Check DND compliance before sending
        if (deliveryOptions.dndCompliance) {
          const dndStatus = await this.storage.checkDndStatus(recipient.phoneNumber, channelStrategy.primary);
          if (dndStatus.isDnd && campaign.type !== 'emergency') {
            console.log(`🚫 Skipping DND recipient: ${recipient.phoneNumber}`);
            return;
          }
        }

        // Determine optimal channel for recipient
        const optimalChannel = await this.determineOptimalChannel(recipient, channelStrategy);

        // Get and process template
        const template = await this.storage.getMessageTemplate(campaign.templateId);
        if (!template) {
          throw new Error(`Template not found: ${campaign.templateId}`);
        }

        // Process template with recipient variables
        const processedTemplate = await this.templateService.processTemplate(
          campaign.templateId,
          recipient.variables || {},
          optimalChannel
        );

        // Send message via optimal channel
        await this.sendMessage(
          campaign.id,
          recipient,
          template,
          processedTemplate.processedContent,
          optimalChannel,
          deliveryOptions
        );

      } catch (error) {
        console.error(`Failed to process recipient ${recipient.phoneNumber}:`, error);
        // Log delivery failure
        await this.logDeliveryFailure(campaign.id, recipient, error as Error);
      }
    });

    // Wait for all deliveries in batch to complete
    await Promise.allSettled(deliveryPromises);
  }

  /**
   * Determine optimal channel for recipient based on strategy and preferences
   */
  private async determineOptimalChannel(
    recipient: CampaignRecipient,
    channelStrategy: ChannelStrategy
  ): Promise<MessageChannel> {
    // Start with recipient preference if available
    if (recipient.preferredChannel) {
      const isChannelAvailable = await this.isChannelAvailable(recipient.preferredChannel);
      if (isChannelAvailable) {
        return recipient.preferredChannel;
      }
    }

    // Check primary channel availability and performance
    const isPrimaryAvailable = await this.isChannelAvailable(channelStrategy.primary);
    if (isPrimaryAvailable) {
      const primaryPerformance = await this.getChannelPerformance(channelStrategy.primary);
      
      // Use primary if it meets thresholds
      if (primaryPerformance.deliveryRate >= (channelStrategy.conditions.deliveryRateThreshold || 0.8)) {
        return channelStrategy.primary;
      }
    }

    // Try fallback channels in order
    for (const fallbackChannel of channelStrategy.fallback) {
      const isAvailable = await this.isChannelAvailable(fallbackChannel);
      if (isAvailable) {
        return fallbackChannel;
      }
    }

    // Default to primary channel if all else fails
    return channelStrategy.primary;
  }

  /**
   * Send message via specified channel with provider failover
   */
  private async sendMessage(
    campaignId: string,
    recipient: CampaignRecipient,
    template: SelectMessageTemplate,
    content: string,
    channel: MessageChannel,
    deliveryOptions: DeliveryOptions
  ): Promise<void> {
    const messageId = `${campaignId}-${recipient.phoneNumber}-${Date.now()}`;

    // Get available providers for channel
    const providers = await this.storage.getActiveProvidersByType(channel, 'GH');
    if (providers.length === 0) {
      throw new Error(`No providers available for channel: ${channel}`);
    }

    let lastError: Error | null = null;
    let attempts = 0;

    // Try providers with failover logic
    for (const provider of providers) {
      try {
        attempts++;
        
        // Log delivery attempt
        const deliveryLog = await this.storage.createMessageDeliveryLog({
          id: `${messageId}-${attempts}`,
          campaignId,
          templateId: template.id,
          providerId: provider.id,
          recipientPhone: recipient.phoneNumber,
          channel,
          content,
          status: 'pending' as DeliveryStatus,
          sentAt: new Date(),
          tenantId: template.tenantId,
          metadata: {
            attempt: attempts,
            recipientData: recipient,
            providerName: provider.name
          }
        });

        // Simulate message sending (in production, integrate with actual providers)
        const success = await this.simulateMessageDelivery(provider, recipient.phoneNumber, content, channel);

        if (success) {
          // Update delivery log as delivered
          await this.storage.updateMessageDeliveryStatus(
            deliveryLog.id,
            'delivered' as DeliveryStatus,
            new Date()
          );

          console.log(`📨 Message delivered via ${channel} (${provider.name}): ${recipient.phoneNumber}`);
          return;
        } else {
          throw new Error(`Provider ${provider.name} delivery failed`);
        }

      } catch (error) {
        lastError = error as Error;
        console.warn(`⚠️ Provider ${provider.name} failed for ${recipient.phoneNumber}: ${lastError.message}`);

        // Log delivery failure
        await this.storage.updateMessageDeliveryStatus(
          `${messageId}-${attempts}`,
          'failed' as DeliveryStatus,
          undefined,
          lastError.message,
          JSON.stringify({ error: lastError.message, provider: provider.name })
        );

        // Continue to next provider if failover enabled
        if (!deliveryOptions.failoverEnabled) {
          break;
        }
      }
    }

    // All providers failed
    throw new Error(`All providers failed for ${channel}. Last error: ${lastError?.message}`);
  }

  /**
   * Simulate message delivery (replace with actual provider integration)
   */
  private async simulateMessageDelivery(
    provider: SelectMessagingProvider,
    phoneNumber: string,
    content: string,
    channel: MessageChannel
  ): Promise<boolean> {
    // Simulate delivery with provider-specific success rates
    const baseSuccessRate = 0.95;
    const providerReliability = (provider.metadata as any)?.reliability || 1.0;
    const successRate = baseSuccessRate * providerReliability;

    // Add random delay for realistic simulation
    await this.delay(Math.random() * 1000 + 500);

    return Math.random() < successRate;
  }

  /**
   * Check if channel is currently available
   */
  private async isChannelAvailable(channel: MessageChannel): Promise<boolean> {
    const providers = await this.storage.getActiveProvidersByType(channel, 'GH');
    return providers.length > 0;
  }

  /**
   * Get channel performance metrics
   */
  private async getChannelPerformance(channel: MessageChannel): Promise<{
    deliveryRate: number;
    costPerMessage: number;
    avgDeliveryTime: number;
  }> {
    // Mock performance data - in production, calculate from actual delivery logs
    const mockPerformance = {
      sms: { deliveryRate: 0.98, costPerMessage: 0.02, avgDeliveryTime: 5 },
      whatsapp: { deliveryRate: 0.95, costPerMessage: 0.03, avgDeliveryTime: 3 },
      voice: { deliveryRate: 0.85, costPerMessage: 0.10, avgDeliveryTime: 15 },
      ussd: { deliveryRate: 0.92, costPerMessage: 0.01, avgDeliveryTime: 2 }
    };

    return mockPerformance[channel];
  }

  /**
   * Calculate engagement rate for campaign
   */
  private async calculateEngagementRate(campaignId: string): Promise<number> {
    // Mock engagement calculation - in production, track actual user interactions
    return Math.random() * 0.3 + 0.1; // 10-40% engagement rate
  }

  /**
   * Calculate cost per message for campaign
   */
  private async calculateCostPerMessage(campaignId: string): Promise<number> {
    const deliveryLogs = await this.storage.getMessageDeliveryLogs({ campaignId }, 1000, 0);
    const totalCost = deliveryLogs.logs.reduce((sum, log) => {
      const cost = (log.metadata as any)?.cost || 0.02;
      return sum + cost;
    }, 0);

    return deliveryLogs.logs.length > 0 ? totalCost / deliveryLogs.logs.length : 0;
  }

  /**
   * Get channel breakdown for campaign
   */
  private async getChannelBreakdown(campaignId: string): Promise<Record<MessageChannel, {
    sent: number;
    delivered: number;
    failed: number;
    cost: number;
  }>> {
    const deliveryLogs = await this.storage.getMessageDeliveryLogs({ campaignId }, 10000, 0);
    const breakdown: Record<string, { sent: number; delivered: number; failed: number; cost: number }> = {};

    deliveryLogs.logs.forEach(log => {
      if (!breakdown[log.channel]) {
        breakdown[log.channel] = { sent: 0, delivered: 0, failed: 0, cost: 0 };
      }

      breakdown[log.channel].sent++;
      if (log.status === 'delivered') {
        breakdown[log.channel].delivered++;
      } else if (log.status === 'failed') {
        breakdown[log.channel].failed++;
      }
      breakdown[log.channel].cost += (log.metadata as any)?.cost || 0.02;
    });

    return breakdown as Record<MessageChannel, any>;
  }

  /**
   * Get A/B test results for campaign
   */
  private async getABTestResults(campaignId: string): Promise<{
    variantA: { conversions: number; sample: number };
    variantB: { conversions: number; sample: number };
    winner?: 'A' | 'B';
    confidence: number;
  } | undefined> {
    // Mock A/B test results - in production, track actual conversions
    const hasABTest = Math.random() > 0.7; // 30% of campaigns have A/B tests
    if (!hasABTest) return undefined;

    const variantA = { conversions: Math.floor(Math.random() * 100), sample: Math.floor(Math.random() * 500) + 200 };
    const variantB = { conversions: Math.floor(Math.random() * 100), sample: Math.floor(Math.random() * 500) + 200 };

    const rateA = variantA.conversions / variantA.sample;
    const rateB = variantB.conversions / variantB.sample;
    const confidence = Math.abs(rateA - rateB) > 0.05 ? 0.95 : 0.75;

    return {
      variantA,
      variantB,
      winner: rateA > rateB ? 'A' : 'B',
      confidence
    };
  }

  /**
   * Validate campaign configuration before creation
   */
  private async validateCampaignConfiguration(
    campaignData: Omit<InsertMessagingCampaign, 'id' | 'createdAt' | 'updatedAt'>,
    recipients: CampaignRecipient[],
    channelStrategy: ChannelStrategy
  ): Promise<void> {
    if (recipients.length === 0) {
      throw new Error('Campaign must have at least one recipient');
    }

    if (!campaignData.templateId) {
      throw new Error('Campaign must have a template');
    }

    // Validate template exists
    const template = await this.storage.getMessageTemplate(campaignData.templateId);
    if (!template) {
      throw new Error(`Template not found: ${campaignData.templateId}`);
    }

    // Validate channel strategy
    const availableChannels = await this.getAvailableChannels();
    if (!availableChannels.includes(channelStrategy.primary)) {
      throw new Error(`Primary channel not available: ${channelStrategy.primary}`);
    }

    // Validate budget if specified
    if (campaignData.budget && campaignData.budget < recipients.length * 0.01) {
      throw new Error('Budget too low for campaign recipient count');
    }
  }

  /**
   * Get available channels
   */
  private async getAvailableChannels(): Promise<MessageChannel[]> {
    const channels: MessageChannel[] = ['sms', 'whatsapp', 'voice', 'ussd'];
    const available: MessageChannel[] = [];

    for (const channel of channels) {
      const providers = await this.storage.getActiveProvidersByType(channel, 'GH');
      if (providers.length > 0) {
        available.push(channel);
      }
    }

    return available;
  }

  /**
   * Schedule campaign execution
   */
  private async scheduleCampaignExecution(
    campaign: SelectMessagingCampaign,
    recipients: CampaignRecipient[],
    channelStrategy: ChannelStrategy,
    scheduling: CampaignScheduling,
    deliveryOptions: DeliveryOptions
  ): Promise<void> {
    // Store recipients and configuration in campaign metadata
    await this.storage.updateMessagingCampaign(campaign.id, {
      metadata: {
        ...campaign.metadata,
        recipients,
        channelStrategy,
        scheduling,
        deliveryOptions
      }
    });

    // Schedule execution if start time is in the future
    const now = new Date();
    const startTime = new Date(scheduling.startAt);

    if (startTime > now) {
      const delay = startTime.getTime() - now.getTime();
      setTimeout(() => {
        this.executeCampaign(campaign.id).catch(error => {
          console.error(`Failed to execute scheduled campaign ${campaign.id}:`, error);
        });
      }, delay);

      console.log(`⏰ Campaign scheduled for execution at ${startTime.toISOString()}`);
    } else {
      // Execute immediately
      setTimeout(() => {
        this.executeCampaign(campaign.id).catch(error => {
          console.error(`Failed to execute immediate campaign ${campaign.id}:`, error);
        });
      }, 1000);
    }
  }

  /**
   * Apply channel optimization to running campaign
   */
  private async applyChannelOptimization(
    campaignId: string,
    newChannelStrategy: ChannelStrategy
  ): Promise<void> {
    const campaign = await this.storage.getMessagingCampaign(campaignId);
    if (!campaign) return;

    // Update campaign with new channel strategy
    await this.storage.updateMessagingCampaign(campaignId, {
      metadata: {
        ...campaign.metadata,
        channelStrategy: newChannelStrategy,
        optimizedAt: new Date().toISOString()
      }
    });

    console.log(`🎯 Applied channel optimization to campaign ${campaignId}: primary=${newChannelStrategy.primary}`);
  }

  /**
   * Log delivery failure
   */
  private async logDeliveryFailure(
    campaignId: string,
    recipient: CampaignRecipient,
    error: Error
  ): Promise<void> {
    await this.storage.createMessageDeliveryLog({
      id: `${campaignId}-${recipient.phoneNumber}-${Date.now()}-failed`,
      campaignId,
      templateId: '',
      providerId: 'system',
      recipientPhone: recipient.phoneNumber,
      channel: 'sms', // Default channel for logging
      content: '',
      status: 'failed' as DeliveryStatus,
      sentAt: new Date(),
      failureReason: error.message,
      tenantId: 'system',
      errorDetails: JSON.stringify({
        error: error.message,
        stack: error.stack,
        recipient
      }),
      metadata: {
        processingError: true,
        errorType: 'campaign_processing'
      }
    });
  }

  /**
   * Check if current time is within quiet hours
   */
  private isQuietHour(hour: number): boolean {
    const quietStart = parseInt(this.ghanaCulturalSettings.quietHours.start.split(':')[0]);
    const quietEnd = parseInt(this.ghanaCulturalSettings.quietHours.end.split(':')[0]);

    return hour >= quietStart || hour < quietEnd;
  }

  /**
   * Schedule campaign resumption after quiet hours
   */
  private async scheduleResumptionAfterQuietHours(campaignId: string): Promise<void> {
    const quietEnd = parseInt(this.ghanaCulturalSettings.quietHours.end.split(':')[0]);
    const now = new Date();
    const resumeTime = new Date();
    resumeTime.setHours(quietEnd, 0, 0, 0);

    // If quiet end time is earlier today, schedule for tomorrow
    if (resumeTime <= now) {
      resumeTime.setDate(resumeTime.getDate() + 1);
    }

    const delay = resumeTime.getTime() - now.getTime();
    setTimeout(() => {
      this.resumeCampaign(campaignId).catch(error => {
        console.error(`Failed to resume campaign after quiet hours ${campaignId}:`, error);
      });
    }, delay);

    console.log(`🌅 Campaign ${campaignId} will resume at ${resumeTime.toISOString()}`);
  }

  /**
   * Calculate estimated completion time
   */
  private calculateEstimatedCompletion(recipientCount: number, scheduling: CampaignScheduling): Date {
    const totalBatches = Math.ceil(recipientCount / scheduling.batchSize);
    const totalMinutes = totalBatches * scheduling.intervalMinutes;
    
    const completion = new Date(scheduling.startAt);
    completion.setMinutes(completion.getMinutes() + totalMinutes);
    
    return completion;
  }

  /**
   * Start campaign processor for background execution
   */
  private startCampaignProcessor(): void {
    setInterval(() => {
      this.processPendingCampaigns().catch(error => {
        console.error('Error processing pending campaigns:', error);
      });
    }, 60000); // Check every minute

    console.log('📊 Campaign processor started');
  }

  /**
   * Process pending campaigns
   */
  private async processPendingCampaigns(): Promise<void> {
    const activeCampaigns = await this.storage.getActiveCampaignsByTenant('system');
    
    for (const campaign of activeCampaigns) {
      const execution = this.activeCampaigns.get(campaign.id);
      if (!execution && campaign.status === 'scheduled') {
        const now = new Date();
        const scheduledTime = campaign.scheduledAt ? new Date(campaign.scheduledAt) : new Date();
        
        if (scheduledTime <= now) {
          console.log(`🚀 Auto-executing scheduled campaign: ${campaign.name}`);
          await this.executeCampaign(campaign.id);
        }
      }
    }
  }

  /**
   * Utility function for delays
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Get campaign execution status
   */
  getCampaignExecution(campaignId: string): CampaignExecution | undefined {
    return this.activeCampaigns.get(campaignId);
  }

  /**
   * Get all active campaign executions
   */
  getAllActiveCampaigns(): CampaignExecution[] {
    return Array.from(this.activeCampaigns.values());
  }
}

// Export factory function
export const createCampaignOrchestrationService = (
  storage: IStorage,
  templateService: MultiChannelTemplateService
): CampaignOrchestrationService => {
  return new CampaignOrchestrationService(storage, templateService);
};

// Export types
export type {
  CampaignExecution,
  CampaignRecipient,
  ChannelStrategy,
  CampaignScheduling,
  DeliveryOptions,
  CampaignPerformance
};