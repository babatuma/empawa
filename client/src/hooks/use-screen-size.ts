/**
 * Screen Size Detection Hook for POS Responsive Layouts
 * 
 * Detects screen sizes to switch between mobile and tablet POS interfaces
 * Critical for Ghana market - works on budget devices and various screen sizes
 */

import { useState, useEffect } from 'react';

export interface ScreenSize {
  width: number;
  height: number;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
}

// Ghana market device breakpoints
const BREAKPOINTS = {
  mobile: 768,    // < 768px = mobile phones
  tablet: 1024,   // 768px - 1024px = tablets  
  desktop: 1025   // > 1024px = desktop
};

export function useScreenSize(): ScreenSize {
  const [screenSize, setScreenSize] = useState<ScreenSize>(() => {
    if (typeof window === 'undefined') {
      // Server-side rendering default
      return {
        width: 390,  // Common mobile width
        height: 844,
        isMobile: true,
        isTablet: false,
        isDesktop: false
      };
    }
    
    const width = window.innerWidth;
    const height = window.innerHeight;
    
    return {
      width,
      height,
      isMobile: width < BREAKPOINTS.mobile,
      isTablet: width >= BREAKPOINTS.mobile && width < BREAKPOINTS.desktop,
      isDesktop: width >= BREAKPOINTS.desktop
    };
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleResize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      
      setScreenSize({
        width,
        height,
        isMobile: width < BREAKPOINTS.mobile,
        isTablet: width >= BREAKPOINTS.mobile && width < BREAKPOINTS.desktop,
        isDesktop: width >= BREAKPOINTS.desktop
      });
    };

    // Throttled resize handler for performance on budget devices
    let resizeTimeout: NodeJS.Timeout;
    const throttledResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(handleResize, 100);
    };

    window.addEventListener('resize', throttledResize);
    window.addEventListener('orientationchange', handleResize);

    return () => {
      window.removeEventListener('resize', throttledResize);
      window.removeEventListener('orientationchange', handleResize);
      clearTimeout(resizeTimeout);
    };
  }, []);

  return screenSize;
}

// Specific hook for POS layout switching
export function usePOSLayout(): {
  shouldShowPOS: boolean;
  layoutMode: 'mobile' | 'tablet' | 'desktop';
  screenInfo: ScreenSize;
} {
  const screenInfo = useScreenSize();
  
  return {
    shouldShowPOS: screenInfo.isTablet || screenInfo.isDesktop,
    layoutMode: screenInfo.isMobile ? 'mobile' : screenInfo.isTablet ? 'tablet' : 'desktop',
    screenInfo
  };
}