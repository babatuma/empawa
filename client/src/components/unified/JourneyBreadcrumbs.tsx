/**
 * JourneyBreadcrumbs - Shows seller journey progress across routes
 * 
 * Provides visual continuity showing Setup → Management → Team Growth
 * with consistent navigation patterns
 */

import React from 'react';
import { ChevronRight } from 'lucide-react';

export type JourneyStage = 'setup' | 'settings' | 'organization';

export interface JourneyBreadcrumbsProps {
  currentStage: JourneyStage;
  className?: string;
  testId?: string;
  onStageClick?: (stage: JourneyStage) => void;
}

const stageConfig = {
  setup: {
    label: 'Setup',
    description: 'Get your business started',
    color: 'text-blue-600 dark:text-blue-400'
  },
  settings: {
    label: 'Business Settings',
    description: 'Manage operations & growth',
    color: 'text-green-600 dark:text-green-400'
  },
  organization: {
    label: 'Team Growth',
    description: 'Scale with staff & partners',
    color: 'text-purple-600 dark:text-purple-400'
  }
};

const stageOrder: JourneyStage[] = ['setup', 'settings', 'organization'];

export function JourneyBreadcrumbs({
  currentStage,
  className = '',
  testId,
  onStageClick
}: JourneyBreadcrumbsProps) {
  const currentIndex = stageOrder.indexOf(currentStage);

  return (
    <div className={`flex items-center gap-2 sm:gap-4 ${className}`} data-testid={testId}>
      {stageOrder.map((stage, index) => {
        const config = stageConfig[stage];
        const isActive = stage === currentStage;
        const isCompleted = index < currentIndex;
        const isClickable = onStageClick && (isCompleted || isActive);

        return (
          <React.Fragment key={stage}>
            <div 
              className={`
                flex items-center gap-2 sm:gap-3 py-2 px-3 sm:px-4 rounded-lg transition-all duration-200
                ${isActive 
                  ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800' 
                  : isCompleted 
                    ? 'bg-green-50 dark:bg-green-900/20' 
                    : 'bg-gray-50 dark:bg-gray-800'
                }
                ${isClickable ? 'cursor-pointer hover:shadow-sm' : ''}
              `}
              onClick={isClickable ? () => onStageClick(stage) : undefined}
              data-testid={`breadcrumb-${stage}`}
            >
              {/* Stage Number/Status */}
              <div className={`
                w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs sm:text-sm font-bold
                ${isActive 
                  ? 'bg-blue-600 text-white dark:bg-blue-500' 
                  : isCompleted 
                    ? 'bg-green-600 text-white dark:bg-green-500' 
                    : 'bg-gray-300 text-gray-600 dark:bg-gray-600 dark:text-gray-300'
                }
              `}>
                {isCompleted ? '✓' : index + 1}
              </div>

              {/* Stage Info */}
              <div className="hidden sm:block">
                <div className={`text-sm font-semibold ${
                  isActive ? config.color : isCompleted ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'
                }`}>
                  {config.label}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-500">
                  {config.description}
                </div>
              </div>

              {/* Mobile: Stage Label Only */}
              <div className="sm:hidden">
                <span className={`text-xs font-medium ${
                  isActive ? config.color : isCompleted ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'
                }`}>
                  {config.label}
                </span>
              </div>
            </div>

            {/* Separator Arrow */}
            {index < stageOrder.length - 1 && (
              <ChevronRight className="w-4 h-4 text-gray-400 dark:text-gray-500 flex-shrink-0" />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}