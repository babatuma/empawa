// Ghana Digital Address System (GhanaPostGPS) utilities

export interface GhanaDigitalAddress {
  code: string;
  region: string;
  district: string;
  area: string;
}

// Ghana regions and their postal codes
export const GHANA_REGIONS = {
  'AA': 'Greater Accra',
  'AH': 'Ashanti',
  'BA': 'Brong Ahafo',
  'CP': 'Central',
  'EP': 'Eastern',
  'NP': 'Northern', 
  'NR': 'North East',
  'SV': 'Savannah',
  'TV': 'Oti',
  'UE': 'Upper East',
  'UW': 'Upper West',
  'VR': 'Volta',
  'WP': 'Western',
  'WN': 'Western North'
};

// Major cities and their digital address prefixes
export const MAJOR_CITIES = {
  'GA': 'Greater Accra Region',
  'AK': 'Kumasi, Ashanti',
  'TM': 'Tamale, Northern',
  'TP': 'Takoradi, Western',
  'CP': 'Cape Coast, Central',
  'HO': 'Ho, Volta',
  'WA': 'Wa, Upper West',
  'BG': 'Bolgatanga, Upper East'
};

/**
 * Validates Ghana digital address format
 */
export function validateGhanaDigitalAddress(address: string): boolean {
  const regex = /^[A-Z]{2}-[0-9]{3}-[0-9]{4}$/;
  return regex.test(address);
}

/**
 * Parses Ghana digital address to extract components
 */
export function parseGhanaDigitalAddress(address: string): GhanaDigitalAddress | null {
  if (!validateGhanaDigitalAddress(address)) {
    return null;
  }

  const [prefix, middle, end] = address.split('-');
  const cityName = MAJOR_CITIES[prefix as keyof typeof MAJOR_CITIES] || `${prefix} Region`;

  return {
    code: address,
    region: prefix,
    district: middle,
    area: end,
  };
}

/**
 * Formats address for display with city name
 */
export function formatGhanaAddressDisplay(address: string): string {
  const parsed = parseGhanaDigitalAddress(address);
  if (!parsed) return address;

  const cityName = MAJOR_CITIES[parsed.region as keyof typeof MAJOR_CITIES] || `${parsed.region} Region`;
  return `${address} (${cityName})`;
}

/**
 * Estimates distance between two Ghana digital addresses (simplified)
 * In production, this would integrate with actual GPS coordinates
 */
export function estimateDistanceBetweenAddresses(address1: string, address2: string): number {
  const parsed1 = parseGhanaDigitalAddress(address1);
  const parsed2 = parseGhanaDigitalAddress(address2);
  
  if (!parsed1 || !parsed2) return 10; // Default fallback
  
  // Same region = closer distance
  if (parsed1.region === parsed2.region) {
    // Same district = very close
    if (parsed1.district === parsed2.district) {
      return Math.random() * 5 + 1; // 1-6km
    }
    return Math.random() * 15 + 5; // 5-20km
  }
  
  // Different regions = longer distance
  return Math.random() * 40 + 20; // 20-60km
}

/**
 * Sample digital addresses for testing
 */
export const SAMPLE_ADDRESSES = {
  accra: [
    'GA-123-4567', 'GA-456-7890', 'GA-789-0123',
    'GA-234-5678', 'GA-567-8901', 'GA-890-1234'
  ],
  kumasi: [
    'AK-345-6789', 'AK-678-9012', 'AK-901-2345',
    'AK-234-5670', 'AK-567-8903', 'AK-890-1236'
  ],
  other: [
    'TM-456-7890', 'TP-789-0123', 'CP-123-4560',
    'HO-456-7893', 'WA-789-0126', 'BG-123-4569'
  ]
};