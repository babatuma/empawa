import { z } from 'zod';

/**
 * Enhanced Validation Schemas for Price Intelligence Data Ingestion
 * Robust validation to maintain data quality and prevent corruption
 */

// Enhanced GPS coordinates validation
const gpsCoordinatesSchema = z.object({
  lat: z.number()
    .min(-90, 'Latitude must be between -90 and 90')
    .max(90, 'Latitude must be between -90 and 90')
    .refine(lat => lat >= 4.5 && lat <= 11.5, 'Latitude must be within Ghana bounds (4.5° to 11.5° N)'),
  lng: z.number()
    .min(-180, 'Longitude must be between -180 and 180')
    .max(180, 'Longitude must be between -180 and 180')
    .refine(lng => lng >= -3.5 && lng <= 1.5, 'Longitude must be within Ghana bounds (-3.5° to 1.5° E)')
}).optional();

// Ghana regions enum
const ghanaRegionSchema = z.enum([
  'Greater Accra', 'Ashanti', 'Northern', 'Western', 'Eastern', 
  'Central', 'Volta', 'Upper East', 'Upper West', 'Brong-Ahafo'
], {
  errorMap: () => ({ message: 'Must be a valid Ghana region' })
});

// Ghana cities validation with region mapping
const ghanaCitySchema = z.string()
  .min(2, 'City name must be at least 2 characters')
  .max(50, 'City name must be less than 50 characters')
  .regex(/^[a-zA-Z\s-']+$/, 'City name can only contain letters, spaces, hyphens, and apostrophes');

// Currency validation (Ghana Cedis only)
const currencySchema = z.enum(['GHS', 'ghs'], {
  errorMap: () => ({ message: 'Currency must be GHS (Ghana Cedis)' })
});

// Price validation with reasonable bounds
const priceSchema = z.number()
  .positive('Price must be positive')
  .max(10000, 'Price cannot exceed 10,000 GHS (suspicious high value)')
  .multipleOf(0.01, 'Price can have at most 2 decimal places');

// Quantity validation
const quantitySchema = z.number()
  .positive('Quantity must be positive')
  .max(100000, 'Quantity cannot exceed 100,000 units');

// Quality grade validation
const qualityGradeSchema = z.enum([
  'premium', 'standard', 'basic', 'low', 'mixed'
], {
  errorMap: () => ({ message: 'Quality grade must be one of: premium, standard, basic, low, mixed' })
});

// Market conditions validation
const marketConditionsSchema = z.enum([
  'normal', 'high_activity', 'low_activity', 'closed', 'festival', 'weather_affected'
], {
  errorMap: () => ({ message: 'Invalid market conditions' })
});

// Sale type validation
const saleTypeSchema = z.enum(['cash', 'credit', 'mobile_money'], {
  errorMap: () => ({ message: 'Sale type must be cash, credit, or mobile_money' })
});

// Enhanced Empawa sale validation schema
export const empawaSaleValidationSchema = z.object({
  sellerId: z.number().positive('Seller ID must be positive'),
  buyerId: z.number().positive('Buyer ID must be positive').optional(),
  productSlug: z.string()
    .min(2, 'Product slug must be at least 2 characters')
    .max(100, 'Product slug must be less than 100 characters')
    .regex(/^[a-z0-9_-]+$/, 'Product slug can only contain lowercase letters, numbers, underscores, and hyphens'),
  productName: z.string()
    .min(2, 'Product name must be at least 2 characters')
    .max(200, 'Product name must be less than 200 characters')
    .regex(/^[a-zA-Z0-9\s\-'().,/]+$/, 'Product name contains invalid characters'),
  priceMinor: z.number()
    .int('Price must be an integer (in pesewas)')
    .positive('Price must be positive')
    .max(1000000, 'Price cannot exceed 10,000 GHS (1,000,000 pesewas)'),
  quantity: quantitySchema,
  unit: z.string()
    .min(2, 'Unit must be at least 2 characters')
    .max(20, 'Unit must be less than 20 characters')
    .regex(/^[a-zA-Z\s\/]+$/, 'Unit can only contain letters, spaces, and forward slashes'),
  location: ghanaCitySchema,
  marketName: z.string()
    .min(2, 'Market name must be at least 2 characters')
    .max(100, 'Market name must be less than 100 characters')
    .optional(),
  saleType: saleTypeSchema,
  timestamp: z.string()
    .datetime('Invalid ISO datetime format')
    .refine(date => {
      const parsed = new Date(date);
      const now = new Date();
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      return parsed >= thirtyDaysAgo && parsed <= now;
    }, 'Timestamp must be within the last 30 days and not in the future')
    .optional(),
  gpsCoordinates: gpsCoordinatesSchema
});

// Enhanced field data validation schema
export const fieldDataValidationSchema = z.object({
  collectorId: z.string()
    .min(3, 'Collector ID must be at least 3 characters')
    .max(50, 'Collector ID must be less than 50 characters')
    .regex(/^[A-Z0-9_-]+$/i, 'Collector ID can only contain letters, numbers, underscores, and hyphens'),
  productSlug: z.string()
    .min(2, 'Product slug must be at least 2 characters')
    .max(100, 'Product slug must be less than 100 characters')
    .regex(/^[a-z0-9_-]+$/, 'Product slug can only contain lowercase letters, numbers, underscores, and hyphens'),
  productName: z.string()
    .min(2, 'Product name must be at least 2 characters')
    .max(200, 'Product name must be less than 200 characters'),
  pricePerKg: priceSchema,
  marketName: z.string()
    .min(2, 'Market name must be at least 2 characters')
    .max(100, 'Market name must be less than 100 characters'),
  city: ghanaCitySchema,
  region: ghanaRegionSchema,
  qualityGrade: qualityGradeSchema,
  availabilityStatus: z.enum([
    'available', 'limited', 'out_of_stock', 'seasonal_unavailable'
  ], {
    errorMap: () => ({ message: 'Invalid availability status' })
  }),
  marketConditions: marketConditionsSchema,
  observationNotes: z.string()
    .max(1000, 'Observation notes must be less than 1000 characters')
    .optional(),
  timestamp: z.string()
    .datetime('Invalid ISO datetime format')
    .refine(date => {
      const parsed = new Date(date);
      const now = new Date();
      const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      return parsed >= sevenDaysAgo && parsed <= now;
    }, 'Field data timestamp must be within the last 7 days and not in the future')
    .optional(),
  gpsCoordinates: gpsCoordinatesSchema
});

// Bulk ingestion validation
export const bulkIngestionValidationSchema = z.object({
  records: z.array(
    z.object({
      source: z.enum(['empawa_sale', 'field_data'], {
        errorMap: () => ({ message: 'Source must be empawa_sale or field_data' })
      }),
      data: z.record(z.any()) // Will be validated by specific schemas
    })
  ).min(1, 'Must include at least 1 record')
   .max(1000, 'Cannot process more than 1000 records at once')
});

// Validation middleware factory
export function createValidationMiddleware<T>(schema: z.ZodSchema<T>) {
  return async (req: any, res: any, next: any) => {
    try {
      const validatedData = schema.parse(req.body);
      req.validatedBody = validatedData;
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const formattedErrors = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
          value: err.input
        }));

        return res.status(400).json({
          error: 'Validation failed',
          message: 'Request data does not meet validation requirements',
          details: formattedErrors,
          timestamp: new Date().toISOString()
        });
      }

      // Unexpected validation error
      console.error('Unexpected validation error:', error);
      return res.status(500).json({
        error: 'Internal validation error',
        message: 'An unexpected error occurred during validation'
      });
    }
  };
}

// Export validation middleware for specific endpoints
export const validateEmpawaSale = createValidationMiddleware(empawaSaleValidationSchema);
export const validateFieldData = createValidationMiddleware(fieldDataValidationSchema);
export const validateBulkIngestion = createValidationMiddleware(bulkIngestionValidationSchema);