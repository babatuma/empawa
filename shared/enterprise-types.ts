// Enterprise Intelligence Platform Types
// Separate from consumer types to maintain clear boundaries

import { z } from 'zod';

// Enterprise API Authentication
export const EnterpriseApiKeySchema = z.object({
  id: z.string(),
  clientId: z.string(),
  clientSecret: z.string().optional(), // Only for secure storage
  permissions: z.array(z.enum([
    'read:market-data',
    'read:aggregated-analytics', 
    'read:price-trends',
    'read:supply-chain-data',
    'read:economic-indicators'
  ])),
  rateLimit: z.number().default(1000), // requests per hour
  isActive: z.boolean().default(true),
  createdAt: z.date(),
  expiresAt: z.date().optional()
});

// Aggregated Market Data (No PII)
export const MarketDataPointSchema = z.object({
  product: z.string(),
  location: z.string(),
  priceAverage: z.number(),
  priceMin: z.number(),
  priceMax: z.number(),
  availability: z.enum(['high', 'medium', 'low', 'out-of-stock']),
  qualityScore: z.number().min(1).max(5),
  dataPoints: z.number(), // Number of reports aggregated
  timestamp: z.date(),
  region: z.string(),
  marketType: z.enum(['wholesale', 'retail', 'mixed']),
  confidence: z.number().min(0).max(1) // Data reliability score
});

// Economic Indicators (Derived Data)
export const EconomicIndicatorSchema = z.object({
  indicatorType: z.enum([
    'price-volatility',
    'supply-availability', 
    'demand-trends',
    'seasonal-patterns',
    'inflation-pressure'
  ]),
  category: z.string(), // e.g., 'food-staples', 'construction'
  value: z.number(),
  trend: z.enum(['increasing', 'decreasing', 'stable', 'volatile']),
  regionCoverage: z.array(z.string()),
  timeframe: z.enum(['daily', 'weekly', 'monthly', 'quarterly']),
  lastUpdated: z.date(),
  metadata: z.record(z.unknown()).optional()
});

// Enterprise Customer Management
export const EnterpriseCustomerSchema = z.object({
  id: z.string(),
  organizationName: z.string(),
  industry: z.enum([
    'financial-services',
    'government',
    'ngo-development',
    'supply-chain',
    'agriculture',
    'research-academic'
  ]),
  contactEmail: z.string().email(),
  subscriptionTier: z.enum(['basic', 'premium', 'enterprise', 'custom']),
  dataAccess: z.array(z.string()), // Product categories they can access
  slaLevel: z.enum(['standard', 'priority', 'critical']),
  monthlyApiLimit: z.number(),
  isActive: z.boolean().default(true),
  createdAt: z.date(),
  billingCycle: z.enum(['monthly', 'quarterly', 'annually'])
});

// Data Privacy Compliance
export const DataGovernanceMetaSchema = z.object({
  dataSource: z.enum(['field-collection', 'consumer-aggregated', 'public-feeds']),
  privacyLevel: z.enum(['public', 'aggregated', 'anonymized', 'restricted']),
  retentionPeriod: z.number(), // days
  accessLog: z.array(z.object({
    clientId: z.string(),
    accessTime: z.date(),
    dataRequested: z.string(),
    purpose: z.string()
  })).optional(),
  complianceFlags: z.array(z.enum([
    'gdpr-compliant',
    'ghana-dpa-compliant',
    'anonymized',
    'aggregated-only'
  ]))
});

// Export types
export type EnterpriseApiKey = z.infer<typeof EnterpriseApiKeySchema>;
export type MarketDataPoint = z.infer<typeof MarketDataPointSchema>;
export type EconomicIndicator = z.infer<typeof EconomicIndicatorSchema>;
export type EnterpriseCustomer = z.infer<typeof EnterpriseCustomerSchema>;
export type DataGovernanceMeta = z.infer<typeof DataGovernanceMetaSchema>;