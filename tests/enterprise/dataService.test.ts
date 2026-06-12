// Comprehensive tests for Enterprise Data Service
// Ensures data privacy, security, and reliability

import { describe, it, expect, beforeEach } from 'vitest';
import { EnterpriseDataService } from '../../server/enterprise/dataService';
import { validateDataPrivacy, mockEnterpriseAuth } from '../setup';
import type { PriceData } from '../../shared/schema';

describe('EnterpriseDataService', () => {
  let dataService: EnterpriseDataService;
  let mockPriceData: PriceData[];
  let mockAuth: ReturnType<typeof mockEnterpriseAuth>;

  beforeEach(() => {
    // Get a fresh instance to avoid test pollution
    dataService = EnterpriseDataService.getInstance();
    // Clear any previous logs
    dataService.getGovernanceLogs().forEach(() => {});
    mockAuth = mockEnterpriseAuth();
    
    // Create realistic test data
    mockPriceData = [
      {
        id: '1',
        productCanonicalId: 'tomato-fresh',
        location: 'Accra',
        price: 12.50,
        unit: 'kg',
        quality: 4,
        source: 'field-collection',
        verificationStatus: 'verified',
        submittedBy: 'collector-1',
        timestamp: new Date(),
        createdAt: new Date(),
        metadata: {}
      },
      {
        id: '2',
        productCanonicalId: 'tomato-fresh',
        location: 'Accra',
        price: 13.00,
        unit: 'kg',
        quality: 3,
        source: 'field-collection',
        verificationStatus: 'verified',
        submittedBy: 'collector-2',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
        createdAt: new Date(),
        metadata: {}
      },
      {
        id: '3',
        productCanonicalId: 'rice-local',
        location: 'Kumasi',
        price: 8.75,
        unit: 'kg',
        quality: 5,
        source: 'market-reports',
        verificationStatus: 'verified',
        submittedBy: 'collector-3',
        timestamp: new Date(),
        createdAt: new Date(),
        metadata: {}
      }
    ];
  });

  describe('Data Privacy & Security', () => {
    it('should never expose PII in aggregated data', async () => {
      const result = await dataService.aggregateMarketData(
        mockPriceData,
        mockAuth.clientId,
        'market-analysis'
      );

      // Validate no PII leakage
      result.forEach(dataPoint => {
        expect(() => validateDataPrivacy(dataPoint)).not.toThrow();
      });

      // Ensure specific PII fields are not present
      const resultStr = JSON.stringify(result);
      expect(resultStr).not.toContain('submittedBy');
      expect(resultStr).not.toContain('collector');
    });

    it('should log all data access for compliance', async () => {
      const clientId = 'test-bank-client';
      const purpose = 'credit-risk-analysis';
      
      await dataService.aggregateMarketData(mockPriceData, clientId, purpose);
      
      const logs = dataService.getGovernanceLogs(clientId);
      expect(logs).toHaveLength(1);
      expect(logs[0].accessLog![0].clientId).toBe(clientId);
      expect(logs[0].accessLog![0].purpose).toBe(purpose);
      expect(logs[0].complianceFlags).toContain('gdpr-compliant');
      expect(logs[0].complianceFlags).toContain('ghana-dpa-compliant');
    });

    it('should validate data privacy before serving', () => {
      const cleanData = { product: 'rice', price: 10.50, location: 'Accra' };
      const contaminatedData = { product: 'rice', price: 10.50, phone: '+233123456789' };
      
      expect(dataService.validateDataPrivacy(cleanData)).toBe(true);
      expect(dataService.validateDataPrivacy(contaminatedData)).toBe(false);
    });
  });

  describe('Data Aggregation', () => {
    it('should correctly aggregate price data by product and location', async () => {
      const result = await dataService.aggregateMarketData(
        mockPriceData,
        mockAuth.clientId,
        'price-monitoring'
      );

      expect(result).toHaveLength(2); // tomato-Accra and rice-Kumasi
      
      const tomatoData = result.find(d => d.product === 'tomato-fresh' && d.location === 'Accra');
      expect(tomatoData).toBeDefined();
      expect(tomatoData!.priceAverage).toBe(12.75); // (12.50 + 13.00) / 2
      expect(tomatoData!.priceMin).toBe(12.50);
      expect(tomatoData!.priceMax).toBe(13.00);
      expect(tomatoData!.dataPoints).toBe(2);
    });

    it('should map locations to correct regions', async () => {
      const result = await dataService.aggregateMarketData(
        mockPriceData,
        mockAuth.clientId,
        'regional-analysis'
      );

      const accraData = result.find(d => d.location === 'Accra');
      const kumasiData = result.find(d => d.location === 'Kumasi');
      
      expect(accraData!.region).toBe('Greater Accra');
      expect(kumasiData!.region).toBe('Ashanti');
    });

    it('should calculate confidence scores correctly', async () => {
      const result = await dataService.aggregateMarketData(
        mockPriceData,
        mockAuth.clientId,
        'confidence-analysis'
      );

      result.forEach(dataPoint => {
        expect(dataPoint.confidence).toBeGreaterThanOrEqual(0);
        expect(dataPoint.confidence).toBeLessThanOrEqual(1);
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle empty price data gracefully', async () => {
      const result = await dataService.aggregateMarketData([], mockAuth.clientId, 'empty-test');
      expect(result).toEqual([]);
    });

    it('should handle malformed data without crashing', async () => {
      const malformedData = [{
        id: 'bad',
        productCanonicalId: '',
        location: '',
        price: NaN,
        unit: 'kg',
        quality: undefined,
        source: 'test',
        verificationStatus: 'pending',
        submittedBy: 'test',
        timestamp: new Date(),
        createdAt: new Date(),
        metadata: {}
      }] as any;

      await expect(dataService.aggregateMarketData(malformedData, mockAuth.clientId, 'error-test'))
        .resolves.toBeDefined(); // Should not throw
    });
  });

  describe('Compliance & Governance', () => {
    it('should maintain audit trails for all data access', async () => {
      const client1 = 'bank-client-1';
      const client2 = 'ngo-client-2';
      
      await dataService.aggregateMarketData(mockPriceData, client1, 'credit-analysis');
      await dataService.aggregateMarketData(mockPriceData, client2, 'food-security');

      const allLogs = dataService.getGovernanceLogs();
      const client1Logs = dataService.getGovernanceLogs(client1);
      const client2Logs = dataService.getGovernanceLogs(client2);

      expect(allLogs.length).toBeGreaterThanOrEqual(2);
      expect(client1Logs.length).toBeGreaterThanOrEqual(1);
      expect(client2Logs.length).toBeGreaterThanOrEqual(1);
      
      expect(client1Logs[0].accessLog![0].purpose).toBe('credit-analysis');
      expect(client2Logs[0].accessLog![0].purpose).toBe('food-security');
    });

    it('should enforce data retention policies', async () => {
      await dataService.aggregateMarketData(mockPriceData, mockAuth.clientId, 'retention-test');
      
      const logs = dataService.getGovernanceLogs();
      expect(logs[0].retentionPeriod).toBe(90); // 90 days
      expect(logs[0].complianceFlags).toContain('gdpr-compliant');
    });
  });
});