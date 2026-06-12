/**
 * MenuCard - Card-based menu section component for V2 unified design system
 * 
 * Provides consistent card layout with optional icons, descriptions,
 * and navigation affordances (ChevronRight)
 */

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ChevronRight } from 'lucide-react';

export interface MenuCardProps {
  title?: string;
  description?: string;
  badge?: {
    text: string;
    variant?: 'default' | 'secondary' | 'destructive' | 'outline';
    className?: string;
  };
  icon?: React.ReactNode;
  onClick?: () => void;
  href?: string;
  showChevron?: boolean;
  children?: React.ReactNode;
  className?: string;
  testId?: string;
  disabled?: boolean;
}

export function MenuCard({
  title,
  description,
  badge,
  icon,
  onClick,
  href,
  showChevron = true,
  children,
  className = '',
  testId,
  disabled = false
}: MenuCardProps) {
  const isClickable = !!(onClick || href);
  
  const content = (
    <Card 
      className={`
        ${isClickable && !disabled ? 'cursor-pointer hover:shadow-md transition-shadow' : ''} 
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        ${className}
      `}
      onClick={disabled ? undefined : onClick}
      data-testid={testId}
    >
      {title && (
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {icon}
              <div>
                <CardTitle className="text-lg">{title}</CardTitle>
                {description && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    {description}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {badge && (
                <Badge 
                  variant={badge.variant || 'default'}
                  className={badge.className}
                >
                  {badge.text}
                </Badge>
              )}
              {isClickable && showChevron && !disabled && (
                <ChevronRight className="w-5 h-5 text-gray-400" />
              )}
            </div>
          </div>
        </CardHeader>
      )}
      {children && (
        <CardContent className={title ? 'pt-0' : undefined}>
          {children}
        </CardContent>
      )}
    </Card>
  );

  if (href && !disabled) {
    return (
      <a href={href} className="block">
        {content}
      </a>
    );
  }

  return content;
}