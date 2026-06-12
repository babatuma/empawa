import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { useSellerContext } from '@/hooks/use-seller-context';
import { apiRequest } from '@/lib/queryClient';
import { 
  Crown, 
  Zap, 
  Package, 
  BarChart3, 
  Settings, 
  ArrowUp,
  CheckCircle,
  XCircle,
  TrendingUp,
  Users,
  DollarSign,
  Calendar,
  AlertTriangle,
  Shield,
  Star
} from 'lucide-react';

interface RetailSubscription {
  id: string;
  tier: 'basic' | 'standard' | 'premium' | 'enterprise';
  isActive: boolean;
  startDate: string;
  endDate: string;
  monthlyPrice: number;
  enabledFeatures: string[];
  featureLimits: {
    product_variants?: number;
    bulk_pricing_tiers?: number;
    analytics_history_days?: number;
    api_calls_per_month?: number;
  };
  featureUsageData: {
    product_variants_used?: number;
    bulk_pricing_tiers_used?: number;
    analytics_views_this_month?: number;
    api_calls_this_month?: number;
  };
  primaryCategory: string;
  inventoryComplexity: string;
}

interface FeatureAccess {
  feature: string;
  hasAccess: boolean;
  usageCount: number;
  limit: number;
  description: string;
}

interface SubscriptionRecommendation {
  recommendedTier: 'basic' | 'standard' | 'premium' | 'enterprise';
  reasons: string[];
  estimatedMonthlyCost: number;
}

interface RetailSubscriptionManagerProps {
  sellerId: number;
  isTabletMode?: boolean;
}

export function RetailSubscriptionManager({
  sellerId,
  isTabletMode = false
}: RetailSubscriptionManagerProps) {
  const [selectedTier, setSelectedTier] = useState<string>('');
  const [showUpgradeDialog, setShowUpgradeDialog] = useState(false);

  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { currentUser } = useSellerContext();

  // Fetch current subscription
  const { data: subscription, isLoading: subscriptionLoading, error: subscriptionError } = useQuery<RetailSubscription>({
    queryKey: ['/api/retail/subscription', sellerId],
  });

  // Fetch feature access details
  const { data: featureAccess = [], isLoading: featuresLoading, error: featuresError } = useQuery<FeatureAccess[]>({
    queryKey: ['/api/retail/feature-access', sellerId],
  });

  // Fetch subscription recommendations
  const { data: recommendations, isLoading: recommendationsLoading, error: recommendationsError } = useQuery<SubscriptionRecommendation>({
    queryKey: ['/api/retail/subscription/recommendations', sellerId],
  });

  // Upgrade subscription mutation
  const upgradeSubscription = useMutation({
    mutationFn: async (newTier: string) => {
      return await apiRequest('/api/retail/subscription/upgrade', 'POST', { tier: newTier });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/retail/subscription'] });
      queryClient.invalidateQueries({ queryKey: ['/api/retail/feature-access'] });
      toast({
        title: "Subscription Updated",
        description: "Your subscription has been upgraded successfully!",
      });
      setShowUpgradeDialog(false);
    },
    onError: (error: any) => {
      toast({
        title: "Upgrade Failed",
        description: error.message || "Failed to upgrade subscription",
        variant: "destructive",
      });
    },
  });

  const tierDetails: Record<string, {
    name: string;
    price: number;
    icon: React.ReactNode;
    color: string;
    features: string[];
    limits: Record<string, number>;
  }> = {
    basic: {
      name: 'Basic',
      price: 20,
      icon: <Package className="h-5 w-5" />,
      color: 'bg-gray-500',
      features: ['Basic POS', 'Simple inventory', 'Sales reports'],
      limits: { product_variants: 10, bulk_pricing_tiers: 2 }
    },
    standard: {
      name: 'Standard',
      price: 40,
      icon: <Zap className="h-5 w-5" />,
      color: 'bg-blue-500',
      features: ['Product variants', 'Bulk pricing', 'Advanced inventory', 'Analytics'],
      limits: { product_variants: 50, bulk_pricing_tiers: 5, analytics_history_days: 90 }
    },
    premium: {
      name: 'Premium',
      price: 80,
      icon: <Crown className="h-5 w-5" />,
      color: 'bg-purple-500',
      features: ['Unlimited variants', 'Multi-location', 'Advanced analytics', 'API access'],
      limits: { product_variants: -1, bulk_pricing_tiers: -1, api_calls_per_month: 10000 }
    },
    enterprise: {
      name: 'Enterprise',
      price: 150,
      icon: <Shield className="h-5 w-5" />,
      color: 'bg-gold-500',
      features: ['Everything', 'Priority support', 'Custom integrations', 'White-label'],
      limits: { product_variants: -1, bulk_pricing_tiers: -1, api_calls_per_month: 100000 }
    }
  };

  const formatCurrency = (amount: number) => `GH₵${amount.toFixed(2)}`;
  const formatUsage = (used: number, limit: number) => {
    if (limit === -1) return 'Unlimited';
    return `${used} / ${limit}`;
  };

  const getUsagePercentage = (used: number, limit: number) => {
    if (limit === -1) return 0;
    return Math.min((used / limit) * 100, 100);
  };

  const getUsageColor = (percentage: number) => {
    if (percentage < 70) return 'bg-green-500';
    if (percentage < 90) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  if (subscriptionLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4" data-testid="subscription-loading">
            <div className="h-6 bg-gray-200 rounded w-1/3"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (subscriptionError) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center space-y-4" data-testid="subscription-error">
            <AlertTriangle className="h-12 w-12 text-red-500 mx-auto" />
            <h3 className="text-lg font-semibold">Unable to Load Subscription</h3>
            <p className="text-gray-600 dark:text-gray-400">
              {subscriptionError instanceof Error ? subscriptionError.message : 'Failed to load subscription data'}
            </p>
            <Button onClick={() => window.location.reload()} variant="outline">
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Current Subscription Overview */}
      {subscription && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {tierDetails[subscription.tier as keyof typeof tierDetails]?.icon}
              Current Subscription: {tierDetails[subscription.tier as keyof typeof tierDetails]?.name}
              <Badge 
                variant={subscription.isActive ? 'default' : 'destructive'}
                data-testid="subscription-status"
              >
                {subscription.isActive ? 'Active' : 'Inactive'}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Monthly Cost</p>
                <p className="text-xl font-bold text-green-600" data-testid="monthly-cost">
                  {formatCurrency(subscription.monthlyPrice)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Business Type</p>
                <p className="text-lg font-medium capitalize" data-testid="business-category">
                  {subscription.primaryCategory.replace('_', ' ')}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Complexity</p>
                <Badge variant="secondary" data-testid="inventory-complexity">
                  {subscription.inventoryComplexity} complexity
                </Badge>
              </div>
            </div>

            <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium">Subscription Period</span>
                <Badge variant="outline">
                  {Math.ceil((new Date(subscription.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} days left
                </Badge>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {new Date(subscription.startDate).toLocaleDateString()} - {new Date(subscription.endDate).toLocaleDateString()}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Tabs */}
      <Tabs defaultValue="features" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="features" data-testid="features-tab">
            Feature Usage
          </TabsTrigger>
          <TabsTrigger value="upgrade" data-testid="upgrade-tab">
            Upgrade Options
          </TabsTrigger>
          <TabsTrigger value="insights" data-testid="insights-tab">
            Business Insights
          </TabsTrigger>
        </TabsList>

        {/* Feature Usage Tab */}
        <TabsContent value="features" className="space-y-4">
          {featuresError && (
            <Card>
              <CardContent className="p-6">
                <div className="text-center space-y-2" data-testid="features-error">
                  <AlertTriangle className="h-8 w-8 text-red-500 mx-auto" />
                  <p className="text-sm text-gray-600">Unable to load feature usage data</p>
                </div>
              </CardContent>
            </Card>
          )}
          {featuresLoading ? (
            <div className="space-y-4">
              {[...Array(4)].map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-4">
                    <div className="animate-pulse space-y-3">
                      <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                      <div className="h-2 bg-gray-200 rounded"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {featureAccess.map((feature: FeatureAccess) => (
                <Card key={feature.feature}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="font-medium capitalize" data-testid={`feature-${feature.feature}`}>
                          {feature.feature.replace('_', ' ')}
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {feature.description}
                        </p>
                      </div>
                      {feature.hasAccess ? (
                        <CheckCircle className="h-5 w-5 text-green-500" />
                      ) : (
                        <XCircle className="h-5 w-5 text-red-500" />
                      )}
                    </div>

                    {feature.hasAccess && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span>Usage</span>
                          <span data-testid={`usage-${feature.feature}`}>
                            {formatUsage(feature.usageCount, feature.limit)}
                          </span>
                        </div>
                        
                        {feature.limit !== -1 && (
                          <div className="space-y-1">
                            <Progress 
                              value={getUsagePercentage(feature.usageCount, feature.limit)}
                              className="h-2"
                            />
                            {getUsagePercentage(feature.usageCount, feature.limit) > 80 && (
                              <div className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400">
                                <AlertTriangle className="h-3 w-3" />
                                Approaching limit
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {!feature.hasAccess && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowUpgradeDialog(true)}
                        className="mt-2"
                        data-testid={`upgrade-for-${feature.feature}`}
                      >
                        <ArrowUp className="h-4 w-4 mr-2" />
                        Upgrade to Access
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Upgrade Options Tab */}
        <TabsContent value="upgrade" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {Object.entries(tierDetails).map(([tier, details]) => (
              <Card 
                key={tier} 
                className={`relative transition-all ${
                  subscription?.tier === tier 
                    ? 'ring-2 ring-blue-500 bg-blue-50 dark:bg-blue-950' 
                    : 'hover:shadow-lg cursor-pointer'
                }`}
                onClick={() => setSelectedTier(tier)}
                data-testid={`tier-${tier}`}
              >
                {subscription?.tier === tier && (
                  <div className="absolute -top-2 -right-2">
                    <Badge className="bg-blue-500">Current</Badge>
                  </div>
                )}
                
                <CardHeader className="text-center pb-2">
                  <div className={`w-12 h-12 rounded-full ${details.color} flex items-center justify-center mx-auto text-white mb-2`}>
                    {details.icon}
                  </div>
                  <CardTitle className="text-lg">{details.name}</CardTitle>
                  <div className="text-2xl font-bold text-green-600">
                    {formatCurrency(details.price)}
                    <span className="text-sm text-gray-500">/month</span>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-3">
                  <ul className="space-y-2 text-sm">
                    {details.features.map((feature, index) => (
                      <li key={index} className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  {subscription?.tier !== tier && (
                    <Button
                      onClick={(e) => {
                        e.stopPropagation();
                        upgradeSubscription.mutate(tier);
                      }}
                      disabled={upgradeSubscription.isPending}
                      className="w-full"
                      data-testid={`upgrade-to-${tier}`}
                    >
                      {upgradeSubscription.isPending ? (
                        'Upgrading...'
                      ) : (
                        `Upgrade to ${details.name}`
                      )}
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Business Insights Tab */}
        <TabsContent value="insights" className="space-y-4">
          {recommendationsLoading ? (
            <Card>
              <CardContent className="p-6">
                <div className="animate-pulse space-y-4">
                  <div className="h-6 bg-gray-200 rounded w-1/3"></div>
                  <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                  <div className="h-32 bg-gray-200 rounded"></div>
                </div>
              </CardContent>
            </Card>
          ) : recommendationsError ? (
            <Card>
              <CardContent className="p-6">
                <div className="text-center space-y-4" data-testid="recommendations-error">
                  <AlertTriangle className="h-12 w-12 text-red-500 mx-auto" />
                  <h3 className="text-lg font-semibold">Unable to Load Recommendations</h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {recommendationsError instanceof Error ? recommendationsError.message : 'Failed to load recommendations'}
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : recommendations ? (
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Subscription Recommendation
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Star className="h-5 w-5 text-blue-600" />
                      <span className="font-medium">
                        Recommended: {tierDetails[recommendations.recommendedTier as keyof typeof tierDetails]?.name}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                      Based on your business patterns and growth trajectory
                    </p>
                    
                    <div className="space-y-2">
                      <h5 className="font-medium text-sm">Why this tier?</h5>
                      <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
                        {recommendations.reasons.map((reason: string, index: number) => (
                          <li key={index} className="flex items-start gap-2">
                            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                            {reason}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-4 pt-3 border-t border-blue-200 dark:border-blue-800">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Estimated Monthly Cost:</span>
                        <span className="text-lg font-bold text-green-600">
                          {formatCurrency(recommendations.estimatedMonthlyCost)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {subscription?.tier !== recommendations.recommendedTier && (
                    <Button
                      onClick={() => upgradeSubscription.mutate(recommendations.recommendedTier)}
                      disabled={upgradeSubscription.isPending}
                      className="w-full"
                      data-testid="apply-recommendation"
                    >
                      <ArrowUp className="h-4 w-4 mr-2" />
                      Apply Recommendation
                    </Button>
                  )}
                </CardContent>
              </Card>

              {/* Usage Trends */}
              {subscription?.featureUsageData && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="h-5 w-5" />
                      Usage Trends
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center">
                        <p className="text-2xl font-bold text-blue-600">
                          {subscription.featureUsageData.product_variants_used || 0}
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Product Variants Used
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold text-purple-600">
                          {subscription.featureUsageData.analytics_views_this_month || 0}
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Analytics Views
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold text-green-600">
                          {subscription.featureUsageData.api_calls_this_month || 0}
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          API Calls
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          ) : (
            <Card>
              <CardContent className="p-6 text-center">
                <BarChart3 className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium mb-2">No Insights Available</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Business insights will appear once you start using the platform.
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}