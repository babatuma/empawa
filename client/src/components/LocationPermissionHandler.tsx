import { useState, useEffect } from 'react';
import { MapPin, AlertTriangle, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface LocationPermissionHandlerProps {
  onLocationGranted?: (position: GeolocationPosition) => void;
  onLocationDenied?: () => void;
  children: React.ReactNode;
}

export function LocationPermissionHandler({ 
  onLocationGranted, 
  onLocationDenied, 
  children 
}: LocationPermissionHandlerProps) {
  const [locationStatus, setLocationStatus] = useState<'unknown' | 'granted' | 'denied' | 'requesting'>('unknown');
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    checkLocationPermission();
  }, []);

  const checkLocationPermission = async () => {
    if (!navigator.geolocation) {
      console.log('Geolocation not supported');
      setLocationStatus('denied');
      return;
    }

    try {
      const permission = await navigator.permissions.query({ name: 'geolocation' });
      
      if (permission.state === 'granted') {
        setLocationStatus('granted');
        getCurrentLocation();
      } else if (permission.state === 'denied') {
        setLocationStatus('denied');
        onLocationDenied?.();
      } else {
        setLocationStatus('unknown');
      }
    } catch (error) {
      console.log('Permission API not supported, trying direct geolocation');
      setLocationStatus('unknown');
    }
  };

  const getCurrentLocation = () => {
    setLocationStatus('requesting');
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        console.log('Location granted:', position.coords);
        setLocationStatus('granted');
        onLocationGranted?.(position);
      },
      (error) => {
        console.log('Location access denied or failed:', error);
        setLocationStatus('denied');
        onLocationDenied?.();
        setShowPrompt(false);
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 60000
      }
    );
  };

  const requestLocation = () => {
    setShowPrompt(false);
    getCurrentLocation();
  };

  const handleSkip = () => {
    setShowPrompt(false);
    setLocationStatus('denied');
    onLocationDenied?.();
  };

  // Show location request prompt for Ghana market features
  if (showPrompt) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center mb-4">
              <MapPin className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <CardTitle className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Find Nearby Sellers
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-gray-600 dark:text-gray-400 text-sm text-center">
              Allow location access to find the best prices from sellers near you in Ghana.
            </p>
            <div className="flex gap-3">
              <Button 
                onClick={requestLocation} 
                className="flex-1"
                data-testid="location-allow-button"
              >
                <MapPin className="w-4 h-4 mr-2" />
                Allow Location
              </Button>
              <Button 
                onClick={handleSkip} 
                variant="outline" 
                className="flex-1"
                data-testid="location-skip-button"
              >
                Skip
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}

// Silent location service for background use
export const useLocationService = () => {
  const [location, setLocation] = useState<GeolocationPosition | null>(null);
  const [error, setError] = useState<string | null>(null);

  const requestLocation = async () => {
    if (!navigator.geolocation) {
      setError('Geolocation not supported');
      return false;
    }

    return new Promise<boolean>((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation(position);
          setError(null);
          resolve(true);
        },
        (error) => {
          setError(error.message);
          resolve(false);
        },
        {
          enableHighAccuracy: false,
          timeout: 5000,
          maximumAge: 300000 // 5 minutes
        }
      );
    });
  };

  return { location, error, requestLocation };
};