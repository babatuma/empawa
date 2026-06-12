/**
 * V2 Unified Design System Components
 * 
 * Centralized exports for all unified design components
 * used across the comprehensive seller journey improvements
 */

// Core V2 Seller Experience Components
export { DarkCard } from './DarkCard';
export type { DarkCardProps } from './DarkCard';

export { BusinessReadinessHeader } from './BusinessReadinessHeader';
export type { BusinessReadinessHeaderProps } from './BusinessReadinessHeader';

export { JourneyBreadcrumbs } from './JourneyBreadcrumbs';
export type { JourneyBreadcrumbsProps } from './JourneyBreadcrumbs';

export { ContextualPromo } from './ContextualPromo';
export type { ContextualPromoProps } from './ContextualPromo';

export { BankabilityMeter, generateBankabilityFactors } from './BankabilityMeter';

export { NextBestAction, handleNextBestActionClick } from './NextBestAction';

export { ReAuthModal } from './ReAuthModal';

export { SyncCenter } from './SyncCenter';

export { useCelebration } from './CompletionCelebration';

// Import components for local object creation
import { DarkCard } from './DarkCard';
import { BusinessReadinessHeader } from './BusinessReadinessHeader';
import { JourneyBreadcrumbs } from './JourneyBreadcrumbs';
import { ContextualPromo } from './ContextualPromo';

// Component groupings for easier imports
export const UnifiedComponents = {
  // V2 Premium Components
  DarkCard,
  BusinessReadinessHeader,
  JourneyBreadcrumbs,
  ContextualPromo
};