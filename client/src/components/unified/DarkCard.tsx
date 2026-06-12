/**
 * DarkCard - Premium dark gradient card component for unified seller experience
 * 
 * Provides consistent visual language across Setup, Settings, and Organization routes
 * with status indicators, action CTAs, and mobile-first responsive design
 */

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ChevronRight, CheckCircle, Clock, AlertCircle } from 'lucide-react';

export type DarkCardStatus = 'pending' | 'in_progress' | 'completed' | 'warning';

export interface DarkCardProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  status?: DarkCardStatus;
  statusText?: string;
  badge?: React.ReactNode;
  action?: {
    label: string;
    onClick: () => void;
    variant?: 'default' | 'outline' | 'secondary';
  };
  children?: React.ReactNode;
  className?: string;
  testId?: string;
  onClick?: () => void;
}

const statusConfig = {
  pending: {
    icon: Clock,
    badge: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    text: 'Pending'
  },
  in_progress: {
    icon: Clock,
    badge: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    text: 'In Progress'
  },
  completed: {
    icon: CheckCircle,
    badge: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    text: 'Completed'
  },
  warning: {
    icon: AlertCircle,
    badge: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
    text: 'Needs Attention'
  }
};

export function DarkCard({
  title,
  description,
  icon,
  status,
  statusText,
  badge,
  action,
  children,
  className = '',
  testId,
  onClick
}: DarkCardProps) {
  const StatusIcon = status ? statusConfig[status].icon : null;
  const isClickable = Boolean(onClick); // Only card-level onClick makes card clickable

  return (
    <Card 
      className={`
        relative overflow-hidden transition-all duration-300 
        bg-gradient-to-br from-gray-900 to-gray-800 
        dark:from-gray-800 dark:to-gray-900
        border-gray-700 dark:border-gray-600
        hover:shadow-lg hover:scale-[1.02]
        ${isClickable ? 'cursor-pointer' : ''}
        ${className}
      `}
      onClick={onClick}
      data-testid={testId}
    >
      <CardContent className="p-4 sm:p-6">
        {/* Header with Icon and Status */}
        <div className="flex items-start justify-between gap-3 mb-3 flex-wrap">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {icon && (
              <div className="flex-shrink-0 w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-white/10 dark:bg-gray-700/50 flex items-center justify-center">
                {icon}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <h3 className="text-lg sm:text-xl font-semibold text-white line-clamp-2">
                {title}
              </h3>
              {description && (
                <p className="text-sm text-gray-300 dark:text-gray-400 mt-1 line-clamp-2">
                  {description}
                </p>
              )}
            </div>
          </div>
          
          {badge || (status && (
            <Badge className={`${statusConfig[status].badge} flex items-center gap-1 text-xs flex-shrink-0 whitespace-nowrap`}>
              {StatusIcon && <StatusIcon className="w-3 h-3" />}
              {statusText || statusConfig[status].text}
            </Badge>
          ))}
        </div>

        {/* Content Area */}
        {children && (
          <div className="mb-4 text-gray-200 dark:text-gray-300">
            {children}
          </div>
        )}

        {/* Action Button */}
        {action && (
          <div className="flex justify-end">
            <Button
              type="button"
              variant={action.variant || 'secondary'}
              size="sm"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                action.onClick();
              }}
              className="gap-2 min-h-[44px] touch-manipulation"
              data-testid={`${testId}-action`}
            >
              {action.label}
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}

        {/* Hover indicator for clickable cards */}
        {isClickable && !action && (
          <div className="absolute top-4 right-4">
            <ChevronRight className="w-5 h-5 text-gray-400 dark:text-gray-500" />
          </div>
        )}
      </CardContent>
    </Card>
  );
}