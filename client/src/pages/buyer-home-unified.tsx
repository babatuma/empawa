import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'wouter';
import { DailyWeatherInsights } from '@/components/DailyWeatherInsights';
import { TransportOptimizedRecommendations } from '@/components/TransportOptimizedRecommendations';
import { 
  Search, 
  TrendingUp, 
  Bell, 
  ShoppingBag, 
  Star, 
  Users, 
  Mic,
  BarChart3,
  Heart,
  Zap,
  MapPin,
  Clock,
  ChevronRight,
  Plus,
  Target,
  Sparkles,
  DollarSign,
  Trophy,
  Eye,
  MessageCircle,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { formatCurrency } from '@/lib/auth-utils';

interface BuyerHomeData {
  dailyHighlight: {
    product: string;
    oldPrice: number;
    newPrice: number;
    savings: number;
    location: string;
  };
  quickStats: {
    monthSavings: number;
    activeAlerts: number;
    communityWins: number;
    streakDays: number;
  };
  trendingProducts: Array<{
    id: string;
    name: string;
    price: number;
    trend: 'up' | 'down' | 'stable';
    changePercent: number;
    seller: {
      name: string;
      location: string;
      trustScore: number;
    };
  }>;
  recentAlerts: Array<{
    id: number;
    product: string;
    targetPrice: number;
    currentPrice: number;
    triggered: boolean;
  }>;
  communityActivity: Array<{
    type: 'savings' | 'purchase' | 'review';
    user: string;
    action: string;
    amount?: number;
    timestamp: string;
  }>;
  personalizedInsights: {
    recommendation: string;
    potentialSavings: number;
    nextAction: string;
  };
}

export default function UnifiedBuyerHome() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [quickSearchQuery, setQuickSearchQuery] = useState('');
  
  // Aggregate all buyer data in one query for efficiency
  const { data: homeData, isLoading } = useQuery<BuyerHomeData>({
    queryKey: ['/api/buyer/home-unified'],
    refetchInterval: 60000, // Refresh every minute for live feel
    placeholderData: {
      dailyHighlight: {
        product: "Local Rice (1kg)",
        oldPrice: 9.50,
        newPrice: 7.25,
        savings: 2.25,
        location: "Kejetia Market"
      },
      quickStats: {
        monthSavings: 127.50,
        activeAlerts: 3,
        communityWins: 24,
        streakDays: 7
      },
      trendingProducts: [
        {
          id: '1',
          name: 'Gari (1kg)',
          price: 5.80,
          trend: 'down' as const,
          changePercent: -12,
          seller: { name: 'Mama Ama', location: 'Kumasi', trustScore: 4.8 }
        },
        {
          id: '2', 
          name: 'Plantain (bunch)',
          price: 12.00,
          trend: 'up' as const,
          changePercent: 8,
          seller: { name: 'Kofi Farms', location: 'Accra', trustScore: 4.6 }
        }
      ],
      recentAlerts: [
        { id: 1, product: 'Tomato (1kg)', targetPrice: 8.00, currentPrice: 7.50, triggered: true },
        { id: 2, product: 'Rice (Local)', targetPrice: 8.50, currentPrice: 9.20, triggered: false }
      ],
      communityActivity: [
        { type: 'savings' as const, user: 'Akosua', action: 'saved ₵23 on rice', timestamp: '5 min ago' },
        { type: 'purchase' as const, user: 'Kwame', action: 'bought from Mama Ama', timestamp: '12 min ago' }
      ],
      personalizedInsights: {
        recommendation: "Rice prices dropped 15% this week! Your usual sellers have great deals.",
        potentialSavings: 45.00,
        nextAction: "Check Mama Ama's store"
      }
    }
  });

  const handleQuickSearch = () => {
    if (quickSearchQuery.trim()) {
      // Navigate to price check with search query
      window.location.href = `/price-check?q=${encodeURIComponent(quickSearchQuery)}`;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-64"></div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-24 bg-gray-200 dark:bg-gray-700 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* DAILY HABIT FLOW - Above the fold (15 seconds) */}
        <Card className="bg-gradient-to-r from-green-500 to-blue-500 text-white border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-2xl font-bold">
                  Akwaaba, {user?.name || 'Smart Buyer'}! 👋
                </h1>
                <p className="text-green-100 text-lg">
                  Save ₵{homeData?.dailyHighlight.savings.toFixed(2)} on {homeData?.dailyHighlight.product} at {homeData?.dailyHighlight.location}
                </p>
              </div>
              <div className="text-right">
                <div className="text-sm text-green-100">Your streak</div>
                <div className="text-3xl font-bold flex items-center gap-1">
                  <Zap className="w-6 h-6" />
                  {homeData?.quickStats.streakDays} days
                </div>
              </div>
            </div>
            
            {/* Daily Highlight Actions - Exactly as in flow document */}
            <div className="flex gap-2 mb-4">
              <Button 
                className="bg-white text-green-600 hover:bg-green-50 font-semibold"
                data-testid="button-claim-deal"
              >
                Claim Deal
              </Button>
              <Button 
                variant="outline" 
                className="border-white/30 text-white hover:bg-white/10"
                data-testid="button-set-reminder"
              >
                Set Reminder
              </Button>
              <Button 
                variant="ghost" 
                className="text-green-100 hover:bg-white/10"
                data-testid="button-skip-today"
              >
                Skip Today
              </Button>
            </div>
            
            {/* PRICE VALIDATION FLOW - Above the fold (10 seconds) */}
            <div className="bg-white/20 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Search className="w-4 h-4 text-white" />
                <span className="text-white font-medium">Quick Price Check</span>
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder="Product name: rice, gari, tomato..."
                  value={quickSearchQuery}
                  onChange={(e) => setQuickSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleQuickSearch()}
                  className="bg-white/20 border-white/30 text-white placeholder:text-green-100"
                  data-testid="input-product-name"
                />
                <Input
                  placeholder="Price"
                  className="bg-white/20 border-white/30 text-white placeholder:text-green-100 w-20"
                  data-testid="input-price"
                />
                <Button 
                  onClick={handleQuickSearch}
                  className="bg-white/20 hover:bg-white/30 border-white/30"
                  data-testid="button-check-price"
                >
                  <Search className="w-4 h-4" />
                </Button>
                <Link href="/chat">
                  <Button 
                    className="bg-white/20 hover:bg-white/30 border-white/30"
                    data-testid="button-ask-fatima"
                  >
                    <Mic className="w-4 h-4 mr-2" />
                    Ask Fatima
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats - Surface Key Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link href="/smart-savings">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="p-4 text-center">
                <TrendingUp className="w-8 h-8 text-green-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-green-600">
                  {formatCurrency(homeData?.quickStats.monthSavings || 0)}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Saved This Month
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/buyer-alerts-simple">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="p-4 text-center">
                <Bell className="w-8 h-8 text-orange-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-orange-600">
                  {homeData?.quickStats.activeAlerts}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Active Alerts
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/community-milestones">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="p-4 text-center">
                <Users className="w-8 h-8 text-purple-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-purple-600">
                  {homeData?.quickStats.communityWins}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Community Wins
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/shop">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="p-4 text-center">
                <ShoppingBag className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-blue-600">
                  Browse
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Products
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Daily Weather Intelligence - Essential Morning Check */}
        <DailyWeatherInsights location={'Accra'} />

        {/* Transport-Optimized Shopping Intelligence */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              🚗 Smart Transport Calculator
              <Badge className="bg-green-100 text-green-800">New!</Badge>
            </CardTitle>
            <p className="text-sm text-gray-600 mt-1">
              {quickSearchQuery 
                ? `Calculating best markets for "${quickSearchQuery}"` 
                : `Today's recommendation: ${homeData?.dailyHighlight.product || 'Local Rice'}`
              }
            </p>
          </CardHeader>
          <CardContent>
            <TransportOptimizedRecommendations 
              product={quickSearchQuery || homeData?.dailyHighlight.product?.toLowerCase().split(' ')[0] || "rice"} 
              userLocation="Accra" 
            />
          </CardContent>
        </Card>

        {/* Personalized AI Insights - Fatima's Recommendations */}
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white text-xl font-bold">
                F
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="font-semibold">Fatima says:</h3>
                  <Badge className="bg-blue-100 text-blue-800">AI Insight</Badge>
                </div>
                <p className="text-gray-700 dark:text-gray-300 mb-3">
                  {homeData?.personalizedInsights.recommendation}
                </p>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 text-sm text-green-600">
                    <Target className="w-4 h-4" />
                    Potential savings: {formatCurrency(homeData?.personalizedInsights.potentialSavings || 0)}
                  </div>
                  <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                    {homeData?.personalizedInsights.nextAction}
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Trending Products - Surface Shop Discovery */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-500" />
                Trending Near You
              </span>
              <Link href="/shop">
                <Button variant="outline" size="sm">
                  View All <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {homeData?.trendingProducts.map((product, index) => (
                <div key={product.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                      <ShoppingBag className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <div className="font-semibold">{product.name}</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        {product.seller.name} • {product.seller.location}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">{formatCurrency(product.price)}</div>
                    <div className={`text-sm flex items-center gap-1 ${
                      product.trend === 'down' ? 'text-green-600' : 
                      product.trend === 'up' ? 'text-red-600' : 'text-gray-600'
                    }`}>
                      {product.trend === 'down' ? <ArrowDown className="w-3 h-3" /> : 
                       product.trend === 'up' ? <ArrowUp className="w-3 h-3" /> : null}
                      {Math.abs(product.changePercent)}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Price Alerts Status - Surface Alert Management */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-orange-500" />
                Your Price Alerts
              </span>
              <Link href="/create-alert">
                <Button variant="outline" size="sm">
                  <Plus className="w-4 h-4 mr-1" />
                  Add Alert
                </Button>
              </Link>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {homeData?.recentAlerts.map((alert) => (
                <div key={alert.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${alert.triggered ? 'bg-green-500' : 'bg-gray-400'}`} />
                    <div>
                      <div className="font-medium">{alert.product}</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        Target: {formatCurrency(alert.targetPrice)}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">{formatCurrency(alert.currentPrice)}</div>
                    {alert.triggered && (
                      <Badge className="bg-green-100 text-green-800 text-xs">Triggered!</Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Community Activity - Surface Social Proof */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Users className="w-5 h-5 text-purple-500" />
                Community Activity
              </span>
              <Link href="/community-milestones">
                <Button variant="outline" size="sm">
                  View All <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {homeData?.communityActivity.map((activity, index) => (
                <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center">
                    {activity.type === 'savings' ? <TrendingUp className="w-4 h-4 text-purple-600" /> :
                     activity.type === 'purchase' ? <ShoppingBag className="w-4 h-4 text-purple-600" /> :
                     <Star className="w-4 h-4 text-purple-600" />}
                  </div>
                  <div className="flex-1">
                    <div className="text-sm">
                      <span className="font-medium">{activity.user}</span> {activity.action}
                    </div>
                    <div className="text-xs text-gray-500">{activity.timestamp}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Strategic Cross-Feature Navigation */}
        <div className="grid md:grid-cols-2 gap-4">
          <Link href="/smart-savings">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer bg-gradient-to-br from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-3">
                  <BarChart3 className="w-8 h-8 text-green-600" />
                  <div>
                    <h3 className="font-bold text-lg">Track Your Savings</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">See your monthly progress</p>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold text-green-600">
                    {formatCurrency(homeData?.quickStats.monthSavings || 0)}
                  </span>
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/market-intelligence">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-3">
                  <BarChart3 className="w-8 h-8 text-blue-600" />
                  <div>
                    <h3 className="font-bold text-lg">Market Intelligence</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Ask Fatima anything</p>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-blue-600 font-medium">Voice + Data Insights</span>
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Ghana Cultural Footer */}
        <div className="text-center py-6 border-t border-gray-200 dark:border-gray-700">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            🇬🇭 <strong>Smart buying for smart Ghanaians</strong> • Empawa makes every purchase count
          </p>
        </div>

      </div>
    </div>
  );
}