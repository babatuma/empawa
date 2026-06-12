/**
 * Unified authentication helpers for return intent and auth flow management
 */

import { normalizeGhanaPhone, validateGhanaPhone } from '@shared/utils';

/**
 * Set return intent for post-authentication redirect
 * Stores both in localStorage and URL params for reliability
 */
export function setReturnIntent(returnPath: string, additionalState?: Record<string, any>) {
  const currentPath = window.location.pathname + window.location.search;
  const targetPath = returnPath || currentPath;
  
  // Store in localStorage for persistence across sessions
  localStorage.setItem('returnIntent', targetPath);
  
  // Store additional state (e.g., modal state, cart items, form data)
  if (additionalState) {
    localStorage.setItem('returnState', JSON.stringify(additionalState));
  }
  
  return targetPath;
}

/**
 * Get return intent and clear it to prevent reuse
 */
export function getAndClearReturnIntent(): { returnTo: string; returnState?: any } {
  const urlParams = new URLSearchParams(window.location.search);
  const returnTo = urlParams.get('returnTo') || localStorage.getItem('returnIntent') || '/';
  
  let returnState;
  try {
    const stateData = localStorage.getItem('returnState');
    returnState = stateData ? JSON.parse(stateData) : undefined;
  } catch {
    returnState = undefined;
  }
  
  // Clear stored intent and state
  localStorage.removeItem('returnIntent');
  localStorage.removeItem('returnState');
  
  return { returnTo, returnState };
}

/**
 * Create authentication URL with return intent
 */
export function createAuthUrl(action: 'login' | 'signup' = 'login', returnPath?: string, additionalState?: Record<string, any>): string {
  const targetPath = setReturnIntent(returnPath || window.location.pathname + window.location.search, additionalState);
  return `/auth?returnTo=${encodeURIComponent(targetPath)}`;
}

/**
 * Require authentication with return intent - use this for protected actions
 */
export function requireAuth(action: () => void, returnPath?: string, additionalState?: Record<string, any>) {
  // Check if user is logged in (basic check for session)
  const isLoggedIn = document.cookie.includes('connect.sid') || localStorage.getItem('user');
  
  if (isLoggedIn) {
    action();
  } else {
    // Redirect to auth with return intent
    const authUrl = createAuthUrl('login', returnPath, additionalState);
    window.location.href = authUrl;
  }
}

/**
 * Enhanced Ghana phone validation for forms
 */
export function validateAndFormatGhanaPhone(phone: string): { 
  isValid: boolean; 
  formatted: string; 
  error?: string 
} {
  if (!phone || phone.trim() === '') {
    return { isValid: false, formatted: '', error: 'Phone number is required' };
  }
  
  try {
    const normalized = normalizeGhanaPhone(phone);
    const isValid = validateGhanaPhone(normalized);
    
    if (!isValid) {
      return { 
        isValid: false, 
        formatted: '', 
        error: 'Please enter a valid Ghana phone number (+233XXXXXXXXX, 0XXXXXXXXX, or 233XXXXXXXXX)' 
      };
    }
    
    return { isValid: true, formatted: normalized };
  } catch {
    return { 
      isValid: false, 
      formatted: '', 
      error: 'Invalid phone number format' 
    };
  }
}