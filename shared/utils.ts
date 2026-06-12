// Shared utility functions for Empawa
import * as crypto from 'node:crypto';

/**
 * Normalize Ghana phone numbers to international format
 * Handles: +233XXXXXXXXX, 0XXXXXXXXX, and 233XXXXXXXXX formats
 */
export function normalizeGhanaPhone(phone: string): string {
  // Remove all non-digits
  const digits = phone.replace(/\D/g, '');
  
  // Convert to +233 format
  if (digits.startsWith('0')) {
    // Replace leading 0 with +233
    return `+233${digits.slice(1)}`;
  } else if (digits.startsWith('233')) {
    // Add + prefix
    return `+${digits}`;
  } else if (digits.length === 9) {
    // Assume it's missing country code and leading 0
    return `+233${digits}`;
  }
  
  // Return as-is if already in correct format
  return phone.startsWith('+') ? phone : `+${digits}`;
}

/**
 * Detect Ghana mobile network from phone number
 */
export function detectGhanaNetwork(phone: string): string {
  const normalized = normalizeGhanaPhone(phone);
  const lastDigits = normalized.slice(-9, -7); // Get the network identifier digits
  
  // Ghana network prefixes
  if (['24', '25', '26', '27', '28'].includes(lastDigits)) return 'MTN';
  if (['20', '21', '23', '29'].includes(lastDigits)) return 'Vodafone';
  if (['57', '56'].includes(lastDigits)) return 'AirtelTigo';
  
  return 'Unknown';
}

/**
 * Validate Ghana phone number format
 * Accepts: +233XXXXXXXXX, 0XXXXXXXXX, 233XXXXXXXXX formats
 * Returns: boolean indicating if phone is valid Ghana number
 */
export function validateGhanaPhone(phone: string): boolean {
  if (!phone || typeof phone !== 'string') return false;
  
  const normalized = normalizeGhanaPhone(phone);
  
  // Must be +233 followed by 9 digits
  const phoneRegex = /^\+233[0-9]{9}$/;
  return phoneRegex.test(normalized);
}

/**
 * Create a Zod schema for Ghana phone validation
 * Automatically normalizes input before validation
 */
export function createGhanaPhoneSchema(errorMessage?: string) {
  return {
    transform: (phone: string) => normalizeGhanaPhone(phone),
    refine: (phone: string) => validateGhanaPhone(phone),
    errorMessage: errorMessage || 'Please enter a valid Ghana phone number (+233XXXXXXXXX, 0XXXXXXXXX, or 233XXXXXXXXX)'
  };
}

/**
 * Generate stable hash for idempotency keys
 */
export function generateStableHash(data: string): string {
  return crypto.createHash('sha256').update(data).digest('hex').substring(0, 32);
}

/**
 * Scrub PII from logs for security
 */
export function scrubPII(obj: any): string {
  return JSON.stringify(obj, (key, value) => {
    if (typeof value === 'string' && (
      key.toLowerCase().includes('phone') ||
      key.toLowerCase().includes('email') ||
      key.toLowerCase().includes('name')
    )) {
      if (value.length > 8) {
        return `${value.substring(0, 4)}****${value.substring(value.length - 4)}`;
      }
      return '****';
    }
    return value;
  });
}