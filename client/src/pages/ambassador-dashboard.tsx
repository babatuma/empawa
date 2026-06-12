import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { useQuery, useMutation } from '@tanstack/react-query';
import { formatDistanceToNow } from 'date-fns';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { 
  DollarSign, 
  Store,
  TrendingUp,
  Users,
  Target,
  Calendar,
  Star,
  Award,
  MapPin,
  Phone,
  ShoppingBag,
  Plus,
  ArrowRight,
  Clock,
  CheckCircle,
  AlertCircle,
  Bell,
  TrendingDown,
  Zap,
  MessageSquare,
  Brain,
  RefreshCw,
  Settings,
  User,
  GraduationCap,
  BarChart3
} from 'lucide-react';
import { Link } from 'wouter';
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/contexts/AuthContext";

interface AmbassadorStats {
  totalEarnings: number;
  monthlyEarnings: number;
  shopsRecruited: number;
  totalSales: number;
  conversionRate: number;
  customerSatisfaction: number;
  tierLevel: 'red' | 'yellow' | 'green';
  nextTierProgress: number;
  territory: string;
}

interface RecentActivity {
  id: string;
  type: 'shop_recruited' | 'sale_commission' | 'bonus_earned' | 'tier_upgrade';
  description: string;
  amount?: number;
  timestamp: string;
}

interface AmbassadorAlert {
  id: number;
  type: 'low_rating_alert';
  severity: 'critical' | 'high' | 'medium';
  sellerId: number;
  buyerId: number;
  ratingId: number;
  rating: number;
  comment: string;
  ambassadorId: number;
  status: 'pending' | 'in_progress' | 'completed';
  createdAt: string;
  triggerTime: string;
  expectedResponseTime: number;
}

interface AIReferral {
  id: string;
  referenceCode: string;
  status: 'completed' | 'pending' | 'contacted';
  productName: string;
  buyerName: string;
  sellerName?: string;
  estimatedPrice: string;
  estimatedCommission: number;
  createdAt: string;
}

interface AICommission {
  id: string;
  amount: number;
  referralId: string;
  createdAt: string;
}

interface RatingTrend {
  sellerId: number;
  ratings: any[];
  averageRating: number;
  totalRatings: number;
  lowRatingCount: number;
  trend: 'improving' | 'declining' | 'stable';
}

interface RatingTrendsData {
  trends: RatingTrend[];
  totalAlerts: number;
  criticalAlerts: number;
}

export default function AmbassadorPersonalDashboard() {
  const [, setLocation] = useLocation();
  const [sellersFilter, setSellersFilter] = useState('all');
  const [sellersSearch, setSellersSearch] = useState('');
  const [sellersSort, setSellersSort] = useState('latest');
  const [selectedSeller, setSelectedSeller] = useState<string | null>(null);
  const { toast } = useToast();
  const { user } = useAuth();
  
  // Toast deduplication state - MUST be declared before any useEffect that references it
  const [shownErrors, setShownErrors] = React.useState<Set<string>>(new Set());
  
  // Check if user has ambassador permissions
  const hasAmbassadorAccess = user?.permissions?.includes('ambassador_access') || false;
  
  // Fetch ambassador alerts with loading and error states (permission guarded)
  const { data: alerts = [], isLoading: alertsLoading, error: alertsError } = useQuery<AmbassadorAlert[]>({
    queryKey: ['/api/ambassador/alerts'],
    refetchInterval: 30000, // Refetch every 30 seconds for real-time alerts
    retry: 1, // Only retry once to avoid spam
    enabled: hasAmbassadorAccess, // Only fetch if user has ambassador permissions
  });

  // Fetch rating trends with loading and error states (permission guarded)
  const { data: trendsData, isLoading: trendsLoading, error: trendsError } = useQuery<RatingTrendsData>({
    queryKey: ['/api/ambassador/rating-trends'],
    refetchInterval: 60000, // Refetch every minute
    retry: 1, // Only retry once to avoid spam
    enabled: hasAmbassadorAccess, // Only fetch if user has ambassador permissions
  });

  React.useEffect(() => {
    if (alertsError && !shownErrors.has('alerts')) {
      toast({
        title: "Alerts Unavailable",
        description: "Unable to load alerts. Please refresh or contact support.",
        variant: "destructive"
      });
      setShownErrors(prev => new Set(prev).add('alerts'));
    }
    if (trendsError && !shownErrors.has('trends')) {
      toast({
        title: "Trends Unavailable",
        description: "Unable to load rating trends. Please refresh.",
        variant: "destructive"
      });
      setShownErrors(prev => new Set(prev).add('trends'));
    }
  }, [alertsError, trendsError, toast, shownErrors]);

  // Handle alert mutation with proper error handling and optimistic updates
  const handleAlertMutation = useMutation({
    mutationFn: ({ alertId, status, notes }: { alertId: number, status: string, notes?: string }) =>
      apiRequest(`/api/ambassador/alerts/${alertId}`, {
        method: 'PUT',
        body: JSON.stringify({ status, notes }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/ambassador/alerts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/ambassador/rating-trends'] });
      // Show success toast
      toast({ 
        title: "Alert Updated", 
        description: "Alert status has been updated successfully." 
      });
    },
    onError: (error) => {
      console.error('Alert update failed:', error);
      toast({ 
        title: "Error", 
        description: "Failed to update alert. Please try again.", 
        variant: "destructive" 
      });
    }
  });

  // Fetch ambassador stats (real data)
  const { data: statsData, isLoading: statsLoading, error: statsError } = useQuery<any>({
    queryKey: ['/api/ambassador/stats'],
    refetchInterval: 120000, // Refetch every 2 minutes for earnings updates
    retry: 3
  });

  // Show error toasts with deduplication to prevent spam  
  React.useEffect(() => {
    if (statsError && !shownErrors.has('stats')) {
      toast({
        title: "Stats Unavailable",
        description: "Unable to load ambassador stats. Please refresh.",
        variant: "destructive"
      });
      setShownErrors(prev => new Set(prev).add('stats'));
    }
  }, [statsError, toast, shownErrors]);

  // Transform API response to match component interface - Using real backend data
  const stats: AmbassadorStats = statsData ? {
    totalEarnings: statsData.totalEarnings || 0,
    monthlyEarnings: statsData.monthlyEarnings || 0,
    shopsRecruited: statsData.shopsRecruited || 0,
    totalSales: statsData.totalSales || 0,
    conversionRate: statsData.conversionRate || 0,
    customerSatisfaction: statsData.customerSatisfaction != null ? 
      (statsData.customerSatisfaction / 100) * 5 : 0,
    tierLevel: statsData.tierLevel || 'yellow',
    nextTierProgress: statsData.nextTierProgress || 0,
    territory: statsData.territory || 'Unassigned'
  } : {
    totalEarnings: 0,
    monthlyEarnings: 0,
    shopsRecruited: 0,
    totalSales: 0,
    conversionRate: 0,
    customerSatisfaction: 0,
    tierLevel: 'red' as const,
    nextTierProgress: 0,
    territory: 'Unknown'
  };

  // Recent activity from API commissions data  
  const recentActivity: RecentActivity[] = statsData?.commissions?.map((commission: any, index: number) => ({
    id: commission.id || index.toString(),
    type: 'sale_commission' as const,
    description: `Commission from ${commission.eventType || 'sale'}`,
    amount: commission.amount,
    timestamp: commission.createdAt ? formatDistanceToNow(new Date(commission.createdAt), { addSuffix: true }) : 'Recently'
  })).slice(0, 4) || [];

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'green': return 'bg-green-100 text-green-700 border-green-300';
      case 'yellow': return 'bg-yellow-100 text-yellow-700 border-yellow-300';
      case 'red': return 'bg-red-100 text-red-700 border-red-300';
      default: return 'bg-gray-100 text-gray-700 border-gray-300';
    }
  };

  const getTierName = (tier: string) => {
    switch (tier) {
      case 'green': return 'Verified Ambassador';
      case 'yellow': return 'Trusted Ambassador';
      case 'red': return 'New Ambassador';
      default: return 'Ambassador';
    }
  };

  return (
    <div className="min-h-screen surface-base">
      {/* Clean, Professional Header */}
      <div className="surface-1 border-b border-premium-subtle">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-display text-foreground mb-1">Good {new Date().getHours() < 12 ? 'morning' : 'afternoon'}</h1>
              <p className="text-caption text-muted-foreground flex items-center">
                <MapPin className="w-4 h-4 mr-2" />
                {stats.territory}
              </p>
            </div>
            
            <div className="text-right">
              <div className="text-2xl font-semibold text-foreground mb-1">GH₵{stats.monthlyEarnings.toFixed(2)}</div>
              <div className="text-caption text-muted-foreground">This month's earnings</div>
            </div>
          </div>
        </div>
      </div>

      {/* RESTORED CAPABILITIES - Critical Ambassador Tools */}
      <div className="max-w-6xl mx-auto px-4 mb-6">
        <Card className="shadow-lg border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-foreground">
              <Settings className="w-5 h-5" />
              Ambassador Hub - All Capabilities
            </CardTitle>
            <CardDescription>Access all your ambassador tools and manage your territory</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Link href="/ambassador-sellers" className="block">
                <Button variant="outline" className="w-full h-20 flex-col gap-2 hover:border-blue-500 transition-colors" data-testid="nav-seller-management">
                  <Users className="w-6 h-6 text-blue-600" />
                  <div className="text-center">
                    <div className="font-medium text-sm">Seller Management</div>
                    <div className="text-xs text-gray-600">Setup progress & assistance</div>
                  </div>
                </Button>
              </Link>
              
              <Link href="/ambassador-profile" className="block">
                <Button variant="outline" className="w-full h-20 flex-col gap-2 hover:border-green-500 transition-colors" data-testid="nav-ambassador-profile">
                  <User className="w-6 h-6 text-green-600" />
                  <div className="text-center">
                    <div className="font-medium text-sm">My Profile</div>
                    <div className="text-xs text-gray-600">Tier & achievements</div>
                  </div>
                </Button>
              </Link>
              
              <Link href="/ambassador-panel" className="block">
                <Button variant="outline" className="w-full h-20 flex-col gap-2 hover:border-purple-500 transition-colors" data-testid="nav-training-panel">
                  <GraduationCap className="w-6 h-6 text-purple-600" />
                  <div className="text-center">
                    <div className="font-medium text-sm">Training Hub</div>
                    <div className="text-xs text-gray-600">Scripts & tools</div>
                  </div>
                </Button>
              </Link>
              
              <Link href="/ambassador-shop-recruitment" className="block">
                <Button variant="outline" className="w-full h-20 flex-col gap-2 hover:border-orange-500 transition-colors" data-testid="nav-shop-recruitment">
                  <Store className="w-6 h-6 text-orange-600" />
                  <div className="text-center">
                    <div className="font-medium text-sm">Shop Recruitment</div>
                    <div className="text-xs text-gray-600">Dedicated recruitment</div>
                  </div>
                </Button>
              </Link>
            </div>
            
            <Separator className="my-4" />
            
            <div className="text-xs text-gray-600 mb-3 font-medium">Quick Links:</div>
            <div className="grid grid-cols-3 gap-2">
              <Link href="/ambassador/sellers">
                <Button variant="ghost" size="sm" className="w-full justify-start gap-2" data-testid="nav-sellers-list">
                  <BarChart3 className="w-4 h-4" />
                  <span className="text-xs">All Sellers</span>
                </Button>
              </Link>
              
              <Link href="/ambassador/products">
                <Button variant="ghost" size="sm" className="w-full justify-start gap-2" data-testid="nav-products">
                  <ShoppingBag className="w-4 h-4" />
                  <span className="text-xs">Products</span>
                </Button>
              </Link>
              
              <Link href="/ambassador/activity">
                <Button variant="ghost" size="sm" className="w-full justify-start gap-2" data-testid="nav-activity">
                  <TrendingUp className="w-4 h-4" />
                  <span className="text-xs">Activity</span>
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Start My Day - Task-Driven Focus */}
        <Card className="mb-6 border-premium shadow-premium-sm hover-lift transition-premium">
          <CardHeader className="pb-4">
            <CardTitle className="text-title flex items-center">
              <Target className="w-5 h-5 mr-3 text-primary" />
              Start My Day
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button 
                size="lg"
                className="h-14 focus-ring transition-premium bg-primary hover:bg-primary/90" 
                onClick={() => setLocation('/ambassador-shop-recruitment')}
                data-testid="button-recruit-shops"
              >
                <div className="flex items-center">
                  <Plus className="w-5 h-5 mr-3" />
                  <div className="text-left">
                    <div className="text-sm font-medium">Recruit Shops</div>
                    <div className="text-xs opacity-90">{20 - stats.shopsRecruited} to target</div>
                  </div>
                </div>
              </Button>
              
              <Button 
                variant="outline" 
                size="lg"
                className="h-14 border-premium hover:surface-2 transition-premium focus-ring" 
                onClick={() => setLocation('/ambassador/products')}
                data-testid="button-manage-products"
              >
                <div className="flex items-center">
                  <ShoppingBag className="w-5 h-5 mr-3" />
                  <div className="text-left">
                    <div className="text-sm font-medium">Support Sellers</div>
                    <div className="text-xs text-muted-foreground">Product guidance</div>
                  </div>
                </div>
              </Button>
              
              <Button 
                variant="outline" 
                size="lg"
                className="h-14 border-premium hover:surface-2 transition-premium focus-ring"
                onClick={() => setLocation('/messages')}
                data-testid="button-customer-support"
              >
                <div className="flex items-center">
                  <MessageSquare className="w-5 h-5 mr-3" />
                  <div className="text-left">
                    <div className="text-sm font-medium">Messages</div>
                    <div className="text-xs text-muted-foreground">Connect & help</div>
                  </div>
                </div>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Business Metrics - Clean Design */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statsLoading ? (
            <>
              {[...Array(4)].map((_, i) => (
                <Card key={i} className="border-premium shadow-premium-sm">
                  <CardContent className="p-6">
                    <div className="skeleton h-16" />
                  </CardContent>
                </Card>
              ))}
            </>
          ) : (
            <>
              <Card className="border-premium shadow-premium-sm hover-lift transition-premium">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-caption text-muted-foreground">Total Earnings</div>
                    <DollarSign className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div className="text-2xl font-semibold text-foreground mb-1" data-testid="text-total-earnings">
                    GH₵{stats.totalEarnings.toFixed(2)}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    +GH₵{stats.monthlyEarnings.toFixed(2)} this month
                  </div>
                </CardContent>
              </Card>

              <Card className="border-premium shadow-premium-sm hover-lift transition-premium">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-caption text-muted-foreground">Shop Partners</div>
                    <Store className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div className="text-2xl font-semibold text-foreground mb-1" data-testid="text-shops-recruited">
                    {stats.shopsRecruited}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Target: 20 shops
                  </div>
                </CardContent>
              </Card>

              <Card className="border-premium shadow-premium-sm hover-lift transition-premium">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-caption text-muted-foreground">Sales Generated</div>
                    <TrendingUp className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div className="text-2xl font-semibold text-foreground mb-1" data-testid="text-total-sales">
                    GH₵{stats.totalSales.toFixed(0)}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    5% commission rate
                  </div>
                </CardContent>
              </Card>

              <Card className="border-premium shadow-premium-sm hover-lift transition-premium">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-caption text-muted-foreground">Satisfaction</div>
                    <Star className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div className="text-2xl font-semibold text-foreground mb-1" data-testid="text-satisfaction">
                    {stats.customerSatisfaction.toFixed(1)}★
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Customer rating
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>

        {/* Mobile Alert Summary - Clean Design */}
        {alertsLoading ? (
          <Card className="mb-6 md:hidden border-premium shadow-premium-sm">
            <CardContent className="p-4">
              <div className="skeleton h-12" />
            </CardContent>
          </Card>
        ) : alertsError ? (
          <Card className="mb-6 md:hidden border-destructive/20 surface-base">
            <CardContent className="p-4">
              <div className="flex items-center text-destructive">
                <AlertCircle className="w-5 h-5 mr-2" />
                <span className="text-sm">Error loading alerts</span>
              </div>
            </CardContent>
          </Card>
        ) : alerts && alerts.length > 0 ? (
          <Card className="mb-6 md:hidden border-yellow-200 dark:border-yellow-800 surface-base shadow-premium-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Bell className="w-5 h-5 mr-3 text-yellow-600" />
                  <div>
                    <div className="text-sm font-medium text-foreground">
                      {alerts.length} Alert{alerts.length > 1 ? 's' : ''} Need Attention
                    </div>
                    {(trendsData?.criticalAlerts || 0) > 0 && (
                      <div className="text-xs text-destructive mt-0.5">
                        {trendsData?.criticalAlerts || 0} critical
                      </div>
                    )}
                  </div>
                </div>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="border-premium focus-ring transition-premium"
                  onClick={() => {
                    const alertsSection = document.querySelector('[data-section="detailed-alerts"]');
                    if (alertsSection) {
                      alertsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                  }}
                  data-testid="button-view-all-alerts"
                >
                  View All
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="mb-6 md:hidden border-green-200 dark:border-green-800 surface-base shadow-premium-sm">
            <CardContent className="p-4">
              <div className="flex items-center text-green-700 dark:text-green-400">
                <CheckCircle className="w-5 h-5 mr-3" />
                <span className="text-sm">All clear! No alerts at this time.</span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Your Next Opportunity - Clean Task Focus */}
        <Card className="mb-8 border-premium shadow-premium-md hover-lift transition-premium">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                  <Target className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <div className="text-title text-foreground">Your Next Opportunity</div>
                  <div className="text-sm text-muted-foreground">
                    {stats.shopsRecruited < 20 
                      ? `Recruit ${20 - stats.shopsRecruited} more shops to unlock Green Tier bonus`
                      : 'Focus on helping your 12 shops improve their ratings'
                    }
                  </div>
                </div>
              </div>
              <Button 
                size="lg" 
                className="focus-ring transition-premium" 
                data-testid="button-take-action"
                onClick={() => {
                  if (stats.shopsRecruited < 20) {
                    setLocation('/ambassador-shop-recruitment');
                  } else {
                    setLocation('/ambassador-shop-recruitment'); // Help shops improve ratings
                  }
                }}
              >
                Take Action
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Progress Overview - Clean Business Focus */}
        <Card className="mb-8 border-premium shadow-premium-md">
          <CardHeader>
            <CardTitle className="text-title flex items-center">
              <TrendingUp className="w-5 h-5 mr-3 text-primary" />
              Your Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              {/* Daily Goal Progress */}
              <div className="text-center p-4 surface-1 rounded-lg border-premium-subtle hover-lift transition-premium">
                <Target className="w-6 h-6 mx-auto mb-3 text-muted-foreground" />
                <div className="text-caption text-muted-foreground mb-1">Today's Goal</div>
                <div className="text-2xl font-semibold text-foreground mb-2">73%</div>
                <Progress value={73} className="mb-2" />
                <div className="text-xs text-muted-foreground">5/7 interventions</div>
              </div>

              {/* Weekly Streak */}
              <div className="text-center p-4 surface-1 rounded-lg border-premium-subtle hover-lift transition-premium">
                <Calendar className="w-6 h-6 mx-auto mb-3 text-muted-foreground" />
                <div className="text-caption text-muted-foreground mb-1">Active Streak</div>
                <div className="text-2xl font-semibold text-foreground mb-2">12</div>
                <div className="text-xs text-muted-foreground">days active</div>
              </div>

              {/* Earnings This Week */}
              <div className="text-center p-4 surface-1 rounded-lg border-premium-subtle hover-lift transition-premium">
                <DollarSign className="w-6 h-6 mx-auto mb-3 text-muted-foreground" />
                <div className="text-caption text-muted-foreground mb-1">This Week</div>
                <div className="text-2xl font-semibold text-foreground mb-2">₵247</div>
                <div className="text-xs text-muted-foreground">+18% from last week</div>
              </div>
            </div>

            {/* Key Strengths */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="text-sm p-3 surface-1 rounded-md border-premium-subtle">
                <div className="font-medium text-foreground">Problem Solver</div>
                <div className="text-xs text-muted-foreground">12 resolved</div>
              </div>
              <div className="text-sm p-3 surface-1 rounded-md border-premium-subtle">
                <div className="font-medium text-foreground">Trust Builder</div>
                <div className="text-xs text-muted-foreground">89% satisfaction</div>
              </div>
              <div className="text-sm p-3 surface-1 rounded-md border-premium-subtle">
                <div className="font-medium text-foreground">Quick Responder</div>
                <div className="text-xs text-muted-foreground">avg 8 min</div>
              </div>
              <div className="text-sm p-3 surface-1 rounded-md border-premium-subtle">
                <div className="font-medium text-foreground">Communication Expert</div>
                <div className="text-xs text-muted-foreground">Excellent reviews</div>
              </div>
            </div>

            {/* Next Milestone */}
            <div className="p-4 surface-1 rounded-lg border-primary/20">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-foreground">Next: Master Ambassador</span>
                <span className="text-sm text-muted-foreground">8 more interventions</span>
              </div>
              <Progress value={67} className="mb-2" />
              <div className="text-xs text-muted-foreground">
                Unlock: +₵50 bonus per intervention + Priority queue access
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 🤖 FATIMA AI REFERRALS - New Revenue Stream */}
        <FatimaAIReferralsSection />

        {/* Live Earnings Tracker - Clean Design */}
        <Card className="mb-8 border-premium shadow-premium-md hover-lift transition-premium">
          <CardHeader>
            <CardTitle className="text-title flex items-center">
              <DollarSign className="w-5 h-5 mr-3 text-primary" />
              Live Earnings Tracker
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="text-center p-3 surface-1 rounded-lg border-premium-subtle">
                <div className="text-lg font-semibold text-foreground">₵45</div>
                <div className="text-xs text-muted-foreground">Today</div>
              </div>
              <div className="text-center p-3 surface-1 rounded-lg border-premium-subtle">
                <div className="text-lg font-semibold text-foreground">₵247</div>
                <div className="text-xs text-muted-foreground">This Week</div>
              </div>
              <div className="text-center p-3 surface-1 rounded-lg border-premium-subtle">
                <div className="text-lg font-semibold text-foreground">₵892</div>
                <div className="text-xs text-muted-foreground">This Month</div>
              </div>
              <div className="text-center p-3 surface-1 rounded-lg border-premium-subtle">
                <div className="text-lg font-semibold text-foreground">+₵25</div>
                <div className="text-xs text-muted-foreground">Pending</div>
              </div>
            </div>
            
            {/* Weekly Goal Progress */}
            <div className="p-4 surface-1 rounded-lg border-premium-subtle">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-foreground">Weekly Goal: ₵300</span>
                <span className="text-sm text-muted-foreground">82% complete</span>
              </div>
              <Progress value={82} className="mb-2" />
              <div className="text-xs text-muted-foreground">
                ₵53 more to unlock ₵50 weekly bonus
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Alert Center - Clean Design (Desktop Only) */}
        {alerts && alerts.length > 0 && (
          <Card className="mb-8 border-premium shadow-premium-md hidden md:block" data-section="detailed-alerts">
            <CardHeader>
              <CardTitle className="text-title flex items-center">
                <Bell className="w-5 h-5 mr-3 text-primary" />
                Rating Alerts - Action Required
                {(trendsData?.criticalAlerts || 0) > 0 && (
                  <span className="ml-3 text-sm text-destructive">
                    {trendsData?.criticalAlerts || 0} Critical
                  </span>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {alerts.map((alert) => (
                  <div 
                    key={alert.id} 
                    className={`p-4 rounded-lg border ${
                      alert.severity === 'critical' 
                        ? 'border-red-300 bg-red-50 dark:bg-red-900/20' 
                        : 'border-orange-300 bg-orange-50 dark:bg-orange-900/20'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center mb-2">
                          <Zap className={`w-4 h-4 mr-2 ${
                            alert.severity === 'critical' ? 'text-red-500' : 'text-orange-500'
                          }`} />
                          <span className="font-medium">
                            {alert.rating === 1 ? '⭐ 1-Star Rating' : '⭐⭐ 2-Star Rating'}
                          </span>
                          <Badge 
                            variant={alert.severity === 'critical' ? 'destructive' : 'secondary'}
                            className="ml-2"
                          >
                            {alert.severity === 'critical' ? 'Call Now' : 'Follow Up'}
                          </Badge>
                        </div>
                        
                        <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
                          <strong>Buyer feedback:</strong> "{alert.comment}"
                        </p>
                        
                        <div className="flex items-center text-xs text-gray-500 space-x-4">
                          <span>Seller ID: #{alert.sellerId}</span>
                          <span>Buyer ID: #{alert.buyerId}</span>
                          <span>⏰ {alert.expectedResponseTime} min response time</span>
                        </div>
                      </div>
                      
                      <div className="flex space-x-2">
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleAlertMutation.mutate({ 
                            alertId: alert.id, 
                            status: 'in_progress' 
                          })}
                          disabled={handleAlertMutation.isPending}
                          data-testid={`button-handle-alert-${alert.id}`}
                        >
                          <Clock className="w-4 h-4 mr-1" />
                          Handle
                        </Button>
                        <Button 
                          size="sm"
                          onClick={() => handleAlertMutation.mutate({ 
                            alertId: alert.id, 
                            status: 'completed',
                            notes: 'Contacted and resolved' 
                          })}
                          disabled={handleAlertMutation.isPending}
                          data-testid={`button-resolve-alert-${alert.id}`}
                        >
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Resolved
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* 📊 RATING INTELLIGENCE DASHBOARD */}
        {trendsData && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="w-5 h-5 mr-2" />
                📊 Rating Intelligence Dashboard
              </CardTitle>
              <CardDescription>
                Monitor seller performance trends and identify intervention opportunities
              </CardDescription>
            </CardHeader>
            <CardContent>
              {/* Enhanced metrics grid with consistent sizing */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <Card className="p-4 text-center bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-blue-200 dark:border-blue-700">
                  <div className="text-3xl font-bold text-blue-600 mb-1">{trendsData.totalAlerts}</div>
                  <div className="text-sm font-medium text-blue-700 dark:text-blue-300">Total Active Alerts</div>
                  <div className="text-xs text-blue-600 dark:text-blue-400 mt-1">Needs attention</div>
                </Card>
                <Card className="p-4 text-center bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 border-red-200 dark:border-red-700">
                  <div className="text-3xl font-bold text-red-600 mb-1">{trendsData.criticalAlerts}</div>
                  <div className="text-sm font-medium text-red-700 dark:text-red-300">Critical Issues</div>
                  <div className="text-xs text-red-600 dark:text-red-400 mt-1">1-star ratings</div>
                </Card>
                <Card className="p-4 text-center bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-green-200 dark:border-green-700">
                  <div className="text-3xl font-bold text-green-600 mb-1">
                    {trendsData.trends.filter(t => t.trend === 'improving').length}
                  </div>
                  <div className="text-sm font-medium text-green-700 dark:text-green-300">Improving Sellers</div>
                  <div className="text-xs text-green-600 dark:text-green-400 mt-1">Positive trends</div>
                </Card>
              </div>

              {/* Enhanced Seller Performance Trends with better layout */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100 flex items-center">
                    <Users className="w-5 h-5 mr-2 text-blue-600" />
                    Seller Performance Trends (Last 30 Days)
                  </h4>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setLocation('/ambassador/sellers')}
                    data-testid="button-view-all-sellers"
                  >
                    View All Sellers
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
                
                <div className="space-y-3">
                  {(trendsData?.trends || []).slice(0, 5).map((trend) => (
                    <Card 
                      key={trend.sellerId}
                      className="p-4 hover:shadow-md transition-shadow duration-200"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4 flex-1 min-w-0">
                          <div className="flex-shrink-0">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-medium text-sm">
                              {String(trend.sellerId).slice(-2)}
                            </div>
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-3 mb-2">
                              <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                Seller #{trend.sellerId}
                              </div>
                              <Badge variant="outline" className="text-xs">
                                {trend.averageRating.toFixed(1)}★ ({trend.totalRatings})
                              </Badge>
                              {trend.lowRatingCount > 0 && (
                                <Badge variant="destructive" className="text-xs">
                                  {trend.lowRatingCount} issues
                                </Badge>
                              )}
                            </div>
                            
                            <div className="flex items-center space-x-4">
                              <div className={`flex items-center text-xs font-medium ${
                                trend.trend === 'improving' ? 'text-green-600' : 
                                trend.trend === 'declining' ? 'text-red-600' : 'text-gray-600'
                              }`}>
                                {trend.trend === 'improving' && <TrendingUp className="w-4 h-4 mr-1" />}
                                {trend.trend === 'declining' && <TrendingDown className="w-4 h-4 mr-1" />}
                                {trend.trend.charAt(0).toUpperCase() + trend.trend.slice(1)} Trend
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2 flex-shrink-0 ml-4">
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="px-3 py-2"
                            data-testid={`button-contact-seller-${trend.sellerId}`}
                            onClick={() => setLocation(`/ambassador/contact/${trend.sellerId}`)}
                          >
                            <Phone className="w-4 h-4 mr-1" />
                            Contact
                          </Button>
                          <Button 
                            size="sm" 
                            className="px-3 py-2 bg-blue-600 hover:bg-blue-700" 
                            data-testid={`button-view-seller-${trend.sellerId}`}
                            onClick={() => setLocation(`/ambassador/sellers/${trend.sellerId}`)}
                          >
                            View Details
                            <ArrowRight className="w-4 h-4 ml-1" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Tier Progress */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Award className="w-5 h-5 mr-2" />
                    Tier Progress
                  </div>
                  <Badge className={getTierColor(stats.tierLevel)}>
                    {getTierName(stats.tierLevel)}
                  </Badge>
                </CardTitle>
                <CardDescription>
                  Complete goals to unlock higher commission rates and exclusive benefits
                </CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Progress to Verified Ambassador</span>
                    <span>{stats.nextTierProgress}%</span>
                  </div>
                  <Progress value={stats.nextTierProgress} className="h-2" />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <div>
                      <div className="text-sm font-medium">10+ Shop Partners</div>
                      <div className="text-xs text-gray-500">Completed ({stats.shopsRecruited}/10)</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <div>
                      <div className="text-sm font-medium">4.5+ Rating</div>
                      <div className="text-xs text-gray-500">Completed ({stats.customerSatisfaction}/4.5)</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <AlertCircle className="w-5 h-5 text-yellow-500" />
                    <div>
                      <div className="text-sm font-medium">GH₵10,000 Sales</div>
                      <div className="text-xs text-gray-500">GH₵{stats.totalSales.toFixed(0)}/GH₵10,000</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <AlertCircle className="w-5 h-5 text-yellow-500" />
                    <div>
                      <div className="text-sm font-medium">Business Registration</div>
                      <div className="text-xs text-gray-500">Upload documents</div>
                    </div>
                  </div>
                </div>

                <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg mt-4">
                  <h4 className="font-semibold text-green-700 dark:text-green-400 mb-2">
                    🎯 Next Tier Benefits:
                  </h4>
                  <ul className="text-sm space-y-1 text-green-600 dark:text-green-400">
                    <li>• 7% commission rate (vs current 5%)</li>
                    <li>• Priority customer support</li>
                    <li>• Exclusive territory expansion opportunities</li>
                    <li>• Monthly performance bonuses</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Clock className="w-5 h-5 mr-2" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            
            <CardContent>
              <div className="space-y-3">
                {recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-start space-x-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div className="flex-shrink-0">
                      {activity.type === 'shop_recruited' && <Store className="w-4 h-4 text-blue-500 mt-0.5" />}
                      {activity.type === 'sale_commission' && <DollarSign className="w-4 h-4 text-green-500 mt-0.5" />}
                      {activity.type === 'bonus_earned' && <Award className="w-4 h-4 text-purple-500 mt-0.5" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-900 dark:text-gray-100">
                        {activity.description}
                      </p>
                      <div className="flex items-center justify-between mt-1">
                        <p className="text-xs text-gray-500">{activity.timestamp}</p>
                        {activity.amount && (
                          <p className="text-xs font-semibold text-green-600">
                            +GH₵{activity.amount.toFixed(2)}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full mt-4" 
                  onClick={() => setLocation('/ambassador/activity')}
                  data-testid="button-view-all-activity"
                >
                  View All Activity
                  <ArrowRight className="w-3 h-3 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Performance Insights */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="w-5 h-5 mr-2" />
              Performance Insights
            </CardTitle>
            <CardDescription>
              Analytics to help you grow your ambassador business
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <div className="text-2xl font-bold text-blue-600 mb-1">{stats.conversionRate}%</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Shop Conversion Rate</div>
                <div className="text-xs text-gray-500 mt-1">12 recruited / 18 approached</div>
              </div>
              
              <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <div className="text-2xl font-bold text-green-600 mb-1">GH₵694</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Avg. Monthly Shop Revenue</div>
                <div className="text-xs text-gray-500 mt-1">Your 5% = GH₵35/shop</div>
              </div>
              
              <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                <div className="text-2xl font-bold text-purple-600 mb-1">85%</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Shop Retention Rate</div>
                <div className="text-xs text-gray-500 mt-1">Shops still active after 3 months</div>
              </div>
            </div>
            
            <div className="mt-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <h4 className="font-semibold text-yellow-800 dark:text-yellow-200 mb-2">
                💡 Growth Tip:
              </h4>
              <p className="text-sm text-yellow-700 dark:text-yellow-300">
                Focus on recruiting shops in busy market areas. Your conversion rate is excellent, 
                so scaling up your outreach to 30+ shops could increase your monthly earnings to GH₵1,000+
              </p>
            </div>
          </CardContent>
        </Card>

        {/* 🏆 COMMUNITY LEADERBOARD & AI COACHING - Uber-style Motivation */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
          <Card className="shadow-lg hover:shadow-xl transition-all duration-300 border-0">
            <CardHeader>
              <CardTitle className="flex items-center text-purple-700 dark:text-purple-300">
                <Users className="w-5 h-5 mr-2" />
                🏆 Weekly Leaderboard
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {/* Your Ranking */}
                <div className="p-4 bg-gradient-to-r from-yellow-100/90 to-amber-100/90 dark:from-yellow-950/60 dark:to-amber-950/60 rounded-xl border-0 shadow-md hover:shadow-lg transition-all duration-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Badge className="bg-gradient-to-r from-yellow-500 to-amber-500 text-white font-bold rounded-full px-3 py-1 shadow-sm">#3</Badge>
                      <div>
                        <div className="font-semibold">You (Kwame)</div>
                        <div className="text-sm text-gray-600">Northern Region</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-green-600">₵247</div>
                      <div className="text-xs text-gray-500">this week</div>
                    </div>
                  </div>
                </div>

                {/* Top Performers */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800">
                    <div className="flex items-center space-x-3">
                      <Badge className="bg-yellow-500 text-white">🥇</Badge>
                      <div>
                        <div className="font-semibold">Akosua M.</div>
                        <div className="text-xs text-gray-500">Ashanti Region</div>
                      </div>
                    </div>
                    <div className="font-bold text-green-600">₵412</div>
                  </div>
                  
                  <div className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800">
                    <div className="flex items-center space-x-3">
                      <Badge className="bg-gray-400 text-white">🥈</Badge>
                      <div>
                        <div className="font-semibold">Kofi A.</div>
                        <div className="text-xs text-gray-500">Greater Accra</div>
                      </div>
                    </div>
                    <div className="font-bold text-green-600">₵298</div>
                  </div>
                </div>

                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full mt-3"
                  data-testid="button-view-full-leaderboard"
                >
                  View Full Leaderboard
                  <ArrowRight className="w-3 h-3 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* AI COACHING INSIGHTS - Uber-style Performance Enhancement */}
          <Card className="shadow-lg hover:shadow-xl transition-all duration-300 border-0">
            <CardHeader>
              <CardTitle className="flex items-center text-blue-700 dark:text-blue-300">
                <Zap className="w-5 h-5 mr-2" />
                🧠 AI Coaching Insights
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Today's Tip */}
                <div className="p-3 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg border border-blue-200">
                  <div className="font-semibold text-blue-700 dark:text-blue-300 mb-2">
                    💡 Today's Performance Tip
                  </div>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    Your response time is excellent (8 min avg)! Try focusing on sellers with 2-3 star ratings - they convert 23% better than 1-star cases.
                  </p>
                </div>

                {/* Opportunity Alert */}
                <div className="p-3 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg border border-green-200">
                  <div className="font-semibold text-green-700 dark:text-green-300 mb-2">
                    🎯 Opportunity Spotlight
                  </div>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    Fashion sellers in your area are trending up 45% this week. Consider prioritizing clothing interventions for higher earnings.
                  </p>
                </div>

                {/* Skill Development */}
                <div className="p-3 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg border border-purple-200">
                  <div className="font-semibold text-purple-700 dark:text-purple-300 mb-2">
                    📚 Skill Builder
                  </div>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    Complete the "Advanced Conflict Resolution" micro-course to unlock 🥇 Mediation Master badge (+₵15 per intervention)
                  </p>
                  <Button 
                    size="sm" 
                    className="mt-2 bg-purple-600 hover:bg-purple-700" 
                    onClick={() => setLocation('/ambassador/training')}
                    data-testid="button-start-course"
                  >
                    Start Course (5 min)
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 🚀 MOTIVATION & IMPACT SHOWCASE */}
        <Card className="mt-8 shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-r from-indigo-50/80 to-purple-50/80 dark:from-indigo-950/50 dark:to-purple-950/50 border-0">
          <CardHeader>
            <CardTitle className="flex items-center text-indigo-700 dark:text-indigo-300">
              <Star className="w-5 h-5 mr-2" />
              🚀 Your Impact This Week
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg border">
                <div className="text-2xl font-bold text-green-600 mb-1">12</div>
                <div className="text-sm text-gray-600">Sellers Helped</div>
                <div className="text-xs text-green-600 font-medium">+3 from last week</div>
              </div>
              
              <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg border">
                <div className="text-2xl font-bold text-blue-600 mb-1">₵3,240</div>
                <div className="text-sm text-gray-600">Customer Value Saved</div>
                <div className="text-xs text-blue-600 font-medium">Through interventions</div>
              </div>
              
              <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg border">
                <div className="text-2xl font-bold text-purple-600 mb-1">89%</div>
                <div className="text-sm text-gray-600">Issues Resolved</div>
                <div className="text-xs text-purple-600 font-medium">Above 85% target</div>
              </div>
            </div>
            
            <div className="mt-4 p-3 bg-gradient-to-r from-green-100 to-blue-100 dark:from-green-900/30 dark:to-blue-900/30 rounded-lg text-center">
              <div className="text-lg font-bold text-gray-800 dark:text-gray-200">
                🌟 "You're making a real difference in your community!" 🌟
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Keep up the amazing work - you're helping Ghana's entrepreneurs thrive
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Fatima AI Referrals Section Component
function FatimaAIReferralsSection() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [shownErrors, setShownErrors] = React.useState<Set<string>>(new Set());
  
  // Check if user has ambassador permissions
  const hasAmbassadorAccess = user?.permissions?.includes('ambassador_access') || false;
  
  // Fetch AI referrals data with proper error handling and permission gating
  const { data: aiReferralsData, isLoading: loadingAIReferrals, error: aiReferralsError } = useQuery<any>({
    queryKey: ['/api/ambassador/ai-referrals'],
    refetchInterval: 300000, // Refetch every 5 minutes
    retry: 1, // Reduce retries to avoid spam
    enabled: hasAmbassadorAccess, // Only fetch if user has ambassador permissions
  });
  
  // Show error toast for AI referrals (with deduplication)
  React.useEffect(() => {
    if (aiReferralsError && !shownErrors.has('ai-referrals')) {
      toast({
        title: "AI Referrals Unavailable",
        description: "Unable to load AI referrals. Please refresh.",
        variant: "destructive"
      });
      setShownErrors(prev => new Set(prev).add('ai-referrals'));
    }
  }, [aiReferralsError, toast, shownErrors]);
  
  const aiReferrals: AIReferral[] = aiReferralsData?.referrals || [];
  const aiCommissions: AICommission[] = [];
  const loadingReferrals = loadingAIReferrals;
  const loadingCommissions = false;

  // Calculate metrics
  const totalAIReferrals = aiReferrals.length;
  const completedAIReferrals = aiReferrals.filter((r) => r.status === 'completed').length;
  const pendingAIReferrals = aiReferrals.filter((r) => r.status === 'pending' || r.status === 'contacted').length;
  const aiConversionRate = totalAIReferrals > 0 ? (completedAIReferrals / totalAIReferrals) * 100 : 0;
  const aiCommissionsEarned = aiCommissions.reduce((sum, c) => sum + c.amount, 0);

  return (
    <Card className="mb-8 shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-r from-purple-50/80 to-indigo-50/80 dark:from-purple-950/50 dark:to-indigo-950/50 border-0">
      <CardHeader>
        <CardTitle className="flex items-center text-purple-700 dark:text-purple-300">
          <Brain className="w-5 h-5 mr-2" />
          🤖 Fatima AI Referrals
          <Badge variant="secondary" className="ml-2 bg-purple-100 text-purple-800">
            New Revenue Stream
          </Badge>
        </CardTitle>
        <CardDescription>
          Earn commissions from successful AI-generated customer referrals in your territory
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* AI Referral Performance Metrics */}
        {loadingReferrals ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="p-4 rounded-xl"><Skeleton className="h-20" /></div>
            <div className="p-4 rounded-xl"><Skeleton className="h-20" /></div>
            <div className="p-4 rounded-xl"><Skeleton className="h-20" /></div>
            <div className="p-4 rounded-xl"><Skeleton className="h-20" /></div>
          </div>
        ) : aiReferralsError ? (
          <div className="p-6 text-center bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 mb-6">
            <AlertCircle className="w-8 h-8 mx-auto mb-2 text-red-500" />
            <div className="text-red-700 dark:text-red-400">Error loading AI referrals</div>
            <div className="text-sm text-red-600 dark:text-red-500 mt-1">Please refresh the page</div>
          </div>
        ) : totalAIReferrals === 0 ? (
          <div className="p-6 text-center bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 mb-6">
            <Brain className="w-8 h-8 mx-auto mb-2 text-purple-500" />
            <div className="text-purple-700 dark:text-purple-400 font-medium">No AI Referrals Yet</div>
            <div className="text-sm text-purple-600 dark:text-purple-500 mt-1">AI will generate referrals based on your territory activity</div>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="text-center p-4 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-xl border-0 shadow-md">
              <Brain className="w-6 h-6 mx-auto mb-2 text-purple-600" />
              <div className="text-sm font-medium">AI Referrals</div>
              <div className="text-2xl font-bold text-purple-600" data-testid="text-ai-referrals-total">{totalAIReferrals}</div>
              <div className="text-xs text-gray-500">Total generated</div>
            </div>

          <div className="text-center p-4 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-xl border-0 shadow-md">
            <Clock className="w-6 h-6 mx-auto mb-2 text-yellow-600" />
            <div className="text-sm font-medium">Pending</div>
            <div className="text-2xl font-bold text-yellow-600">{pendingAIReferrals}</div>
            <div className="text-xs text-gray-500">Need follow-up</div>
          </div>

          <div className="text-center p-4 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-xl border-0 shadow-md">
            <CheckCircle className="w-6 h-6 mx-auto mb-2 text-green-600" />
            <div className="text-sm font-medium">Converted</div>
            <div className="text-2xl font-bold text-green-600">{completedAIReferrals}</div>
            <div className="text-xs text-gray-500">{aiConversionRate.toFixed(1)}% rate</div>
          </div>

          <div className="text-center p-4 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-xl border-0 shadow-md">
            <DollarSign className="w-6 h-6 mx-auto mb-2 text-emerald-600" />
            <div className="text-sm font-medium">AI Commissions</div>
            <div className="text-2xl font-bold text-emerald-600">₵{aiCommissionsEarned}</div>
            <div className="text-xs text-gray-500">This month</div>
          </div>
        </div>
        )}

        {/* How AI Referrals Work */}
        <div className="bg-gradient-to-r from-blue-50/90 to-indigo-50/90 dark:from-blue-950/50 dark:to-indigo-950/50 p-4 rounded-xl border-0 shadow-inner mb-6">
          <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-3 flex items-center">
            <MessageSquare className="w-4 h-4 mr-2" />
            How You Earn from Fatima AI
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="flex items-start space-x-2">
              <div className="bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">1</div>
              <div>
                <div className="font-medium text-blue-800 dark:text-blue-200">AI Detects Interest</div>
                <div className="text-gray-600 dark:text-gray-400">Fatima AI identifies buyers wanting products in your territory</div>
              </div>
            </div>
            <div className="flex items-start space-x-2">
              <div className="bg-purple-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">2</div>
              <div>
                <div className="font-medium text-purple-800 dark:text-purple-200">You Get Notified</div>
                <div className="text-gray-600 dark:text-gray-400">Receive alerts for high-value referrals that need your expertise</div>
              </div>
            </div>
            <div className="flex items-start space-x-2">
              <div className="bg-green-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">3</div>
              <div>
                <div className="font-medium text-green-800 dark:text-green-200">Earn Commission</div>
                <div className="text-gray-600 dark:text-gray-400">Get 5-15% commission when the AI referral converts to a sale</div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent AI Referrals */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-gray-800 dark:text-gray-200">Recent AI Referrals</h4>
            <Button variant="outline" size="sm">
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>
          
          {loadingAIReferrals ? (
            <div className="text-center py-6">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-600 mx-auto mb-2"></div>
              <p className="text-gray-500 text-sm">Loading AI referrals...</p>
            </div>
          ) : aiReferrals.length === 0 ? (
            <div className="text-center py-8 bg-white/60 dark:bg-gray-800/60 rounded-lg">
              <Brain className="h-10 w-10 text-gray-400 mx-auto mb-3" />
              <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">No AI referrals yet</h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                Fatima AI will generate referrals in your territory soon
              </p>
              <Button 
                className="mt-3" 
                size="sm"
                onClick={() => window.location.href = '/ambassador/ai-chat'}
                data-testid="button-fatima-chat"
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                Check Fatima Chat
              </Button>
            </div>
          ) : (
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {aiReferrals.slice(0, 5).map((referral) => (
                <Card key={referral.id} className="border-l-4 border-l-purple-500 hover:shadow-md transition-all duration-200">
                  <CardContent className="p-3">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded">
                            {referral.referenceCode}
                          </span>
                          <Badge className={
                            referral.status === 'completed' ? 'bg-green-100 text-green-800' :
                            referral.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-blue-100 text-blue-800'
                          }>
                            {referral.status}
                          </Badge>
                        </div>
                        <h4 className="font-medium text-sm">{referral.productName}</h4>
                        <p className="text-xs text-gray-600">
                          Buyer: {referral.buyerName} • Seller: {referral.sellerName || 'Pending'}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold text-green-600">
                          {referral.estimatedPrice}
                        </div>
                        <div className="text-xs text-purple-600">
                          ₵{(referral.estimatedCommission || 0).toFixed(2)} commission
                        </div>
                      </div>
                    </div>
                    <div className="text-xs text-gray-500">
                      Created {formatDistanceToNow(new Date(referral.createdAt), { addSuffix: true })}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}