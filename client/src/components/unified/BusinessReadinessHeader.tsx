/**
 * BusinessReadinessHeader - Shows overall business setup progress across all routes
 * 
 * Displays unified progress tracking that flows seamlessly across
 * Setup → Settings → Organization routes
 */

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, Users, Settings, Zap } from 'lucide-react';

export interface BusinessReadinessData {
  overallProgress: number;
  stages: {
    identity: { completed: boolean; progress: number };
    payments: { completed: boolean; progress: number };
    catalog: { completed: boolean; progress: number };
    organization: { completed: boolean; progress: number };
  };
}

export interface BusinessReadinessHeaderProps {
  data: BusinessReadinessData;
  className?: string;
  testId?: string;
  compact?: boolean;
}

const stageConfig = {
  identity: { 
    icon: Settings, 
    label: 'Business Setup',
    color: 'text-blue-600 dark:text-blue-400'
  },
  payments: { 
    icon: Zap, 
    label: 'Payments',
    color: 'text-green-600 dark:text-green-400'
  },
  catalog: { 
    icon: TrendingUp, 
    label: 'Products',
    color: 'text-purple-600 dark:text-purple-400'
  },
  organization: { 
    icon: Users, 
    label: 'Team',
    color: 'text-orange-600 dark:text-orange-400'
  }
};

export function BusinessReadinessHeader({
  data,
  className = '',
  testId,
  compact = false
}: BusinessReadinessHeaderProps) {
  const getReadinessText = (progress: number) => {
    if (progress >= 90) return 'Business Ready!';
    if (progress >= 75) return 'Almost Ready';
    if (progress >= 50) return 'Good Progress';
    if (progress >= 25) return 'Getting Started';
    return 'Just Started';
  };

  const getReadinessColor = (progress: number) => {
    if (progress >= 90) return 'text-green-600 dark:text-green-400';
    if (progress >= 75) return 'text-blue-600 dark:text-blue-400';
    if (progress >= 50) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-gray-600 dark:text-gray-400';
  };

  if (compact) {
    return (
      <div className={`${className}`} data-testid={testId}>
        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h2 className={`text-lg font-semibold ${getReadinessColor(data.overallProgress)}`}>
                {getReadinessText(data.overallProgress)}
              </h2>
              <Badge variant="secondary" className="text-xs">
                {Math.round(data.overallProgress)}%
              </Badge>
            </div>
            <Progress value={data.overallProgress} className="h-2" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <Card className={`${className}`} data-testid={testId}>
      <CardContent className="p-4 sm:p-6">
        {/* Main Progress Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex-1">
            <h2 className={`text-xl sm:text-2xl font-bold ${getReadinessColor(data.overallProgress)}`}>
              {getReadinessText(data.overallProgress)}
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Your business is {Math.round(data.overallProgress)}% ready to scale
            </p>
          </div>
          <Badge 
            variant="secondary" 
            className="text-lg px-3 py-1 font-semibold"
          >
            {Math.round(data.overallProgress)}%
          </Badge>
        </div>

        {/* Overall Progress Bar */}
        <div className="mb-6">
          <Progress value={data.overallProgress} className="h-3" />
        </div>

        {/* Stage Breakdown */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {Object.entries(data.stages).map(([key, stage]) => {
            const config = stageConfig[key as keyof typeof stageConfig];
            const Icon = config.icon;
            
            return (
              <div 
                key={key}
                className="flex flex-col items-center text-center p-2 rounded-lg bg-gray-50 dark:bg-gray-800"
                data-testid={`stage-${key}`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-2 ${
                  stage.completed 
                    ? 'bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-400' 
                    : 'bg-gray-100 text-gray-400 dark:bg-gray-700 dark:text-gray-500'
                }`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                  {config.label}
                </span>
                <div className="text-xs text-gray-500 dark:text-gray-500">
                  {Math.round(stage.progress)}%
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}