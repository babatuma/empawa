/**
 * GradientAvatar - Gradient background avatar component for V2 unified design system
 * 
 * Provides consistent gradient avatars with multiple color themes and fallbacks
 */

import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export interface GradientAvatarProps {
  src?: string;
  fallbackText?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  gradient?: 'blue' | 'green' | 'purple' | 'orange' | 'pink' | 'indigo' | 'emerald' | 'default';
  className?: string;
  testId?: string;
}

export function GradientAvatar({
  src,
  fallbackText,
  size = 'md',
  gradient = 'default',
  className = '',
  testId
}: GradientAvatarProps) {
  const gradientClasses = {
    default: 'bg-gradient-to-br from-green-500 to-blue-500',
    blue: 'bg-gradient-to-br from-blue-500 to-cyan-500',
    green: 'bg-gradient-to-br from-green-500 to-emerald-500',
    purple: 'bg-gradient-to-br from-purple-500 to-pink-500',
    orange: 'bg-gradient-to-br from-orange-500 to-red-500',
    pink: 'bg-gradient-to-br from-pink-500 to-rose-500',
    indigo: 'bg-gradient-to-br from-indigo-500 to-purple-500',
    emerald: 'bg-gradient-to-br from-emerald-500 to-teal-500'
  };

  const sizeClasses = {
    sm: 'w-8 h-8 text-sm',
    md: 'w-16 h-16 text-2xl',
    lg: 'w-20 h-20 text-3xl',
    xl: 'w-24 h-24 text-4xl'
  };

  return (
    <Avatar 
      className={`${sizeClasses[size]} ${className}`}
      data-testid={testId}
    >
      {src && <AvatarImage src={src} alt="Avatar" />}
      <AvatarFallback 
        className={`${gradientClasses[gradient]} text-white font-bold`}
      >
        {fallbackText || '🛍️'}
      </AvatarFallback>
    </Avatar>
  );
}