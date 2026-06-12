import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'wouter';
import { 
  Zap, 
  Target, 
  Trophy, 
  Clock, 
  MapPin,
  TrendingUp,
  Flame,
  Star,
  ChevronRight,
  Timer,
  Users,
  Crown,
  Gift,
  ArrowRight,
  Calendar,
  DollarSign
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { formatCurrency } from '@/lib/auth-utils';

interface AddictiveHomeData {
  todaysMegaWin: {
    product: string;
    originalPrice: number;
    dealPrice: number;
    savings: number;
    market: string;
    distanceKm: number;
    transportCost: number;
    totalSavings: number;
    expiresInHours: number;
    confidence: number;
  };
  streakData: {
    currentStreak: number;
    longestStreak: number;
    streakBonus: number;
    nextMilestone: number;
  };
  gameProgress: {
    level: number;
    xp: number;
    xpToNext: number;
    title: string;
    monthlyGoal: number;
    monthlyProgress: number;
    weeklyRank: number;
    totalUsers: number;
  };
  urgentAlerts: Array<{
    id: number;
    product: string;
    targetPrice: number;
    currentPrice: number;
    savings: number;
    expiresIn: string;
  }>;
  socialFeed: Array<{
    user: string;
    action: string;
    savings: number;
    timeAgo: string;
    location: string;
  }>;
}

export default function AddictiveBuyerHome() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [showCelebration, setShowCelebration] = useState(false);
  
  const { data: homeData, isLoading } = useQuery<AddictiveHomeData>({
    queryKey: ['/api/buyer/home-addictive'],
    refetchInterval: 30000,
    placeholderData: {
      todaysMegaWin: {
        product: "Local Rice (1kg)",
        originalPrice: 9.50,
        dealPrice: 7.25,
        savings: 2.25,
        market: "Makola Market",
        distanceKm: 2.5,
        transportCost: 4.20,
        totalSavings: 8.50,
        expiresInHours: 4,
        confidence: 94
      },
      streakData: {
        currentStreak: 7,
        longestStreak: 12,
        streakBonus: 15,
        nextMilestone: 10
      },
      gameProgress: {
        level: 8,
        xp: 1240,
        xpToNext: 360,
        title: "Smart Shopper",
        monthlyGoal: 200,
        monthlyProgress: 127.50,
        weeklyRank: 12,
        totalUsers: 1847
      },
      urgentAlerts: [
        { id: 1, product: "Tomatoes", targetPrice: 4.00, currentPrice: 3.80, savings: 0.20, expiresIn: "2h" },
        { id: 2, product: "Onions", targetPrice: 6.00, currentPrice: 5.40, savings: 0.60, expiresIn: "5h" }
      ],
      socialFeed: [
        { user: "Ama K.", action: "saved ₵12.50 on plantain", savings: 12.50, timeAgo: "5m", location: "Kaneshie" },
        { user: "Kwame A.", action: "found cheaper gari", savings: 8.20, timeAgo: "12m", location: "Kejetia" },
        { user: "Fatima B.", action: "beat weekly goal!", savings: 45.80, timeAgo: "1h", location: "Tamale" }
      ]
    }
  });

  const handleClaimDeal = () => {
    setShowCelebration(true);
    toast({
      title: "🔥 Deal Claimed!",
      description: `Directions to ${homeData?.todaysMegaWin.market} sent to your phone`,
    });
    setTimeout(() => setShowCelebration(false), 3000);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 p-4">
        <div className="max-w-md mx-auto space-y-4">
          <div className="animate-pulse space-y-6">
            <div className="h-32 bg-gradient-to-r from-orange-200 to-red-200 rounded-2xl"></div>
            <div className="h-16 bg-gray-200 rounded-xl"></div>
            <div className="h-24 bg-gray-200 rounded-xl"></div>
          </div>
        </div>
      </div>
    );
  }

  const progressPercent = ((homeData?.gameProgress.monthlyProgress || 0) / (homeData?.gameProgress.monthlyGoal || 200)) * 100;
  const xpPercent = ((homeData?.gameProgress.xp || 0) / ((homeData?.gameProgress.xp || 0) + (homeData?.gameProgress.xpToNext || 1))) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-green-50 dark:from-gray-900 dark:to-gray-800">
      <div className="max-w-md mx-auto px-4 py-6 space-y-6">
        
        {/* 🔥 MEGA WIN HERO - Above the fold instant gratification */}
        <Card className="relative overflow-hidden bg-gradient-to-br from-orange-400 via-red-500 to-pink-500 text-white border-0 shadow-2xl" data-testid="mega-win-hero">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="absolute top-2 right-2">
            <Badge className="bg-white/20 text-white border-white/30 animate-pulse">
              <Timer className="w-3 h-3 mr-1" />
              {homeData?.todaysMegaWin.expiresInHours}h left
            </Badge>
          </div>
          
          <CardContent className="relative p-6">
            <div className="flex items-center gap-2 mb-3">
              <Flame className="w-6 h-6 text-yellow-200" />
              <span className="text-sm font-medium opacity-90">TODAY'S MEGA WIN</span>
            </div>
            
            <h1 className="text-2xl font-bold mb-2" data-testid="text-mega-deal">
              Save ₵{homeData?.todaysMegaWin.totalSavings.toFixed(2)} on {homeData?.todaysMegaWin.product}
            </h1>
            
            <div className="flex items-center gap-4 mb-4 text-sm opacity-90">
              <div className="flex items-center gap-1">
                <MapPin className="w-4 h-4" />
                <span>{homeData?.todaysMegaWin.market}</span>
              </div>
              <div className="flex items-center gap-1">
                <Target className="w-4 h-4" />
                <span>{homeData?.todaysMegaWin.distanceKm}km away</span>
              </div>
            </div>
            
            <div className="space-y-2 mb-6 text-sm">
              <div className="flex justify-between">
                <span className="opacity-75">Product price:</span>
                <span className="line-through">₵{homeData?.todaysMegaWin.originalPrice.toFixed(2)}</span>
                <span className="font-bold">₵{homeData?.todaysMegaWin.dealPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="opacity-75">Transport cost:</span>
                <span>₵{homeData?.todaysMegaWin.transportCost.toFixed(2)}</span>
              </div>
              <div className="border-t border-white/20 pt-2 flex justify-between font-bold">
                <span>Total savings:</span>
                <span className="text-yellow-200">₵{homeData?.todaysMegaWin.totalSavings.toFixed(2)}</span>
              </div>
            </div>
            
            <Button 
              onClick={handleClaimDeal}
              className="w-full bg-white text-red-600 hover:bg-gray-100 font-bold py-3 text-lg shadow-lg"
              data-testid="button-claim-mega-deal"
            >
              <Zap className="w-5 h-5 mr-2" />
              CLAIM THIS DEAL NOW
            </Button>
          </CardContent>
        </Card>

        {/* 🏆 STREAK & LEVEL PROGRESS - Gamification */}
        <div className="grid grid-cols-2 gap-4">
          <Card className="bg-gradient-to-br from-yellow-400 to-orange-500 text-white border-0">
            <CardContent className="p-4 text-center">
              <Flame className="w-8 h-8 mx-auto mb-2 text-yellow-100" />
              <div className="text-2xl font-bold" data-testid="text-streak-count">
                {homeData?.streakData.currentStreak}
              </div>
              <div className="text-xs opacity-90">Day Streak</div>
              <div className="text-xs mt-1">
                🎯 Next milestone: {homeData?.streakData.nextMilestone} days
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-to-br from-blue-500 to-purple-600 text-white border-0">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Crown className="w-5 h-5 text-yellow-200" />
                <span className="font-bold">Level {homeData?.gameProgress.level}</span>
              </div>
              <div className="text-xs opacity-90 mb-2">{homeData?.gameProgress.title}</div>
              <Progress value={xpPercent} className="h-2 bg-white/20">
                <div className="h-full bg-yellow-300 rounded-full transition-all" style={{ width: `${xpPercent}%` }}></div>
              </Progress>
              <div className="text-xs mt-1 opacity-75">
                {homeData?.gameProgress.xpToNext} XP to Level {(homeData?.gameProgress.level || 0) + 1}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 📊 MONTHLY PROGRESS - Visual achievement */}
        <Card className="border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-yellow-500" />
                <span className="font-semibold">Monthly Goal</span>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-green-600" data-testid="text-monthly-progress">
                  {formatCurrency(homeData?.gameProgress.monthlyProgress || 0)}
                </div>
                <div className="text-xs text-gray-500">
                  of {formatCurrency(homeData?.gameProgress.monthlyGoal || 200)}
                </div>
              </div>
            </div>
            
            <Progress value={progressPercent} className="h-3 mb-3">
              <div className="h-full bg-gradient-to-r from-green-400 to-blue-500 rounded-full transition-all" style={{ width: `${progressPercent}%` }}></div>
            </Progress>
            
            <div className="flex justify-between text-sm text-gray-600">
              <span>{Math.round(progressPercent)}% complete</span>
              <span>₵{((homeData?.gameProgress.monthlyGoal || 200) - (homeData?.gameProgress.monthlyProgress || 0)).toFixed(2)} to go</span>
            </div>
          </CardContent>
        </Card>

        {/* 🚨 URGENT ALERTS - FOMO triggers */}
        {homeData?.urgentAlerts && homeData.urgentAlerts.length > 0 && (
          <Card className="border-red-200 bg-red-50 border-2">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                <span className="font-semibold text-red-800">Urgent Price Alerts!</span>
              </div>
              
              <div className="space-y-3">
                {homeData.urgentAlerts.map((alert) => (
                  <div key={alert.id} className="flex items-center justify-between p-3 bg-white rounded-lg">
                    <div>
                      <div className="font-medium text-sm">{alert.product}</div>
                      <div className="text-xs text-gray-600">
                        Target: ₵{alert.targetPrice.toFixed(2)} → Now: ₵{alert.currentPrice.toFixed(2)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-green-600 font-bold text-sm">
                        Save ₵{alert.savings.toFixed(2)}
                      </div>
                      <div className="text-xs text-red-600">
                        Expires {alert.expiresIn}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <Button className="w-full mt-4 bg-red-600 hover:bg-red-700" data-testid="button-check-alerts">
                <Clock className="w-4 h-4 mr-2" />
                Check All Alerts
              </Button>
            </CardContent>
          </Card>
        )}

        {/* 👥 SOCIAL COMPETITION - Community engagement */}
        <Card className="border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-purple-500" />
                <span className="font-semibold">Community Feed</span>
              </div>
              <Badge variant="outline" className="text-xs">
                You're #{homeData?.gameProgress.weeklyRank} this week
              </Badge>
            </div>
            
            <div className="space-y-3">
              {homeData?.socialFeed.map((activity, index) => (
                <div key={index} className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg">
                  <Avatar className="w-8 h-8">
                    <AvatarFallback className="text-xs bg-purple-100 text-purple-600">
                      {activity.user.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 text-sm">
                    <span className="font-medium">{activity.user}</span> {activity.action}
                    <div className="text-xs text-gray-500">
                      {activity.location} • {activity.timeAgo} ago
                    </div>
                  </div>
                  <div className="text-green-600 font-bold text-sm">
                    ₵{activity.savings.toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
            
            <Link href="/community-leaderboard">
              <Button variant="outline" className="w-full mt-4" data-testid="button-view-leaderboard">
                <Trophy className="w-4 h-4 mr-2" />
                View Full Leaderboard
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* 🎮 QUICK ACTIONS - Single-tap essentials */}
        <div className="grid grid-cols-2 gap-4">
          <Link href="/price-check">
            <Button className="h-16 w-full bg-blue-600 hover:bg-blue-700 flex-col" data-testid="button-quick-price-check">
              <DollarSign className="w-6 h-6 mb-1" />
              <span className="text-sm font-medium">Quick Check</span>
            </Button>
          </Link>
          
          <Link href="/fatima-ai">
            <Button className="h-16 w-full bg-green-600 hover:bg-green-700 flex-col" data-testid="button-ask-fatima">
              <Star className="w-6 h-6 mb-1" />
              <span className="text-sm font-medium">Ask Fatima</span>
            </Button>
          </Link>
        </div>

        {/* 🇬🇭 GHANA PRIDE FOOTER */}
        <div className="text-center py-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            🇬🇭 <strong>Ghana's #1 savings app</strong> • {homeData?.gameProgress.totalUsers.toLocaleString()} smart shoppers
          </p>
        </div>

        {/* 🎉 CELEBRATION OVERLAY */}
        {showCelebration && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 pointer-events-none">
            <div className="bg-white rounded-2xl p-8 text-center animate-bounce">
              <div className="text-4xl mb-4">🎉</div>
              <div className="text-xl font-bold text-green-600">Deal Claimed!</div>
              <div className="text-sm text-gray-600 mt-2">Directions sent to your phone</div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}