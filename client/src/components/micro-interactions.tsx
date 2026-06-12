import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { 
  Sparkles,
  Trophy,
  Star,
  Zap,
  TrendingUp,
  CheckCircle,
  Gift,
  Target,
  Heart,
  Coins
} from "lucide-react";

// Confetti animation for celebrations
interface ConfettiProps {
  active: boolean;
  onComplete?: () => void;
}

export function Confetti({ active, onComplete }: ConfettiProps) {
  useEffect(() => {
    if (active && typeof window !== 'undefined') {
      // Simple confetti effect using CSS animations
      const colors = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6'];
      const particles = 50;
      
      for (let i = 0; i < particles; i++) {
        const particle = document.createElement('div');
        particle.style.cssText = `
          position: fixed;
          width: 8px;
          height: 8px;
          background: ${colors[Math.floor(Math.random() * colors.length)]};
          border-radius: 50%;
          pointer-events: none;
          z-index: 9999;
          left: ${Math.random() * window.innerWidth}px;
          top: -10px;
          animation: confetti-fall ${2 + Math.random() * 3}s ease-out forwards;
        `;
        
        document.body.appendChild(particle);
        
        setTimeout(() => {
          if (particle.parentNode) {
            particle.parentNode.removeChild(particle);
          }
        }, 5000);
      }
      
      // Add CSS animation if not exists
      if (!document.getElementById('confetti-styles')) {
        const style = document.createElement('style');
        style.id = 'confetti-styles';
        style.textContent = `
          @keyframes confetti-fall {
            0% {
              transform: translateY(0) rotate(0deg);
              opacity: 1;
            }
            100% {
              transform: translateY(100vh) rotate(720deg);
              opacity: 0;
            }
          }
        `;
        document.head.appendChild(style);
      }
      
      setTimeout(() => onComplete?.(), 3000);
    }
  }, [active, onComplete]);

  return null;
}

// Milestone celebration modal
interface MilestoneCelebrationProps {
  isOpen: boolean;
  milestone: {
    title: string;
    description: string;
    icon: React.ReactNode;
    reward?: string;
    level?: number;
  };
  onClose: () => void;
}

export function MilestoneCelebration({ isOpen, milestone, onClose }: MilestoneCelebrationProps) {
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShowConfetti(true);
      // Auto close after 5 seconds
      const timer = setTimeout(onClose, 5000);
      return () => clearTimeout(timer);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      <Confetti active={showConfetti} onComplete={() => setShowConfetti(false)} />
      
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
        <Card className="w-full max-w-sm animate-in zoom-in-95 duration-300">
          <CardContent className="p-6 text-center space-y-6">
            {/* Animated Icon */}
            <div className="relative">
              <div className="w-20 h-20 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center mx-auto animate-pulse">
                {milestone.icon}
              </div>
              {milestone.level && (
                <Badge className="absolute -top-2 -right-2 bg-yellow-500 text-white animate-bounce">
                  Level {milestone.level}
                </Badge>
              )}
            </div>

            {/* Celebration Message */}
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-green-600">🎉 Congratulations!</h2>
              <h3 className="text-xl font-semibold">{milestone.title}</h3>
              <p className="text-muted-foreground">{milestone.description}</p>
            </div>

            {/* Reward */}
            {milestone.reward && (
              <div className="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 p-4 rounded-lg border border-yellow-200">
                <div className="flex items-center space-x-2 justify-center">
                  <Gift className="w-5 h-5 text-yellow-600" />
                  <span className="font-medium text-yellow-800 dark:text-yellow-200">
                    Reward: {milestone.reward}
                  </span>
                </div>
              </div>
            )}

            {/* Action Button */}
            <Button 
              onClick={onClose}
              className="w-full bg-green-500 hover:bg-green-600 text-white"
              size="lg"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              Keep Going!
            </Button>
          </CardContent>
        </Card>
      </div>
    </>
  );
}

// Animated counter for stats
interface AnimatedCounterProps {
  value: number;
  duration?: number;
  suffix?: string;
  prefix?: string;
  className?: string;
}

export function AnimatedCounter({ 
  value, 
  duration = 1000, 
  suffix = '', 
  prefix = '', 
  className 
}: AnimatedCounterProps) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime: number;
    const startValue = 0;
    const endValue = value;

    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      
      const easeOut = 1 - Math.pow(1 - progress, 3); // Ease out cubic
      const currentCount = startValue + (endValue - startValue) * easeOut;
      
      setCount(Math.floor(currentCount));
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setCount(endValue);
      }
    };

    requestAnimationFrame(animate);
  }, [value, duration]);

  return (
    <span className={className}>
      {prefix}{count.toLocaleString()}{suffix}
    </span>
  );
}

// Progress ring animation
interface ProgressRingProps {
  progress: number; // 0-100
  size?: number;
  strokeWidth?: number;
  color?: string;
  backgroundColor?: string;
  children?: React.ReactNode;
}

export function ProgressRing({ 
  progress, 
  size = 120, 
  strokeWidth = 8, 
  color = "#10B981",
  backgroundColor = "#E5E7EB",
  children 
}: ProgressRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative inline-block">
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={backgroundColor}
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={strokeDasharray}
          strokeDashoffset={strokeDashoffset}
          style={{
            transition: 'stroke-dashoffset 0.8s ease-in-out'
          }}
        />
      </svg>
      {children && (
        <div className="absolute inset-0 flex items-center justify-center">
          {children}
        </div>
      )}
    </div>
  );
}

// Floating action button with micro-animations
interface FloatingActionButtonProps {
  children: React.ReactNode;
  onClick: () => void;
  className?: string;
  variant?: 'primary' | 'success' | 'warning' | 'danger';
}

export function FloatingActionButton({ 
  children, 
  onClick, 
  className,
  variant = 'primary'
}: FloatingActionButtonProps) {
  const [isPressed, setIsPressed] = useState(false);

  const variants = {
    primary: 'bg-blue-500 hover:bg-blue-600 shadow-blue-500/25',
    success: 'bg-green-500 hover:bg-green-600 shadow-green-500/25',
    warning: 'bg-yellow-500 hover:bg-yellow-600 shadow-yellow-500/25',
    danger: 'bg-red-500 hover:bg-red-600 shadow-red-500/25',
  };

  return (
    <button
      onClick={onClick}
      onMouseDown={() => setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      onMouseLeave={() => setIsPressed(false)}
      onTouchStart={() => setIsPressed(true)}
      onTouchEnd={() => setIsPressed(false)}
      className={cn(
        "fixed bottom-6 right-6 w-14 h-14 rounded-full text-white shadow-lg transition-all duration-200 z-50",
        "hover:scale-110 active:scale-95",
        "animate-in slide-in-from-bottom-4 duration-300",
        variants[variant],
        isPressed && "scale-95",
        className
      )}
    >
      <div className={cn(
        "flex items-center justify-center transition-transform duration-100",
        isPressed && "scale-75"
      )}>
        {children}
      </div>
    </button>
  );
}

// Success animation for forms/actions
interface SuccessAnimationProps {
  isVisible: boolean;
  onComplete?: () => void;
}

export function SuccessAnimation({ isVisible, onComplete }: SuccessAnimationProps) {
  useEffect(() => {
    if (isVisible && onComplete) {
      const timer = setTimeout(onComplete, 1500);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onComplete]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-white/80 dark:bg-gray-900/80 z-50">
      <div className="animate-in zoom-in-50 duration-500">
        <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center animate-pulse">
          <CheckCircle className="w-12 h-12 text-white animate-in zoom-in-50 duration-300 delay-200" />
        </div>
      </div>
    </div>
  );
}

// Streak counter with fire animation
interface StreakCounterProps {
  streak: number;
  label?: string;
  className?: string;
}

export function StreakCounter({ streak, label = "Day Streak", className }: StreakCounterProps) {
  return (
    <div className={cn("flex items-center space-x-2", className)}>
      <div className="relative">
        <span className="text-2xl animate-pulse">🔥</span>
        {streak > 7 && (
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-orange-500 rounded-full animate-ping" />
        )}
      </div>
      <div>
        <div className="font-bold text-lg text-orange-600">
          {streak}
        </div>
        <div className="text-xs text-muted-foreground">
          {label}
        </div>
      </div>
    </div>
  );
}

// Hook for managing celebrations
export function useCelebration() {
  const [activeCelebration, setActiveCelebration] = useState<{
    type: 'milestone' | 'success' | 'streak';
    data?: any;
  } | null>(null);

  const celebrate = (type: 'milestone' | 'success' | 'streak', data?: any) => {
    setActiveCelebration({ type, data });
  };

  const clearCelebration = () => {
    setActiveCelebration(null);
  };

  return {
    activeCelebration,
    celebrate,
    clearCelebration
  };
}