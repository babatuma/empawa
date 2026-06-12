/**
 * Seller Context Hook - Multi-user and Location Management
 * 
 * Handles edge cases for Ghana market:
 * - Family business operations (husband/wife teams)
 * - Location switching (market day vendors)
 * - Cultural settings (prayer times, holidays)
 */

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useFeatureFlag } from '@/lib/feature-flags';

export interface SellerLocation {
  id: string;
  name: string;
  address: string;
  isActive: boolean;
  marketDays?: string[]; // ['monday', 'wednesday', 'friday']
  coordinates?: { lat: number; lng: number };
}

export interface CulturalSettings {
  timezone: string;
  language: 'en' | 'tw' | 'ga' | 'ha'; // English, Twi, Ga, Hausa
  prayerTimes?: string[]; // ['05:30', '13:00', '15:30', '18:00', '19:30']
  culturalHolidays: Date[];
  respectfulMode: boolean; // No interruptions during prayer/observance
  autoDisableDuringPrayer: boolean;
}

export interface SellerUser {
  id: string;
  name: string;
  role: 'owner' | 'family' | 'employee';
  permissions: string[];
  isActive: boolean;
}

export interface SellerContext {
  // Multi-user support
  currentUser: SellerUser | null;
  sellerUsers: SellerUser[];
  
  // Location management
  currentLocation: SellerLocation | null;
  availableLocations: SellerLocation[];
  
  // Cultural settings
  culturalSettings: CulturalSettings;
  
  // State
  isInPrayerTime: boolean;
  isHolidayToday: boolean;
  shouldRespectCulturalTime: boolean;
}

const DEFAULT_CULTURAL_SETTINGS: CulturalSettings = {
  timezone: 'Africa/Accra',
  language: 'en',
  prayerTimes: [], // Seller can configure if needed
  culturalHolidays: [],
  respectfulMode: false,
  autoDisableDuringPrayer: false
};

export function useSellerContext(): SellerContext & {
  switchLocation: (locationId: string) => void;
  updateCulturalSettings: (settings: Partial<CulturalSettings>) => void;
  switchUser: (userId: string) => void;
} {
  const { user } = useAuth();
  const multiUserEnabled = useFeatureFlag('FF_MULTI_USER_ACCESS');
  const locationSwitchingEnabled = useFeatureFlag('FF_LOCATION_SWITCHING');
  const culturalSettingsEnabled = useFeatureFlag('FF_CULTURAL_SETTINGS');

  // Initialize state
  const [currentUser, setCurrentUser] = useState<SellerUser | null>(() => {
    if (!user) return null;
    return {
      id: user.id.toString(),
      name: user.name || 'Seller',
      role: 'owner',
      permissions: ['all'], // Owner has all permissions
      isActive: true
    };
  });

  const [sellerUsers, setSellerUsers] = useState<SellerUser[]>(() => {
    if (!user) return [];
    return [currentUser!].filter(Boolean);
  });

  const [currentLocation, setCurrentLocation] = useState<SellerLocation | null>(() => {
    // Default location based on seller profile
    return {
      id: 'default',
      name: 'Main Location',
      address: 'Market Location',
      isActive: true
    };
  });

  const [availableLocations, setAvailableLocations] = useState<SellerLocation[]>([
    currentLocation!
  ].filter(Boolean));

  const [culturalSettings, setCulturalSettings] = useState<CulturalSettings>(
    DEFAULT_CULTURAL_SETTINGS
  );

  // Check if currently in prayer time
  const [isInPrayerTime, setIsInPrayerTime] = useState(false);
  const [isHolidayToday, setIsHolidayToday] = useState(false);

  useEffect(() => {
    if (!culturalSettingsEnabled || !culturalSettings.prayerTimes?.length) {
      setIsInPrayerTime(false);
      return;
    }

    const checkPrayerTime = () => {
      const now = new Date();
      const currentTime = now.toTimeString().slice(0, 5); // HH:MM format
      
      // Check if within 15 minutes of any prayer time
      const inPrayer = culturalSettings.prayerTimes!.some(prayerTime => {
        const [prayerHour, prayerMinute] = prayerTime.split(':').map(Number);
        const [currentHour, currentMinute] = currentTime.split(':').map(Number);
        
        const prayerMinutes = prayerHour * 60 + prayerMinute;
        const currentMinutes = currentHour * 60 + currentMinute;
        
        // Within 5 minutes before to 10 minutes after prayer time
        return currentMinutes >= (prayerMinutes - 5) && currentMinutes <= (prayerMinutes + 10);
      });
      
      setIsInPrayerTime(inPrayer);
    };

    checkPrayerTime();
    const interval = setInterval(checkPrayerTime, 60000); // Check every minute

    return () => clearInterval(interval);
  }, [culturalSettings, culturalSettingsEnabled]);

  useEffect(() => {
    if (!culturalSettingsEnabled) {
      setIsHolidayToday(false);
      return;
    }

    const today = new Date();
    const isHoliday = culturalSettings.culturalHolidays.some(holiday => {
      return holiday.toDateString() === today.toDateString();
    });
    
    setIsHolidayToday(isHoliday);
  }, [culturalSettings, culturalSettingsEnabled]);

  const switchLocation = (locationId: string) => {
    if (!locationSwitchingEnabled) return;
    
    const location = availableLocations.find(loc => loc.id === locationId);
    if (location) {
      setCurrentLocation(location);
      // TODO: Trigger inventory/customer sync for new location
    }
  };

  const updateCulturalSettings = (settings: Partial<CulturalSettings>) => {
    if (!culturalSettingsEnabled) return;
    setCulturalSettings(prev => ({ ...prev, ...settings }));
  };

  const switchUser = (userId: string) => {
    if (!multiUserEnabled) return;
    
    const user = sellerUsers.find(u => u.id === userId);
    if (user && user.isActive) {
      setCurrentUser(user);
    }
  };

  const shouldRespectCulturalTime = culturalSettingsEnabled && 
    culturalSettings.respectfulMode && 
    (isInPrayerTime || isHolidayToday);

  return {
    currentUser,
    sellerUsers,
    currentLocation,
    availableLocations,
    culturalSettings,
    isInPrayerTime,
    isHolidayToday,
    shouldRespectCulturalTime,
    switchLocation,
    updateCulturalSettings,
    switchUser
  };
}