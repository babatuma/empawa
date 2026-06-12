// Auth redirect utilities for preserving state and modal context

export function requireAuthRedirect(currentPath: string, modalState?: any) {
  // Store return intent
  localStorage.setItem('returnIntent', currentPath);
  
  // Store modal state if provided
  if (modalState) {
    localStorage.setItem('modalState', JSON.stringify(modalState));
  }
  
  // Navigate to auth with return parameter
  const authUrl = `/auth/login?returnTo=${encodeURIComponent(currentPath)}`;
  return authUrl;
}

export function preserveModalState(modalType: string, modalData: any) {
  localStorage.setItem('modalState', JSON.stringify({
    type: modalType,
    data: modalData,
    timestamp: Date.now()
  }));
}

export function getPreservedModalState() {
  const stored = localStorage.getItem('modalState');
  if (!stored) return null;
  
  try {
    const state = JSON.parse(stored);
    // Clear if older than 5 minutes
    if (Date.now() - state.timestamp > 5 * 60 * 1000) {
      localStorage.removeItem('modalState');
      return null;
    }
    return state;
  } catch {
    localStorage.removeItem('modalState');
    return null;
  }
}

export function clearModalState() {
  localStorage.removeItem('modalState');
}