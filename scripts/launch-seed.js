#!/usr/bin/env node

/**
 * Empawa MVP Launch Seed Script
 * 
 * This script creates comprehensive launch-ready data for Phase 1 MVP:
 * - Price Check Hub with real market data
 * - Seller profiles with verified channels
 * - Credit scoring foundation data
 * - Ambassador onboarding test accounts
 * 
 * Usage: node scripts/launch-seed.js
 */

const fs = require('fs');
const path = require('path');

// Ghana market data for realistic pricing
const GHANA_CITIES = ['Accra', 'Kumasi', 'Tamale', 'Cape Coast', 'Takoradi', 'Ho', 'Sunyani'];

const PRODUCT_CATEGORIES = [
  'Food & Groceries',
  'Fashion & Clothing',
  'Electronics & Phones',
  'Health & Beauty',
  'Home & Garden',
  'Sports & Fitness',
  'Books & Education',
  'Arts & Crafts'
];

// Real Ghana market products with pricing data
const MARKET_PRODUCTS = [
  // Food staples
  { name: 'Local Rice (50kg bag)', category: 'Food & Groceries', basePrice: 280, variance: 0.15 },
  { name: 'Imported Rice (50kg bag)', category: 'Food & Groceries', basePrice: 320, variance: 0.12 },
  { name: 'Gari (25kg bag)', category: 'Food & Groceries', basePrice: 120, variance: 0.20 },
  { name: 'Palm Oil (4L gallon)', category: 'Food & Groceries', basePrice: 45, variance: 0.18 },
  { name: 'Cooking Oil (1L bottle)', category: 'Food & Groceries', basePrice: 12, variance: 0.15 },
  { name: 'Tomatoes (crate)', category: 'Food & Groceries', basePrice: 80, variance: 0.30 },
  { name: 'Onions (maxi bag)', category: 'Food & Groceries', basePrice: 25, variance: 0.25 },
  { name: 'Yam (tuber)', category: 'Food & Groceries', basePrice: 8, variance: 0.20 },
  { name: 'Plantain (bunch)', category: 'Food & Groceries', basePrice: 15, variance: 0.22 },
  { name: 'Chicken (whole, live)', category: 'Food & Groceries', basePrice: 35, variance: 0.18 },
  
  // Fashion & clothing
  { name: 'Kente Cloth (6 yards)', category: 'Fashion & Clothing', basePrice: 150, variance: 0.25 },
  { name: 'African Print Dress', category: 'Fashion & Clothing', basePrice: 45, variance: 0.20 },
  { name: 'School Uniform Set', category: 'Fashion & Clothing', basePrice: 25, variance: 0.15 },
  { name: 'Sandals (leather)', category: 'Fashion & Clothing', basePrice: 18, variance: 0.18 },
  { name: 'Wax Print Fabric (6 yards)', category: 'Fashion & Clothing', basePrice: 80, variance: 0.20 },
  
  // Electronics
  { name: 'Feature Phone (Tecno)', category: 'Electronics & Phones', basePrice: 120, variance: 0.10 },
  { name: 'Smartphone (Android)', category: 'Electronics & Phones', basePrice: 450, variance: 0.15 },
  { name: 'Phone Charger (micro USB)', category: 'Electronics & Phones', basePrice: 8, variance: 0.20 },
  { name: 'Power Bank (10,000mAh)', category: 'Electronics & Phones', basePrice: 35, variance: 0.18 },
  { name: 'Bluetooth Speaker', category: 'Electronics & Phones', basePrice: 25, variance: 0.22 },
  
  // Health & Beauty
  { name: 'Shea Butter (1kg)', category: 'Health & Beauty', basePrice: 15, variance: 0.15 },
  { name: 'Soap (Lux 4-pack)', category: 'Health & Beauty', basePrice: 12, variance: 0.12 },
  { name: 'Hair Relaxer Kit', category: 'Health & Beauty', basePrice: 18, variance: 0.18 },
  { name: 'Body Lotion (500ml)', category: 'Health & Beauty', basePrice: 22, variance: 0.15 }
];

// Seller profiles with realistic Ghana business data
const SELLER_PROFILES = [
  {
    handle: 'amasfashion',
    displayName: 'Ama\'s Fashion Hub',
    bio: 'Quality African prints and custom tailoring in Accra. 15 years experience.',
    location: 'Accra',
    categories: ['Fashion & Clothing'],
    verified: true,
    creditScore: 785,
    salesHistory: 127,
    phone: '+233241234567'
  },
  {
    handle: 'kofitech',
    displayName: 'Kofi Electronics',
    bio: 'Latest phones, accessories and repairs. Genuine products only.',
    location: 'Kumasi',
    categories: ['Electronics & Phones'],
    verified: false,
    creditScore: 692,
    salesHistory: 89,
    phone: '+233269876543'
  },
  {
    handle: 'adwoamarket',
    displayName: 'Adwoa\'s Fresh Market',
    bio: 'Fresh groceries daily. Farm to table in Tamale.',
    location: 'Tamale',
    categories: ['Food & Groceries'],
    verified: true,
    creditScore: 734,
    salesHistory: 203,
    phone: '+233201112233'
  },
  {
    handle: 'kwamebeauty',
    displayName: 'Kwame Beauty Supplies',
    bio: 'Natural hair care and beauty products. Wholesale available.',
    location: 'Cape Coast',
    categories: ['Health & Beauty'],
    verified: false,
    creditScore: 651,
    salesHistory: 56,
    phone: '+233556677889'
  },
  {
    handle: 'yaahandmade',
    displayName: 'Yaa\'s Handmade Crafts',
    bio: 'Traditional Ghanaian crafts and home decor. Custom orders welcome.',
    location: 'Ho',
    categories: ['Arts & Crafts', 'Home & Garden'],
    verified: true,
    creditScore: 720,
    salesHistory: 134,
    phone: '+233244455667'
  }
];

// Credit scoring data foundation
const CREDIT_TRANSACTIONS = [
  // Positive credit patterns
  { type: 'payment_on_time', impact: 25, frequency: 'weekly' },
  { type: 'early_payment', impact: 35, frequency: 'monthly' },
  { type: 'consistent_sales', impact: 20, frequency: 'daily' },
  { type: 'customer_repeat', impact: 15, frequency: 'weekly' },
  
  // Risk factors
  { type: 'late_payment', impact: -30, frequency: 'rare' },
  { type: 'disputed_transaction', impact: -40, frequency: 'very_rare' },
  { type: 'missed_payment', impact: -50, frequency: 'very_rare' }
];

// Ambassador test accounts
const AMBASSADOR_ACCOUNTS = [
  {
    phone: '+233200000001',
    name: 'Test Buyer 1',
    role: 'buyer',
    onboardingComplete: false
  },
  {
    phone: '+233200000002',
    name: 'Test Seller 1',
    role: 'seller',
    onboardingComplete: false
  },
  {
    phone: '+233200000003',
    name: 'Ambassador Demo',
    role: 'admin',
    onboardingComplete: true
  }
];

// Price alert templates
const ALERT_TEMPLATES = [
  { product: 'Local Rice (50kg bag)', city: 'Accra', targetPrice: 250, alertType: 'below' },
  { product: 'Tomatoes (crate)', city: 'Kumasi', targetPrice: 70, alertType: 'below' },
  { product: 'Palm Oil (4L gallon)', city: 'Tamale', targetPrice: 40, alertType: 'below' },
  { product: 'Smartphone (Android)', city: 'Cape Coast', targetPrice: 400, alertType: 'below' },
  { product: 'Kente Cloth (6 yards)', city: 'Ho', targetPrice: 130, alertType: 'below' }
];

function generatePriceData(product, city) {
  const variance = product.variance;
  const cityMultiplier = getCityPriceMultiplier(city);
  const basePrice = product.basePrice * cityMultiplier;
  
  // Generate price range
  const minPrice = basePrice * (1 - variance);
  const maxPrice = basePrice * (1 + variance);
  const avgPrice = basePrice * (0.95 + Math.random() * 0.1); // Slight random variation
  
  // Generate historical data (last 30 days)
  const sparkline = [];
  for (let i = 30; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dailyPrice = basePrice * (0.9 + Math.random() * 0.2);
    sparkline.push({
      date: date.toISOString().split('T')[0],
      avgPrice: Math.round(dailyPrice * 100) / 100
    });
  }
  
  return {
    currentPrice: {
      avgPrice: Math.round(avgPrice * 100) / 100,
      minPrice: Math.round(minPrice * 100) / 100,
      maxPrice: Math.round(maxPrice * 100) / 100,
      sampleSize: Math.floor(Math.random() * 15) + 5, // 5-20 sellers
      date: new Date().toISOString().split('T')[0]
    },
    sparkline,
    location: city
  };
}

function getCityPriceMultiplier(city) {
  const multipliers = {
    'Accra': 1.1,      // Higher cost in capital
    'Kumasi': 1.0,     // Base pricing
    'Tamale': 0.9,     // Lower cost in north
    'Cape Coast': 0.95,
    'Takoradi': 0.98,
    'Ho': 0.92,
    'Sunyani': 0.88
  };
  return multipliers[city] || 1.0;
}

function generateSellerPriceData(product, seller, city) {
  const baseData = generatePriceData(product, city);
  const sellerVariance = 0.05 + (Math.random() * 0.1); // 5-15% seller variance
  const priceAdjustment = seller.verified ? 0.95 : 1.05; // Verified sellers slightly lower
  
  return {
    standHandle: seller.handle,
    sellerDisplayName: seller.displayName,
    approxPriceMinor: Math.round(baseData.currentPrice.avgPrice * priceAdjustment * (1 + sellerVariance) * 100),
    city: seller.location,
    ratingAvg: seller.verified ? "4.7" : null,
    ratingCount: Math.floor(Math.random() * 50) + 10,
    standPreviewMediaUrl: null
  };
}

function generateChannelPosts(seller) {
  const postTypes = ['product', 'deal', 'story', 'customer_review'];
  const posts = [];
  
  for (let i = 0; i < Math.floor(Math.random() * 5) + 3; i++) {
    const type = postTypes[Math.floor(Math.random() * postTypes.length)];
    const product = MARKET_PRODUCTS.find(p => seller.categories.includes(p.category));
    
    posts.push({
      id: `${seller.handle}_post_${i}`,
      type,
      content: generatePostContent(type, seller, product),
      timestamp: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000), // Last 7 days
      likes: Math.floor(Math.random() * 50),
      comments: Math.floor(Math.random() * 10),
      shares: Math.floor(Math.random() * 5)
    });
  }
  
  return posts;
}

function generatePostContent(type, seller, product) {
  const templates = {
    product: [
      `New arrival! ${product?.name} now available at ${seller.displayName}. Quality guaranteed! 🛒`,
      `Fresh stock of ${product?.name} just arrived. Come and check it out! ✨`,
      `Limited time: ${product?.name} at special price. WhatsApp for details! 📱`
    ],
    deal: [
      `🔥 WEEKEND SPECIAL: Buy 2 get 1 free on selected items!`,
      `💫 Flash Sale: 20% off all items today only!`,
      `🎉 Customer appreciation: Free delivery within 5km radius!`
    ],
    story: [
      `Thank you to all our loyal customers! Your support means everything 🙏`,
      `Another successful week at ${seller.displayName}. More exciting products coming! 🚀`,
      `Customer satisfaction is our priority. Thank you for choosing us! ❤️`
    ],
    customer_review: [
      `"Great quality and fast service!" - Happy Customer ⭐⭐⭐⭐⭐`,
      `"Best prices in ${seller.location}!" - Verified Buyer 👍`,
      `"Always helpful and professional!" - Repeat Customer 🌟`
    ]
  };
  
  const typeTemplates = templates[type] || templates.product;
  return typeTemplates[Math.floor(Math.random() * typeTemplates.length)];
}

function generateLaunchData() {
  const launchData = {
    metadata: {
      generatedAt: new Date().toISOString(),
      version: '1.0.0',
      description: 'Empawa MVP Launch Seed Data - Phase 1',
      totalProducts: MARKET_PRODUCTS.length,
      totalSellers: SELLER_PROFILES.length,
      totalCities: GHANA_CITIES.length
    },
    
    // Price check hub data
    priceData: {},
    
    // Seller & channel data
    sellers: [],
    channels: [],
    
    // Credit scoring foundation
    creditProfiles: [],
    
    // Ambassador accounts
    testAccounts: AMBASSADOR_ACCOUNTS,
    
    // Price alert templates
    alertTemplates: ALERT_TEMPLATES,
    
    // Feature flags for launch
    featureFlags: {
      FF_PRICE_HOME: true,
      FF_PRICE_ALERTS: true,
      FF_SELLER_DISCOVERY: true,
      FF_BUYER_COMPARE3: true,
      FF_CREDIT_SCORING: true,
      FF_CHANNEL_STATS: true,
      FF_GAMIFICATION: true,
      FF_MOMO_LIVE: false, // Launch in cash-only mode
      FF_AMBASSADOR_MODE: true,
      FF_OPS_CONSOLE: true
    }
  };
  
  // Generate price data for all products in all cities
  MARKET_PRODUCTS.forEach(product => {
    GHANA_CITIES.forEach(city => {
      const key = `${product.name}_${city}`;
      launchData.priceData[key] = {
        product: {
          id: product.name.toLowerCase().replace(/[^a-z0-9]/g, '_'),
          name: product.name,
          category: product.category
        },
        ...generatePriceData(product, city)
      };
    });
  });
  
  // Generate seller profiles and channels
  SELLER_PROFILES.forEach((seller, index) => {
    const sellerId = index + 1;
    
    // Seller profile
    launchData.sellers.push({
      id: sellerId,
      handle: seller.handle,
      displayName: seller.displayName,
      bio: seller.bio,
      location: seller.location,
      categories: seller.categories,
      phone: seller.phone,
      verified: seller.verified,
      joinDate: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString(),
      rating: seller.verified ? 4.7 : 4.2 + Math.random() * 0.5,
      totalSales: seller.salesHistory
    });
    
    // Channel data
    const channel = {
      id: sellerId,
      sellerUserId: sellerId,
      handle: seller.handle,
      name: seller.displayName,
      description: seller.bio,
      isVerified: seller.verified,
      followersCount: Math.floor(Math.random() * 1000) + 50,
      postsCount: Math.floor(Math.random() * 20) + 5,
      posts: generateChannelPosts(seller),
      createdAt: new Date(Date.now() - Math.random() * 60 * 24 * 60 * 60 * 1000).toISOString()
    };
    
    launchData.channels.push(channel);
    
    // Credit profile
    launchData.creditProfiles.push({
      sellerId,
      currentScore: seller.creditScore,
      scoreHistory: generateCreditHistory(seller.creditScore),
      paymentConsistency: seller.verified ? 0.95 : 0.75 + Math.random() * 0.2,
      riskLevel: seller.creditScore > 700 ? 'low' : seller.creditScore > 600 ? 'medium' : 'high',
      totalCreditSales: Math.floor(seller.salesHistory * 0.3),
      avgPaymentTime: seller.verified ? 2.5 : 3.0 + Math.random() * 2,
      lastUpdated: new Date().toISOString()
    });
  });
  
  return launchData;
}

function generateCreditHistory(currentScore) {
  const history = [];
  let score = Math.max(300, currentScore - 50 - Math.random() * 100);
  
  for (let i = 12; i >= 0; i--) {
    const date = new Date();
    date.setMonth(date.getMonth() - i);
    
    // Gradual score improvement over time
    const improvement = Math.random() * 10 - 2; // -2 to +8 points per month
    score = Math.min(850, Math.max(300, score + improvement));
    
    history.push({
      date: date.toISOString().split('T')[0],
      score: Math.round(score)
    });
  }
  
  return history;
}

// Main execution
function main() {
  console.log('🚀 Generating Empawa MVP Launch Data...');
  
  const launchData = generateLaunchData();
  
  // Ensure scripts directory exists
  const scriptsDir = path.join(__dirname);
  if (!fs.existsSync(scriptsDir)) {
    fs.mkdirSync(scriptsDir, { recursive: true });
  }
  
  // Write the comprehensive launch data
  const outputPath = path.join(scriptsDir, 'launch-data.json');
  fs.writeFileSync(outputPath, JSON.stringify(launchData, null, 2));
  
  console.log('✅ Launch data generated successfully!');
  console.log(`📁 Data saved to: ${outputPath}`);
  console.log(`📊 Generated data for:`);
  console.log(`   • ${Object.keys(launchData.priceData).length} price data points`);
  console.log(`   • ${launchData.sellers.length} seller profiles`);
  console.log(`   • ${launchData.channels.length} channels with posts`);
  console.log(`   • ${launchData.creditProfiles.length} credit profiles`);
  console.log(`   • ${launchData.testAccounts.length} test accounts`);
  console.log(`   • ${launchData.alertTemplates.length} alert templates`);
  console.log('');
  console.log('🎯 Ready for MVP Launch!');
  console.log('');
  console.log('Next steps:');
  console.log('1. Load data into production database');
  console.log('2. Enable feature flags as specified');
  console.log('3. Test ambassador onboarding flows');
  console.log('4. Verify price check hub functionality');
  console.log('5. Validate seller credit scoring');
  
  return launchData;
}

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = { main, generateLaunchData, MARKET_PRODUCTS, SELLER_PROFILES, GHANA_CITIES };