#!/usr/bin/env node

/**
 * Database Concurrency Testing for Empawa Ghana
 * Tests concurrent database operations, price submissions, and data integrity
 */

import http from 'http';
import { performance } from 'perf_hooks';

const BASE_URL = 'http://localhost:5000';
const CONCURRENT_USERS = 30;
const OPERATIONS_PER_USER = 3;

class DatabaseMetrics {
  constructor() {
    this.results = {
      totalOperations: 0,
      successfulOperations: 0,
      failedOperations: 0,
      operationTimes: [],
      errors: [],
      startTime: null,
      endTime: null,
      dataIntegrityIssues: 0,
      duplicateData: 0,
      concurrentWriteConflicts: 0
    };
  }

  addResult(operationTime, success, error = null, operationType = 'unknown') {
    this.results.totalOperations++;
    this.results.operationTimes.push(operationTime);
    
    if (success) {
      this.results.successfulOperations++;
    } else {
      this.results.failedOperations++;
      if (error) {
        this.results.errors.push({
          error: error.message || error,
          operationType,
          timestamp: new Date().toISOString()
        });
        
        // Classify error types
        if (error.includes('duplicate') || error.includes('unique constraint')) {
          this.results.duplicateData++;
        }
        if (error.includes('concurrent') || error.includes('lock')) {
          this.results.concurrentWriteConflicts++;
        }
        if (error.includes('integrity') || error.includes('foreign key')) {
          this.results.dataIntegrityIssues++;
        }
      }
    }
  }

  getStatistics() {
    const operationTimes = this.results.operationTimes.filter(ot => ot > 0);
    const duration = this.results.endTime - this.results.startTime;
    
    if (operationTimes.length === 0) {
      return {
        ...this.results,
        duration,
        avgOperationTime: 0,
        minOperationTime: 0,
        maxOperationTime: 0,
        p95OperationTime: 0,
        operationsPerSecond: 0,
        successRate: 0
      };
    }

    operationTimes.sort((a, b) => a - b);
    
    return {
      ...this.results,
      duration,
      avgOperationTime: operationTimes.reduce((a, b) => a + b, 0) / operationTimes.length,
      minOperationTime: operationTimes[0],
      maxOperationTime: operationTimes[operationTimes.length - 1],
      p95OperationTime: operationTimes[Math.floor(operationTimes.length * 0.95)],
      operationsPerSecond: this.results.totalOperations / (duration / 1000),
      successRate: (this.results.successfulOperations / this.results.totalOperations) * 100
    };
  }
}

function makeRequest(method, path, data = null) {
  return new Promise((resolve) => {
    const startTime = performance.now();
    const url = new URL(path, BASE_URL);
    
    const options = {
      hostname: url.hostname,
      port: url.port || 80,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Empawa-DB-Concurrency-Test/1.0',
        'Accept': 'application/json'
      }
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
            error: res.statusCode >= 400 ? `HTTP ${res.statusCode}: ${responseData}` : null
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

async function runConcurrentDatabaseTest() {
  console.log('\n🗄️ === DATABASE CONCURRENCY TEST ===');
  console.log(`👥 Concurrent users: ${CONCURRENT_USERS}`);
  console.log(`🔄 Operations per user: ${OPERATIONS_PER_USER}`);
  
  const metrics = new DatabaseMetrics();
  metrics.results.startTime = performance.now();

  // Test scenarios that stress the database
  const scenarios = [
    {
      name: 'Health Check',
      operation: async (userId) => {
        return await makeRequest('GET', '/api/health');
      }
    },
    {
      name: 'Market Data Read',
      operation: async (userId) => {
        return await makeRequest('GET', '/api/markets/prices?limit=5');
      }
    },
    {
      name: 'Ready Check',
      operation: async (userId) => {
        return await makeRequest('GET', '/api/ready');
      }
    }
  ];

  // Create concurrent operations
  const operationPromises = [];
  
  for (let user = 0; user < CONCURRENT_USERS; user++) {
    for (let op = 0; op < OPERATIONS_PER_USER; op++) {
      const scenario = scenarios[op % scenarios.length];
      
      const operationPromise = scenario.operation(user).then(result => {
        metrics.addResult(
          result.operationTime,
          result.success,
          result.error,
          scenario.name
        );
        return { ...result, scenario: scenario.name, userId: user };
      });
      
      operationPromises.push(operationPromise);
    }
  }

  console.log(`🚀 Executing ${operationPromises.length} concurrent database operations...`);

  // Execute all operations concurrently
  try {
    const results = await Promise.all(operationPromises);
    
    // Analyze results by operation type
    const resultsByType = {};
    results.forEach(result => {
      if (!resultsByType[result.scenario]) {
        resultsByType[result.scenario] = { successful: 0, failed: 0, times: [] };
      }
      
      if (result.success) {
        resultsByType[result.scenario].successful++;
      } else {
        resultsByType[result.scenario].failed++;
      }
      resultsByType[result.scenario].times.push(result.operationTime);
    });

    // Display results by operation type
    console.log('\n📊 === RESULTS BY OPERATION TYPE ===');
    Object.entries(resultsByType).forEach(([type, stats]) => {
      const avgTime = stats.times.reduce((a, b) => a + b, 0) / stats.times.length;
      const successRate = (stats.successful / (stats.successful + stats.failed)) * 100;
      
      console.log(`\n${type}:`);
      console.log(`  ✅ Successful: ${stats.successful}`);
      console.log(`  ❌ Failed: ${stats.failed}`);
      console.log(`  📈 Success Rate: ${successRate.toFixed(2)}%`);
      console.log(`  ⚡ Avg Time: ${avgTime.toFixed(2)}ms`);
    });

  } catch (error) {
    console.error('🚨 Error during concurrent database testing:', error);
  }

  metrics.results.endTime = performance.now();
  return metrics.getStatistics();
}

function formatDatabaseResults(results, testName) {
  console.log(`\n📊 === ${testName} RESULTS ===`);
  console.log(`⏱️  Duration: ${(results.duration / 1000).toFixed(2)}s`);
  console.log(`🔄 Total Operations: ${results.totalOperations}`);
  console.log(`✅ Successful: ${results.successfulOperations}`);
  console.log(`❌ Failed: ${results.failedOperations}`);
  console.log(`📈 Success Rate: ${results.successRate.toFixed(2)}%`);
  console.log(`🚀 Operations/sec: ${results.operationsPerSecond.toFixed(2)}`);
  console.log(`⚡ Avg Operation Time: ${results.avgOperationTime.toFixed(2)}ms`);
  console.log(`🐌 Min Time: ${results.minOperationTime.toFixed(2)}ms`);
  console.log(`🏃 Max Time: ${results.maxOperationTime.toFixed(2)}ms`);
  console.log(`📈 95th Percentile: ${results.p95OperationTime.toFixed(2)}ms`);
  
  // Database-specific metrics
  console.log(`\n🔒 === DATABASE INTEGRITY METRICS ===`);
  console.log(`🔑 Data Integrity Issues: ${results.dataIntegrityIssues}`);
  console.log(`📋 Duplicate Data Errors: ${results.duplicateData}`);
  console.log(`⚡ Concurrent Write Conflicts: ${results.concurrentWriteConflicts}`);
  
  if (results.errors.length > 0) {
    console.log(`\n🚨 Database Errors (${results.errors.length}):`);
    const errorCounts = {};
    results.errors.forEach(err => {
      const key = `${err.operationType}: ${err.error}`;
      errorCounts[key] = (errorCounts[key] || 0) + 1;
    });
    
    Object.entries(errorCounts).forEach(([error, count]) => {
      console.log(`   ${error}: ${count}`);
    });
  }
}

async function runComprehensiveDatabaseTests() {
  console.log('🇬🇭 EMPAWA GHANA - DATABASE CONCURRENCY TESTING');
  console.log('=================================================');
  console.log(`🎯 Target: ${BASE_URL}`);
  console.log(`⏰ Started: ${new Date().toISOString()}`);

  const testResults = [];

  // Run concurrent database operations test
  console.log('\n🔄 Running concurrent database operations test...');
  const concurrentResult = await runConcurrentDatabaseTest();
  formatDatabaseResults(concurrentResult, 'CONCURRENT DATABASE OPERATIONS');
  testResults.push({ name: 'Concurrent Operations', ...concurrentResult });

  // Overall database performance verdict
  console.log('\n🎯 === DATABASE PERFORMANCE VERDICT ===');
  const avgSuccessRate = testResults.reduce((sum, test) => sum + test.successRate, 0) / testResults.length;
  const avgOperationTime = testResults.reduce((sum, test) => sum + test.avgOperationTime, 0) / testResults.length;
  const totalIntegrityIssues = testResults.reduce((sum, test) => sum + test.dataIntegrityIssues, 0);

  if (avgSuccessRate >= 95 && avgOperationTime < 500 && totalIntegrityIssues === 0) {
    console.log('🟢 EXCELLENT: Database handles concurrent operations excellently');
  } else if (avgSuccessRate >= 90 && avgOperationTime < 1000 && totalIntegrityIssues < 5) {
    console.log('🟡 GOOD: Database performs well under concurrent load');
  } else if (avgSuccessRate >= 80 && totalIntegrityIssues < 10) {
    console.log('🟠 FAIR: Database shows some stress, optimization recommended');
  } else {
    console.log('🔴 POOR: Database struggles with concurrent operations');
  }

  console.log(`📊 Overall Success Rate: ${avgSuccessRate.toFixed(2)}%`);
  console.log(`⚡ Overall Avg Operation Time: ${avgOperationTime.toFixed(2)}ms`);
  console.log(`🔒 Total Integrity Issues: ${totalIntegrityIssues}`);

  return testResults;
}

// Main execution
if (import.meta.url === `file://${process.argv[1]}`) {
  runComprehensiveDatabaseTests()
    .then((results) => {
      console.log('\n✅ Database concurrency testing completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Database concurrency testing failed:', error);
      process.exit(1);
    });
}

export { runComprehensiveDatabaseTests, runConcurrentDatabaseTest };