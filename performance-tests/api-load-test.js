#!/usr/bin/env node

/**
 * Comprehensive API Load Testing for Empawa Ghana
 * Tests concurrent requests, response times, and system stability
 */

import http from 'http';
import https from 'https';
import { performance } from 'perf_hooks';

const BASE_URL = 'http://localhost:5000';
const CONCURRENT_USERS = 50;
const REQUESTS_PER_USER = 5;
const TEST_DURATION_MS = 30000; // 30 seconds

// Test scenarios simulating real Ghana market usage
const TEST_SCENARIOS = [
  {
    name: 'Public Market Prices API',
    path: '/api/markets/prices?market=Kaneshie&commodity=rice&limit=10',
    method: 'GET'
  },
  {
    name: 'Health Check Endpoint',
    path: '/api/health',
    method: 'GET'
  },
  {
    name: 'Market List API',
    path: '/api/markets/prices?limit=5',
    method: 'GET'
  },
  {
    name: 'Commodity Search',
    path: '/api/markets/prices?commodity=tomato&limit=15',
    method: 'GET'
  }
];

class PerformanceMetrics {
  constructor() {
    this.results = {
      totalRequests: 0,
      successfulRequests: 0,
      failedRequests: 0,
      responseTimes: [],
      errors: [],
      startTime: null,
      endTime: null,
      concurrentUsers: 0,
      rateLimitHits: 0
    };
  }

  addResult(responseTime, success, error = null, statusCode = null) {
    this.results.totalRequests++;
    this.results.responseTimes.push(responseTime);
    
    if (success) {
      this.results.successfulRequests++;
    } else {
      this.results.failedRequests++;
      if (error) {
        this.results.errors.push({
          error: error.message || error,
          statusCode,
          timestamp: new Date().toISOString()
        });
      }
    }

    if (statusCode === 429) {
      this.results.rateLimitHits++;
    }
  }

  getStatistics() {
    const responseTimes = this.results.responseTimes.filter(rt => rt > 0);
    const duration = this.results.endTime - this.results.startTime;
    
    if (responseTimes.length === 0) {
      return {
        ...this.results,
        duration,
        avgResponseTime: 0,
        minResponseTime: 0,
        maxResponseTime: 0,
        p95ResponseTime: 0,
        p99ResponseTime: 0,
        requestsPerSecond: 0,
        successRate: 0
      };
    }

    responseTimes.sort((a, b) => a - b);
    
    return {
      ...this.results,
      duration,
      avgResponseTime: responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length,
      minResponseTime: responseTimes[0],
      maxResponseTime: responseTimes[responseTimes.length - 1],
      p95ResponseTime: responseTimes[Math.floor(responseTimes.length * 0.95)],
      p99ResponseTime: responseTimes[Math.floor(responseTimes.length * 0.99)],
      requestsPerSecond: this.results.totalRequests / (duration / 1000),
      successRate: (this.results.successfulRequests / this.results.totalRequests) * 100
    };
  }
}

function makeRequest(scenario) {
  return new Promise((resolve) => {
    const startTime = performance.now();
    const url = new URL(scenario.path, BASE_URL);
    
    const options = {
      hostname: url.hostname,
      port: url.port || (url.protocol === 'https:' ? 443 : 80),
      path: url.pathname + url.search,
      method: scenario.method,
      headers: {
        'User-Agent': 'Empawa-Performance-Test/1.0',
        'Accept': 'application/json'
      }
    };

    const client = url.protocol === 'https:' ? https : http;
    
    const req = client.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        const endTime = performance.now();
        const responseTime = endTime - startTime;
        
        resolve({
          responseTime,
          success: res.statusCode >= 200 && res.statusCode < 400,
          statusCode: res.statusCode,
          dataLength: data.length,
          error: res.statusCode >= 400 ? `HTTP ${res.statusCode}` : null
        });
      });
    });

    req.on('error', (error) => {
      const endTime = performance.now();
      const responseTime = endTime - startTime;
      
      resolve({
        responseTime,
        success: false,
        statusCode: null,
        dataLength: 0,
        error: error.message
      });
    });

    req.setTimeout(10000, () => {
      req.destroy();
      const endTime = performance.now();
      const responseTime = endTime - startTime;
      
      resolve({
        responseTime,
        success: false,
        statusCode: null,
        dataLength: 0,
        error: 'Request timeout'
      });
    });

    req.end();
  });
}

async function runConcurrentTest(scenario, concurrentUsers, requestsPerUser) {
  console.log(`\n🚀 Starting concurrent test: ${scenario.name}`);
  console.log(`👥 Concurrent users: ${concurrentUsers}`);
  console.log(`📊 Requests per user: ${requestsPerUser}`);
  console.log(`🎯 Total requests: ${concurrentUsers * requestsPerUser}`);
  
  const metrics = new PerformanceMetrics();
  metrics.results.startTime = performance.now();
  metrics.results.concurrentUsers = concurrentUsers;

  // Create concurrent user promises
  const userPromises = [];
  
  for (let user = 0; user < concurrentUsers; user++) {
    const userRequests = [];
    
    for (let req = 0; req < requestsPerUser; req++) {
      userRequests.push(
        makeRequest(scenario).then(result => {
          metrics.addResult(
            result.responseTime,
            result.success,
            result.error,
            result.statusCode
          );
          return result;
        })
      );
    }
    
    userPromises.push(Promise.all(userRequests));
  }

  // Wait for all concurrent users to complete
  try {
    await Promise.all(userPromises);
  } catch (error) {
    console.error('🚨 Error during concurrent testing:', error);
  }

  metrics.results.endTime = performance.now();
  return metrics.getStatistics();
}

async function runSpikeTest(scenario, spikeUsers) {
  console.log(`\n⚡ Starting spike test: ${scenario.name}`);
  console.log(`🌊 Spike users: ${spikeUsers}`);
  
  const metrics = new PerformanceMetrics();
  metrics.results.startTime = performance.now();
  
  // Simulate sudden spike
  const spikePromises = [];
  for (let i = 0; i < spikeUsers; i++) {
    spikePromises.push(
      makeRequest(scenario).then(result => {
        metrics.addResult(
          result.responseTime,
          result.success,
          result.error,
          result.statusCode
        );
        return result;
      })
    );
  }

  await Promise.all(spikePromises);
  metrics.results.endTime = performance.now();
  
  return metrics.getStatistics();
}

function formatResults(results, testName) {
  console.log(`\n📊 === ${testName} RESULTS ===`);
  console.log(`⏱️  Duration: ${(results.duration / 1000).toFixed(2)}s`);
  console.log(`📈 Total Requests: ${results.totalRequests}`);
  console.log(`✅ Successful: ${results.successfulRequests}`);
  console.log(`❌ Failed: ${results.failedRequests}`);
  console.log(`🔒 Rate Limited: ${results.rateLimitHits}`);
  console.log(`📊 Success Rate: ${results.successRate.toFixed(2)}%`);
  console.log(`🚀 Requests/sec: ${results.requestsPerSecond.toFixed(2)}`);
  console.log(`⚡ Avg Response: ${results.avgResponseTime.toFixed(2)}ms`);
  console.log(`🐌 Min Response: ${results.minResponseTime.toFixed(2)}ms`);
  console.log(`🏃 Max Response: ${results.maxResponseTime.toFixed(2)}ms`);
  console.log(`📈 95th Percentile: ${results.p95ResponseTime.toFixed(2)}ms`);
  console.log(`🎯 99th Percentile: ${results.p99ResponseTime.toFixed(2)}ms`);
  
  if (results.errors.length > 0) {
    console.log(`\n🚨 Errors (${results.errors.length}):`);
    const errorCounts = {};
    results.errors.forEach(err => {
      const key = `${err.error} (${err.statusCode || 'N/A'})`;
      errorCounts[key] = (errorCounts[key] || 0) + 1;
    });
    
    Object.entries(errorCounts).forEach(([error, count]) => {
      console.log(`   ${error}: ${count}`);
    });
  }
}

async function runComprehensiveTests() {
  console.log('🇬🇭 EMPAWA GHANA - COMPREHENSIVE PERFORMANCE TESTING');
  console.log('====================================================');
  console.log(`🎯 Target: ${BASE_URL}`);
  console.log(`⏰ Started: ${new Date().toISOString()}`);

  const results = {
    concurrentTests: [],
    spikeTests: [],
    overallStartTime: performance.now()
  };

  // Run concurrent tests for each scenario
  for (const scenario of TEST_SCENARIOS) {
    const concurrentResult = await runConcurrentTest(scenario, CONCURRENT_USERS, REQUESTS_PER_USER);
    formatResults(concurrentResult, `CONCURRENT - ${scenario.name}`);
    results.concurrentTests.push({
      scenario: scenario.name,
      ...concurrentResult
    });

    // Brief pause between tests
    await new Promise(resolve => setTimeout(resolve, 2000));
  }

  // Run spike tests
  for (const scenario of TEST_SCENARIOS.slice(0, 2)) { // Test first 2 scenarios for spikes
    const spikeResult = await runSpikeTest(scenario, 100);
    formatResults(spikeResult, `SPIKE - ${scenario.name}`);
    results.spikeTests.push({
      scenario: scenario.name,
      ...spikeResult
    });

    // Brief pause between spike tests
    await new Promise(resolve => setTimeout(resolve, 3000));
  }

  results.overallEndTime = performance.now();
  results.totalDuration = results.overallEndTime - results.overallStartTime;

  // Overall summary
  console.log('\n🏆 === OVERALL PERFORMANCE SUMMARY ===');
  console.log(`⏱️  Total Test Duration: ${(results.totalDuration / 1000).toFixed(2)}s`);
  
  const allTests = [...results.concurrentTests, ...results.spikeTests];
  const totalRequests = allTests.reduce((sum, test) => sum + test.totalRequests, 0);
  const totalSuccessful = allTests.reduce((sum, test) => sum + test.successfulRequests, 0);
  const totalFailed = allTests.reduce((sum, test) => sum + test.failedRequests, 0);
  const avgSuccessRate = allTests.reduce((sum, test) => sum + test.successRate, 0) / allTests.length;

  console.log(`📊 Total Requests: ${totalRequests}`);
  console.log(`✅ Total Successful: ${totalSuccessful}`);
  console.log(`❌ Total Failed: ${totalFailed}`);
  console.log(`📈 Average Success Rate: ${avgSuccessRate.toFixed(2)}%`);

  // Performance benchmarks
  const avgResponseTimes = allTests.map(test => test.avgResponseTime);
  const overallAvgResponse = avgResponseTimes.reduce((a, b) => a + b, 0) / avgResponseTimes.length;
  
  console.log(`⚡ Overall Avg Response: ${overallAvgResponse.toFixed(2)}ms`);

  // Performance verdict
  console.log('\n🎯 === PERFORMANCE VERDICT ===');
  if (avgSuccessRate >= 99 && overallAvgResponse < 500) {
    console.log('🟢 EXCELLENT: System performs excellently under load');
  } else if (avgSuccessRate >= 95 && overallAvgResponse < 1000) {
    console.log('🟡 GOOD: System handles load well with acceptable performance');
  } else if (avgSuccessRate >= 90 && overallAvgResponse < 2000) {
    console.log('🟠 FAIR: System shows stress under load, optimization recommended');
  } else {
    console.log('🔴 POOR: System struggles under load, immediate optimization required');
  }

  return results;
}

// Main execution
if (import.meta.url === `file://${process.argv[1]}`) {
  runComprehensiveTests()
    .then((results) => {
      console.log('\n✅ Performance testing completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Performance testing failed:', error);
      process.exit(1);
    });
}

export { runComprehensiveTests, makeRequest, PerformanceMetrics };