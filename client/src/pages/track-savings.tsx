import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Link } from "wouter";
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Calendar, 
  Target, 
  Bell,
  ArrowRight,
  PieChart,
  BarChart3,
  Wallet,
  Flame,
  Crown,
  Star,
  Trophy,
  Zap,
  Gift,
  Award,
  CreditCard,
  Shield
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function TrackSavings() {
  const { user } = useAuth();

  // Mock savings data - in real app this would come from API
  const savingsData = {
    totalSaved: 247.50,
    thisMonth: 89.20,
    lastMonth: 156.30,
    savingsGoal: 500.00,
    bestDeal: { product: "Gari", saved: 23.40, date: "2 days ago" },
    weeklyAverage: 62.10
  };

  // Gamification data
  const gamificationData = {
    level: 5,
    levelName: "Smart Shopper",
    nextLevel: "Savings Expert",
    streakDays: 12,
    empavaCoins: 450,
    creditScore: 78,
    badges: [
      { id: 'first-save', name: 'First Save', icon: '🎯', earned: true },
      { id: 'week-streak', name: 'Week Streak', icon: '🔥', earned: true },
      { id: 'big-saver', name: 'Big Saver', icon: '💰', earned: true },
      { id: 'community-helper', name: 'Community Helper', icon: '🤝', earned: false }
    ],
    dailyChallenge: {
      title: "Check 3 prices today",
      progress: 2,
      target: 3,
      reward: 25,
      completed: false
    },
    weeklyChallenge: {
      title: "Save ₵50 this week",
      progress: 37.50,
      target: 50,
      reward: 100,
      completed: false
    }
  };

  const recentSavings = [
    { id: 1, product: "Gari", regularPrice: 7.20, paidPrice: 6.45, saved: 0.75, date: "Today", store: "Kwame Store" },
    { id: 2, product: "Rice (Local)", regularPrice: 9.00, paidPrice: 8.50, saved: 0.50, date: "Yesterday", store: "Adwoa's Shop" },
    { id: 3, product: "Plantain", regularPrice: 2.80, paidPrice: 2.30, saved: 0.50, date: "2 days ago", store: "Circle Market" },
    { id: 4, product: "Tomatoes", regularPrice: 15.50, paidPrice: 12.20, saved: 3.30, date: "3 days ago", store: "Kaneshie Market" }
  ];

  const savingsProgress = Math.min((savingsData.totalSaved / savingsData.savingsGoal) * 100, 100);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-24">
      <div className="max-w-4xl mx-auto p-4">
        
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            💰 Your Savings Tracker
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            See how much you're saving with smart price checking
          </p>
        </div>

        {/* User Level & Streak */}
        <Card className="mb-6 bg-gradient-to-r from-purple-500 to-pink-500 text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="bg-white/20 p-3 rounded-full">
                  <Crown className="w-8 h-8 text-yellow-300" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h2 className="text-xl font-bold">Level {gamificationData.level}</h2>
                    <Badge className="bg-yellow-400 text-black text-xs">{gamificationData.levelName}</Badge>
                  </div>
                  <p className="text-purple-100 text-sm">Next: {gamificationData.nextLevel}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-2 mb-1">
                  <Flame className="w-5 h-5 text-orange-300" />
                  <span className="text-2xl font-bold">{gamificationData.streakDays}</span>
                </div>
                <p className="text-purple-100 text-sm">day streak</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Empawa Coins & Credit Score */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <Card className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-yellow-100 text-sm font-medium">Empava Coins</p>
                  <p className="text-3xl font-bold">{gamificationData.empavaCoins}</p>
                  <p className="text-yellow-100 text-xs">Spend on rewards!</p>
                </div>
                <Gift className="w-8 h-8 text-yellow-100" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm font-medium">Credit Score</p>
                  <p className="text-3xl font-bold">{gamificationData.creditScore}</p>
                  <div className="flex items-center gap-1 mt-1">
                    <Shield className="w-4 h-4 text-green-300" />
                    <span className="text-blue-100 text-xs">Building silently</span>
                  </div>
                </div>
                <CreditCard className="w-8 h-8 text-blue-100" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Achievement Badges */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-500" />
              Achievement Badges
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {gamificationData.badges.map((badge) => (
                <div 
                  key={badge.id} 
                  className={`p-3 rounded-lg text-center transition-all ${
                    badge.earned 
                      ? 'bg-gradient-to-br from-yellow-100 to-orange-100 border-2 border-yellow-300' 
                      : 'bg-gray-100 dark:bg-gray-800 border-2 border-gray-300 opacity-60'
                  }`}
                >
                  <div className="text-2xl mb-2">{badge.icon}</div>
                  <p className={`text-sm font-medium ${badge.earned ? 'text-yellow-800' : 'text-gray-500'}`}>
                    {badge.name}
                  </p>
                  {badge.earned && (
                    <Badge className="bg-green-500 text-white text-xs mt-1">Earned!</Badge>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Daily & Weekly Challenges */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {/* Daily Challenge */}
          <Card className="border-2 border-green-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-700">
                <Zap className="w-5 h-5" />
                Daily Challenge
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <p className="font-medium">{gamificationData.dailyChallenge.title}</p>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>{gamificationData.dailyChallenge.progress}/{gamificationData.dailyChallenge.target}</span>
                  <span>{gamificationData.dailyChallenge.reward} coins</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-500 h-2 rounded-full"
                    style={{ width: `${(gamificationData.dailyChallenge.progress / gamificationData.dailyChallenge.target) * 100}%` }}
                  ></div>
                </div>
                {gamificationData.dailyChallenge.progress >= gamificationData.dailyChallenge.target ? (
                  <Button className="w-full bg-green-500 hover:bg-green-600" data-testid="claim-daily-reward">
                    <Star className="w-4 h-4 mr-2" />
                    Claim Reward!
                  </Button>
                ) : (
                  <Button variant="outline" className="w-full" data-testid="continue-daily-challenge">
                    Continue Challenge
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Weekly Challenge */}
          <Card className="border-2 border-purple-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-purple-700">
                <Award className="w-5 h-5" />
                Weekly Challenge
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <p className="font-medium">{gamificationData.weeklyChallenge.title}</p>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>₵{gamificationData.weeklyChallenge.progress}/₵{gamificationData.weeklyChallenge.target}</span>
                  <span>{gamificationData.weeklyChallenge.reward} coins</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-purple-500 h-2 rounded-full"
                    style={{ width: `${(gamificationData.weeklyChallenge.progress / gamificationData.weeklyChallenge.target) * 100}%` }}
                  ></div>
                </div>
                <p className="text-sm text-gray-600">
                  ₵{(gamificationData.weeklyChallenge.target - gamificationData.weeklyChallenge.progress).toFixed(2)} more to complete
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Savings Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {/* Total Saved */}
          <Card className="bg-gradient-to-r from-green-500 to-emerald-500 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm font-medium">Total Saved</p>
                  <p className="text-3xl font-bold">₵{savingsData.totalSaved.toFixed(2)}</p>
                </div>
                <Wallet className="w-8 h-8 text-green-100" />
              </div>
            </CardContent>
          </Card>

          {/* This Month */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">This Month</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">₵{savingsData.thisMonth.toFixed(2)}</p>
                  <div className="flex items-center mt-1">
                    {savingsData.thisMonth > savingsData.lastMonth / 2 ? (
                      <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                    ) : (
                      <TrendingDown className="w-4 h-4 text-red-500 mr-1" />
                    )}
                    <span className="text-xs text-gray-500">vs last month</span>
                  </div>
                </div>
                <Calendar className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          {/* Best Deal */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">Best Deal</p>
                  <p className="text-xl font-bold text-gray-900 dark:text-white">{savingsData.bestDeal.product}</p>
                  <p className="text-sm text-green-600 dark:text-green-400">Saved ₵{savingsData.bestDeal.saved}</p>
                  <p className="text-xs text-gray-500">{savingsData.bestDeal.date}</p>
                </div>
                <Target className="w-8 h-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Savings Goal Progress */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5 text-purple-500" />
              Savings Goal Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Monthly Goal: ₵{savingsData.savingsGoal}</span>
                <span className="font-semibold">₵{savingsData.totalSaved} / ₵{savingsData.savingsGoal}</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                <div 
                  className="bg-gradient-to-r from-purple-500 to-pink-500 h-3 rounded-full transition-all duration-300"
                  style={{ width: `${savingsProgress}%` }}
                ></div>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {savingsProgress >= 100 ? (
                  "🎉 Goal achieved! You're saving like a pro!"
                ) : (
                  `₵${(savingsData.savingsGoal - savingsData.totalSaved).toFixed(2)} more to reach your goal`
                )}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Recent Savings */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-500" />
              Recent Savings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentSavings.map((saving) => (
                <div key={saving.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-gray-900 dark:text-white">{saving.product}</span>
                      <Badge variant="secondary" className="text-xs">{saving.store}</Badge>
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Paid ₵{saving.paidPrice} • Regular ₵{saving.regularPrice} • {saving.date}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-green-600 dark:text-green-400">
                      +₵{saving.saved.toFixed(2)}
                    </div>
                    <div className="text-xs text-gray-500">saved</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Smart Recommendations */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-orange-500" />
              Smart Savings Tips
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-700">
                <div className="flex items-start gap-3">
                  <Bell className="w-5 h-5 text-blue-500 mt-0.5" />
                  <div>
                    <p className="font-medium text-blue-900 dark:text-blue-100">Set More Price Alerts</p>
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                      You could save ₵30+ more this week by setting alerts for plantain and tomatoes.
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-700">
                <div className="flex items-start gap-3">
                  <PieChart className="w-5 h-5 text-green-500 mt-0.5" />
                  <div>
                    <p className="font-medium text-green-900 dark:text-green-100">Best Shopping Days</p>
                    <p className="text-sm text-green-700 dark:text-green-300">
                      You save most on Wednesdays and Saturdays. Plan your shopping for maximum savings!
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Link href="/price-check-simple">
            <Button className="flex-1 bg-purple-500 hover:bg-purple-600 text-white">
              <DollarSign className="w-4 h-4 mr-2" />
              Check More Prices
            </Button>
          </Link>
          
          <Link href="/buyer-alerts">
            <Button variant="outline" className="flex-1">
              <Bell className="w-4 h-4 mr-2" />
              Manage Alerts
            </Button>
          </Link>
        </div>

        {/* Motivation Section */}
        <Card className="mt-6 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20">
          <CardContent className="p-6 text-center">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
              🎉 You're doing great!
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              You've saved ₵{savingsData.totalSaved.toFixed(2)} so far. That's enough for a week's worth of tro-tro rides!
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/gamification">
                <Button variant="outline">
                  View Achievements <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/partnership">
                <Button className="bg-purple-500 hover:bg-purple-600 text-white">
                  Help Others Save Too 💪
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}