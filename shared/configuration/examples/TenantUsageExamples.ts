// Practical Examples: How to Use the Configurable System
import { tenantConfigManager, ConfigurableCompositionBuilder, SubscriptionManager } from '../index';

// Initialize the system
const configurableBuilder = new ConfigurableCompositionBuilder(tenantConfigManager);
const subscriptionManager = new SubscriptionManager(tenantConfigManager);

// Example 1: Create different customers with different plans
export async function setupDifferentCustomers() {
  
  // Customer 1: Small retailer (Free Plan)
  const smallRetailer = tenantConfigManager.createTenant(
    'tenant_small_retailer_123',
    'Kofi\'s Corner Store',
    'free',
    'ghana'
  );
  
  // Customer 2: Growing business (Basic Plan)  
  const growingBusiness = tenantConfigManager.createTenant(
    'tenant_growing_biz_456', 
    'Akua\'s Market Empire',
    'basic',
    'ghana'
  );
  
  // Customer 3: Large enterprise (Pro Plan)
  const enterpriseClient = tenantConfigManager.createTenant(
    'tenant_enterprise_789',
    'Ghana Commerce Solutions',
    'pro', 
    'ghana'
  );

  console.log('✅ Created 3 different customers with different subscription plans');
  return { smallRetailer, growingBusiness, enterpriseClient };
}

// Example 2: Show what each customer can and cannot do
export async function demonstrateFeatureDifferences() {
  
  // Small retailer (FREE plan) - gets a buyer app
  const smallRetailerApp = configurableBuilder.createTenantApp('tenant_small_retailer_123', 'buyer');
  
  if (smallRetailerApp) {
    console.log('\n🏪 Small Retailer (FREE Plan) capabilities:');
    
    // ✅ CAN do basic Fatima AI (10 requests/day)
    try {
      const fatimaResponse = await smallRetailerApp.intelligence.askFatima(
        'What is the price of rice today?',
        { userId: 'user123', language: 'en', userType: 'buyer' }
      );
      console.log('  ✅ Basic Fatima AI: SUCCESS');
    } catch (error) {
      console.log(`  ❌ Basic Fatima AI: ${error.message}`);
    }

    // ❌ CANNOT use credit sales
    try {
      await smallRetailerApp.commerce.processPayment({ paymentMethod: 'credit', amount: 100 });
      console.log('  ✅ Credit Payment: SUCCESS');
    } catch (error) {
      console.log(`  ❌ Credit Payment: ${error.message}`);
    }

    // ❌ CANNOT use WhatsApp (only SMS available)
    try {
      await smallRetailerApp.communication.sendMessage({
        recipientId: 'customer123',
        content: { text: 'Hello!' },
        channel: 'whatsapp'
      });
      console.log('  ✅ WhatsApp: SUCCESS');
    } catch (error) {
      console.log(`  ❌ WhatsApp: ${error.message}`);
    }
  }

  // Growing business (BASIC plan) - gets seller app
  const growingBusinessApp = configurableBuilder.createTenantApp('tenant_growing_biz_456', 'seller');
  
  if (growingBusinessApp) {
    console.log('\n🏬 Growing Business (BASIC Plan) capabilities:');
    
    // ✅ CAN use credit sales
    try {
      const order = await growingBusinessApp.commerce.processPayment({ 
        paymentMethod: 'credit', 
        amount: 150,
        buyerId: 'customer456'
      });
      console.log('  ✅ Credit Payment: SUCCESS');
    } catch (error) {
      console.log(`  ❌ Credit Payment: ${error.message}`);
    }

    // ✅ CAN use WhatsApp
    try {
      await growingBusinessApp.communication.sendMessage({
        recipientId: 'customer456',
        content: { text: 'Your order is ready!' },
        channel: 'whatsapp'
      });
      console.log('  ✅ WhatsApp: SUCCESS');
    } catch (error) {
      console.log(`  ❌ WhatsApp: ${error.message}`);
    }

    // ❌ CANNOT use live auctions (Pro+ feature)
    try {
      await growingBusinessApp.social.createLiveAuction({
        productId: 'product123',
        startingPrice: 50,
        duration: 3600
      });
      console.log('  ✅ Live Auctions: SUCCESS');
    } catch (error) {
      console.log(`  ❌ Live Auctions: ${error.message}`);
    }
  }

  // Enterprise client (PRO plan) - gets full enterprise app
  const enterpriseApp = configurableBuilder.createTenantApp('tenant_enterprise_789', 'enterprise');
  
  if (enterpriseApp) {
    console.log('\n🏢 Enterprise Client (PRO Plan) capabilities:');
    
    // ✅ CAN use live auctions
    try {
      await enterpriseApp.social.createLiveAuction({
        productId: 'product789',
        startingPrice: 100,
        duration: 7200
      });
      console.log('  ✅ Live Auctions: SUCCESS');
    } catch (error) {
      console.log(`  ❌ Live Auctions: ${error.message}`);
    }

    // ✅ CAN use API access
    try {
      await enterpriseApp.enterprise.handleAPIRequest({
        endpoint: '/api/analytics/sales',
        method: 'GET',
        clientId: 'enterprise_789'
      });
      console.log('  ✅ API Access: SUCCESS');
    } catch (error) {
      console.log(`  ❌ API Access: ${error.message}`);
    }

    // ✅ CAN use voice interaction
    try {
      const voiceResponse = await enterpriseApp.intelligence.askFatima(
        'Analyze my sales trends',
        { userId: 'admin789', language: 'en', userType: 'enterprise' }
      );
      console.log('  ✅ Advanced AI: SUCCESS');
    } catch (error) {
      console.log(`  ❌ Advanced AI: ${error.message}`);
    }
  }
}

// Example 3: Upgrade customer and show new features
export async function demonstrateUpgrade() {
  console.log('\n🚀 Upgrading small retailer from FREE to BASIC plan...');
  
  const upgradeResult = await subscriptionManager.upgradeTenant(
    'tenant_small_retailer_123',
    'basic',
    { paymentMethod: 'momo', amount: 50 } // Would integrate with actual payment
  );
  
  if (upgradeResult.success) {
    console.log(`✅ ${upgradeResult.message}`);
    console.log('📋 New features unlocked:', upgradeResult.newFeatures?.join(', '));
    
    // Now they can use BASIC features
    const upgradedApp = configurableBuilder.createTenantApp('tenant_small_retailer_123', 'seller');
    
    if (upgradedApp) {
      // ✅ NOW can use credit sales
      try {
        await upgradedApp.commerce.processPayment({ paymentMethod: 'credit', amount: 75 });
        console.log('  ✅ NEW FEATURE - Credit Payment: SUCCESS');
      } catch (error) {
        console.log(`  ❌ Credit Payment: ${error.message}`);
      }

      // ✅ NOW can use WhatsApp
      try {
        await upgradedApp.communication.sendMessage({
          recipientId: 'customer123',
          content: { text: 'Upgrade complete! We can now chat on WhatsApp!' },
          channel: 'whatsapp'
        });
        console.log('  ✅ NEW FEATURE - WhatsApp: SUCCESS');
      } catch (error) {
        console.log(`  ❌ WhatsApp: ${error.message}`);
      }
    }
  }
}

// Example 4: Show usage limits and tracking
export async function demonstrateUsageLimits() {
  console.log('\n📊 Usage Limits and Tracking:');
  
  // Get current usage for each customer
  const smallRetailerUsage = subscriptionManager.getUsageSummary('tenant_small_retailer_123');
  const growingBusinessUsage = subscriptionManager.getUsageSummary('tenant_growing_biz_456');  
  const enterpriseUsage = subscriptionManager.getUsageSummary('tenant_enterprise_789');

  console.log('\n🏪 Small Retailer Usage:');
  console.log(`  Plan: ${smallRetailerUsage?.plan?.toUpperCase()}`);
  console.log(`  Messages: ${smallRetailerUsage?.usage.messages.used}/${smallRetailerUsage?.usage.messages.limit} used`);
  console.log(`  AI Requests: ${smallRetailerUsage?.usage.aiRequests.used}/${smallRetailerUsage?.usage.aiRequests.limit} used`);

  console.log('\n🏬 Growing Business Usage:');
  console.log(`  Plan: ${growingBusinessUsage?.plan?.toUpperCase()}`);
  console.log(`  Messages: ${growingBusinessUsage?.usage.messages.used}/${growingBusinessUsage?.usage.messages.limit} used`);
  console.log(`  AI Requests: ${growingBusinessUsage?.usage.aiRequests.used}/${growingBusinessUsage?.usage.aiRequests.limit} used`);

  console.log('\n🏢 Enterprise Usage:');
  console.log(`  Plan: ${enterpriseUsage?.plan?.toUpperCase()}`);
  console.log(`  API Calls: ${enterpriseUsage?.usage.apiCalls.used}/${enterpriseUsage?.usage.apiCalls.limit || 'unlimited'} used`);
  console.log(`  Messages: ${enterpriseUsage?.usage.messages.used}/${enterpriseUsage?.usage.messages.limit || 'unlimited'} used`);
  console.log(`  AI Requests: ${enterpriseUsage?.usage.aiRequests.used}/${enterpriseUsage?.usage.aiRequests.limit || 'unlimited'} used`);
}

// Example 5: Handle subscription downgrade
export async function demonstrateDowngrade() {
  console.log('\n⬇️ Attempting to downgrade enterprise client from PRO to BASIC...');
  
  const downgradeResult = await subscriptionManager.downgradeTenant(
    'tenant_enterprise_789',
    'basic'
  );
  
  if (downgradeResult.success) {
    console.log(`✅ ${downgradeResult.message}`);
    console.log('📋 Features lost:', downgradeResult.lostFeatures?.join(', '));
    
    // Now they lose PRO features
    const downgradedApp = configurableBuilder.createTenantApp('tenant_enterprise_789', 'seller');
    
    if (downgradedApp) {
      // ❌ NOW cannot use API access
      try {
        await downgradedApp.enterprise.handleAPIRequest({
          endpoint: '/api/analytics/sales',
          method: 'GET'
        });
        console.log('  ✅ API Access: Still works');
      } catch (error) {
        console.log(`  ❌ LOST FEATURE - API Access: ${error.message}`);
      }

      // ❌ NOW cannot use live auctions
      try {
        await downgradedApp.social.createLiveAuction({
          productId: 'product999',
          startingPrice: 200
        });
        console.log('  ✅ Live Auctions: Still works');
      } catch (error) {
        console.log(`  ❌ LOST FEATURE - Live Auctions: ${error.message}`);
      }
    }
  } else {
    console.log(`❌ Downgrade failed: ${downgradeResult.message}`);
  }
}

// Example 6: Add custom features for specific customer
export async function demonstrateCustomFeatures() {
  console.log('\n🎨 Adding custom features for specific customer...');
  
  // Give the growing business a custom feature they wouldn't normally have
  const customResult = tenantConfigManager.addCustomFeature('tenant_growing_biz_456', {
    intelligence: {
      enableVoiceInteraction: true, // Usually PRO+ only
      maxAIRequestsPerDay: 300      // Higher than normal BASIC limit
    },
    social: {
      enableInfluencerFeatures: true // Usually PRO+ only
    }
  });

  if (customResult.success) {
    console.log('✅ Custom features added successfully');
    
    const customApp = configurableBuilder.createTenantApp('tenant_growing_biz_456', 'seller');
    
    if (customApp) {
      // ✅ NOW can use voice interaction (custom feature)
      try {
        const voiceResponse = await customApp.intelligence.askFatima(
          'Voice test for custom feature',
          { userId: 'user456', language: 'en', userType: 'seller' }
        );
        console.log('  ✅ CUSTOM FEATURE - Voice Interaction: SUCCESS');
      } catch (error) {
        console.log(`  ❌ Voice Interaction: ${error.message}`);
      }
    }
  }
}

// Run all examples
export async function runAllExamples() {
  console.log('🎯 Starting Configurable Multi-Tenant System Demo...\n');
  
  await setupDifferentCustomers();
  await demonstrateFeatureDifferences();
  await demonstrateUpgrade();
  await demonstrateUsageLimits();
  await demonstrateDowngrade();
  await demonstrateCustomFeatures();
  
  console.log('\n🎉 Demo complete! Multi-tenant configuration system working perfectly.');
}