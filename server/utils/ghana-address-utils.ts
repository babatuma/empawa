/**
 * Ghana Digital Address System utilities for server-side operations
 */

interface GhanaDigitalAddress {
  code: string;
  region: string;
  district: string;
  area: string;
}

// Major cities and their digital address prefixes
const MAJOR_CITIES = {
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
  
  return {
    code: address,
    region: prefix,
    district: middle,
    area: end,
  };
}

/**
 * Estimates distance between two Ghana digital addresses
 * Uses address structure to determine approximate distance
 */
export function estimateDistanceBetweenAddresses(address1: string, address2: string): number {
  const parsed1 = parseGhanaDigitalAddress(address1);
  const parsed2 = parseGhanaDigitalAddress(address2);
  
  if (!parsed1 || !parsed2) return 15; // Default fallback distance
  
  // Same region = closer distance
  if (parsed1.region === parsed2.region) {
    // Same district = very close
    if (parsed1.district === parsed2.district) {
      // Same area = walking distance
      if (parsed1.area === parsed2.area) {
        return Math.random() * 2 + 0.5; // 0.5-2.5km
      }
      return Math.random() * 8 + 2; // 2-10km
    }
    return Math.random() * 20 + 10; // 10-30km
  }
  
  // Different regions = longer distance
  return Math.random() * 60 + 40; // 40-100km
}

/**
 * Calculates courier suitability score based on digital addresses
 * Higher score = better match
 */
export function calculateCourierSuitabilityScore(
  courierDigitalAddress: string,
  pickupDigitalAddress: string,
  deliveryDigitalAddress: string,
  courierRating: number = 5.0,
  courierExperience: number = 0
): number {
  let score = 0;
  
  // Base score from rating (0-50 points)
  score += (courierRating / 5.0) * 50;
  
  // Experience bonus (0-20 points)
  score += Math.min(courierExperience / 20, 1) * 20;
  
  // Distance scoring (0-30 points)
  if (validateGhanaDigitalAddress(courierDigitalAddress) && validateGhanaDigitalAddress(pickupDigitalAddress)) {
    const distanceToPickup = estimateDistanceBetweenAddresses(courierDigitalAddress, pickupDigitalAddress);
    
    // Closer = higher score
    if (distanceToPickup <= 5) score += 30;
    else if (distanceToPickup <= 15) score += 20;
    else if (distanceToPickup <= 30) score += 10;
    else score += 5;
  } else {
    // No digital address = lower score
    score += 10;
  }
  
  return Math.round(score);
}

/**
 * Gets estimated delivery time based on digital addresses and vehicle type
 */
export function estimateDeliveryTime(
  pickupDigitalAddress: string,
  deliveryDigitalAddress: string,
  vehicleType: string = 'motorbike'
): number {
  const distance = estimateDistanceBetweenAddresses(pickupDigitalAddress, deliveryDigitalAddress);
  
  // Vehicle speed factors (km/h in Accra traffic)
  const speeds = {
    'motorbike': 25,
    'bicycle': 15,
    'car': 20,
    'tricycle': 18,
    'walking': 5
  };
  
  const speed = speeds[vehicleType as keyof typeof speeds] || 20;
  
  // Base travel time + pickup/dropoff time
  const travelTime = (distance / speed) * 60; // minutes
  const handlingTime = 15; // 15 minutes for pickup/dropoff
  
  return Math.round(travelTime + handlingTime);
}

/**
 * Formats Ghana digital address for display
 */
export function formatGhanaAddressDisplay(address: string): string {
  const parsed = parseGhanaDigitalAddress(address);
  if (!parsed) return address;

  const cityName = MAJOR_CITIES[parsed.region as keyof typeof MAJOR_CITIES] || `${parsed.region} Region`;
  return `${address} (${cityName})`;
}