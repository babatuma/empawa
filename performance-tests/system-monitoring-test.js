#!/usr/bin/env node

/**
 * System Resource Monitoring Test for Empawa Ghana
 * Tests system performance under load with resource monitoring
 */

import http from 'http';
import { performance } from 'perf_hooks';

const BASE_URL = 'http://localhost:5000';

class SystemMonitor {
  constructor() {
    this.metrics = {
      startTime: performance.now(),
      endTime: null,
      testResults: [],
      systemStats: {
        memoryUsage: [],
        responseTimeDistribution: {},
        errorTypes: {},
        throughputHistory: []
      }
    };
  }

  recordMetrics(testName, results) {
    this.metrics.testResults.push({
      testName,
      timestamp: new Date().toISOString(),
      ...results
    });

    // Record memory usage if available
    if (process.memoryUsage) {
      this.metrics.systemStats.memoryUsage.push({
        timestamp: new Date().toISOString(),
        ...process.memoryUsage(),
        testName
      });
    }

    // Record response time distribution
    if (results.responseTimes && results.responseTimes.length > 0) {
      const distribution = this.calculateResponseTimeDistribution(results.responseTimes);
      this.metrics.systemStats.responseTimeDistribution[testName] = distribution;
    }

    // Record throughput
    if (results.requestsPerSecond) {
      this.metrics.systemStats.throughputHistory.push({
        timestamp: new Date().toISOString(),
        testName,
        throughput: results.requestsPerSecond
      });
    }
  }

  calculateResponseTimeDistribution(responseTimes) {
    const sorted = [...responseTimes].sort((a, b) => a - b);
    return {
      min: sorted[0],
      max: sorted[sorted.length - 1],
      p50: sorted[Math.floor(sorted.length * 0.5)],
      p90: sorted[Math.floor(sorted.length * 0.9)],
      p95: sorted[Math.floor(sorted.length * 0.95)],
      p99: sorted[Math.floor(sorted.length * 0.99)],
      avg: sorted.reduce((a, b) => a + b, 0) / sorted.length
    };
  }

  getSystemSummary() {
    this.metrics.endTime = performance.now();
    const totalDuration = this.metrics.endTime - this.metrics.startTime;

    const totalRequests = this.metrics.testResults.reduce((sum, test) => sum + (test.totalRequests || 0), 0);
    const totalSuccessful = this.metrics.testResults.reduce((sum, test) => sum + (test.successfulRequests || 0), 0);
    const totalFailed = this.metrics.testResults.reduce((sum, test) => sum + (test.failedRequests || 0), 0);

    const overallSuccessRate = totalRequests > 0 ? (totalSuccessful / totalRequests) * 100 : 0;
    const overallThroughput = totalRequests / (totalDuration / 1000);

    return {
      duration: totalDuration,
      totalTests: this.metrics.testResults.length,
      totalRequests,
      totalSuccessful,
      totalFailed,
      overallSuccessRate,
      overallThroughput,
      memoryStats: this.getMemoryStats(),
      performanceGrade: this.calculatePerformanceGrade(overallSuccessRate, overallThroughput)
    };
  }

  getMemoryStats() {
    if (this.metrics.systemStats.memoryUsage.length === 0) return null;

    const memoryUsage = this.metrics.systemStats.memoryUsage;
    const latest = memoryUsage[memoryUsage.length - 1];
    const peak = memoryUsage.reduce((max, current) => 
      current.heapUsed > max.heapUsed ? current : max
    );

    return {
      current: {
        heapUsed: Math.round(latest.heapUsed / 1024 / 1024), // MB
        heapTotal: Math.round(latest.heapTotal / 1024 / 1024), // MB
        external: Math.round(latest.external / 1024 / 1024), // MB
        rss: Math.round(latest.rss / 1024 / 1024) // MB
      },
      peak: {
        heapUsed: Math.round(peak.heapUsed / 1024 / 1024), // MB
        heapTotal: Math.round(peak.heapTotal / 1024 / 1024), // MB
        external: Math.round(peak.external / 1024 / 1024), // MB
        rss: Math.round(peak.rss / 1024 / 1024) // MB
      }
    };
  }

  calculatePerformanceGrade(successRate, throughput) {
    if (successRate >= 99 && throughput >= 500) return 'A+';
    if (successRate >= 95 && throughput >= 300) return 'A';
    if (successRate >= 90 && throughput >= 200) return 'B';
    if (successRate >= 80 && throughput >= 100) return 'C';
    return 'D';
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
        'User-Agent': 'Empawa-System-Monitor/1.0',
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
        const responseTime = endTime - startTime;
        
        resolve({
          responseTime,
          success: res.statusCode >= 200 && res.statusCode < 400,
          statusCode: res.statusCode,
          dataSize: responseData.length,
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
        dataSize: 0,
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
        dataSize: 0,
        error: 'Request timeout'
      });
    });

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

async function runBurstTest(concurrency, duration) {
  console.log(`\n⚡ === BURST TEST (${concurrency} concurrent, ${duration}s) ===`);
  
  const results = {
    totalRequests: 0,
    successfulRequests: 0,
    failedRequests: 0,
    responseTimes: [],
    errors: []
  };

  const startTime = performance.now();
  const endTime = startTime + (duration * 1000);
  
  // Create concurrent request streams
  const requestPromises = [];
  
  for (let i = 0; i < concurrency; i++) {
    const requestStream = async () => {
      while (performance.now() < endTime) {
        const result = await makeRequest('GET', '/api/health');
        
        results.totalRequests++;
        results.responseTimes.push(result.responseTime);
        
        if (result.success) {
          results.successfulRequests++;
        } else {
          results.failedRequests++;
          if (result.error) {
            results.errors.push(result.error);
          }
        }
        
        // Brief pause to prevent overwhelming
        await new Promise(resolve => setTimeout(resolve, 10));
      }
    };
    
    requestPromises.push(requestStream());
  }
  
  await Promise.all(requestPromises);
  
  const actualDuration = performance.now() - startTime;
  results.requestsPerSecond = results.totalRequests / (actualDuration / 1000);
  results.successRate = (results.successfulRequests / results.totalRequests) * 100;
  results.duration = actualDuration;
  
  return results;
}

async function runEnduranceTest() {
  console.log('\n🔋 === ENDURANCE TEST (5 concurrent, 10s) ===');
  
  const results = {
    totalRequests: 0,
    successfulRequests: 0,
    failedRequests: 0,
    responseTimes: [],
    errors: [],
    intervals: []
  };

  const concurrency = 5;
  const testDuration = 10; // seconds
  const intervalDuration = 2; // seconds per interval
  
  const startTime = performance.now();
  const endTime = startTime + (testDuration * 1000);
  
  let intervalCount = 0;
  
  while (performance.now() < endTime) {
    const intervalStart = performance.now();
    const intervalEnd = intervalStart + (intervalDuration * 1000);
    
    const intervalResults = {
      requests: 0,
      successful: 0,
      failed: 0,
      avgResponseTime: 0
    };
    
    // Run requests for this interval
    const intervalPromises = [];
    
    for (let i = 0; i < concurrency; i++) {
      const requests = [];
      
      while (performance.now() < intervalEnd) {
        requests.push(
          makeRequest('GET', '/api/ready').then(result => {
            results.totalRequests++;
            intervalResults.requests++;
            results.responseTimes.push(result.responseTime);
            
            if (result.success) {
              results.successfulRequests++;
              intervalResults.successful++;
            } else {
              results.failedRequests++;
              intervalResults.failed++;
              if (result.error) {
                results.errors.push(result.error);
              }
            }
            
            return result;
          })
        );
        
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      
      intervalPromises.push(Promise.all(requests));
    }
    
    await Promise.all(intervalPromises);
    
    intervalResults.avgResponseTime = results.responseTimes
      .slice(-intervalResults.requests)
      .reduce((a, b) => a + b, 0) / intervalResults.requests;
    
    results.intervals.push({
      interval: ++intervalCount,
      ...intervalResults
    });
    
    console.log(`   Interval ${intervalCount}: ${intervalResults.successful}/${intervalResults.requests} successful (${intervalResults.avgResponseTime.toFixed(2)}ms avg)`);
  }
  
  const actualDuration = performance.now() - startTime;
  results.requestsPerSecond = results.totalRequests / (actualDuration / 1000);
  results.successRate = (results.successfulRequests / results.totalRequests) * 100;
  results.duration = actualDuration;
  
  return results;
}

function formatSystemResults(results, testName) {
  console.log(`\n📊 === ${testName} RESULTS ===`);
  console.log(`⏱️  Duration: ${(results.duration / 1000).toFixed(2)}s`);
  console.log(`📈 Total Requests: ${results.totalRequests}`);
  console.log(`✅ Successful: ${results.successfulRequests}`);
  console.log(`❌ Failed: ${results.failedRequests}`);
  console.log(`📊 Success Rate: ${results.successRate.toFixed(2)}%`);
  console.log(`🚀 Requests/sec: ${results.requestsPerSecond.toFixed(2)}`);
  
  if (results.responseTimes && results.responseTimes.length > 0) {
    const sorted = [...results.responseTimes].sort((a, b) => a - b);
    const avg = sorted.reduce((a, b) => a + b, 0) / sorted.length;
    console.log(`⚡ Avg Response: ${avg.toFixed(2)}ms`);
    console.log(`🐌 Min Response: ${sorted[0].toFixed(2)}ms`);
    console.log(`🏃 Max Response: ${sorted[sorted.length - 1].toFixed(2)}ms`);
    console.log(`📈 95th Percentile: ${sorted[Math.floor(sorted.length * 0.95)].toFixed(2)}ms`);
  }
  
  if (results.errors && results.errors.length > 0) {
    console.log(`\n🚨 Errors (${results.errors.length}):`);
    const errorCounts = {};
    results.errors.forEach(err => {
      errorCounts[err] = (errorCounts[err] || 0) + 1;
    });
    
    Object.entries(errorCounts).forEach(([error, count]) => {
      console.log(`   ${error}: ${count}`);
    });
  }
}

async function runComprehensiveSystemTests() {
  console.log('🇬🇭 EMPAWA GHANA - COMPREHENSIVE SYSTEM MONITORING');
  console.log('==================================================');
  console.log(`🎯 Target: ${BASE_URL}`);
  console.log(`⏰ Started: ${new Date().toISOString()}`);
  console.log(`🖥️  Node.js Version: ${process.version}`);
  console.log(`💾 Initial Memory: ${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB`);

  const monitor = new SystemMonitor();

  // Test 1: Low concurrency burst
  const burstLow = await runBurstTest(10, 5);
  formatSystemResults(burstLow, 'LOW CONCURRENCY BURST');
  monitor.recordMetrics('Low Concurrency Burst', burstLow);

  // Brief pause
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Test 2: High concurrency burst
  const burstHigh = await runBurstTest(25, 3);
  formatSystemResults(burstHigh, 'HIGH CONCURRENCY BURST');
  monitor.recordMetrics('High Concurrency Burst', burstHigh);

  // Brief pause
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Test 3: Endurance test
  const endurance = await runEnduranceTest();
  formatSystemResults(endurance, 'ENDURANCE TEST');
  monitor.recordMetrics('Endurance Test', endurance);

  // System summary
  const summary = monitor.getSystemSummary();
  
  console.log('\n🏆 === SYSTEM PERFORMANCE SUMMARY ===');
  console.log(`⏱️  Total Test Duration: ${(summary.duration / 1000).toFixed(2)}s`);
  console.log(`🧪 Total Tests Run: ${summary.totalTests}`);
  console.log(`📊 Total Requests: ${summary.totalRequests}`);
  console.log(`✅ Total Successful: ${summary.totalSuccessful}`);
  console.log(`❌ Total Failed: ${summary.totalFailed}`);
  console.log(`📈 Overall Success Rate: ${summary.overallSuccessRate.toFixed(2)}%`);
  console.log(`🚀 Overall Throughput: ${summary.overallThroughput.toFixed(2)} req/s`);
  console.log(`🎓 Performance Grade: ${summary.performanceGrade}`);

  if (summary.memoryStats) {
    console.log('\n💾 === MEMORY USAGE ANALYSIS ===');
    console.log(`Current Heap: ${summary.memoryStats.current.heapUsed}MB / ${summary.memoryStats.current.heapTotal}MB`);
    console.log(`Peak Heap: ${summary.memoryStats.peak.heapUsed}MB / ${summary.memoryStats.peak.heapTotal}MB`);
    console.log(`Current RSS: ${summary.memoryStats.current.rss}MB`);
    console.log(`Peak RSS: ${summary.memoryStats.peak.rss}MB`);
    console.log(`External Memory: ${summary.memoryStats.current.external}MB`);
  }

  // Performance verdict
  console.log('\n🎯 === FINAL PERFORMANCE VERDICT ===');
  if (summary.performanceGrade === 'A+') {
    console.log('🟢 OUTSTANDING: System exceeds all performance benchmarks');
  } else if (summary.performanceGrade === 'A') {
    console.log('🟢 EXCELLENT: System meets all production requirements');
  } else if (summary.performanceGrade === 'B') {
    console.log('🟡 GOOD: System performs well with minor optimization opportunities');
  } else if (summary.performanceGrade === 'C') {
    console.log('🟠 ADEQUATE: System meets basic requirements but needs optimization');
  } else {
    console.log('🔴 NEEDS WORK: System requires optimization before production deployment');
  }

  return summary;
}

// Main execution
if (import.meta.url === `file://${process.argv[1]}`) {
  runComprehensiveSystemTests()
    .then((summary) => {
      console.log('\n✅ System monitoring completed successfully!');
      console.log(`🎓 Final Grade: ${summary.performanceGrade}`);
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ System monitoring failed:', error);
      process.exit(1);
    });
}

export { runComprehensiveSystemTests, SystemMonitor };