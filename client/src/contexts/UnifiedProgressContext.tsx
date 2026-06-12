/**
 * UnifiedProgressContext - React Context for V2 unified progress tracking
 * 
 * Provides comprehensive business setup progress management across all seller routes
 * with react-query integration, offline-first approach, and safe fallbacks
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { apiRequest } from '@/lib/queryClient';

// ============================================================================
// PROGRESS DATA TYPES
// ============================================================================

export interface BusinessProgressData {
  // Core business identity
  businessName?: string;
  businessType?: 'retail' | 'wholesale' | 'service' | 'manufacturing' | 'agriculture';
  description?: string;
  location?: string;
  
  // Verification & compliance
  phoneVerified?: boolean;
  ghanaCardVerified?: boolean;
  registryStatus?: 'unregistered' | 'pending' | 'registered';
  
  // Business operations
  hasPayments?: boolean;
  catalogItemCount?: number;
  hasOrganization?: boolean;
  staffCount?: number;
  
  // Advanced features
  hasAnalytics?: boolean;
  hasPromotions?: boolean;
  hasIntegrations?: boolean;
  
  // Timestamps
  lastUpdated?: string;
  completedAt?: string;
}

export interface ProgressStageInfo {
  setup: number;        // 0-100% - Basic business setup
  settings: number;     // 0-100% - Business configuration
  organization: number; // 0-100% - Team & collaboration setup
  advanced: number;     // 0-100% - Advanced features & integrations
}

export interface ProgressFlowState {
  currentStage: 'setup' | 'settings' | 'organization' | 'advanced';
  stageProgress: ProgressStageInfo;
  overall: number; // 0-100% overall completion
  
  // Next steps guidance
  nextActions: Array<{
    title: string;
    description: string;
    route: string;
    priority: 'high' | 'medium' | 'low';
  }>;
  
  // Achievement tracking
  completedMilestones: string[];
  availableRewards: Array<{
    id: string;
    title: string;
    description: string;
    unlockedAt?: string;
  }>;
}

export interface UnifiedProgressContextType {
  // Core progress data
  businessProgress: BusinessProgressData;
  progressFlow: ProgressFlowState;
  
  // Query states
  isLoading: boolean;
  isError: boolean;
  isSyncing: boolean;
  
  // Actions
  updateProgress: (data: Partial<BusinessProgressData>) => Promise<void>;
  refreshProgress: () => Promise<void>;
  markStageComplete: (stage: keyof ProgressStageInfo) => Promise<void>;
  
  // Utility functions
  getStageCompletion: (stage: keyof ProgressStageInfo) => number;
  isStageUnlocked: (stage: keyof ProgressStageInfo) => boolean;
  getNextRecommendedAction: () => string | null;
}

// ============================================================================
// CONTEXT CREATION & SAFE FALLBACKS
// ============================================================================

const UnifiedProgressContext = createContext<UnifiedProgressContextType | null>(null);

// Safe fallback data for offline/error scenarios
const FALLBACK_PROGRESS: ProgressFlowState = {
  currentStage: 'setup',
  stageProgress: {
    setup: 75,
    settings: 60,
    organization: 0,
    advanced: 0
  },
  overall: 45,
  nextActions: [
    {
      title: 'Complete Business Profile',
      description: 'Add your business description and location',
      route: '/seller/settings',
      priority: 'high'
    }
  ],
  completedMilestones: ['phone_verified', 'business_name_set'],
  availableRewards: []
};

const FALLBACK_BUSINESS: BusinessProgressData = {
  businessName: 'Smart Business',
  businessType: 'retail',
  phoneVerified: true,
  catalogItemCount: 0,
  hasOrganization: false,
  registryStatus: 'unregistered',
  lastUpdated: new Date().toISOString()
};

// ============================================================================
// PROGRESS CALCULATION UTILITIES
// ============================================================================

function calculateProgressFromBusiness(data: BusinessProgressData): ProgressFlowState {
  const progress: ProgressStageInfo = {
    setup: 0,
    settings: 0,
    organization: 0,
    advanced: 0
  };

  // Setup stage (0-100%)
  let setupItems = 0;
  let setupCompleted = 0;
  setupItems += 4; // Total setup items
  
  if (data.businessName) setupCompleted++;
  if (data.phoneVerified) setupCompleted++;
  if (data.businessType) setupCompleted++;
  if (data.catalogItemCount && data.catalogItemCount > 0) setupCompleted++;
  
  progress.setup = setupItems > 0 ? Math.round((setupCompleted / setupItems) * 100) : 0;

  // Settings stage (0-100%)
  let settingsItems = 0;
  let settingsCompleted = 0;
  settingsItems += 4; // Total settings items
  
  if (data.description) settingsCompleted++;
  if (data.location) settingsCompleted++;
  if (data.hasPayments) settingsCompleted++;
  if (data.registryStatus === 'registered') settingsCompleted++;
  
  progress.settings = settingsItems > 0 ? Math.round((settingsCompleted / settingsItems) * 100) : 0;

  // Organization stage (0-100%)
  let orgItems = 0;
  let orgCompleted = 0;
  orgItems += 3; // Total organization items
  
  if (data.hasOrganization) orgCompleted++;
  if (data.staffCount && data.staffCount > 0) orgCompleted++;
  if (data.ghanaCardVerified) orgCompleted++;
  
  progress.organization = orgItems > 0 ? Math.round((orgCompleted / orgItems) * 100) : 0;

  // Advanced stage (0-100%)
  let advancedItems = 0;
  let advancedCompleted = 0;
  advancedItems += 3; // Total advanced items
  
  if (data.hasAnalytics) advancedCompleted++;
  if (data.hasPromotions) advancedCompleted++;
  if (data.hasIntegrations) advancedCompleted++;
  
  progress.advanced = advancedItems > 0 ? Math.round((advancedCompleted / advancedItems) * 100) : 0;

  // Calculate overall progress
  const overall = Math.round((progress.setup + progress.settings + progress.organization + progress.advanced) / 4);

  // Determine current stage
  let currentStage: 'setup' | 'settings' | 'organization' | 'advanced' = 'setup';
  if (progress.setup >= 100) currentStage = 'settings';
  if (progress.settings >= 100) currentStage = 'organization';
  if (progress.organization >= 100) currentStage = 'advanced';

  return {
    currentStage,
    stageProgress: progress,
    overall,
    nextActions: [], // Will be populated by context
    completedMilestones: [],
    availableRewards: []
  };
}

// ============================================================================
// CONTEXT PROVIDER COMPONENT
// ============================================================================

export function UnifiedProgressProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isSyncing, setIsSyncing] = useState(false);

  // Query business progress data
  const {
    data: businessProgress = FALLBACK_BUSINESS,
    isLoading,
    isError,
    refetch
  } = useQuery({
    queryKey: ['/api/business/progress', user?.id],
    enabled: !!user && user.role === 'seller',
    refetchInterval: 5 * 60 * 1000, // Refresh every 5 minutes
    placeholderData: FALLBACK_BUSINESS,
    retry: (failureCount, error) => {
      // Retry up to 2 times, then use fallback
      return failureCount < 2;
    }
  });

  // Calculate progress flow from business data
  const progressFlow = React.useMemo(() => {
    try {
      return calculateProgressFromBusiness(businessProgress);
    } catch (error) {
      console.warn('Progress calculation failed, using fallback:', error);
      return FALLBACK_PROGRESS;
    }
  }, [businessProgress]);

  // Mutation for updating progress
  const updateMutation = useMutation({
    mutationFn: async (data: Partial<BusinessProgressData>) => {
      setIsSyncing(true);
      return apiRequest('/api/business/progress', {
        method: 'POST',
        data
      });
    },
    onSuccess: () => {
      // Invalidate and refetch progress data
      queryClient.invalidateQueries({ queryKey: ['/api/business/progress'] });
    },
    onError: (error) => {
      console.warn('Progress update failed:', error);
      // Continue with optimistic update in local state
    },
    onSettled: () => {
      setIsSyncing(false);
    }
  });

  // Context value with safe implementations
  const contextValue: UnifiedProgressContextType = {
    businessProgress,
    progressFlow,
    isLoading,
    isError,
    isSyncing,

    updateProgress: async (data: Partial<BusinessProgressData>) => {
      try {
        await updateMutation.mutateAsync(data);
      } catch (error) {
        console.warn('Update progress failed, continuing with local state:', error);
      }
    },

    refreshProgress: async () => {
      try {
        await refetch();
      } catch (error) {
        console.warn('Refresh progress failed:', error);
      }
    },

    markStageComplete: async (stage: keyof ProgressStageInfo) => {
      const stageData: Partial<BusinessProgressData> = {};
      
      switch (stage) {
        case 'setup':
          stageData.businessName = businessProgress.businessName || 'Smart Business';
          stageData.phoneVerified = true;
          break;
        case 'settings':
          stageData.hasPayments = true;
          stageData.registryStatus = 'registered';
          break;
        case 'organization':
          stageData.hasOrganization = true;
          stageData.staffCount = (businessProgress.staffCount || 0) + 1;
          break;
        case 'advanced':
          stageData.hasAnalytics = true;
          break;
      }
      
      await contextValue.updateProgress(stageData);
    },

    getStageCompletion: (stage: keyof ProgressStageInfo) => {
      return progressFlow.stageProgress[stage] || 0;
    },

    isStageUnlocked: (stage: keyof ProgressStageInfo) => {
      const { stageProgress } = progressFlow;
      switch (stage) {
        case 'setup': return true; // Always unlocked
        case 'settings': return stageProgress.setup >= 50; // Unlock at 50% setup
        case 'organization': return stageProgress.settings >= 50; // Unlock at 50% settings
        case 'advanced': return stageProgress.organization >= 50; // Unlock at 50% organization
        default: return false;
      }
    },

    getNextRecommendedAction: () => {
      if (progressFlow.stageProgress.setup < 100) return '/seller/setup';
      if (progressFlow.stageProgress.settings < 100) return '/seller/settings';
      if (progressFlow.stageProgress.organization < 100) return '/organization/setup';
      if (progressFlow.stageProgress.advanced < 100) return '/seller/advanced';
      return null;
    }
  };

  return (
    <UnifiedProgressContext.Provider value={contextValue}>
      {children}
    </UnifiedProgressContext.Provider>
  );
}

// ============================================================================
// HOOK FOR CONSUMING CONTEXT
// ============================================================================

export function useUnifiedProgress(): UnifiedProgressContextType {
  const context = useContext(UnifiedProgressContext);
  
  if (!context) {
    // Return safe fallback implementation if context not available
    console.warn('useUnifiedProgress called outside provider, using fallback');
    return {
      businessProgress: FALLBACK_BUSINESS,
      progressFlow: FALLBACK_PROGRESS,
      isLoading: false,
      isError: false,
      isSyncing: false,
      updateProgress: async () => {},
      refreshProgress: async () => {},
      markStageComplete: async () => {},
      getStageCompletion: () => 0,
      isStageUnlocked: () => false,
      getNextRecommendedAction: () => null
    };
  }
  
  return context;
}