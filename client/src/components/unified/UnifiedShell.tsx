/**
 * UnifiedShell - Main container component for V2 unified design system
 * 
 * Provides consistent shell structure with hero identity section,
 * card-based layout, and responsive design patterns
 */

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Wifi, WifiOff } from 'lucide-react';

export interface UnifiedShellProps {
  children: React.ReactNode;
  
  // Hero section props
  userAvatar?: React.ReactNode;
  userName?: string;
  userSubtitle?: string;
  heroAction?: React.ReactNode;
  
  // Network status
  isOnline?: boolean;
  isSyncing?: boolean;
  pendingCount?: number;
  
  // Layout options
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  spacing?: 'compact' | 'normal' | 'relaxed';
  showNetworkStatus?: boolean;
  
  // Container props
  className?: string;
  testId?: string;
}

export function UnifiedShell({
  children,
  userAvatar,
  userName,
  userSubtitle,
  heroAction,
  isOnline = true,
  isSyncing = false,
  pendingCount = 0,
  maxWidth = 'md',
  spacing = 'normal',
  showNetworkStatus = false,
  className = '',
  testId
}: UnifiedShellProps) {
  const maxWidthClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md sm:max-w-2xl',
    lg: 'max-w-lg sm:max-w-4xl',
    xl: 'max-w-xl sm:max-w-6xl',
    '2xl': 'max-w-2xl sm:max-w-7xl'
  };
  
  const spacingClasses = {
    compact: 'space-y-3 sm:space-y-4',
    normal: 'space-y-4 sm:space-y-6',
    relaxed: 'space-y-6 sm:space-y-8'
  };

  return (
    <div 
      className={`min-h-screen bg-gray-50 dark:bg-gray-900 pb-20 ${className}`}
      data-testid={testId}
    >
      <div className={`${maxWidthClasses[maxWidth]} mx-auto p-3 sm:p-4 ${spacingClasses[spacing]}`}>
        
        {/* Network Status Indicator */}
        {showNetworkStatus && (
          <div className="flex justify-center">
            <Badge 
              className={`${
                isOnline 
                  ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                  : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
              } transition-all duration-300`}
            >
              {isOnline ? (
                <>
                  <Wifi className="w-3 h-3 mr-1" />
                  {isSyncing ? 'Syncing...' : 'Online'}
                  {pendingCount > 0 && !isSyncing && ` • ${pendingCount} pending`}
                </>
              ) : (
                <>
                  <WifiOff className="w-3 h-3 mr-1" />
                  Offline {pendingCount > 0 && `• ${pendingCount} queued`}
                </>
              )}
            </Badge>
          </div>
        )}

        {/* Hero Identity Section */}
        {(userAvatar || userName) && (
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                {userAvatar}
                {userName && (
                  <div className="flex-1">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                      {userName}
                    </h2>
                    {userSubtitle && (
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {userSubtitle}
                      </p>
                    )}
                  </div>
                )}
                {heroAction && (
                  <div className="flex-shrink-0">
                    {heroAction}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Main Content Area */}
        {children}
      </div>
    </div>
  );
}