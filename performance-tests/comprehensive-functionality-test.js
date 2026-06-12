/**
 * 🇬🇭 EMPAWA GHANA - COMPREHENSIVE FUNCTIONALITY TESTING
 * =====================================================
 * This test validates ALL major functionality across the entire Empawa platform.
 * Tests frontend routes, backend APIs, authentication flows, and core business features.
 */

import axios from 'axios';

class ComprehensiveFunctionalityTester {
  constructor() {
    this.baseUrl = 'http://localhost:5000';
    this.results = {
      totalTests: 0,
      passed: 0,
      failed: 0,
      categories: {},
      startTime: new Date().toISOString(),
      errors: []
    };
    this.authToken = null;
    this.testUser = null;
  }

  // Logging utilities
  log(message, type = 'info') {
    const timestamp = new Date().toISOString();
    const emoji = type === 'success' ? '✅' : type === 'error' ? '❌' : type === 'warning' ? '⚠️' : 'ℹ️';
    console.log(`${emoji} ${message}`);
  }

  logCategory(category) {
    console.log(`\n📊 === ${category.toUpperCase()} FUNCTIONALITY TEST ===`);
  }

  // Test result tracking
  recordTest(category, testName, success, error = null) {
    this.results.totalTests++;
    
    if (!this.results.categories[category]) {
      this.results.categories[category] = { total: 0, passed: 0, failed: 0, tests: [] };
    }
    
    const categoryResults = this.results.categories[category];
    categoryResults.total++;
    categoryResults.tests.push({
      name: testName,
      success,
      error: error ? error.message || error : null,
      timestamp: new Date().toISOString()
    });
    
    if (success) {
      this.results.passed++;
      categoryResults.passed++;
      this.log(`${testName}: PASSED`, 'success');
    } else {
      this.results.failed++;
      categoryResults.failed++;
      this.results.errors.push({ category, test: testName, error: error ? error.message || error : 'Unknown error' });
      this.log(`${testName}: FAILED - ${error ? error.message || error : 'Unknown error'}`, 'error');
    }
  }

  // HTTP Request helper
  async makeRequest(method, endpoint, data = null, headers = {}) {
    try {
      const config = {
        method,
        url: `${this.baseUrl}${endpoint}`,
        headers: {
          'Content-Type': 'application/json',
          ...headers
        },
        timeout: 10000,
        validateStatus: (status) => status < 500 // Don't throw for 4xx errors
      };

      if (data) {
        config.data = data;
      }

      const response = await axios(config);
      return {
        success: response.status >= 200 && response.status < 400,
        status: response.status,
        data: response.data,
        headers: response.headers
      };
    } catch (error) {
      if (error.code === 'ECONNREFUSED') {
        throw new Error('Server not running');
      }
      return {
        success: false,
        status: error.response?.status || 0,
        data: error.response?.data || null,
        error: error.message
      };
    }
  }

  // =============================================
  // 1. HEALTH & INFRASTRUCTURE TESTS
  // =============================================
  async testHealthAndInfrastructure() {
    this.logCategory('HEALTH & INFRASTRUCTURE');

    // Health check
    try {
      const result = await this.makeRequest('GET', '/api/health');
      this.recordTest('health', 'Health Check Endpoint', result.success && result.status === 200);
    } catch (error) {
      this.recordTest('health', 'Health Check Endpoint', false, error);
    }

    // Readiness check
    try {
      const result = await this.makeRequest('GET', '/api/ready');
      this.recordTest('health', 'Readiness Check Endpoint', result.success && result.status === 200);
    } catch (error) {
      this.recordTest('health', 'Readiness Check Endpoint', false, error);
    }

    // Metrics endpoint
    try {
      const result = await this.makeRequest('GET', '/api/metrics');
      this.recordTest('health', 'Metrics Endpoint', result.success && result.status === 200);
    } catch (error) {
      this.recordTest('health', 'Metrics Endpoint', false, error);
    }

    // API root endpoint
    try {
      const result = await this.makeRequest('GET', '/api');
      this.recordTest('health', 'API Root Endpoint', result.success && result.status === 200);
    } catch (error) {
      this.recordTest('health', 'API Root Endpoint', false, error);
    }
  }

  // =============================================
  // 2. AUTHENTICATION SYSTEM TESTS
  // =============================================
  async testAuthenticationSystem() {
    this.logCategory('AUTHENTICATION SYSTEM');

    // Test user registration
    try {
      const userData = {
        phone: '+233987654321',
        name: 'Test User',
        role: 'seller',
        password: 'testPassword123'
      };
      
      const result = await this.makeRequest('POST', '/api/auth/signup', userData);
      const success = result.success && result.status === 200 && result.data?.user;
      this.recordTest('auth', 'User Registration', success);
      
      if (success) {
        this.testUser = result.data.user;
      }
    } catch (error) {
      this.recordTest('auth', 'User Registration', false, error);
    }

    // Test user login
    try {
      const loginData = {
        phone: '+233987654321',
        password: 'testPassword123'
      };
      
      const result = await this.makeRequest('POST', '/api/auth/login', loginData);
      const success = result.success && result.status === 200 && result.data?.token;
      this.recordTest('auth', 'User Login', success);
      
      if (success) {
        this.authToken = result.data.token;
      }
    } catch (error) {
      this.recordTest('auth', 'User Login', false, error);
    }

    // Test token validation
    if (this.authToken) {
      try {
        const result = await this.makeRequest('GET', '/api/auth/me', null, {
          'Authorization': `Bearer ${this.authToken}`
        });
        const success = result.success && result.status === 200 && result.data?.user;
        this.recordTest('auth', 'Token Validation', success);
      } catch (error) {
        this.recordTest('auth', 'Token Validation', false, error);
      }
    } else {
      this.recordTest('auth', 'Token Validation', false, 'No auth token available');
    }

    // Test logout
    if (this.authToken) {
      try {
        const result = await this.makeRequest('POST', '/api/auth/logout', null, {
          'Authorization': `Bearer ${this.authToken}`
        });
        this.recordTest('auth', 'User Logout', result.success);
      } catch (error) {
        this.recordTest('auth', 'User Logout', false, error);
      }
    } else {
      this.recordTest('auth', 'User Logout', false, 'No auth token available');
    }
  }

  // =============================================
  // 3. CORE BUSINESS FUNCTIONALITY TESTS
  // =============================================
  async testCoreBusinessFunctionality() {
    this.logCategory('CORE BUSINESS FUNCTIONALITY');

    // Test market price data
    try {
      const result = await this.makeRequest('GET', '/api/markets');
      this.recordTest('business', 'Market Price Data API', result.success);
    } catch (error) {
      this.recordTest('business', 'Market Price Data API', false, error);
    }

    // Test price submission
    try {
      const priceData = {
        product: 'Rice',
        price: 15.50,
        unit: 'kg',
        market: 'Kaneshie Market',
        submittedBy: 'Test Submitter'
      };
      
      const result = await this.makeRequest('POST', '/api/share/price', priceData);
      this.recordTest('business', 'Price Submission', result.success);
    } catch (error) {
      this.recordTest('business', 'Price Submission', false, error);
    }

    // Test product search
    try {
      const result = await this.makeRequest('GET', '/api/products/search?q=rice');
      this.recordTest('business', 'Product Search', result.success);
    } catch (error) {
      this.recordTest('business', 'Product Search', false, error);
    }

    // Test commodity price check
    try {
      const result = await this.makeRequest('GET', '/api/commodity/price?product=maize&location=accra');
      this.recordTest('business', 'Commodity Price Check', result.success);
    } catch (error) {
      this.recordTest('business', 'Commodity Price Check', false, error);
    }
  }

  // =============================================
  // 4. PAYMENT & TRANSACTION TESTS  
  // =============================================
  async testPaymentSystem() {
    this.logCategory('PAYMENT & TRANSACTION SYSTEM');

    if (!this.authToken) {
      this.recordTest('payments', 'Payment Tests', false, 'No authentication token available');
      return;
    }

    const authHeaders = { 'Authorization': `Bearer ${this.authToken}` };

    // Test payment tracking
    try {
      const paymentData = {
        amount: 50.00,
        currency: 'GHS',
        method: 'mtn_momo',
        reference: 'TEST_' + Date.now()
      };
      
      const result = await this.makeRequest('POST', '/api/payments/tracking', paymentData, authHeaders);
      this.recordTest('payments', 'Payment Tracking', result.success);
    } catch (error) {
      this.recordTest('payments', 'Payment Tracking', false, error);
    }

    // Test mobile money integration
    try {
      const momoData = {
        amount: 25.00,
        phone: '+233241234567',
        reference: 'MOMO_' + Date.now()
      };
      
      const result = await this.makeRequest('POST', '/api/mobile-money/payment', momoData, authHeaders);
      this.recordTest('payments', 'Mobile Money Integration', result.success);
    } catch (error) {
      this.recordTest('payments', 'Mobile Money Integration', false, error);
    }

    // Test transaction history
    try {
      const result = await this.makeRequest('GET', '/api/transactions/history', null, authHeaders);
      this.recordTest('payments', 'Transaction History', result.success);
    } catch (error) {
      this.recordTest('payments', 'Transaction History', false, error);
    }
  }

  // =============================================
  // 5. MESSAGING & COMMUNICATION TESTS
  // =============================================
  async testMessagingSystem() {
    this.logCategory('MESSAGING & COMMUNICATION');

    if (!this.authToken) {
      this.recordTest('messaging', 'Messaging Tests', false, 'No authentication token available');
      return;
    }

    const authHeaders = { 'Authorization': `Bearer ${this.authToken}` };

    // Test messaging endpoints
    try {
      const result = await this.makeRequest('GET', '/api/messages', null, authHeaders);
      this.recordTest('messaging', 'Messages API', result.success);
    } catch (error) {
      this.recordTest('messaging', 'Messages API', false, error);
    }

    // Test SMS service
    try {
      const smsData = {
        phone: '+233241234567',
        message: 'Test SMS from Empawa functionality test'
      };
      
      const result = await this.makeRequest('POST', '/api/sms/send', smsData, authHeaders);
      this.recordTest('messaging', 'SMS Service', result.success);
    } catch (error) {
      this.recordTest('messaging', 'SMS Service', false, error);
    }

    // Test WhatsApp integration
    try {
      const whatsappData = {
        phone: '+233241234567',
        message: 'Test WhatsApp from Empawa functionality test'
      };
      
      const result = await this.makeRequest('POST', '/api/whatsapp/send', whatsappData, authHeaders);
      this.recordTest('messaging', 'WhatsApp Integration', result.success);
    } catch (error) {
      this.recordTest('messaging', 'WhatsApp Integration', false, error);
    }
  }

  // =============================================
  // 6. GHANA-SPECIFIC FEATURES TESTS
  // =============================================
  async testGhanaSpecificFeatures() {
    this.logCategory('GHANA-SPECIFIC FEATURES');

    // Test Ghana phone validation
    try {
      const result = await this.makeRequest('POST', '/api/validate/phone', {
        phone: '+233241234567'
      });
      this.recordTest('ghana', 'Ghana Phone Validation', result.success);
    } catch (error) {
      this.recordTest('ghana', 'Ghana Phone Validation', false, error);
    }

    // Test market locations
    try {
      const result = await this.makeRequest('GET', '/api/markets/ghana');
      this.recordTest('ghana', 'Ghana Market Locations', result.success);
    } catch (error) {
      this.recordTest('ghana', 'Ghana Market Locations', false, error);
    }

    // Test currency handling
    try {
      const result = await this.makeRequest('GET', '/api/currency/ghs');
      this.recordTest('ghana', 'Ghana Cedi Currency Handling', result.success);
    } catch (error) {
      this.recordTest('ghana', 'Ghana Cedi Currency Handling', false, error);
    }

    // Test local language support
    try {
      const result = await this.makeRequest('GET', '/api/i18n/tw');
      this.recordTest('ghana', 'Local Language Support (Twi)', result.success);
    } catch (error) {
      this.recordTest('ghana', 'Local Language Support (Twi)', false, error);
    }
  }

  // =============================================
  // 7. SELLER FUNCTIONALITY TESTS
  // =============================================
  async testSellerFunctionality() {
    this.logCategory('SELLER FUNCTIONALITY');

    if (!this.authToken) {
      this.recordTest('seller', 'Seller Tests', false, 'No authentication token available');
      return;
    }

    const authHeaders = { 'Authorization': `Bearer ${this.authToken}` };

    // Test seller dashboard
    try {
      const result = await this.makeRequest('GET', '/api/seller/dashboard', null, authHeaders);
      this.recordTest('seller', 'Seller Dashboard', result.success);
    } catch (error) {
      this.recordTest('seller', 'Seller Dashboard', false, error);
    }

    // Test product management
    try {
      const productData = {
        name: 'Test Product',
        price: 25.00,
        description: 'Test product for functionality testing',
        category: 'Food'
      };
      
      const result = await this.makeRequest('POST', '/api/seller/products', productData, authHeaders);
      this.recordTest('seller', 'Product Management', result.success);
    } catch (error) {
      this.recordTest('seller', 'Product Management', false, error);
    }

    // Test sales recording
    try {
      const saleData = {
        productId: 1,
        quantity: 2,
        amount: 50.00,
        customerId: 1
      };
      
      const result = await this.makeRequest('POST', '/api/sales', saleData, authHeaders);
      this.recordTest('seller', 'Sales Recording', result.success);
    } catch (error) {
      this.recordTest('seller', 'Sales Recording', false, error);
    }

    // Test inventory management
    try {
      const result = await this.makeRequest('GET', '/api/seller/inventory', null, authHeaders);
      this.recordTest('seller', 'Inventory Management', result.success);
    } catch (error) {
      this.recordTest('seller', 'Inventory Management', false, error);
    }
  }

  // =============================================
  // 8. SOCIAL COMMERCE FEATURES TESTS
  // =============================================
  async testSocialCommerceFeatures() {
    this.logCategory('SOCIAL COMMERCE FEATURES');

    if (!this.authToken) {
      this.recordTest('social', 'Social Commerce Tests', false, 'No authentication token available');
      return;
    }

    const authHeaders = { 'Authorization': `Bearer ${this.authToken}` };

    // Test social feed
    try {
      const result = await this.makeRequest('GET', '/api/feed', null, authHeaders);
      this.recordTest('social', 'Social Feed', result.success);
    } catch (error) {
      this.recordTest('social', 'Social Feed', false, error);
    }

    // Test following/followers
    try {
      const result = await this.makeRequest('GET', '/api/social/followers', null, authHeaders);
      this.recordTest('social', 'Following/Followers System', result.success);
    } catch (error) {
      this.recordTest('social', 'Following/Followers System', false, error);
    }

    // Test product sharing
    try {
      const shareData = {
        productId: 1,
        message: 'Check out this amazing product!',
        shareType: 'product'
      };
      
      const result = await this.makeRequest('POST', '/api/social/share', shareData, authHeaders);
      this.recordTest('social', 'Product Sharing', result.success);
    } catch (error) {
      this.recordTest('social', 'Product Sharing', false, error);
    }

    // Test reviews and ratings
    try {
      const reviewData = {
        sellerId: 1,
        rating: 5,
        comment: 'Great seller, fast delivery!'
      };
      
      const result = await this.makeRequest('POST', '/api/reviews', reviewData, authHeaders);
      this.recordTest('social', 'Reviews and Ratings', result.success);
    } catch (error) {
      this.recordTest('social', 'Reviews and Ratings', false, error);
    }
  }

  // =============================================
  // 9. ADMIN & MANAGEMENT TESTS
  // =============================================
  async testAdminFunctionality() {
    this.logCategory('ADMIN & MANAGEMENT');

    // Test admin endpoints (should require proper authentication)
    try {
      const result = await this.makeRequest('GET', '/admin');
      // Should succeed or redirect to login, but not error
      this.recordTest('admin', 'Admin Dashboard Access', result.status !== 500);
    } catch (error) {
      this.recordTest('admin', 'Admin Dashboard Access', false, error);
    }

    // Test analytics endpoints
    try {
      const result = await this.makeRequest('GET', '/api/analytics/summary');
      this.recordTest('admin', 'Analytics Summary', result.success);
    } catch (error) {
      this.recordTest('admin', 'Analytics Summary', false, error);
    }

    // Test system configuration
    try {
      const result = await this.makeRequest('GET', '/api/config/system');
      this.recordTest('admin', 'System Configuration', result.success);
    } catch (error) {
      this.recordTest('admin', 'System Configuration', false, error);
    }
  }

  // =============================================
  // 10. FRONTEND ROUTE ACCESSIBILITY TESTS
  // =============================================
  async testFrontendRoutes() {
    this.logCategory('FRONTEND ROUTES');

    const criticalRoutes = [
      { path: '/', name: 'Home Page' },
      { path: '/login', name: 'Login Page' },
      { path: '/signup', name: 'Signup Page' },
      { path: '/prices', name: 'Price Check Page' },
      { path: '/sellers', name: 'Seller Discovery Page' },
      { path: '/market-intelligence', name: 'Market Intelligence Page' },
      { path: '/enterprise', name: 'Enterprise Portal' },
      { path: '/admin', name: 'Admin Console' },
      { path: '/support', name: 'Support Page' },
      { path: '/api-signup', name: 'API Signup Page' }
    ];

    for (const route of criticalRoutes) {
      try {
        const result = await this.makeRequest('GET', route.path);
        // Frontend routes should return HTML (status 200) or redirect (3xx)
        const success = result.status === 200 || (result.status >= 300 && result.status < 400);
        this.recordTest('frontend', route.name, success);
      } catch (error) {
        this.recordTest('frontend', route.name, false, error);
      }
    }
  }

  // =============================================
  // RUN ALL TESTS
  // =============================================
  async runAllTests() {
    console.log('🇬🇭 EMPAWA GHANA - COMPREHENSIVE FUNCTIONALITY TESTING');
    console.log('====================================================');
    console.log(`🎯 Target: ${this.baseUrl}`);
    console.log(`⏰ Started: ${this.results.startTime}`);
    console.log('');

    try {
      // Run all test categories
      await this.testHealthAndInfrastructure();
      await this.testAuthenticationSystem();
      await this.testCoreBusinessFunctionality();
      await this.testPaymentSystem();
      await this.testMessagingSystem();
      await this.testGhanaSpecificFeatures();
      await this.testSellerFunctionality();
      await this.testSocialCommerceFeatures();
      await this.testAdminFunctionality();
      await this.testFrontendRoutes();

      // Generate final report
      this.generateReport();

    } catch (error) {
      console.error('🚨 CRITICAL ERROR during testing:', error);
      this.results.criticalError = error.message;
      this.generateReport();
    }
  }

  // =============================================
  // GENERATE COMPREHENSIVE REPORT
  // =============================================
  generateReport() {
    this.results.endTime = new Date().toISOString();
    this.results.duration = Math.round((new Date(this.results.endTime).getTime() - new Date(this.results.startTime).getTime()) / 1000);

    console.log('\n🏆 === COMPREHENSIVE FUNCTIONALITY TEST RESULTS ===');
    console.log(`⏱️  Duration: ${this.results.duration}s`);
    console.log(`📊 Total Tests: ${this.results.totalTests}`);
    console.log(`✅ Passed: ${this.results.passed}`);
    console.log(`❌ Failed: ${this.results.failed}`);
    console.log(`📈 Success Rate: ${((this.results.passed / this.results.totalTests) * 100).toFixed(2)}%`);
    
    console.log('\n📊 === RESULTS BY CATEGORY ===');
    for (const [category, results] of Object.entries(this.results.categories)) {
      const successRate = ((results.passed / results.total) * 100).toFixed(1);
      const status = results.passed === results.total ? '🟢' : 
                    results.passed / results.total >= 0.8 ? '🟡' : '🔴';
      
      console.log(`${status} ${category.toUpperCase()}:`);
      console.log(`  ✅ ${results.passed}/${results.total} passed (${successRate}%)`);
      
      // Show failed tests
      const failedTests = results.tests.filter(t => !t.success);
      if (failedTests.length > 0) {
        console.log(`  ❌ Failed tests:`);
        failedTests.forEach(test => {
          console.log(`    - ${test.name}: ${test.error}`);
        });
      }
    }

    // Critical errors summary
    if (this.results.errors.length > 0) {
      console.log('\n🚨 === CRITICAL ERRORS ===');
      const errorsByCategory = {};
      this.results.errors.forEach(error => {
        if (!errorsByCategory[error.category]) {
          errorsByCategory[error.category] = [];
        }
        errorsByCategory[error.category].push(error);
      });

      for (const [category, errors] of Object.entries(errorsByCategory)) {
        console.log(`${category.toUpperCase()}: ${errors.length} errors`);
        errors.forEach(error => {
          console.log(`  - ${error.test}: ${error.error}`);
        });
      }
    }

    // Overall verdict
    console.log('\n🎯 === OVERALL FUNCTIONALITY VERDICT ===');
    const overallSuccessRate = (this.results.passed / this.results.totalTests) * 100;
    
    if (overallSuccessRate >= 95) {
      console.log('🟢 EXCELLENT: Platform is fully functional and production-ready');
    } else if (overallSuccessRate >= 80) {
      console.log('🟡 GOOD: Most functionality works, minor issues to address');
    } else if (overallSuccessRate >= 60) {
      console.log('🟠 ADEQUATE: Core functionality works, several areas need attention');
    } else {
      console.log('🔴 POOR: Major functionality issues detected, immediate attention required');
    }

    console.log(`📊 Overall Success Rate: ${overallSuccessRate.toFixed(2)}%`);
    console.log(`🔐 Authentication: ${this.authToken ? 'Working' : 'Issues detected'}`);
    console.log(`👥 User Management: ${this.testUser ? 'Operational' : 'Issues detected'}`);

    console.log('\n✅ Comprehensive functionality testing completed successfully!');

    // Return results for programmatic use
    return this.results;
  }
}

// Run the comprehensive functionality test
const tester = new ComprehensiveFunctionalityTester();
tester.runAllTests().catch(error => {
  console.error('🚨 Test execution failed:', error);
  process.exit(1);
});

export { ComprehensiveFunctionalityTester };