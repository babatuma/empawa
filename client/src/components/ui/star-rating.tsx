import { useState } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarRatingProps {
  rating: number;
  onRatingChange?: (rating: number) => void;
  readonly?: boolean;
  size?: "sm" | "md" | "lg";
  showCount?: boolean;
  count?: number;
  className?: string;
}

export function StarRating({
  rating,
  onRatingChange,
  readonly = false,
  size = "md",
  showCount = false,
  count,
  className
}: StarRatingProps) {
  const [hoveredRating, setHoveredRating] = useState(0);
  
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-5 h-5", 
    lg: "w-6 h-6"
  };
  
  const starSize = sizeClasses[size];
  const isInteractive = !readonly && onRatingChange;
  
  const handleStarClick = (starRating: number) => {
    if (isInteractive) {
      onRatingChange!(starRating);
    }
  };
  
  const handleStarHover = (starRating: number) => {
    if (isInteractive) {
      setHoveredRating(starRating);
    }
  };
  
  const handleMouseLeave = () => {
    if (isInteractive) {
      setHoveredRating(0);
    }
  };
  
  const displayRating = hoveredRating || rating;
  
  return (
    <div className={cn("flex items-center gap-1", className)}>
      <div 
        className="flex items-center gap-0.5"
        onMouseLeave={handleMouseLeave}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            data-testid={`star-${star}`}
            disabled={readonly}
            onClick={() => handleStarClick(star)}
            onMouseEnter={() => handleStarHover(star)}
            className={cn(
              starSize,
              "transition-colors duration-150",
              isInteractive && "cursor-pointer hover:scale-110 transition-transform",
              readonly && "cursor-default"
            )}
          >
            <Star
              className={cn(
                "w-full h-full transition-colors",
                star <= displayRating
                  ? "fill-yellow-400 text-yellow-400"
                  : "fill-gray-200 text-gray-200 dark:fill-gray-700 dark:text-gray-700"
              )}
            />
          </button>
        ))}
      </div>
      
      {showCount && count !== undefined && (
        <span 
          data-testid="rating-count"
          className="text-sm text-muted-foreground ml-1"
        >
          ({count})
        </span>
      )}
      
      {showCount && count === undefined && (
        <span 
          data-testid="rating-value"
          className="text-sm text-muted-foreground ml-1"
        >
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  );
}