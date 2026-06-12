import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Calendar, 
  TrendingUp, 
  Target, 
  Star, 
  DollarSign,
  Users,
  MessageCircle,
  Share2
} from "lucide-react";
import { isFeatureEnabled } from "@shared/featureFlags";
import { useAuth } from "@/hooks/use-auth";

interface WeeklyRecapProps {
  className?: string;
}

interface WeeklyStats {
  totalSavings?: number;
  priceChecks?: number;
  sellersContacted?: number;
  // Seller stats
  totalSales?: number;
  creditCollected?: number;
  trustScoreChange?: number;
  newCustomers?: number;
}

export function WeeklyRecap({ className }: WeeklyRecapProps) {
  const { user } = useAuth();
  const [isExpanded, setIsExpanded] = useState(false);

  // Feature flag check
  if (!isFeatureEnabled('FF_WEEKLY_RECAP')) {
    return null;
  }

  // Mock weekly data - would come from API in production
  const weeklyStats: WeeklyStats = user?.role === 'buyer' 
    ? {
        totalSavings: 45.30,
        priceChecks: 23,
        sellersContacted: 8,
      }
    : {
        totalSales: 285.50,
        creditCollected: 180.25,
        trustScoreChange: 1.2,
        newCustomers: 3,
      };

  const getWeeklyMessage = () => {
    if (user?.role === 'buyer') {
      return `Great week! You saved GH₵${weeklyStats.totalSavings} by comparing prices and contacted ${weeklyStats.sellersContacted} local sellers.`;
    }
    return `Strong week! You collected GH₵${weeklyStats.creditCollected} and gained ${weeklyStats.newCustomers} new customers. Trust score improved by +${weeklyStats.trustScoreChange}.`;
  };

  const getHighlights = () => {
    if (user?.role === 'buyer') {
      return [
        { 
          icon: DollarSign, 
          label: 'Total Saved', 
          value: `GH₵${weeklyStats.totalSavings}`,
          color: 'text-green-600'
        },
        { 
          icon: TrendingUp, 
          label: 'Price Checks', 
          value: weeklyStats.priceChecks?.toString() || '0',
          color: 'text-blue-600'
        },
        { 
          icon: MessageCircle, 
          label: 'Sellers Contacted', 
          value: weeklyStats.sellersContacted?.toString() || '0',
          color: 'text-purple-600'
        },
      ];
    }

    return [
      { 
        icon: DollarSign, 
        label: 'Sales This Week', 
        value: `GH₵${weeklyStats.totalSales}`,
        color: 'text-green-600'
      },
      { 
        icon: Target, 
        label: 'Collected', 
        value: `GH₵${weeklyStats.creditCollected}`,
        color: 'text-blue-600'
      },
      { 
        icon: Star, 
        label: 'Trust Score', 
        value: `+${weeklyStats.trustScoreChange}`,
        color: 'text-yellow-600'
      },
      { 
        icon: Users, 
        label: 'New Customers', 
        value: weeklyStats.newCustomers?.toString() || '0',
        color: 'text-purple-600'
      },
    ];
  };

  const handleShare = () => {
    const message = user?.role === 'buyer'
      ? `I saved GH₵${weeklyStats.totalSavings} this week using Empawa to compare prices! 💰`
      : `Great week on Empawa! Collected GH₵${weeklyStats.creditCollected} and improved my trust score by +${weeklyStats.trustScoreChange}! 📈`;
    
    // Mock share functionality
    console.log('weekly_recap_shared', { message, userRole: user?.role });
    if (navigator.share) {
      navigator.share({
        title: 'My Weekly Empawa Report',
        text: message,
        url: window.location.href
      });
    } else {
      // Fallback - copy to clipboard
      navigator.clipboard.writeText(message);
      alert('Report copied to clipboard!');
    }
  };

  return (
    <Card className={`border-ghana-gold/30 bg-gradient-to-r from-ghana-gold/5 to-ghana-green/5 ${className}`} data-testid="weekly-recap">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-ghana-gold" />
            <CardTitle className="text-base">Your Week in Review</CardTitle>
            <Badge variant="outline" className="text-xs">
              {new Date().toLocaleDateString('en-GB', { 
                day: 'numeric', 
                month: 'short' 
              })}
            </Badge>
          </div>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            data-testid="expand-recap-button"
          >
            {isExpanded ? 'Less' : 'More'}
          </Button>
        </div>
      </CardHeader>
      
      <CardContent>
        <p className="text-sm text-muted-foreground mb-4">
          {getWeeklyMessage()}
        </p>

        {/* Key Highlights */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
          {getHighlights().map((highlight, index) => {
            const Icon = highlight.icon;
            return (
              <div key={index} className="text-center">
                <Icon className={`h-4 w-4 mx-auto mb-1 ${highlight.color}`} />
                <div className="text-lg font-bold">{highlight.value}</div>
                <div className="text-xs text-muted-foreground">{highlight.label}</div>
              </div>
            );
          })}
        </div>

        {/* Expanded Details */}
        {isExpanded && (
          <div className="space-y-3 border-t pt-4">
            <div className="text-sm font-medium">Weekly Insights</div>
            
            {user?.role === 'buyer' ? (
              <div className="space-y-2 text-xs text-muted-foreground">
                <div>• Most checked product: Fresh tomatoes (5 searches)</div>
                <div>• Best savings: GH₵8.50 on rice from Maame Esi's shop</div>
                <div>• You're saving 23% more than average users this month</div>
              </div>
            ) : (
              <div className="space-y-2 text-xs text-muted-foreground">
                <div>• Best collection day: Tuesday (GH₵85.25 collected)</div>
                <div>• Fastest payment: 2 days from Kofi Mensah</div>
                <div>• You're 15% more reliable than average sellers</div>
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <Button 
                size="sm" 
                variant="outline" 
                onClick={handleShare}
                className="flex items-center gap-1"
                data-testid="share-recap-button"
              >
                <Share2 className="h-3 w-3" />
                Share
              </Button>
              
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => {
                  // Navigate to detailed analytics
                  window.location.href = user?.role === 'buyer' ? '/me' : '/seller';
                }}
                data-testid="view-details-button"
              >
                View Details
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default WeeklyRecap;