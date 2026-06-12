/**
 * ColoredIconChip - Colored circular icon component for V2 unified design system
 * 
 * Provides consistent colored icons with multiple color variants and sizes
 */

import React from 'react';
import { LucideIcon } from 'lucide-react';

export interface ColoredIconChipProps {
  icon: LucideIcon;
  color?: 'blue' | 'green' | 'purple' | 'orange' | 'red' | 'gray' | 'indigo' | 'pink' | 'yellow';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  testId?: string;
}

export function ColoredIconChip({
  icon: Icon,
  color = 'blue',
  size = 'md',
  className = '',
  testId
}: ColoredIconChipProps) {
  const colorClasses = {
    blue: 'bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-400',
    green: 'bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-400',
    purple: 'bg-purple-100 text-purple-600 dark:bg-purple-900 dark:text-purple-400',
    orange: 'bg-orange-100 text-orange-600 dark:bg-orange-900 dark:text-orange-400',
    red: 'bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-400',
    gray: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
    indigo: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900 dark:text-indigo-400',
    pink: 'bg-pink-100 text-pink-600 dark:bg-pink-900 dark:text-pink-400',
    yellow: 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900 dark:text-yellow-400'
  };

  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  };

  const iconSizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
    xl: 'w-8 h-8'
  };

  return (
    <div 
      className={`
        ${sizeClasses[size]} 
        ${colorClasses[color]} 
        rounded-full flex items-center justify-center
        ${className}
      `}
      data-testid={testId}
    >
      <Icon className={iconSizeClasses[size]} />
    </div>
  );
}