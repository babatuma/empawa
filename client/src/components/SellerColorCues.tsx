import { Badge } from "@/components/ui/badge";
import { Clock, AlertTriangle, CheckCircle2 } from "lucide-react";
import { isFeatureEnabled } from "@shared/featureFlags";

interface SellerColorCuesProps {
  receivableAmount: number;
  daysPastDue: number;
  className?: string;
}

export function SellerColorCues({ receivableAmount, daysPastDue, className }: SellerColorCuesProps) {
  // Feature flag check
  if (!isFeatureEnabled('FF_SELLER_COLOR_CUES')) {
    return null;
  }

  const getColorVariant = () => {
    if (daysPastDue <= 0) return 'default'; // Green - Paid on time or early
    if (daysPastDue <= 7) return 'secondary'; // Yellow - Slightly overdue
    return 'destructive'; // Red - Significantly overdue
  };

  const getIcon = () => {
    if (daysPastDue <= 0) return <CheckCircle2 className="h-3 w-3" />;
    if (daysPastDue <= 7) return <Clock className="h-3 w-3" />;
    return <AlertTriangle className="h-3 w-3" />;
  };

  const getMessage = () => {
    if (daysPastDue <= 0) return "On time";
    if (daysPastDue <= 7) return `${daysPastDue}d overdue`;
    return `${daysPastDue}d overdue!`;
  };

  const variant = getColorVariant();

  return (
    <div className={`flex items-center gap-2 ${className}`} data-testid="seller-color-cue">
      <Badge variant={variant} className="flex items-center gap-1">
        {getIcon()}
        <span className="font-medium">GH₵{receivableAmount.toFixed(2)}</span>
      </Badge>
      <span className={`text-xs ${
        variant === 'destructive' ? 'text-red-600 font-medium' :
        variant === 'secondary' ? 'text-yellow-600' :
        'text-green-600'
      }`}>
        {getMessage()}
      </span>
    </div>
  );
}

interface TrustScoreTrackerProps {
  currentScore: number;
  previousScore?: number;
  trend: 'up' | 'down' | 'stable';
  className?: string;
}

export function TrustScoreTracker({ 
  currentScore, 
  previousScore, 
  trend, 
  className 
}: TrustScoreTrackerProps) {
  // Feature flag check
  if (!isFeatureEnabled('FF_SELLER_SCORE_MINI')) {
    return null;
  }

  const getTrendColor = () => {
    switch (trend) {
      case 'up': return 'text-green-600';
      case 'down': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getTrendIcon = () => {
    switch (trend) {
      case 'up': return '↗';
      case 'down': return '↘';
      default: return '→';
    }
  };

  return (
    <div className={`flex items-center gap-2 text-sm ${className}`} data-testid="trust-score-tracker">
      <div className="flex items-center gap-1">
        <span className="font-medium text-foreground">Trust: {currentScore}/10</span>
        <span className={`text-xs ${getTrendColor()}`}>
          {getTrendIcon()}
        </span>
      </div>
      {previousScore && (
        <span className="text-xs text-muted-foreground">
          ({trend === 'up' ? '+' : trend === 'down' ? '-' : ''}{Math.abs(currentScore - previousScore).toFixed(1)})
        </span>
      )}
    </div>
  );
}