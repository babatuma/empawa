#!/usr/bin/env node

/**
 * Production-Grade Write-Heavy Workload Testing for Empawa Ghana
 * Tests authenticated operations with proper data formats and realistic Ghana scenarios
 */

import http from 'http';
import { performance } from 'perf_hooks';
import crypto from 'crypto';

const BASE_URL = 'http://localhost:5000';
const CONCURRENT_USERS = 15;
const PRICE_SUBMISSIONS_PER_USER = 10;
const AUTHENTICATED_OPERATIONS = 5;

class ProductionWriteMetrics {
  constructor() {
    this.results = {
      totalOperations: 0,
      successfulOperations: 0,
      failedOperations: 0,
      operationTimes: [],
      operationsByType: {},
      authenticatedUsers: [],
      authenticationErrors: 0,
      dataIntegrityErrors: 0,
      errors: [],
      startTime: null,
      endTime: null
    };
  }

  recordOperation(operationType, operationTime, success, error = null, metadata = {}) {
    this.results.totalOperations++;
    this.results.operationTimes.push(operationTime);
    
    if (!this.results.operationsByType[operationType]) {
      this.results.operationsByType[operationType] = {
        total: 0,
        successful: 0,
        failed: 0,
        avgTime: 0,
        times: [],
        throughput: 0
      };
    }
    
    const typeMetrics = this.results.operationsByType[operationType];
    typeMetrics.total++;
    typeMetrics.times.push(operationTime);
    
    if (success) {
      this.results.successfulOperations++;
      typeMetrics.successful++;
      
      // Track authenticated sessions
      if (metadata.sessionId && !this.results.authenticatedUsers.find(u => u.sessionId === metadata.sessionId)) {
        this.results.authenticatedUsers.push({
          sessionId: metadata.sessionId,
          userId: metadata.userId,
          phone: metadata.phone,
          authenticatedAt: new Date().toISOString()
        });
      }
    } else {
      this.results.failedOperations++;
      typeMetrics.failed++;
      
      if (error) {
        this.results.errors.push({
          type: operationType,
          error: error.message || error,
          timestamp: new Date().toISOString(),
          metadata
        });
        
        // Classify errors
        const errorStr = error.toString().toLowerCase();
        if (errorStr.includes('auth') || errorStr.includes('unauthorized') || errorStr.includes('forbidden')) {
          this.results.authenticationErrors++;
        }
        if (errorStr.includes('integrity') || errorStr.includes('constraint') || errorStr.includes('duplicate')) {
          this.results.dataIntegrityErrors++;
        }
      }
    }
    
    // Update metrics
    typeMetrics.avgTime = typeMetrics.times.reduce((a, b) => a + b, 0) / typeMetrics.times.length;
  }

  getStatistics() {
    this.results.endTime = performance.now();
    const duration = this.results.endTime - this.results.startTime;
    
    // Calculate throughput for each operation type
    Object.values(this.results.operationsByType).forEach(typeMetrics => {
      typeMetrics.throughput = typeMetrics.total / (duration / 1000);
    });
    
    const operationTimes = this.results.operationTimes.filter(ot => ot > 0);
    operationTimes.sort((a, b) => a - b);
    
    return {
      ...this.results,
      duration,
      overallThroughput: this.results.totalOperations / (duration / 1000),
      successRate: (this.results.successfulOperations / this.results.totalOperations) * 100,
      authSuccessRate: this.results.authenticatedUsers.length > 0 ? 100 - (this.results.authenticationErrors / this.results.totalOperations * 100) : 0,
      avgOperationTime: operationTimes.length > 0 ? operationTimes.reduce((a, b) => a + b, 0) / operationTimes.length : 0,
      p95OperationTime: operationTimes.length > 0 ? operationTimes[Math.floor(operationTimes.length * 0.95)] : 0,
      p99OperationTime: operationTimes.length > 0 ? operationTimes[Math.floor(operationTimes.length * 0.99)] : 0
    };
  }
}

function makeRequest(method, path, data = null, headers = {}) {
  return new Promise((resolve) => {
    const startTime = performance.now();
    const url = new URL(path, BASE_URL);
    
    const defaultHeaders = {
      'Content-Type': 'application/json',
      'User-Agent': 'Empawa-Production-Load-Test/1.0',
      'Accept': 'application/json',
      ...headers
    };

    const options = {
      hostname: url.hostname,
      port: url.port || 80,
      path: url.pathname + url.search,
      method: method,
      headers: defaultHeaders
    };

    if (data) {
      const jsonData = JSON.stringify(data);
      options.headers['Content-Length'] = Buffer.byteLength(jsonData);
    }
    
    const req = http.request(options, (res) => {
      let responseData = '';
      
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      
      res.on('end', () => {
        const endTime = performance.now();
        const operationTime = endTime - startTime;
        
        try {
          const parsedData = responseData ? JSON.parse(responseData) : {};
          resolve({
            operationTime,
            success: res.statusCode >= 200 && res.statusCode < 400,
            statusCode: res.statusCode,
            data: parsedData,
            error: res.statusCode >= 400 ? `HTTP ${res.statusCode}: ${parsedData.message || parsedData.error || responseData}` : null
          });
        } catch (parseError) {
          resolve({
            operationTime,
            success: false,
            statusCode: res.statusCode,
            data: null,
            error: `Parse error: ${parseError.message}`
          });
        }
      });
    });

    req.on('error', (error) => {
      const endTime = performance.now();
      const operationTime = endTime - startTime;
      
      resolve({
        operationTime,
        success: false,
        statusCode: null,
        data: null,
        error: error.message
      });
    });

    req.setTimeout(10000, () => {
      req.destroy();
      const endTime = performance.now();
      const operationTime = endTime - startTime;
      
      resolve({
        operationTime,
        success: false,
        statusCode: null,
        data: null,
        error: 'Request timeout'
      });
    });

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

// Generate realistic Ghana market test data
function generateGhanaMarketData() {
  const ghanaMarkets = [
    'Kejetia Market', 'Makola Market', 'Kumasi Central Market', 
    'Kaneshie Market', 'Agbogbloshie Market', 'Tema Community 1 Market',
    'Tamale Central Market', 'Cape Coast Market', 'Takoradi Market'
  ];
  
  const ghanaCommodities = [
    'Maize', 'Rice', 'Cassava', 'Yam', 'Plantain', 'Tomatoes', 
    'Onions', 'Pepper', 'Palm Oil', 'Gari', 'Cocoyam', 'Sweet Potato'
  ];
  
  const ghanaNames = [
    'Kwame', 'Ama', 'Kofi', 'Efua', 'Yaw', 'Akosua', 'Kwaku', 'Adwoa', 
    'Kojo', 'Abena', 'Kwadwo', 'Afia', 'Kofi', 'Adjoa'
  ];
  
  const ghanaSurnames = [
    'Osei', 'Mensah', 'Asante', 'Boateng', 'Owusu', 'Adjei', 
    'Appiah', 'Ofori', 'Asamoah', 'Gyasi', 'Danso', 'Frimpong'
  ];
  
  const regions = ['Greater Accra', 'Ashanti', 'Northern', 'Central', 'Western'];
  
  return {
    generateUser: () => {
      const firstName = ghanaNames[Math.floor(Math.random() * ghanaNames.length)];
      const lastName = ghanaSurnames[Math.floor(Math.random() * ghanaSurnames.length)];
      const randomId = crypto.randomBytes(3).toString('hex');
      
      return {
        phone: `+233${Math.floor(Math.random() * 9) + 1}${String(Math.floor(Math.random() * 100000000)).padStart(8, '0')}`,
        name: `${firstName} ${lastName}`,
        email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}.${randomId}@test.empawa.gh`,
        password: 'TestPass123!',
        role: Math.random() > 0.4 ? 'buyer' : 'seller',
        location: ghanaMarkets[Math.floor(Math.random() * ghanaMarkets.length)],
        region: regions[Math.floor(Math.random() * regions.length)]
      };
    },
    
    generatePriceSubmission: () => ({
      productName: ghanaCommodities[Math.floor(Math.random() * ghanaCommodities.length)],
      city: ghanaMarkets[Math.floor(Math.random() * ghanaMarkets.length)],
      price: (Math.floor(Math.random() * 4000) + 200) / 100, // GH₵2.00 - GH₵42.00
      sharedBy: ghanaNames[Math.floor(Math.random() * ghanaNames.length)]
    }),
    
    generateSaleData: () => ({
      customerPhone: `+233${Math.floor(Math.random() * 9) + 1}${String(Math.floor(Math.random() * 100000000)).padStart(8, '0')}`,
      items: [
        {
          name: ghanaCommodities[Math.floor(Math.random() * ghanaCommodities.length)],
          price: (Math.floor(Math.random() * 2000) + 500) / 100, // GH₵5.00 - GH₵25.00
          quantity: Math.floor(Math.random() * 5) + 1
        }
      ],
      paymentMethod: ['cash', 'momo', 'bank_transfer'][Math.floor(Math.random() * 3)],
      location: ghanaMarkets[Math.floor(Math.random() * ghanaMarkets.length)]
    })
  };
}

async function createAuthenticatedUser(testData, metrics) {
  console.log('🔐 Creating authenticated user...');
  
  // Step 1: Register user
  const userData = testData.generateUser();
  const registrationResult = await makeRequest('POST', '/api/auth/signup', userData);
  
  metrics.recordOperation('user_registration', registrationResult.operationTime, registrationResult.success, registrationResult.error, userData);
  
  if (!registrationResult.success) {
    throw new Error(`Registration failed: ${registrationResult.error}`);
  }
  
  // Step 2: Login with correct credentials
  const loginData = {
    phone: userData.phone,
    password: userData.password
  };
  
  const loginResult = await makeRequest('POST', '/api/auth/login', loginData);
  
  metrics.recordOperation('user_login', loginResult.operationTime, loginResult.success, loginResult.error, {
    phone: userData.phone,
    sessionId: loginResult.data?.sessionId,
    userId: loginResult.data?.user?.id
  });
  
  if (!loginResult.success) {
    throw new Error(`Login failed: ${loginResult.error}`);
  }
  
  return {
    user: loginResult.data.user,
    sessionId: loginResult.data.sessionId,
    token: loginResult.data.token,
    userData
  };
}

async function runProductionPriceSubmissionTest(metrics) {
  console.log('\n📊 === PRODUCTION PRICE SUBMISSION TEST ===');
  console.log(`📈 Testing ${CONCURRENT_USERS} concurrent users submitting ${PRICE_SUBMISSIONS_PER_USER} prices each...`);
  
  const testData = generateGhanaMarketData();
  const workerPromises = [];
  
  for (let worker = 0; worker < CONCURRENT_USERS; worker++) {
    const workerPromise = async () => {
      for (let submission = 0; submission < PRICE_SUBMISSIONS_PER_USER; submission++) {
        try {
          const priceData = testData.generatePriceSubmission();
          const result = await makeRequest('POST', '/api/share/price', priceData);
          
          metrics.recordOperation('price_submission', result.operationTime, result.success, result.error, priceData);
          
          // Brief pause between submissions to simulate realistic behavior
          await new Promise(resolve => setTimeout(resolve, 50 + Math.random() * 100));
        } catch (error) {
          metrics.recordOperation('price_submission', 0, false, error);
        }
      }
    };
    
    workerPromises.push(workerPromise());
  }
  
  await Promise.all(workerPromises);
  
  const priceStats = metrics.results.operationsByType['price_submission'] || {};
  console.log(`✅ Price Submissions: ${priceStats.successful || 0}/${priceStats.total || 0} successful`);
  console.log(`⚡ Average Response Time: ${(priceStats.avgTime || 0).toFixed(2)}ms`);
  console.log(`🚀 Throughput: ${(priceStats.throughput || 0).toFixed(2)} submissions/sec`);
}

async function runAuthenticatedOperationsTest(metrics) {
  console.log('\n🔐 === AUTHENTICATED OPERATIONS TEST ===');
  console.log(`👥 Testing authenticated sales and transactions with ${AUTHENTICATED_OPERATIONS} users...`);
  
  const testData = generateGhanaMarketData();
  const authenticatedUsers = [];
  
  // Phase 1: Create authenticated users
  console.log('Phase 1: Creating authenticated users...');
  const userCreationPromises = [];
  
  for (let i = 0; i < AUTHENTICATED_OPERATIONS; i++) {
    const userPromise = createAuthenticatedUser(testData, metrics).then(auth => {
      authenticatedUsers.push(auth);
      return auth;
    }).catch(error => {
      console.error(`Failed to create user ${i + 1}:`, error.message);
      return null;
    });
    
    userCreationPromises.push(userPromise);
  }
  
  await Promise.all(userCreationPromises);
  const successfulAuth = authenticatedUsers.filter(auth => auth !== null);
  
  console.log(`✅ Successfully authenticated: ${successfulAuth.length}/${AUTHENTICATED_OPERATIONS} users`);
  
  if (successfulAuth.length === 0) {
    console.log('❌ No authenticated users - skipping authenticated operations test');
    return;
  }
  
  // Phase 2: Run authenticated operations
  console.log('Phase 2: Running authenticated operations...');
  const operationPromises = [];
  
  successfulAuth.forEach((auth, index) => {
    const authHeaders = {
      'Authorization': `Bearer ${auth.token}`
    };
    
    // Test sales recording
    const salesPromise = async () => {
      try {
        const saleData = testData.generateSaleData();
        const result = await makeRequest('POST', '/api/sales', saleData, authHeaders);
        
        metrics.recordOperation('authenticated_sale', result.operationTime, result.success, result.error, {
          ...saleData,
          userId: auth.user.id,
          sessionId: auth.sessionId
        });
      } catch (error) {
        metrics.recordOperation('authenticated_sale', 0, false, error);
      }
    };
    
    // Test payment tracking
    const paymentPromise = async () => {
      try {
        const paymentData = {
          amount: Math.floor(Math.random() * 50000) + 1000, // GH₵10.00 - GH₵500.00 in pesewas
          currency: 'GHS',
          method: 'momo',
          phone: auth.userData.phone,
          reference: `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`
        };
        
        const result = await makeRequest('POST', '/api/payments/tracking', paymentData, authHeaders);
        
        metrics.recordOperation('payment_tracking', result.operationTime, result.success, result.error, {
          ...paymentData,
          userId: auth.user.id,
          sessionId: auth.sessionId
        });
      } catch (error) {
        metrics.recordOperation('payment_tracking', 0, false, error);
      }
    };
    
    operationPromises.push(salesPromise());
    operationPromises.push(paymentPromise());
  });
  
  await Promise.all(operationPromises);
  
  const salesStats = metrics.results.operationsByType['authenticated_sale'] || {};
  const paymentStats = metrics.results.operationsByType['payment_tracking'] || {};
  
  console.log(`✅ Sales Operations: ${salesStats.successful || 0}/${salesStats.total || 0} successful`);
  console.log(`✅ Payment Operations: ${paymentStats.successful || 0}/${paymentStats.total || 0} successful`);
  console.log(`⚡ Avg Sales Time: ${(salesStats.avgTime || 0).toFixed(2)}ms`);
  console.log(`⚡ Avg Payment Time: ${(paymentStats.avgTime || 0).toFixed(2)}ms`);
}

function formatProductionResults(results) {
  console.log(`\n📊 === PRODUCTION WRITE WORKLOAD RESULTS ===`);
  console.log(`⏱️  Total Duration: ${(results.duration / 1000).toFixed(2)}s`);
  console.log(`📝 Total Operations: ${results.totalOperations}`);
  console.log(`✅ Successful Operations: ${results.successfulOperations}`);
  console.log(`❌ Failed Operations: ${results.failedOperations}`);
  console.log(`📈 Overall Success Rate: ${results.successRate.toFixed(2)}%`);
  console.log(`🚀 Overall Throughput: ${results.overallThroughput.toFixed(2)} ops/sec`);
  console.log(`⚡ Avg Operation Time: ${results.avgOperationTime.toFixed(2)}ms`);
  console.log(`📈 95th Percentile: ${results.p95OperationTime.toFixed(2)}ms`);
  console.log(`📈 99th Percentile: ${results.p99OperationTime.toFixed(2)}ms`);
  
  console.log(`\n🔐 === AUTHENTICATION ANALYSIS ===`);
  console.log(`👥 Authenticated Users: ${results.authenticatedUsers.length}`);
  console.log(`🔑 Auth Success Rate: ${results.authSuccessRate.toFixed(2)}%`);
  console.log(`❌ Authentication Errors: ${results.authenticationErrors}`);
  console.log(`🔒 Data Integrity Errors: ${results.dataIntegrityErrors}`);
  
  console.log(`\n📊 === OPERATION BREAKDOWN ===`);
  Object.entries(results.operationsByType).forEach(([type, stats]) => {
    const successRate = stats.total > 0 ? (stats.successful / stats.total) * 100 : 0;
    console.log(`${type}:`);
    console.log(`  ✅ ${stats.successful}/${stats.total} successful (${successRate.toFixed(1)}%)`);
    console.log(`  ⚡ Avg: ${stats.avgTime.toFixed(2)}ms`);
    console.log(`  🚀 Throughput: ${stats.throughput.toFixed(2)} ops/sec`);
  });
  
  if (results.errors.length > 0 && results.successRate < 95) {
    console.log(`\n🚨 === ERROR ANALYSIS (Top 5) ===`);
    const errorCounts = {};
    results.errors.forEach(err => {
      const key = `${err.type}: ${err.error}`;
      errorCounts[key] = (errorCounts[key] || 0) + 1;
    });
    
    Object.entries(errorCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .forEach(([error, count]) => {
        console.log(`   ${error}: ${count}`);
      });
  }
}

async function runProductionWriteWorkloadTest() {
  console.log('🇬🇭 EMPAWA GHANA - PRODUCTION WRITE WORKLOAD TESTING');
  console.log('===================================================');
  console.log(`🎯 Target: ${BASE_URL}`);
  console.log(`⏰ Started: ${new Date().toISOString()}`);
  console.log(`👥 Concurrent Users: ${CONCURRENT_USERS}`);
  console.log(`📊 Price Submissions per User: ${PRICE_SUBMISSIONS_PER_USER}`);
  console.log(`🔐 Authenticated Operations: ${AUTHENTICATED_OPERATIONS}`);

  const metrics = new ProductionWriteMetrics();
  metrics.results.startTime = performance.now();

  try {
    // Test 1: Price submissions (unauthenticated)
    await runProductionPriceSubmissionTest(metrics);
    
    // Brief pause between test phases
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Test 2: Authenticated operations
    await runAuthenticatedOperationsTest(metrics);
    
  } catch (error) {
    console.error('🚨 Error during production write workload testing:', error);
  }

  const results = metrics.getStatistics();
  formatProductionResults(results);

  // Performance verdict
  console.log('\n🎯 === PRODUCTION WORKLOAD VERDICT ===');
  if (results.successRate >= 95 && results.overallThroughput >= 30 && results.authSuccessRate >= 90) {
    console.log('🟢 EXCELLENT: Production-ready for high-traffic Ghana deployment');
  } else if (results.successRate >= 90 && results.overallThroughput >= 20 && results.authSuccessRate >= 80) {
    console.log('🟡 GOOD: Ready for deployment with monitoring');
  } else if (results.successRate >= 80 && results.overallThroughput >= 15) {
    console.log('🟠 ADEQUATE: Requires optimization before production');
  } else {
    console.log('🔴 NEEDS WORK: Significant issues require resolution');
  }

  console.log(`📊 Write Performance: ${results.overallThroughput.toFixed(2)} ops/sec`);
  console.log(`🔐 Auth Success: ${results.authSuccessRate.toFixed(2)}%`);
  console.log(`📈 Success Rate: ${results.successRate.toFixed(2)}%`);

  return results;
}

// Main execution
if (import.meta.url === `file://${process.argv[1]}`) {
  runProductionWriteWorkloadTest()
    .then((results) => {
      console.log('\n✅ Production write workload testing completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Production write workload testing failed:', error);
      process.exit(1);
    });
}

export { runProductionWriteWorkloadTest, ProductionWriteMetrics };