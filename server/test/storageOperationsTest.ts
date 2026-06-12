/**
 * Storage Operations Production Readiness Test
 * 
 * Comprehensive test suite to verify all Multi-Channel Operations Center
 * storage methods work correctly and handle edge cases properly.
 * 
 * Tests:
 * - Message Templates CRUD operations
 * - Messaging Campaigns lifecycle
 * - Messaging Providers management
 * - DND List compliance checks
 * - Message Delivery Logs tracking
 * - Channel Performance Metrics
 * - Error handling and edge cases
 */

import { MemStorage } from '../storage';
import { 
  InsertMessageTemplate, 
  InsertMessagingCampaign, 
  InsertMessagingProvider,
  InsertDndList,
  InsertMessageDeliveryLog,
  InsertChannelPerformanceMetric
} from '@shared/schema';

export class StorageOperationsTest {
  private storage: MemStorage;
  private testResults: { [key: string]: { success: boolean; error?: string } } = {};

  constructor() {
    this.storage = new MemStorage();
  }

  /**
   * Run all storage operation tests
   */
  async runAllTests(): Promise<{ 
    totalTests: number; 
    passed: number; 
    failed: number; 
    results: typeof this.testResults 
  }> {
    console.log('🧪 Starting Multi-Channel Operations Center Storage Tests...');
    
    // Test Message Templates
    await this.testMessageTemplates();
    
    // Test Messaging Campaigns
    await this.testMessagingCampaigns();
    
    // Test Messaging Providers
    await this.testMessagingProviders();
    
    // Test DND Operations
    await this.testDndOperations();
    
    // Test Message Delivery Logs
    await this.testMessageDeliveryLogs();
    
    // Test Channel Performance Metrics
    await this.testChannelPerformanceMetrics();
    
    // Test Edge Cases
    await this.testEdgeCases();

    const totalTests = Object.keys(this.testResults).length;
    const passed = Object.values(this.testResults).filter(r => r.success).length;
    const failed = totalTests - passed;

    console.log(`\n📊 Test Results: ${passed}/${totalTests} passed, ${failed} failed`);
    
    return { totalTests, passed, failed, results: this.testResults };
  }

  /**
   * Test Message Templates operations
   */
  private async testMessageTemplates(): Promise<void> {
    try {
      // Test Create
      const templateData: InsertMessageTemplate = {
        name: 'Test Welcome Template',
        content: 'Welcome to Empawa! Your Ghana social commerce journey begins here.',
        type: 'transactional',
        channel: 'sms',
        language: 'en',
        status: 'draft',
        tenantId: 'test-tenant',
        variables: ['{{name}}', '{{order_id}}'],
        metadata: { category: 'onboarding' }
      };

      const created = await this.storage.createMessageTemplate(templateData);
      this.testResults['template_create'] = { 
        success: !!created && created.name === templateData.name 
      };

      // Test Read
      const retrieved = await this.storage.getMessageTemplate(created.id);
      this.testResults['template_read'] = { 
        success: !!retrieved && retrieved.id === created.id 
      };

      // Test Update
      const updated = await this.storage.updateMessageTemplate(created.id, { 
        status: 'approved',
        approvedBy: 1 
      });
      this.testResults['template_update'] = { 
        success: !!updated && updated.status === 'approved' 
      };

      // Test List with Filters
      const { templates } = await this.storage.getMessageTemplates({ 
        channel: 'sms', 
        status: 'approved' 
      });
      this.testResults['template_list_filter'] = { 
        success: templates.length > 0 && templates.every(t => t.channel === 'sms') 
      };

      // Test Approve
      const approved = await this.storage.approveMessageTemplate(created.id, 1);
      this.testResults['template_approve'] = { 
        success: !!approved && approved.approvedBy === 1 
      };

      // Test Delete
      const deleted = await this.storage.deleteMessageTemplate(created.id);
      this.testResults['template_delete'] = { success: deleted };

    } catch (error) {
      this.testResults['template_operations'] = { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  /**
   * Test Messaging Campaigns operations
   */
  private async testMessagingCampaigns(): Promise<void> {
    try {
      // Test Create Campaign
      const campaignData: InsertMessagingCampaign = {
        name: 'Ghana Market Day Promotion',
        description: 'Promote local market activity during peak shopping hours',
        type: 'promotional',
        status: 'draft',
        tenantId: 'test-tenant',
        targetAudience: 'market_users',
        channels: ['sms', 'whatsapp'],
        scheduledAt: new Date(Date.now() + 3600000), // 1 hour from now
        estimatedCost: '150.00',
        metadata: {
          market_focus: 'Kumasi Central Market',
          language_preference: 'twi',
          timezone: 'Africa/Accra'
        }
      };

      const created = await this.storage.createMessagingCampaign(campaignData);
      this.testResults['campaign_create'] = { 
        success: !!created && created.name === campaignData.name 
      };

      // Test Campaign State Management
      const paused = await this.storage.pauseMessagingCampaign(created.id);
      this.testResults['campaign_pause'] = { 
        success: !!paused && paused.status === 'paused' 
      };

      const resumed = await this.storage.resumeMessagingCampaign(created.id);
      this.testResults['campaign_resume'] = { 
        success: !!resumed && resumed.status === 'active' 
      };

      // Test Performance Updates
      const withMetrics = await this.storage.updateCampaignPerformance(created.id, {
        totalSent: 100,
        totalDelivered: 95,
        totalFailed: 5,
        totalClicked: 12,
        totalReplies: 8,
        actualCost: 145.50
      });
      this.testResults['campaign_performance_update'] = { 
        success: !!withMetrics && withMetrics.totalSent === 100 
      };

      // Test List Active Campaigns
      const activeCampaigns = await this.storage.getActiveCampaignsByTenant('test-tenant');
      this.testResults['campaign_list_active'] = { 
        success: activeCampaigns.length > 0 
      };

    } catch (error) {
      this.testResults['campaign_operations'] = { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  /**
   * Test Messaging Providers operations
   */
  private async testMessagingProviders(): Promise<void> {
    try {
      // Test Create Provider
      const providerData: InsertMessagingProvider = {
        name: 'MTN Ghana SMS Test',
        type: 'sms',
        country: 'GH',
        status: 'active',
        priority: 1,
        tenantId: 'test-tenant',
        apiEndpoint: 'https://api.mtn.gh/test',
        credentials: { apiKey: 'test_key_123' },
        rateLimit: 1000,
        costPerMessage: '0.02',
        metadata: { 
          reliability: 0.98, 
          coverage: ['Greater Accra', 'Ashanti', 'Northern'],
          features: ['delivery_receipts', 'unicode_support']
        }
      };

      const created = await this.storage.createMessagingProvider(providerData);
      this.testResults['provider_create'] = { 
        success: !!created && created.name === providerData.name 
      };

      // Test Get Active Providers by Type
      const smsProviders = await this.storage.getActiveProvidersByType('sms', 'GH');
      this.testResults['provider_get_by_type'] = { 
        success: smsProviders.length > 0 && smsProviders[0].type === 'sms' 
      };

      // Test Performance Updates
      const updatedProvider = await this.storage.updateProviderPerformance(created.id, {
        deliveryRate: 98.5,
        avgResponseTime: 2.3,
        dailyVolume: 500,
        errorRate: 1.5
      });
      this.testResults['provider_performance_update'] = { 
        success: !!updatedProvider && (updatedProvider.metadata as any)?.performance?.deliveryRate === 98.5 
      };

    } catch (error) {
      this.testResults['provider_operations'] = { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  /**
   * Test DND operations and compliance
   */
  private async testDndOperations(): Promise<void> {
    try {
      // Test Add to DND List
      const dndEntry = await this.storage.processDndRequest(
        '+233241234567',
        ['sms', 'whatsapp'],
        'user_request',
        1
      );
      this.testResults['dnd_add'] = { 
        success: !!dndEntry && dndEntry.phoneNumber === '+233241234567' 
      };

      // Test DND Status Check - Should be on DND
      const dndStatus = await this.storage.checkDndStatus('+233241234567', 'sms');
      this.testResults['dnd_check_blocked'] = { 
        success: dndStatus.isDnd === true 
      };

      // Test DND Status Check - Should NOT be on DND
      const cleanStatus = await this.storage.checkDndStatus('+233241234999', 'sms');
      this.testResults['dnd_check_clean'] = { 
        success: cleanStatus.isDnd === false 
      };

      // Test Get Active DND by Phone
      const activeDnd = await this.storage.getActiveDndByPhone('+233241234567');
      this.testResults['dnd_get_active'] = { 
        success: !!activeDnd && activeDnd.phoneNumber === '+233241234567' 
      };

      // Test DND Violation Recording
      const violationRecorded = await this.storage.recordDndViolation(
        '+233241234567',
        'Attempted promotional SMS to DND number'
      );
      this.testResults['dnd_violation_record'] = { success: violationRecorded };

    } catch (error) {
      this.testResults['dnd_operations'] = { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  /**
   * Test Message Delivery Logs
   */
  private async testMessageDeliveryLogs(): Promise<void> {
    try {
      // Test Create Delivery Log
      const logData: InsertMessageDeliveryLog = {
        id: 'test_msg_001',
        campaignId: 'test_campaign_001',
        templateId: 'test_template_001',
        providerId: 'test_provider_001',
        recipientPhone: '+233241234567',
        channel: 'sms',
        content: 'Test message for delivery tracking',
        status: 'pending',
        sentAt: new Date(),
        tenantId: 'test-tenant',
        metadata: {
          messageType: 'promotional',
          senderId: 1
        }
      };

      const created = await this.storage.createMessageDeliveryLog(logData);
      this.testResults['delivery_log_create'] = { 
        success: !!created && created.id === logData.id 
      };

      // Test Update Delivery Status
      const updated = await this.storage.updateMessageDeliveryStatus(
        'test_msg_001',
        'delivered',
        new Date(),
        undefined,
        'Provider confirmed delivery'
      );
      this.testResults['delivery_status_update'] = { 
        success: !!updated && updated.status === 'delivered' 
      };

      // Test Get Delivery Stats by Campaign
      const stats = await this.storage.getDeliveryStatsByCampaign('test_campaign_001');
      this.testResults['delivery_stats'] = { 
        success: stats.totalSent >= 1 && stats.totalDelivered >= 1 
      };

    } catch (error) {
      this.testResults['delivery_log_operations'] = { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  /**
   * Test Channel Performance Metrics
   */
  private async testChannelPerformanceMetrics(): Promise<void> {
    try {
      // Test Create Metrics
      const metricData: InsertChannelPerformanceMetric = {
        channel: 'sms',
        tenantId: 'test-tenant',
        reportDate: new Date(),
        totalMessages: 1000,
        deliveredMessages: 950,
        failedMessages: 50,
        averageDeliveryTime: 2.5,
        deliveryRate: 95.0,
        costPerMessage: 0.02,
        totalCost: 20.0,
        peakHourVolume: 150,
        metadata: {
          topProvider: 'MTN Ghana',
          commonFailureReasons: ['invalid_number', 'network_timeout']
        }
      };

      const created = await this.storage.createChannelPerformanceMetric(metricData);
      this.testResults['metrics_create'] = { 
        success: !!created && created.channel === 'sms' 
      };

      // Test Get Metrics with Filters
      const { metrics } = await this.storage.getChannelPerformanceMetrics({
        channel: 'sms',
        tenantId: 'test-tenant'
      });
      this.testResults['metrics_filter'] = { 
        success: metrics.length > 0 && metrics.every(m => m.channel === 'sms') 
      };

    } catch (error) {
      this.testResults['metrics_operations'] = { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  /**
   * Test edge cases and error handling
   */
  private async testEdgeCases(): Promise<void> {
    try {
      // Test Non-existent ID Retrieval
      const nonExistent = await this.storage.getMessageTemplate('non_existent_id');
      this.testResults['edge_nonexistent_template'] = { 
        success: nonExistent === undefined 
      };

      // Test Update Non-existent Campaign
      const nonExistentUpdate = await this.storage.updateMessagingCampaign('fake_id', { name: 'Updated' });
      this.testResults['edge_nonexistent_campaign_update'] = { 
        success: nonExistentUpdate === undefined 
      };

      // Test DND Check with Invalid Phone
      const invalidDndCheck = await this.storage.checkDndStatus('invalid_phone', 'sms');
      this.testResults['edge_invalid_phone_dnd'] = { 
        success: invalidDndCheck.isDnd === false 
      };

      // Test Empty Filter Queries
      const emptyTemplates = await this.storage.getMessageTemplates({});
      this.testResults['edge_empty_filter'] = { 
        success: Array.isArray(emptyTemplates.templates) 
      };

      // Test Large Limit Query
      const largeLimit = await this.storage.getMessageDeliveryLogs({}, 10000);
      this.testResults['edge_large_limit'] = { 
        success: Array.isArray(largeLimit.logs) 
      };

    } catch (error) {
      this.testResults['edge_cases'] = { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  /**
   * Print detailed test results
   */
  printDetailedResults(): void {
    console.log('\n📋 Detailed Test Results:');
    console.log('========================');
    
    for (const [testName, result] of Object.entries(this.testResults)) {
      const status = result.success ? '✅ PASS' : '❌ FAIL';
      const error = result.error ? ` - ${result.error}` : '';
      console.log(`${status} ${testName}${error}`);
    }
  }
}

// Export for use in testing
export default StorageOperationsTest;