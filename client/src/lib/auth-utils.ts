export function isUnauthorizedError(error: Error): boolean {
  return /^401: .*/.test(error.message);
}

export function validateGhanaPhoneNumber(phoneNumber: string): boolean {
  // Remove all non-digits
  const cleaned = phoneNumber.replace(/\D/g, '');
  
  // Allow admin phone number as special case
  if (cleaned === '233999999999') {
    return true;
  }
  
  // Check if it's a valid Ghana phone number
  // Should be 9 digits after +233 or 10 digits starting with 0
  if (cleaned.length === 9) {
    // Format: 501234567 (without country code)
    return /^[245][0-9]{8}$/.test(cleaned);
  } else if (cleaned.length === 10) {
    // Format: 0501234567 (with leading zero)
    return /^0[245][0-9]{8}$/.test(cleaned);
  } else if (cleaned.length === 12) {
    // Format: 233501234567 (with country code)
    return /^233[245][0-9]{8}$/.test(cleaned);
  }
  
  return false;
}

export function formatGhanaPhoneNumber(phoneNumber: string): string {
  // Remove all non-digits
  const cleaned = phoneNumber.replace(/\D/g, '');
  
  if (cleaned.length === 9) {
    return `+233${cleaned}`;
  } else if (cleaned.length === 10 && cleaned.startsWith('0')) {
    return `+233${cleaned.substring(1)}`;
  } else if (cleaned.length === 12 && cleaned.startsWith('233')) {
    return `+${cleaned}`;
  }
  
  return phoneNumber; // Return original if can't format
}

export function formatCurrency(amount: number | string | undefined | null): string {
  if (amount === undefined || amount === null || amount === '') {
    return 'GH₵ 0.00';
  }
  
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  
  // Handle NaN case
  if (isNaN(numAmount)) {
    return 'GH₵ 0.00';
  }
  
  return `GH₵ ${numAmount.toFixed(2)}`;
}
