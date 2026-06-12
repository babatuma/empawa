import { useState, useEffect } from 'react';
import { useNetworkStatus, GhanaNetworkOptimizer } from '@/hooks/useNetworkStatus';
import { Skeleton } from '@/components/ui/skeleton';

interface DataEfficientImageProps {
  src: string;
  alt: string;
  className?: string;
  priority?: 'high' | 'low' | boolean;
  placeholder?: string;
  fallback?: React.ReactNode;
}

/**
 * WhatsApp/TikTok-style silent image optimization
 * No visible indicators, no banners, no user interruption
 * All optimization happens transparently in the background
 */
export function DataEfficientImage({
  src,
  alt,
  className = '',
  priority = false,
  placeholder,
  fallback
}: DataEfficientImageProps) {
  const networkStatus = useNetworkStatus();
  const [isLoaded, setIsLoaded] = useState(false);
  const [isError, setIsError] = useState(false);
  const [imageSrc, setImageSrc] = useState<string>('');

  const shouldCompress = GhanaNetworkOptimizer.shouldCompressImages(networkStatus);
  const imageQuality = GhanaNetworkOptimizer.getImageQuality(networkStatus);
  const isHighPriority = priority === 'high' || priority === true;

  useEffect(() => {
    loadImage();
  }, [src, networkStatus.dataMode]);

  const loadImage = () => {
    if (!src) return;

    // Silent compression - no visible indicators
    let optimizedSrc = src;
    
    if (shouldCompress && !src.includes('?')) {
      // Add compression parameters silently
      const qualityParam = imageQuality === 'low' ? 'q_30' : imageQuality === 'medium' ? 'q_60' : 'q_80';
      const formatParam = 'f_auto';
      optimizedSrc = `${src}?${qualityParam}&${formatParam}&c_limit,w_800`;
    }

    setImageSrc(optimizedSrc);

    const img = new Image();
    img.onload = () => {
      setIsLoaded(true);
      setIsError(false);
    };
    img.onerror = () => {
      setIsError(true);
      setIsLoaded(false);
    };
    img.src = optimizedSrc;
  };

  // WhatsApp approach: show skeleton while loading, no alerts
  if (!isLoaded && !isError) {
    return <Skeleton className={`bg-gray-200 dark:bg-gray-700 ${className}`} />;
  }

  // Silent error handling - show skeleton instead of error messages
  if (isError) {
    return fallback || <Skeleton className={`bg-gray-100 dark:bg-gray-800 ${className}`} />;
  }

  // Show optimized image with no visible compression indicators
  return (
    <img
      src={imageSrc}
      alt={alt}
      className={className}
      loading={isHighPriority ? 'eager' : 'lazy'}
      data-testid="efficient-image"
    />
  );
}