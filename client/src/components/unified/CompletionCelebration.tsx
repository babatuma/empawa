/**
 * CompletionCelebration - Celebration component for route completion
 * 
 * Provides smooth handoffs with confetti animations and next step guidance
 */

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, ChevronRight, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export interface CompletionCelebrationProps {
  title: string;
  message: string;
  nextAction?: {
    label: string;
    href?: string;
    onClick?: () => void;
  };
  variant?: 'modal' | 'toast' | 'card';
  showConfetti?: boolean;
  onClose?: () => void;
  testId?: string;
}

export function CompletionCelebration({
  title,
  message,
  nextAction,
  variant = 'card',
  showConfetti = true,
  onClose,
  testId
}: CompletionCelebrationProps) {
  const { toast } = useToast();

  React.useEffect(() => {
    // Show confetti effect for celebration
    if (showConfetti && typeof window !== 'undefined' && window.confetti) {
      window.confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }

    // Show toast for certain variants
    if (variant === 'toast') {
      toast({
        title: `🎉 ${title}`,
        description: message,
        duration: 5000,
      });
    }
  }, [showConfetti, variant, title, message, toast]);

  if (variant === 'toast') {
    return null; // Toast is handled by useEffect
  }

  const cardContent = (
    <div className="text-center py-6" data-testid={testId}>
      {/* Success Icon with Animation */}
      <div className="flex justify-center mb-4">
        <div className="relative">
          <CheckCircle className="w-16 h-16 text-green-500 animate-pulse" />
          <Sparkles className="w-6 h-6 text-yellow-400 absolute -top-1 -right-1 animate-bounce" />
        </div>
      </div>

      {/* Success Message */}
      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
        🎉 {title}
      </h3>
      <p className="text-gray-600 dark:text-gray-300 mb-6 max-w-md mx-auto">
        {message}
      </p>

      {/* Next Action */}
      {nextAction && (
        <div className="flex justify-center gap-3">
          {nextAction.href ? (
            <Button 
              asChild 
              className="gap-2 min-h-[44px] touch-manipulation"
              data-testid={`${testId}-next-action`}
            >
              <a href={nextAction.href}>
                {nextAction.label}
                <ChevronRight className="w-4 h-4" />
              </a>
            </Button>
          ) : (
            <Button 
              onClick={nextAction.onClick}
              className="gap-2 min-h-[44px] touch-manipulation"
              data-testid={`${testId}-next-action`}
            >
              {nextAction.label}
              <ChevronRight className="w-4 h-4" />
            </Button>
          )}
          
          {onClose && (
            <Button 
              variant="outline" 
              onClick={onClose}
              className="min-h-[44px] touch-manipulation"
              data-testid={`${testId}-close`}
            >
              Continue Later
            </Button>
          )}
        </div>
      )}
    </div>
  );

  if (variant === 'modal') {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
        <Card className="w-full max-w-md">
          <CardContent className="p-6">
            {cardContent}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardContent className="p-6">
        {cardContent}
      </CardContent>
    </Card>
  );
}

// Hook for easy celebration triggering
export function useCelebration() {
  const { toast } = useToast();

  const celebrate = React.useCallback((
    title: string, 
    message: string, 
    nextAction?: CompletionCelebrationProps['nextAction']
  ) => {
    // Confetti effect
    if (typeof window !== 'undefined' && window.confetti) {
      window.confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }

    // Toast notification
    toast({
      title: `🎉 ${title}`,
      description: message,
      duration: 5000,
    });

    // Auto-navigate if next action provided
    if (nextAction?.href) {
      setTimeout(() => {
        window.location.href = nextAction.href!;
      }, 2000);
    }
  }, [toast]);

  return { celebrate };
}