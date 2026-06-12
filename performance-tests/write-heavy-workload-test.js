#!/usr/bin/env node

/**
 * Write-Heavy Workload Testing for Empawa Ghana
 * Tests concurrent price submissions, user registration, transactions, and data integrity
 */

import http from 'http';
import { performance } from 'perf_hooks';
import crypto from 'crypto';

const BASE_URL = 'http://localhost:5000';
const TEST_DURATION = 30; // seconds
const WRITE_CONCURRENCY = 20; // concurrent writers
const AUTH_CONCURRENCY = 15; // concurrent auth operations

class WriteWorkloadMetrics {
  constructor() {
    this.results = {
      totalOperations: 0,
      successfulOperations: 0,
      failedOperations: 0,
      operationTimes: [],
      operationsByType: {},
      dataIntegrityErrors: 0,
      uniqueConstraintViolations: 0,
      concurrencyConflicts: 0,
      authFailures: 0,
      errors: [],
      startTime: null,
      endTime: null
    };
  }

  recordOperation(operationType, operationTime, success, error = null, data = null) {
    this.results.totalOperations++;
    this.results.operationTimes.push(operationTime);
    
    if (!this.results.operationsByType[operationType]) {
      this.results.operationsByType[operationType] = {
        total: 0,
        successful: 0,
        failed: 0,
        avgTime: 0,
        times: []
      };
    }
    
    const typeMetrics = this.results.operationsByType[operationType];
    typeMetrics.total++;
    typeMetrics.times.push(operationTime);
    
    if (success) {
      this.results.successfulOperations++;
      typeMetrics.successful++;
    } else {
      this.results.failedOperations++;
      typeMetrics.failed++;
      
      if (error) {
        this.results.errors.push({
          type: operationType,
          error: error.message || error,
          timestamp: new Date().toISOString(),
          data
        });
        
        // Classify error types
        const errorStr = error.toString().toLowerCase();
        if (errorStr.includes('unique') || errorStr.includes('duplicate')) {
          this.results.uniqueConstraintViolations++;
        }
        if (errorStr.includes('concurrent') || errorStr.includes('lock') || errorStr.includes('deadlock')) {
          this.results.concurrencyConflicts++;
        }
        if (errorStr.includes('auth') || errorStr.includes('unauthorized') || errorStr.includes('forbidden')) {
          this.results.authFailures++;
        }
        if (errorStr.includes('integrity') || errorStr.includes('foreign key') || errorStr.includes('constraint')) {
          this.results.dataIntegrityErrors++;
        }
      }
    }
    
    // Update average time for this operation type
    typeMetrics.avgTime = typeMetrics.times.reduce((a, b) => a + b, 0) / typeMetrics.times.length;
  }

  getStatistics() {
    this.results.endTime = performance.now();
    const duration = this.results.endTime - this.results.startTime;
    
    const operationTimes = this.results.operationTimes.filter(ot => ot > 0);
    operationTimes.sort((a, b) => a - b);
    
    return {
      ...this.results,
      duration,
      writesPerSecond: this.results.totalOperations / (duration / 1000),
      successRate: (this.results.successfulOperations / this.results.totalOperations) * 100,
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
      'User-Agent': 'Empawa-Write-Load-Test/1.0',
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
            error: res.statusCode >= 400 ? `HTTP ${res.statusCode}: ${parsedData.message || responseData}` : null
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

    req.setTimeout(15000, () => {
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

// Generate test data for Ghana market
function generateTestData() {
  const ghanaMarkets = ['Kejetia Market', 'Makola Market', 'Kumasi Central Market', 'Kaneshie Market', 'Agbogbloshie Market'];
  const ghanaCommodities = ['Maize', 'Rice', 'Cassava', 'Yam', 'Plantain', 'Tomatoes', 'Onions', 'Pepper', 'Palm Oil', 'Gari'];
  const ghanaNames = ['Kwame', 'Ama', 'Kofi', 'Efua', 'Yaw', 'Akosua', 'Kwaku', 'Adwoa', 'Kojo', 'Abena'];
  const ghanaSurnames = ['Osei', 'Mensah', 'Asante', 'Boateng', 'Owusu', 'Adjei', 'Appiah', 'Ofori', 'Asamoah', 'Gyasi'];
  
  return {
    priceSubmission: () => ({
      phone: `+233${Math.floor(Math.random() * 900000000) + 100000000}`,
      commodity: ghanaCommodities[Math.floor(Math.random() * ghanaCommodities.length)],
      price: Math.floor(Math.random() * 50) + 10,
      market: ghanaMarkets[Math.floor(Math.random() * ghanaMarkets.length)],
      unit: 'per bowl',
      quality: ['good', 'excellent', 'fair'][Math.floor(Math.random() * 3)]
    }),
    
    userSignup: () => {
      const firstName = ghanaNames[Math.floor(Math.random() * ghanaNames.length)];
      const lastName = ghanaSurnames[Math.floor(Math.random() * ghanaSurnames.length)];
      const randomId = crypto.randomBytes(4).toString('hex');
      
      return {
        phone: `+233${Math.floor(Math.random() * 900000000) + 100000000}`,
        name: `${firstName} ${lastName}`,
        email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}.${randomId}@test.empawa.gh`,
        password: 'TestPass123!',
        role: Math.random() > 0.3 ? 'buyer' : 'seller',
        location: ghanaMarkets[Math.floor(Math.random() * ghanaMarkets.length)]
      };
    },
    
    messageData: () => ({
      content: [
        'Hello! I\'m interested in your products',
        'What\'s the current price for maize?',
        'Do you have fresh tomatoes available?',
        'Can you deliver to Accra today?',
        'Thank you for the good service!',
        'When will you restock rice?'
      ][Math.floor(Math.random() * 6)]
    })
  };
}

async function runPriceSubmissionStressTest(metrics) {
  console.log('\n📊 === PRICE SUBMISSION STRESS TEST ===');
  console.log(`📈 Testing concurrent price submissions for ${TEST_DURATION}s...`);
  
  const testData = generateTestData();
  const endTime = performance.now() + (TEST_DURATION * 1000);
  const workers = [];
  
  for (let worker = 0; worker < WRITE_CONCURRENCY; worker++) {
    const workerPromise = async () => {
      while (performance.now() < endTime) {
        try {
          const priceData = testData.priceSubmission();
          const result = await makeRequest('POST', '/api/share/price', priceData);
          
          metrics.recordOperation('price_submission', result.operationTime, result.success, result.error, priceData);
          
          // Brief pause to prevent overwhelming
          await new Promise(resolve => setTimeout(resolve, 50 + Math.random() * 100));
        } catch (error) {
          metrics.recordOperation('price_submission', 0, false, error);
        }
      }
    };
    
    workers.push(workerPromise());
  }
  
  await Promise.all(workers);
  
  const priceSubmissionStats = metrics.results.operationsByType['price_submission'] || {};
  console.log(`✅ Price Submissions: ${priceSubmissionStats.successful || 0}/${priceSubmissionStats.total || 0} successful`);
  console.log(`⚡ Average Response Time: ${(priceSubmissionStats.avgTime || 0).toFixed(2)}ms`);
}

async function runAuthenticationStressTest(metrics) {
  console.log('\n🔐 === AUTHENTICATION STRESS TEST ===');
  console.log(`👥 Testing concurrent user registrations and logins...`);
  
  const testData = generateTestData();
  const registeredUsers = [];
  
  // Phase 1: Concurrent user registrations
  console.log('Phase 1: Concurrent user registrations...');
  const registrationPromises = [];
  
  for (let i = 0; i < AUTH_CONCURRENCY; i++) {
    const registrationPromise = async () => {
      try {
        const userData = testData.userSignup();
        const result = await makeRequest('POST', '/api/auth/signup', userData);
        
        metrics.recordOperation('user_registration', result.operationTime, result.success, result.error, userData);
        
        if (result.success && result.data) {
          registeredUsers.push({
            ...userData,
            sessionId: result.data.sessionId
          });
        }
      } catch (error) {
        metrics.recordOperation('user_registration', 0, false, error);
      }
    };
    
    registrationPromises.push(registrationPromise());
  }
  
  await Promise.all(registrationPromises);
  
  // Brief pause between phases
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Phase 2: Concurrent logins with registered users
  console.log('Phase 2: Concurrent login attempts...');
  const loginPromises = [];
  
  for (let i = 0; i < Math.min(registeredUsers.length, AUTH_CONCURRENCY); i++) {
    const loginPromise = async () => {
      try {
        const user = registeredUsers[i];
        const loginData = {
          phone: user.phone,
          password: user.password
        };
        
        const result = await makeRequest('POST', '/api/auth/login', loginData);
        metrics.recordOperation('user_login', result.operationTime, result.success, result.error, loginData);
      } catch (error) {
        metrics.recordOperation('user_login', 0, false, error);
      }
    };
    
    loginPromises.push(loginPromise());
  }
  
  await Promise.all(loginPromises);
  
  const registrationStats = metrics.results.operationsByType['user_registration'] || {};
  const loginStats = metrics.results.operationsByType['user_login'] || {};
  
  console.log(`✅ Registrations: ${registrationStats.successful || 0}/${registrationStats.total || 0} successful`);
  console.log(`✅ Logins: ${loginStats.successful || 0}/${loginStats.total || 0} successful`);
  console.log(`⚡ Avg Registration Time: ${(registrationStats.avgTime || 0).toFixed(2)}ms`);
  console.log(`⚡ Avg Login Time: ${(loginStats.avgTime || 0).toFixed(2)}ms`);
}

async function runTransactionStressTest(metrics) {
  console.log('\n💰 === TRANSACTION STRESS TEST ===');
  console.log(`🏪 Testing concurrent transaction operations...`);
  
  const testData = generateTestData();
  const transactionWorkers = [];
  
  for (let worker = 0; worker < Math.floor(WRITE_CONCURRENCY / 2); worker++) {
    const workerPromise = async () => {
      for (let i = 0; i < 5; i++) {  // 5 transactions per worker
        try {
          // Simulate various transaction types
          const transactionTypes = [
            {
              endpoint: '/api/sales',
              data: {
                customerPhone: `+233${Math.floor(Math.random() * 900000000) + 100000000}`,
                items: [
                  {
                    name: testData.priceSubmission().commodity,
                    price: Math.floor(Math.random() * 50) + 10,
                    quantity: Math.floor(Math.random() * 5) + 1
                  }
                ],
                paymentMethod: ['cash', 'momo', 'card'][Math.floor(Math.random() * 3)],
                location: testData.priceSubmission().market
              }
            },
            {
              endpoint: '/api/payments/tracking',
              data: {
                amount: Math.floor(Math.random() * 500) + 50,
                currency: 'GHS',
                method: 'momo',
                phone: `+233${Math.floor(Math.random() * 900000000) + 100000000}`,
                reference: `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`
              }
            }
          ];
          
          const transactionType = transactionTypes[Math.floor(Math.random() * transactionTypes.length)];
          const result = await makeRequest('POST', transactionType.endpoint, transactionType.data);
          
          metrics.recordOperation('transaction', result.operationTime, result.success, result.error, transactionType);
          
          // Brief pause between transactions
          await new Promise(resolve => setTimeout(resolve, 100));
        } catch (error) {
          metrics.recordOperation('transaction', 0, false, error);
        }
      }
    };
    
    transactionWorkers.push(workerPromise());
  }
  
  await Promise.all(transactionWorkers);
  
  const transactionStats = metrics.results.operationsByType['transaction'] || {};
  console.log(`✅ Transactions: ${transactionStats.successful || 0}/${transactionStats.total || 0} successful`);
  console.log(`⚡ Average Transaction Time: ${(transactionStats.avgTime || 0).toFixed(2)}ms`);
}

function formatWriteWorkloadResults(results) {
  console.log(`\n📊 === WRITE-HEAVY WORKLOAD RESULTS ===`);
  console.log(`⏱️  Total Duration: ${(results.duration / 1000).toFixed(2)}s`);
  console.log(`📝 Total Write Operations: ${results.totalOperations}`);
  console.log(`✅ Successful Operations: ${results.successfulOperations}`);
  console.log(`❌ Failed Operations: ${results.failedOperations}`);
  console.log(`📈 Overall Success Rate: ${results.successRate.toFixed(2)}%`);
  console.log(`🚀 Writes Per Second: ${results.writesPerSecond.toFixed(2)}`);
  console.log(`⚡ Avg Operation Time: ${results.avgOperationTime.toFixed(2)}ms`);
  console.log(`📈 95th Percentile: ${results.p95OperationTime.toFixed(2)}ms`);
  console.log(`📈 99th Percentile: ${results.p99OperationTime.toFixed(2)}ms`);
  
  console.log(`\n🔒 === DATA INTEGRITY ANALYSIS ===`);
  console.log(`🔑 Data Integrity Errors: ${results.dataIntegrityErrors}`);
  console.log(`📋 Unique Constraint Violations: ${results.uniqueConstraintViolations}`);
  console.log(`⚡ Concurrency Conflicts: ${results.concurrencyConflicts}`);
  console.log(`🔐 Authentication Failures: ${results.authFailures}`);
  
  console.log(`\n📊 === OPERATION BREAKDOWN ===`);
  Object.entries(results.operationsByType).forEach(([type, stats]) => {
    const successRate = stats.total > 0 ? (stats.successful / stats.total) * 100 : 0;
    console.log(`${type}:`);
    console.log(`  ✅ ${stats.successful}/${stats.total} successful (${successRate.toFixed(1)}%)`);
    console.log(`  ⚡ Avg: ${stats.avgTime.toFixed(2)}ms`);
  });
  
  if (results.errors.length > 0) {
    console.log(`\n🚨 === ERROR ANALYSIS ===`);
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
    
    if (Object.keys(errorCounts).length > 5) {
      console.log(`   ... and ${Object.keys(errorCounts).length - 5} more error types`);
    }
  }
}

async function runComprehensiveWriteWorkloadTest() {
  console.log('🇬🇭 EMPAWA GHANA - WRITE-HEAVY WORKLOAD TESTING');
  console.log('================================================');
  console.log(`🎯 Target: ${BASE_URL}`);
  console.log(`⏰ Started: ${new Date().toISOString()}`);
  console.log(`⚡ Write Concurrency: ${WRITE_CONCURRENCY} workers`);
  console.log(`🔐 Auth Concurrency: ${AUTH_CONCURRENCY} workers`);
  console.log(`⏱️  Test Duration: ${TEST_DURATION}s per workload`);

  const metrics = new WriteWorkloadMetrics();
  metrics.results.startTime = performance.now();

  try {
    // Run price submission stress test
    await runPriceSubmissionStressTest(metrics);
    
    // Brief pause between test phases
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Run authentication stress test
    await runAuthenticationStressTest(metrics);
    
    // Brief pause between test phases
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Run transaction stress test
    await runTransactionStressTest(metrics);
    
  } catch (error) {
    console.error('🚨 Error during write workload testing:', error);
  }

  const results = metrics.getStatistics();
  formatWriteWorkloadResults(results);

  // Performance verdict
  console.log('\n🎯 === WRITE WORKLOAD PERFORMANCE VERDICT ===');
  if (results.successRate >= 95 && results.writesPerSecond >= 20 && results.dataIntegrityErrors === 0) {
    console.log('🟢 EXCELLENT: System handles write-heavy workloads exceptionally well');
  } else if (results.successRate >= 90 && results.writesPerSecond >= 15 && results.dataIntegrityErrors < 5) {
    console.log('🟡 GOOD: System performs well under write load with minor issues');
  } else if (results.successRate >= 80 && results.dataIntegrityErrors < 10) {
    console.log('🟠 ADEQUATE: System handles basic write load but needs optimization');
  } else {
    console.log('🔴 NEEDS WORK: System struggles with concurrent write operations');
  }

  console.log(`📊 Write Performance: ${results.writesPerSecond.toFixed(2)} writes/sec`);
  console.log(`🔒 Data Integrity: ${results.dataIntegrityErrors} errors`);
  console.log(`📈 Success Rate: ${results.successRate.toFixed(2)}%`);

  return results;
}

// Main execution
if (import.meta.url === `file://${process.argv[1]}`) {
  runComprehensiveWriteWorkloadTest()
    .then((results) => {
      console.log('\n✅ Write-heavy workload testing completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Write-heavy workload testing failed:', error);
      process.exit(1);
    });
}

export { runComprehensiveWriteWorkloadTest, WriteWorkloadMetrics };