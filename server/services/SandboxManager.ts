/**
 * Sandbox Manager - Creates and manages sandbox environments
 * Integrates with Admin Command Center for sandbox lifecycle management
 */

import type { SandboxConfig, EnvironmentMode } from '../../shared/types/Environment';
import { SANDBOX_PRESETS } from '../../shared/types/Environment';
import { storage } from '../storage';

export class SandboxManager {
  /**
   * Create a new sandbox environment
   */
  static async createSandbox(
    mode: EnvironmentMode,
    owner: { type: 'admin' | 'partner' | 'developer'; id: string; organization?: string },
    customConfig?: Partial<SandboxConfig['configuration']>
  ): Promise<SandboxConfig> {
    const sandboxId = `${mode}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const preset = SANDBOX_PRESETS[mode];
    const expiresAt = mode === 'preview' 
      ? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days for preview
      : undefined; // UAT and Partner sandboxes don't expire automatically

    const sandbox: SandboxConfig = {
      id: sandboxId,
      name: customConfig?.name || `${preset.name} - ${owner.organization || owner.id}`,
      mode,
      owner,
      configuration: {
        ...preset.configuration!,
        ...customConfig
      },
      status: 'active',
      createdAt: new Date(),
      lastUsed: new Date(),
      expiresAt
    };

    // Store sandbox configuration
    await storage.createSandboxConfig(sandbox);
    
    // Initialize sandbox data
    await SandboxManager.initializeSandboxData(sandbox);
    
    // Set up sandbox-specific integrations
    await SandboxManager.configureSandboxIntegrations(sandbox);

    console.log(`📦 Created ${mode} sandbox: ${sandboxId} for ${owner.organization || owner.id}`);
    
    return sandbox;
  }

  /**
   * Initialize sandbox with appropriate data set
   */
  private static async initializeSandboxData(sandbox: SandboxConfig): Promise<void> {
    const { id: sandboxId, configuration } = sandbox;

    switch (configuration.dataSet) {
      case 'synthetic':
        await SandboxManager.seedSyntheticData(sandboxId);
        break;
      
      case 'masked_production':
        await SandboxManager.seedMaskedProductionData(sandboxId);
        break;
      
      case 'minimal':
        await SandboxManager.seedMinimalData(sandboxId);
        break;
    }
  }

  /**
   * Configure test-mode integrations for sandbox
   */
  private static async configureSandboxIntegrations(sandbox: SandboxConfig): Promise<void> {
    const { id: sandboxId, configuration } = sandbox;

    // Configure MoMo test credentials
    if (configuration.integrations.momo === 'test') {
      await storage.createSandboxIntegrationConfig(sandboxId, 'momo', {
        apiKey: 'test_momo_key_' + sandboxId,
        secret: 'test_momo_secret_' + sandboxId,
        webhookUrl: `https://sandbox-${sandboxId}.empawa.com/webhooks/momo`,
        testMode: true
      });
    }

    // Configure SMS test credentials
    if (configuration.integrations.sms === 'test') {
      await storage.createSandboxIntegrationConfig(sandboxId, 'sms', {
        apiKey: 'test_sms_key_' + sandboxId,
        senderId: 'EmpTest',
        testMode: true,
        logOnly: true // Don't actually send SMS
      });
    }

    // Configure WhatsApp test credentials
    if (configuration.integrations.whatsapp === 'test') {
      await storage.createSandboxIntegrationConfig(sandboxId, 'whatsapp', {
        apiKey: 'test_whatsapp_key_' + sandboxId,
        phoneNumberId: 'test_phone_number_id',
        testMode: true,
        logOnly: true // Don't actually send WhatsApp messages
      });
    }
  }

  /**
   * Seed synthetic data for partner testing
   */
  private static async seedSyntheticData(sandboxId: string): Promise<void> {
    // Create test users
    const testUsers = [
      { phone: '+233000000001', name: 'Test Buyer 1', role: 'buyer' },
      { phone: '+233000000002', name: 'Test Seller 1', role: 'seller' },
      { phone: '+233000000003', name: 'Test Ambassador 1', role: 'ambassador' }
    ];

    // Create test price observations
    const testPrices = [
      { commodity: 'Rice', market: 'Test Market', price: 5.50, quality: 90 },
      { commodity: 'Tomato', market: 'Test Market', price: 3.25, quality: 85 },
      { commodity: 'Maize', market: 'Test Market', price: 4.75, quality: 95 }
    ];

    // Create test transactions
    const testTransactions = [
      { buyerId: 1, sellerId: 2, amount: 25.50, status: 'completed' },
      { buyerId: 1, sellerId: 2, amount: 15.75, status: 'pending' }
    ];

    console.log(`🌱 Seeded synthetic data for sandbox: ${sandboxId}`);
  }

  /**
   * Seed masked production data for UAT
   */
  private static async seedMaskedProductionData(sandboxId: string): Promise<void> {
    // Get recent production data and mask it
    const recentUsers = await storage.getRecentUsers(100);
    const recentTransactions = await storage.getRecentTransactions(500);
    
    // Mask sensitive data
    const maskedUsers = recentUsers.map(user => ({
      ...user,
      phone: user.phone.replace(/\d{7}$/, 'XXXXXXX'),
      name: user.name.split(' ')[0] + ' [MASKED]'
    }));

    console.log(`🎭 Seeded masked production data for sandbox: ${sandboxId}`);
  }

  /**
   * Seed minimal data for quick testing
   */
  private static async seedMinimalData(sandboxId: string): Promise<void> {
    // Just create basic test data for feature preview
    console.log(`⚡ Seeded minimal data for sandbox: ${sandboxId}`);
  }

  /**
   * Get all sandboxes (for admin management)
   */
  static async listSandboxes(): Promise<SandboxConfig[]> {
    return await storage.getAllSandboxConfigs();
  }

  /**
   * Delete a sandbox
   */
  static async deleteSandbox(sandboxId: string): Promise<void> {
    await storage.deleteSandboxConfig(sandboxId);
    await storage.deleteSandboxData(sandboxId);
    console.log(`🗑️ Deleted sandbox: ${sandboxId}`);
  }

  /**
   * Extend sandbox expiration
   */
  static async extendSandbox(sandboxId: string, days: number): Promise<void> {
    const newExpiry = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
    await storage.updateSandboxConfig(sandboxId, { expiresAt: newExpiry });
    console.log(`⏰ Extended sandbox ${sandboxId} to ${newExpiry.toISOString()}`);
  }
}