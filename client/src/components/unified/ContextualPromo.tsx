/**
 * ContextualPromo - Smart contextual promotion component
 * 
 * Surfaces high-value cross-route CTAs to guide sellers through their journey
 */

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ChevronRight, Sparkles, Users, Settings, TrendingUp } from 'lucide-react';

export type PromoType = 'setup_to_settings' | 'settings_to_organization' | 'organization_to_analytics';

export interface ContextualPromoProps {
  type: PromoType;
  className?: string;
  testId?: string;
  onAction?: () => void;
  compact?: boolean;
}

const promoConfig = {
  setup_to_settings: {
    icon: Settings,
    title: 'Ready for Business Settings?',
    description: 'Manage operations, team & growth from your business dashboard',
    actionLabel: 'Go to Business Settings',
    href: '/seller/settings',
    badge: 'Next Step',
    gradient: 'from-blue-500 to-green-500',
    disabled: false
  },
  settings_to_organization: {
    icon: Users,
    title: 'Ready to Add Staff?',
    description: 'Set up your organization profile to scale with team members & partners',
    actionLabel: 'Set up Organization',
    href: '/organization/setup',
    badge: 'Scale Up',
    gradient: 'from-green-500 to-purple-500',
    disabled: false
  },
  organization_to_analytics: {
    icon: TrendingUp,
    title: 'Track Team Performance',
    description: 'Monitor your team\'s success with advanced analytics (coming soon)',
    actionLabel: 'View Analytics',
    href: '#', // Future analytics route
    badge: 'Coming Soon',
    gradient: 'from-purple-500 to-orange-500',
    disabled: true
  }
};

export function ContextualPromo({
  type,
  className = '',
  testId,
  onAction,
  compact = false
}: ContextualPromoProps) {
  const config = promoConfig[type];
  
  // Handle missing config gracefully
  if (!config) {
    console.warn(`ContextualPromo: Unknown type "${type}"`);
    return null;
  }
  
  const Icon = config.icon;

  const handleAction = () => {
    if (config.disabled) return;
    
    if (onAction) {
      onAction();
    } else if (config.href && config.href !== '#') {
      window.location.href = config.href;
    }
  };

  if (compact) {
    return (
      <div 
        className={`
          relative overflow-hidden rounded-lg p-4 cursor-pointer transition-all duration-300 hover:scale-[1.02]
          bg-gradient-to-r ${config.gradient} ${config.disabled ? 'opacity-50' : ''}
          ${className}
        `}
        onClick={handleAction}
        data-testid={testId}
      >
        <div className="flex items-center gap-3 text-white">
          <Icon className="w-5 h-5 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold truncate">{config.title}</div>
          </div>
          <ChevronRight className="w-4 h-4 flex-shrink-0" />
        </div>
      </div>
    );
  }

  return (
    <Card 
      className={`
        relative overflow-hidden transition-all duration-300 hover:shadow-lg hover:scale-[1.02]
        ${config.disabled ? 'opacity-75' : 'cursor-pointer'}
        ${className}
      `}
      onClick={handleAction}
      data-testid={testId}
    >
      {/* Gradient Background */}
      <div className={`absolute inset-0 bg-gradient-to-r ${config.gradient} opacity-5`} />
      
      <CardContent className="relative p-4 sm:p-6">
        <div className="flex items-start gap-4">
          {/* Icon */}
          <div className={`
            w-10 h-10 sm:w-12 sm:h-12 rounded-lg flex items-center justify-center flex-shrink-0
            bg-gradient-to-r ${config.gradient}
          `}>
            <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                {config.title}
              </h3>
              <Badge 
                variant={config.disabled ? 'secondary' : 'default'}
                className={`
                  text-xs flex items-center gap-1
                  ${!config.disabled && 'bg-gradient-to-r text-white border-0'} ${config.gradient}
                `}
              >
                <Sparkles className="w-3 h-3" />
                {config.badge}
              </Badge>
            </div>
            
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-4 line-clamp-2">
              {config.description}
            </p>

            <Button
              variant={config.disabled ? "secondary" : "default"}
              size="sm"
              className={`
                gap-2 min-h-[44px] touch-manipulation
                ${!config.disabled && 'bg-gradient-to-r text-white border-0 hover:shadow-lg'} ${config.gradient}
              `}
              disabled={config.disabled}
              onClick={(e) => {
                e.stopPropagation();
                handleAction();
              }}
              data-testid={`${testId}-action`}
            >
              {config.actionLabel}
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}