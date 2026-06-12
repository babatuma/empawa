import React, { useState, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Volume2, VolumeX, Sparkles, Star, Trophy, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

interface Celebration {
  message: string;
  voiceText: string;
  audioUrl?: string;
  animation: 'confetti' | 'sparkle' | 'glow' | 'celebration' | 'success' | 'score_up' | 'community' | 'default';
  followUpActions: string[];
  timestamp: string;
  userId?: number;
}

interface VoiceCelebrationProps {
  celebration?: Celebration;
  onActionSelect?: (action: string) => void;
  autoPlay?: boolean;
  showActions?: boolean;
  compact?: boolean;
}

export function VoiceCelebration({
  celebration,
  onActionSelect,
  autoPlay = false,
  showActions = true,
  compact = false
}: VoiceCelebrationProps) {
  const { toast } = useToast();
  const [isPlaying, setIsPlaying] = useState(false);
  const [showAnimation, setShowAnimation] = useState(false);

  // Auto-play voice on mount if celebration is provided
  useEffect(() => {
    if (celebration && autoPlay) {
      playVoiceCelebration();
      triggerAnimation();
    }
  }, [celebration, autoPlay]);

  const triggerAnimation = () => {
    setShowAnimation(true);
    setTimeout(() => setShowAnimation(false), 3000); // Animation lasts 3 seconds
  };

  const playVoiceCelebration = () => {
    if (!celebration?.voiceText) return;

    setIsPlaying(true);
    
    try {
      // Use browser's speech synthesis for authentic Ghana English pronunciation
      const utterance = new SpeechSynthesisUtterance(celebration.voiceText);
      
      // Configure for Ghana English
      utterance.lang = 'en-GH'; // Ghana English
      utterance.rate = 0.8; // Slightly slower for clarity
      utterance.pitch = 1.1; // Slightly higher for warmth
      utterance.volume = 0.9;
      
      utterance.onend = () => {
        setIsPlaying(false);
      };
      
      utterance.onerror = () => {
        setIsPlaying(false);
        // Fallback to default English if Ghana English not available
        const fallback = new SpeechSynthesisUtterance(celebration.voiceText);
        fallback.lang = 'en-US';
        fallback.rate = 0.8;
        speechSynthesis.speak(fallback);
      };

      speechSynthesis.speak(utterance);
      
      // Trigger animation
      if (!showAnimation) {
        triggerAnimation();
      }
      
    } catch (error) {
      console.error('Voice synthesis failed:', error);
      setIsPlaying(false);
      toast({
        title: "Voice unavailable",
        description: "Can't play voice celebration right now",
        variant: "destructive"
      });
    }
  };

  const handleActionSelect = (action: string) => {
    if (onActionSelect) {
      onActionSelect(action);
    } else {
      toast({
        title: action,
        description: "Feature coming soon!",
      });
    }
  };

  const getAnimationIcon = (animation: string) => {
    switch (animation) {
      case 'confetti':
      case 'celebration':
        return <Trophy className="w-6 h-6 text-yellow-500" />;
      case 'sparkle':
      case 'glow':
        return <Sparkles className="w-6 h-6 text-blue-500" />;
      case 'score_up':
        return <Star className="w-6 h-6 text-green-500" />;
      case 'community':
        return <Heart className="w-6 h-6 text-red-500" />;
      default:
        return <Sparkles className="w-6 h-6 text-purple-500" />;
    }
  };

  const getAnimationClasses = (animation: string, isActive: boolean) => {
    if (!isActive) return '';
    
    switch (animation) {
      case 'confetti':
        return 'animate-bounce transform scale-110';
      case 'sparkle':
        return 'animate-pulse transform scale-105';
      case 'glow':
        return 'animate-pulse bg-gradient-to-r from-yellow-100 to-orange-100 dark:from-yellow-900/30 dark:to-orange-900/30';
      case 'celebration':
        return 'animate-bounce transform scale-110 bg-gradient-to-r from-green-100 to-blue-100 dark:from-green-900/30 dark:to-blue-900/30';
      case 'success':
        return 'animate-pulse transform scale-105 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20';
      case 'score_up':
        return 'animate-bounce transform scale-110 bg-gradient-to-r from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30';
      case 'community':
        return 'animate-pulse transform scale-105 bg-gradient-to-r from-pink-100 to-purple-100 dark:from-pink-900/30 dark:to-purple-900/30';
      default:
        return 'animate-pulse transform scale-105';
    }
  };

  if (!celebration) {
    return null;
  }

  if (compact) {
    return (
      <Card className={`border-l-4 border-l-green-500 ${getAnimationClasses(celebration.animation, showAnimation)}`}>
        <CardContent className="p-3">
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0">
              {getAnimationIcon(celebration.animation)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-800 dark:text-gray-200 font-medium">
                {celebration.message}
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={playVoiceCelebration}
              disabled={isPlaying}
              className="flex-shrink-0"
              data-testid="voice-play-button"
            >
              {isPlaying ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card 
      className={`border-l-4 border-l-green-500 ${getAnimationClasses(celebration.animation, showAnimation)} transition-all duration-500`}
      data-testid="voice-celebration"
    >
      <CardContent className="p-6">
        {/* Header with icon and voice button */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-full bg-green-100 dark:bg-green-900/30 ${showAnimation ? 'animate-spin' : ''}`}>
              {getAnimationIcon(celebration.animation)}
            </div>
            <div>
              <Badge variant="secondary" className="mb-1">
                🇬🇭 Ghana Celebration
              </Badge>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {new Date(celebration.timestamp).toLocaleTimeString('en-GB')}
              </p>
            </div>
          </div>
          
          <Button
            variant="outline"
            size="sm"
            onClick={playVoiceCelebration}
            disabled={isPlaying}
            className="flex items-center gap-2"
            data-testid="voice-celebration-play"
          >
            {isPlaying ? (
              <>
                <VolumeX className="w-4 h-4" />
                Playing...
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4" />
                Hear it!
              </>
            )}
          </Button>
        </div>

        {/* Celebration message */}
        <div className="mb-6">
          <p className="text-lg font-semibold text-gray-800 dark:text-gray-200 leading-relaxed">
            {celebration.message}
          </p>
        </div>

        {/* Follow-up actions */}
        {showActions && celebration.followUpActions.length > 0 && (
          <div className="space-y-3">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
              What would you like to do next?
            </p>
            <div className="flex flex-wrap gap-2">
              {celebration.followUpActions.map((action, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  onClick={() => handleActionSelect(action)}
                  className="text-xs"
                  data-testid={`action-${index}`}
                >
                  {action}
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Cultural context note */}
        <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
          <p className="text-xs text-gray-500 dark:text-gray-400 italic">
            💫 Authentic Ghana expressions to celebrate your achievements
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

// Hook for triggering celebrations from components
export function useCelebration() {
  const { toast } = useToast();

  const celebrationMutation = useMutation({
    mutationFn: (data: {
      type: string;
      amount?: number;
      currency?: string;
      achievement?: string;
      milestone?: string;
      context?: any;
    }) => apiRequest('/api/celebrations/trigger', 'POST', data),
    onError: () => {
      toast({
        title: "Celebration failed",
        description: "Could not trigger celebration",
        variant: "destructive"
      });
    }
  });

  const triggerCelebration = (data: Parameters<typeof celebrationMutation.mutate>[0]) => {
    celebrationMutation.mutate(data);
  };

  return {
    triggerCelebration,
    celebration: celebrationMutation.data?.celebration,
    isLoading: celebrationMutation.isPending,
    error: celebrationMutation.error
  };
}

// Demo celebration component for testing
export function CelebrationDemo() {
  const [currentCelebration, setCurrentCelebration] = useState<Celebration | null>(null);

  const demoCelebrations: Celebration[] = [
    {
      message: "Eiii! You save GH₵47 this month-o! Chale, you dey do well paa!",
      voiceText: "Eiii! You save Ghana cedis forty-seven this month oh! Cha-le, you dey do well paa!",
      animation: 'confetti',
      followUpActions: ['View savings breakdown', 'Set next goal', 'Share achievement'],
      timestamp: new Date().toISOString()
    },
    {
      message: "Ayekoo! Your trust score don improve! People go trust you more-o! ⭐",
      voiceText: "A-ye-koo! Your trust score don improve! People go trust you more oh!",
      animation: 'score_up',
      followUpActions: ['View trust history', 'Learn more'],
      timestamp: new Date().toISOString()
    },
    {
      message: "Chale! 45 people join Empawa today! Community dey grow-o! 🎉",
      voiceText: "Cha-le! Forty-five people join Empawa today! Community dey grow oh!",
      animation: 'community',
      followUpActions: ['View community stats', 'Invite friends'],
      timestamp: new Date().toISOString()
    }
  ];

  const playRandomCelebration = () => {
    const randomCelebration = demoCelebrations[Math.floor(Math.random() * demoCelebrations.length)];
    setCurrentCelebration(randomCelebration);
  };

  return (
    <div className="space-y-4">
      <Button onClick={playRandomCelebration} data-testid="demo-celebration-trigger">
        🎉 Trigger Demo Celebration
      </Button>
      
      {currentCelebration && (
        <VoiceCelebration
          celebration={currentCelebration}
          autoPlay={true}
          onActionSelect={(action) => {
            toast({ title: "Demo Action", description: action });
          }}
        />
      )}
    </div>
  );
}