// Enterprise-grade testing setup for Empawa Intelligence Platform
import { beforeEach, afterEach, vi } from 'vitest';

// Global test configuration
beforeEach(() => {
  // Clear all mocks before each test
  vi.clearAllMocks();
  
  // Reset environment variables for consistent testing
  process.env.NODE_ENV = 'test';
  process.env.DATABASE_URL = 'test://localhost:5432/empawa_test';
});

afterEach(() => {
  // Cleanup after each test
  vi.clearAllTimers();
  vi.resetModules();
});

// Test utilities for data privacy validation
export const validateDataPrivacy = (data: any) => {
  // Ensure no PII leaks in enterprise APIs
  const piiFields = ['phone', 'email', 'personalId', 'ghanaCard'];
  const dataStr = JSON.stringify(data);
  
  for (const field of piiFields) {
    if (dataStr.includes(field) && data[field]) {
      throw new Error(`PII field '${field}' detected in enterprise API response`);
    }
  }
};

export const validateApiResponse = (response: any, expectedStructure: any) => {
  // Validate API contract compliance
  if (!response || typeof response !== 'object') {
    throw new Error('Invalid API response structure');
  }
  
  for (const key in expectedStructure) {
    if (!(key in response)) {
      throw new Error(`Missing required field '${key}' in API response`);
    }
  }
};

// Mock enterprise authentication for testing
export const mockEnterpriseAuth = () => ({
  apiKey: 'test-api-key-12345',
  clientId: 'test-client-id',
  roles: ['data-reader', 'analytics-viewer'],
  permissions: ['read:market-data', 'read:aggregated-analytics']
});