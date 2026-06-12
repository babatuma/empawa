import { TrendingUp, Users, Heart } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { isFeatureEnabled } from "@shared/featureFlags";

interface SocialValidationBannerProps {
  product: string;
  city: string;
  savingsCount?: number;
  timeframe?: string;
}

export function SocialValidationBanner({ 
  product, 
  city, 
  savingsCount = 0,
  timeframe = "7 days" 
}: SocialValidationBannerProps) {
  // Feature flag check
  if (!isFeatureEnabled('FF_SOCIAL_VALIDATION')) {
    return null;
  }

  // Don't show if no social proof data
  if (savingsCount === 0) return null;

  // Generate contextual messages based on savings count
  const getMessage = () => {
    if (savingsCount >= 100) {
      return `${savingsCount}+ people saved on ${product} in ${city}`;
    } else if (savingsCount >= 50) {
      return `${savingsCount} shoppers found better ${product} prices`;
    } else if (savingsCount >= 10) {
      return `${savingsCount} people saved money on ${product}`;
    } else {
      return `Others are saving on ${product} in your area`;
    }
  };

  const getIcon = () => {
    if (savingsCount >= 100) return <TrendingUp className="h-4 w-4" />;
    if (savingsCount >= 50) return <Users className="h-4 w-4" />;
    return <Heart className="h-4 w-4" />;
  };

  const getVariant = () => {
    if (savingsCount >= 100) return "default";
    if (savingsCount >= 50) return "secondary";
    return "outline";
  };

  return (
    <Card className="p-4 bg-gradient-to-r from-ghana-green/10 to-ghana-gold/10 border-ghana-green/20" data-testid="social-validation-banner">
      <div className="flex items-center gap-3">
        <div className="flex-shrink-0 text-ghana-green">
          {getIcon()}
        </div>
        
        <div className="flex-1">
          <p className="text-sm font-medium text-foreground">
            {getMessage()}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Last {timeframe} • Join them and save money
          </p>
        </div>

        <Badge variant={getVariant()} className="flex-shrink-0">
          Hot Deal
        </Badge>
      </div>
    </Card>
  );
}

interface SavingsVisualizerProps {
  monthlyTotal: number;
  className?: string;
}

export function SavingsVisualizer({ monthlyTotal, className }: SavingsVisualizerProps) {
  // Feature flag check
  if (!isFeatureEnabled('FF_SAVINGS_VISUALIZER')) {
    return null;
  }

  if (monthlyTotal <= 0) return null;

  return (
    <div className={`flex items-center gap-2 text-ghana-green ${className}`} data-testid="savings-visualizer">
      <TrendingUp className="h-4 w-4" />
      <span className="text-sm font-medium">
        You saved <span className="font-bold">GH₵{monthlyTotal.toFixed(2)}</span> this month
      </span>
    </div>
  );
}