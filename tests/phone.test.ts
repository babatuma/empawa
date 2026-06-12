/**
 * Comprehensive tests for Ghana phone normalization utilities
 * Tests all operator mappings, input formats, and edge cases
 */

import { describe, it, expect } from 'vitest';
import { 
  normalizeGhanaPhone, 
  formatGhanaPhone, 
  hashPhone, 
  getMoMoProvider,
  type NormalizedPhone 
} from '../shared/phone';

describe('Ghana Phone Normalization', () => {
  describe('normalizeGhanaPhone', () => {
    
    describe('Standard 10-digit format (0XXXXXXXXX)', () => {
      it('should normalize MTN numbers correctly', () => {
        const testCases = [
          { input: '0244123456', expected: '+233244123456', operator: 'MTN' },
          { input: '0254123456', expected: '+233254123456', operator: 'MTN' },
          { input: '0534123456', expected: '+233534123456', operator: 'MTN' },
          { input: '0544123456', expected: '+233544123456', operator: 'MTN' },
          { input: '0554123456', expected: '+233554123456', operator: 'MTN' },
          { input: '0594123456', expected: '+233594123456', operator: 'MTN' },
        ];

        testCases.forEach(({ input, expected, operator }) => {
          const result = normalizeGhanaPhone(input);
          expect(result.e164).toBe(expected);
          expect(result.operator).toBe(operator);
          expect(result.valid).toBe(true);
          expect(result.raw).toBe(input);
        });
      });

      it('should normalize Telecel numbers correctly', () => {
        const testCases = [
          { input: '0201234567', expected: '+233201234567', operator: 'Telecel' },
          { input: '0501234567', expected: '+233501234567', operator: 'Telecel' },
        ];

        testCases.forEach(({ input, expected, operator }) => {
          const result = normalizeGhanaPhone(input);
          expect(result.e164).toBe(expected);
          expect(result.operator).toBe(operator);
          expect(result.valid).toBe(true);
        });
      });

      it('should normalize AirtelTigo numbers correctly', () => {
        const testCases = [
          { input: '0261234567', expected: '+233261234567', operator: 'AirtelTigo' },
          { input: '0271234567', expected: '+233271234567', operator: 'AirtelTigo' },
          { input: '0561234567', expected: '+233561234567', operator: 'AirtelTigo' },
          { input: '0571234567', expected: '+233571234567', operator: 'AirtelTigo' },
        ];

        testCases.forEach(({ input, expected, operator }) => {
          const result = normalizeGhanaPhone(input);
          expect(result.e164).toBe(expected);
          expect(result.operator).toBe(operator);
          expect(result.valid).toBe(true);
        });
      });

      it('should normalize Glo numbers correctly', () => {
        const result = normalizeGhanaPhone('0231234567');
        expect(result.e164).toBe('+233231234567');
        expect(result.operator).toBe('Glo');
        expect(result.valid).toBe(true);
      });

      it('should normalize Expresso numbers correctly', () => {
        const result = normalizeGhanaPhone('0281234567');
        expect(result.e164).toBe('+233281234567');
        expect(result.operator).toBe('Expresso');
        expect(result.valid).toBe(true);
      });
    });

    describe('International format (+233XXXXXXXXX)', () => {
      it('should handle already formatted international numbers', () => {
        const testCases = [
          '+233244123456',
          '+233 244 123 456',
          '+233-244-123-456',
          '+233.244.123.456',
        ];

        testCases.forEach(input => {
          const result = normalizeGhanaPhone(input);
          expect(result.e164).toBe('+233244123456');
          expect(result.operator).toBe('MTN');
          expect(result.valid).toBe(true);
        });
      });
    });

    describe('Country code without + (233XXXXXXXXX)', () => {
      it('should handle country code format', () => {
        const testCases = [
          '233244123456',
          '233 244 123 456',
          '233-244-123-456',
        ];

        testCases.forEach(input => {
          const result = normalizeGhanaPhone(input);
          expect(result.e164).toBe('+233244123456');
          expect(result.operator).toBe('MTN');
          expect(result.valid).toBe(true);
        });
      });
    });

    describe('9-digit format without leading 0 (XXXXXXXXX)', () => {
      it('should normalize 9-digit MTN numbers', () => {
        const result = normalizeGhanaPhone('244123456');
        expect(result.e164).toBe('+233244123456');
        expect(result.operator).toBe('MTN');
        expect(result.valid).toBe(true);
      });

      it('should normalize 9-digit AirtelTigo numbers', () => {
        const result = normalizeGhanaPhone('271234567');
        expect(result.e164).toBe('+233271234567');
        expect(result.operator).toBe('AirtelTigo');
        expect(result.valid).toBe(true);
      });

      it('should reject 9-digit numbers with invalid prefixes', () => {
        const result = normalizeGhanaPhone('999123456');
        expect(result.valid).toBe(false);
        expect(result.e164).toBe('');
      });
    });

    describe('Edge cases and validation', () => {
      it('should reject empty input', () => {
        const result = normalizeGhanaPhone('');
        expect(result.valid).toBe(false);
        expect(result.e164).toBe('');
      });

      it('should reject null/undefined input', () => {
        const result = normalizeGhanaPhone(null as any);
        expect(result.valid).toBe(false);
      });

      it('should reject invalid formats', () => {
        const invalidInputs = [
          '123',                    // Too short
          '12345678901234567890',   // Too long
          '02341234567890',         // Too long with 0 prefix
          '01234567890',            // Invalid prefix 012
          'abcdefghijk',           // Non-numeric
          '+1234567890',           // Wrong country code
        ];

        invalidInputs.forEach(input => {
          const result = normalizeGhanaPhone(input);
          expect(result.valid).toBe(false);
          expect(result.raw).toBe(input);
        });
      });

      it('should reject unknown operator prefixes', () => {
        const result = normalizeGhanaPhone('0991234567');
        expect(result.valid).toBe(false);
        expect(result.operator).toBeUndefined();
      });

      it('should handle numbers with various separators', () => {
        const formats = [
          '024-412-3456',
          '024 412 3456',
          '024.412.3456',
          '024_412_3456',
          '(024) 412-3456',
        ];

        formats.forEach(input => {
          const result = normalizeGhanaPhone(input);
          expect(result.e164).toBe('+233244123456');
          expect(result.valid).toBe(true);
        });
      });
    });

    describe('Operator mapping accuracy (2025)', () => {
      it('should correctly map MTN prefixes', () => {
        const mtnPrefixes = ['024', '025', '053', '054', '055', '059'];
        mtnPrefixes.forEach(prefix => {
          const result = normalizeGhanaPhone(`0${prefix}123456`);
          expect(result.operator).toBe('MTN');
          expect(result.valid).toBe(true);
        });
      });

      it('should correctly map AirtelTigo prefixes (fixed)', () => {
        const airtelTigoPrefixes = ['026', '027', '056', '057'];
        airtelTigoPrefixes.forEach(prefix => {
          const result = normalizeGhanaPhone(`0${prefix}123456`);
          expect(result.operator).toBe('AirtelTigo');
          expect(result.valid).toBe(true);
        });
      });

      it('should correctly map Glo prefix (fixed)', () => {
        const result = normalizeGhanaPhone('0231234567');
        expect(result.operator).toBe('Glo');
        expect(result.valid).toBe(true);
      });
    });
  });

  describe('formatGhanaPhone', () => {
    it('should format valid E.164 numbers for display', () => {
      expect(formatGhanaPhone('+233244123456')).toBe('+233 24 412 3456');
      expect(formatGhanaPhone('+233201234567')).toBe('+233 20 123 4567');
    });

    it('should return input unchanged for invalid format', () => {
      expect(formatGhanaPhone('invalid')).toBe('invalid');
      expect(formatGhanaPhone('')).toBe('');
      expect(formatGhanaPhone('+1234567890')).toBe('+1234567890');
    });
  });

  describe('hashPhone', () => {
    it('should generate consistent hashes', () => {
      const phone = '+233244123456';
      const hash1 = hashPhone(phone);
      const hash2 = hashPhone(phone);
      expect(hash1).toBe(hash2);
      expect(hash1).toHaveLength(8);
    });

    it('should generate different hashes for different numbers', () => {
      const hash1 = hashPhone('+233244123456');
      const hash2 = hashPhone('+233201234567');
      expect(hash1).not.toBe(hash2);
    });

    it('should generate different hashes with different salts', () => {
      const phone = '+233244123456';
      const hash1 = hashPhone(phone, 'salt1');
      const hash2 = hashPhone(phone, 'salt2');
      expect(hash1).not.toBe(hash2);
    });

    it('should handle empty input', () => {
      expect(hashPhone('')).toBe('');
    });

    it('should use proper djb2 algorithm characteristics', () => {
      const phone = '+233244123456';
      const hash = hashPhone(phone);
      // Should be 8 characters (padded)
      expect(hash).toHaveLength(8);
      // Should be base36 (0-9, a-z)
      expect(hash).toMatch(/^[0-9a-z]{8}$/);
    });
  });

  describe('getMoMoProvider', () => {
    it('should detect MTN provider', () => {
      const mtnNumbers = [
        '+233244123456',
        '+233254123456', 
        '+233534123456',
        '+233544123456',
        '+233554123456',
        '+233594123456',
      ];

      mtnNumbers.forEach(number => {
        expect(getMoMoProvider(number)).toBe('mtn');
      });
    });

    it('should detect Telecel provider (updated from Vodafone)', () => {
      expect(getMoMoProvider('+233201234567')).toBe('telecel');
      expect(getMoMoProvider('+233501234567')).toBe('telecel');
    });

    it('should detect AirtelTigo provider', () => {
      const airtelTigoNumbers = [
        '+233261234567',
        '+233271234567',  // Fixed mapping
        '+233561234567',  // Fixed mapping
        '+233571234567',  // Fixed mapping
      ];

      airtelTigoNumbers.forEach(number => {
        expect(getMoMoProvider(number)).toBe('airteltigo');
      });
    });

    it('should detect Glo provider', () => {
      expect(getMoMoProvider('+233231234567')).toBe('glo');
    });

    it('should return null for invalid numbers', () => {
      expect(getMoMoProvider('invalid')).toBeNull();
      expect(getMoMoProvider('')).toBeNull();
      expect(getMoMoProvider('+1234567890')).toBeNull();
    });

    it('should return null for unsupported operators', () => {
      expect(getMoMoProvider('+233281234567')).toBeNull(); // Expresso
    });
  });

  describe('Integration tests', () => {
    it('should handle real-world Ghana phone number scenarios', () => {
      const realWorldCases = [
        // WhatsApp format
        { input: '0244 123 456', expected: '+233244123456', provider: 'mtn' },
        // International dialing
        { input: '+233 20 123 4567', expected: '+233201234567', provider: 'telecel' },
        // Copy-paste from contacts
        { input: '233-27-123-4567', expected: '+233271234567', provider: 'airteltigo' },
        // 9-digit shorthand
        { input: '231234567', expected: '+233231234567', provider: 'glo' },
      ];

      realWorldCases.forEach(({ input, expected, provider }) => {
        const normalized = normalizeGhanaPhone(input);
        expect(normalized.e164).toBe(expected);
        expect(normalized.valid).toBe(true);
        expect(getMoMoProvider(normalized.e164)).toBe(provider);
      });
    });

    it('should maintain data integrity across all functions', () => {
      const testPhone = '0244123456';
      
      // Normalize
      const normalized = normalizeGhanaPhone(testPhone);
      expect(normalized.valid).toBe(true);
      
      // Format for display
      const formatted = formatGhanaPhone(normalized.e164);
      expect(formatted).toBe('+233 24 412 3456');
      
      // Hash for privacy
      const hashed = hashPhone(normalized.e164);
      expect(hashed).toHaveLength(8);
      
      // Detect provider
      const provider = getMoMoProvider(normalized.e164);
      expect(provider).toBe('mtn');
    });
  });
});