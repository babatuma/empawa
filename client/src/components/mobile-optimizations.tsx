import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

// Mobile-optimized Button with larger touch targets
interface MobileButtonProps extends React.ComponentProps<typeof Button> {
  children: React.ReactNode;
  touchOptimized?: boolean;
}

export function MobileButton({ children, touchOptimized = true, className, ...props }: MobileButtonProps) {
  return (
    <Button
      {...props}
      className={cn(
        touchOptimized && "min-h-[48px] min-w-[48px] px-6 py-3 text-base font-medium",
        "active:scale-95 transition-transform duration-75",
        className
      )}
    >
      {children}
    </Button>
  );
}

// Mobile-optimized Card with better spacing
interface MobileCardProps {
  children: React.ReactNode;
  className?: string;
  padding?: 'sm' | 'md' | 'lg';
}

export function MobileCard({ children, className, padding = 'md' }: MobileCardProps) {
  const paddingClasses = {
    sm: 'p-3',
    md: 'p-4 md:p-6',
    lg: 'p-6 md:p-8'
  };

  return (
    <Card className={cn("mobile-safe-content", className)}>
      <CardContent className={paddingClasses[padding]}>
        {children}
      </CardContent>
    </Card>
  );
}

// Pull-to-refresh component
interface PullToRefreshProps {
  children: React.ReactNode;
  onRefresh: () => Promise<void> | void;
  refreshing?: boolean;
}

export function PullToRefresh({ children, onRefresh, refreshing = false }: PullToRefreshProps) {
  const [isPulling, setIsPulling] = React.useState(false);
  const [pullDistance, setPullDistance] = React.useState(0);
  const [startY, setStartY] = React.useState(0);

  const threshold = 80; // pixels to trigger refresh

  const handleTouchStart = (e: React.TouchEvent) => {
    if (window.scrollY === 0) {
      setStartY(e.touches[0].clientY);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (window.scrollY === 0 && startY > 0) {
      const currentY = e.touches[0].clientY;
      const distance = Math.max(0, currentY - startY);
      
      if (distance > 10) {
        setPullDistance(Math.min(distance, threshold * 1.5));
        setIsPulling(distance > threshold);
      }
    }
  };

  const handleTouchEnd = async () => {
    if (isPulling && pullDistance > threshold) {
      await onRefresh();
    }
    setIsPulling(false);
    setPullDistance(0);
    setStartY(0);
  };

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="relative"
    >
      {/* Pull indicator */}
      <div 
        className={cn(
          "absolute top-0 left-0 right-0 z-50 flex items-center justify-center transition-all duration-200",
          pullDistance > 0 ? "block" : "hidden"
        )}
        style={{ 
          transform: `translateY(${Math.min(pullDistance - 40, 40)}px)`,
          opacity: pullDistance / threshold
        }}
      >
        <div className={cn(
          "bg-green-500 text-white px-4 py-2 rounded-full text-sm font-medium flex items-center space-x-2",
          isPulling && "bg-green-600"
        )}>
          <div className={cn(
            "w-4 h-4 border-2 border-white rounded-full transition-transform duration-200",
            refreshing && "animate-spin border-t-transparent"
          )} />
          <span>{isPulling ? "Release to refresh" : "Pull to refresh"}</span>
        </div>
      </div>
      
      <div style={{ transform: `translateY(${Math.min(pullDistance * 0.5, 40)}px)` }}>
        {children}
      </div>
    </div>
  );
}

// Swipe actions for list items
interface SwipeableItemProps {
  children: React.ReactNode;
  leftAction?: {
    icon: React.ReactNode;
    label: string;
    action: () => void;
    color?: 'green' | 'blue' | 'red' | 'orange';
  };
  rightAction?: {
    icon: React.ReactNode;
    label: string;
    action: () => void;
    color?: 'green' | 'blue' | 'red' | 'orange';
  };
}

export function SwipeableItem({ children, leftAction, rightAction }: SwipeableItemProps) {
  const [swipeX, setSwipeX] = React.useState(0);
  const [startX, setStartX] = React.useState(0);
  const [swiping, setSwiping] = React.useState(false);

  const maxSwipe = 80;

  const getActionColor = (color?: string) => {
    switch (color) {
      case 'green': return 'bg-green-500 text-white';
      case 'blue': return 'bg-blue-500 text-white';
      case 'red': return 'bg-red-500 text-white';
      case 'orange': return 'bg-orange-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setStartX(e.touches[0].clientX);
    setSwiping(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!swiping) return;
    
    const currentX = e.touches[0].clientX;
    const diffX = currentX - startX;
    
    // Left swipe (show right action)
    if (diffX < 0 && rightAction) {
      setSwipeX(Math.max(diffX, -maxSwipe));
    }
    // Right swipe (show left action)
    else if (diffX > 0 && leftAction) {
      setSwipeX(Math.min(diffX, maxSwipe));
    }
  };

  const handleTouchEnd = () => {
    setSwiping(false);
    
    // Trigger action if swiped far enough
    if (Math.abs(swipeX) > maxSwipe * 0.7) {
      if (swipeX < 0 && rightAction) {
        rightAction.action();
      } else if (swipeX > 0 && leftAction) {
        leftAction.action();
      }
    }
    
    // Reset position
    setTimeout(() => setSwipeX(0), 100);
  };

  return (
    <div className="relative overflow-hidden">
      {/* Left action */}
      {leftAction && (
        <div 
          className={cn(
            "absolute left-0 top-0 bottom-0 flex items-center justify-center transition-all duration-200",
            getActionColor(leftAction.color)
          )}
          style={{ 
            width: Math.max(0, swipeX),
            opacity: swipeX > 20 ? 1 : 0
          }}
        >
          <div className="flex flex-col items-center space-y-1 px-4">
            {leftAction.icon}
            <span className="text-xs font-medium">{leftAction.label}</span>
          </div>
        </div>
      )}
      
      {/* Right action */}
      {rightAction && (
        <div 
          className={cn(
            "absolute right-0 top-0 bottom-0 flex items-center justify-center transition-all duration-200",
            getActionColor(rightAction.color)
          )}
          style={{ 
            width: Math.max(0, -swipeX),
            opacity: swipeX < -20 ? 1 : 0
          }}
        >
          <div className="flex flex-col items-center space-y-1 px-4">
            {rightAction.icon}
            <span className="text-xs font-medium">{rightAction.label}</span>
          </div>
        </div>
      )}
      
      {/* Content */}
      <div 
        className="relative z-10 transition-transform duration-200 ease-out"
        style={{ transform: `translateX(${swipeX}px)` }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {children}
      </div>
    </div>
  );
}

// Haptic feedback hook
export function useHapticFeedback() {
  const triggerHaptic = (type: 'light' | 'medium' | 'heavy' | 'success' | 'error' = 'light') => {
    if ('vibrate' in navigator) {
      switch (type) {
        case 'light':
          navigator.vibrate(10);
          break;
        case 'medium':
          navigator.vibrate(20);
          break;
        case 'heavy':
          navigator.vibrate(40);
          break;
        case 'success':
          navigator.vibrate([10, 100, 10]);
          break;
        case 'error':
          navigator.vibrate([20, 100, 20, 100, 20]);
          break;
      }
    }
  };

  return { triggerHaptic };
}