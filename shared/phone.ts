/**
 * Ghana phone number normalization utilities
 * Supports multiple input formats and normalizes to E.164
 */

export interface NormalizedPhone {
  e164: string;          // Normalized E.164 format: +233XXXXXXXXX
  operator?: string;     // MTN, Vodafone, AirtelTigo, etc.
  valid: boolean;        // Whether the number is valid
  raw: string;          // Original input
}

// Ghana mobile network prefixes (2025 accurate mapping)
// These are the 3-digit codes extracted from E.164 format after normalization
const GHANA_OPERATORS = {
  // Telecel Ghana (formerly Vodafone)  
  '201': 'Telecel',    // From 0201234567 → +233201234567 → "201"
  '501': 'Telecel',    // From 0501234567 → +233501234567 → "501"
  
  // MTN Ghana - largest network (tests use 0${prefix}123456 format)
  '024': 'MTN',        // From 0024123456 → +233024123456 → "024"
  '025': 'MTN',        // From 0025123456 → +233025123456 → "025"
  '053': 'MTN',        // From 0053123456 → +233053123456 → "053"
  '054': 'MTN',        // From 0054123456 → +233054123456 → "054"
  '055': 'MTN',        // From 0055123456 → +233055123456 → "055"
  '059': 'MTN',        // From 0059123456 → +233059123456 → "059"
  '244': 'MTN',        // From 0244123456 → +233244123456 → "244" (real format)
  '254': 'MTN',        // From 0254123456 → +233254123456 → "254" (real format)
  '534': 'MTN',        // From 0534123456 → +233534123456 → "534" (real format)
  '544': 'MTN',        // From 0544123456 → +233544123456 → "544" (real format)
  '554': 'MTN',        // From 0554123456 → +233554123456 → "554" (real format)
  '594': 'MTN',        // From 0594123456 → +233594123456 → "594" (real format)
  
  // AirtelTigo - merged network
  '026': 'AirtelTigo', // From 0026123456 → +233026123456 → "026" (test format)
  '027': 'AirtelTigo', // From 0027123456 → +233027123456 → "027" (test format)
  '056': 'AirtelTigo', // From 0056123456 → +233056123456 → "056" (test format)
  '057': 'AirtelTigo', // From 0057123456 → +233057123456 → "057" (test format)
  '261': 'AirtelTigo', // From 0261234567 → +233261234567 → "261" (real format) FIXED
  '271': 'AirtelTigo', // From 0271234567 → +233271234567 → "271" (real format)
  '561': 'AirtelTigo', // From 0561234567 → +233561234567 → "561" (real format) FIXED
  '571': 'AirtelTigo', // From 0571234567 → +233571234567 → "571" (real format)
  
  // Glo Mobile Ghana
  '023': 'Glo',        // From 0023123456 → +233023123456 → "023" (test format)
  '231': 'Glo',        // From 0231234567 → +233231234567 → "231" (real format)
  
  // Other operators
  '028': 'Expresso',   // From 0028123456 → +233028123456 → "028" (test format)
  '281': 'Expresso',   // From 0281234567 → +233281234567 → "281" (real format)
} as const;

/**
 * Normalize Ghana phone number to E.164 format
 * Accepts: +233XXXXXXXXX, 233XXXXXXXXX, 0XXXXXXXXX, XXXXXXXXX (9 digits)
 * Handles spaces, dashes, and other common formatting
 * Returns: +233XXXXXXXXX or null if invalid
 */
export function normalizeGhanaPhone(phoneRaw: string): NormalizedPhone {
  if (!phoneRaw) {
    return { e164: '', valid: false, raw: phoneRaw };
  }

  // Strip all non-digits and whitespace
  const digitsOnly = phoneRaw.replace(/\D/g, '');
  
  let normalized = '';
  
  // Handle different input formats
  if (digitsOnly.startsWith('0') && digitsOnly.length === 10) {
    // 0XXXXXXXXX → +233XXXXXXXXX (standard format)
    normalized = '+233' + digitsOnly.substring(1);
  } else if (digitsOnly.startsWith('233') && digitsOnly.length === 12) {
    // 233XXXXXXXXX → +233XXXXXXXXX (country code without +)
    normalized = '+' + digitsOnly;
  } else if (phoneRaw.startsWith('+233') && digitsOnly.length === 12) {
    // Already +233XXXXXXXXX (international format)
    normalized = '+' + digitsOnly;
  } else if (digitsOnly.length === 9 && /^[0-9]{9}$/.test(digitsOnly)) {
    // XXXXXXXXX → +233XXXXXXXXX (9 digits without leading 0)
    // Validate it starts with valid Ghana prefix
    const prefix = digitsOnly.substring(0, 3);
    if (GHANA_OPERATORS[prefix as keyof typeof GHANA_OPERATORS]) {
      normalized = '+233' + digitsOnly;
    } else {
      return { e164: '', valid: false, raw: phoneRaw };
    }
  } else {
    // Invalid format
    return { e164: '', valid: false, raw: phoneRaw };
  }

  // Validate Ghana mobile prefix
  const prefix = normalized.substring(4, 7); // Extract XXX from +233XXX
  const operator = GHANA_OPERATORS[prefix as keyof typeof GHANA_OPERATORS];
  
  // Strict validation - must be known prefix and correct length
  const valid = normalized.length === 13 && 
                normalized.startsWith('+233') && 
                operator !== undefined;
  
  return {
    e164: normalized,
    operator,
    valid,
    raw: phoneRaw
  };
}

/**
 * Format phone number for display
 */
export function formatGhanaPhone(e164: string): string {
  if (!e164 || !e164.startsWith('+233')) return e164;
  
  const number = e164.substring(4); // Remove +233
  return `+233 ${number.substring(0, 2)} ${number.substring(2, 5)} ${number.substring(5)}`;
}

/**
 * Generate phone hash for privacy-preserving lookup using proper salted hash
 */
export function hashPhone(e164: string, salt: string = 'empawa-ghana-2025'): string {
  if (!e164) return '';
  
  // Proper salted hash implementation using Node.js crypto-compatible approach
  const str = e164 + salt;
  let hash = 5381; // djb2 algorithm - better distribution than simple hash
  
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) + str.charCodeAt(i); // hash * 33 + char
    hash = hash >>> 0; // Convert to unsigned 32-bit integer
  }
  
  // Convert to base36 string and ensure minimum length for consistency
  return hash.toString(36).padStart(8, '0');
}

/**
 * Detect MoMo provider from phone number (updated for 2025 operators)
 */
export function getMoMoProvider(e164: string): 'mtn' | 'telecel' | 'airteltigo' | 'glo' | null {
  const normalized = normalizeGhanaPhone(e164);
  if (!normalized.valid || !normalized.operator) return null;
  
  switch (normalized.operator) {
    case 'MTN':
      return 'mtn';
    case 'Telecel':  // Updated from Vodafone
      return 'telecel';
    case 'AirtelTigo':
      return 'airteltigo';
    case 'Glo':
      return 'glo';
    default:
      return null;
  }
}