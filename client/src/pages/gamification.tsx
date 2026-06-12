import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Trophy,
  Star,
  Zap,
  Gift,
  Target,
  Calendar,
  TrendingUp,
  Award,
  Coins,
  Crown,
  Diamond,
  Shield,
  Flame,
  Heart,
  ShoppingBag,
  MessageCircle,
  Share2,
  Users,
  CheckCircle,
  Clock,
  ArrowRight
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";
import { formatCurrency } from "@/lib/auth-utils";

interface UserLevel {
  id: number;
  name: string;
  minCoins: number;
  maxCoins: number;
  color: string;
  icon: any;
  perks: string[];
  badgeColor: string;
}

interface EmpawaCoin {
  id: number;
  amount: number;
  source: string;
  description: string;
  createdAt: string;
  type: 'earned' | 'spent' | 'bonus';
}

interface Achievement {
  id: number;
  title: string;
  description: string;
  icon: any;
  coinsReward: number;
  isUnlocked: boolean;
  unlockedAt?: string;
  progress: number;
  maxProgress: number;
  category: 'social' | 'shopping' | 'financial' | 'engagement';
}

interface Challenge {
  id: number;
  title: string;
  description: string;
  reward: number;
  progress: number;
  target: number;
  expiresAt: string;
  isCompleted: boolean;
  category: 'daily' | 'weekly' | 'monthly';
}

export default function Gamification() {
  const [activeTab, setActiveTab] = useState<'overview' | 'achievements' | 'challenges' | 'leaderboard'>('overview');
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch daily rewards data
  const { data: dailyRewards } = useQuery({
    queryKey: ['/api/rewards/daily'],
    enabled: !!user && user.role === 'buyer',
  });

  // Fetch user challenges from API
  const { data: userChallenges } = useQuery({
    queryKey: ['/api/challenges'],
    enabled: !!user && user.role === 'buyer',
  });

  // Fetch level progression
  const { data: levelData } = useQuery({
    queryKey: ['/api/gamification/level'],
    enabled: !!user && user.role === 'buyer',
  });

  // Claim reward mutation
  const claimRewardMutation = useMutation({
    mutationFn: async (rewardId: number) => {
      const response = await apiRequest("POST", "/api/rewards/claim", { rewardId });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/rewards/daily'] });
      queryClient.invalidateQueries({ queryKey: ['/api/gamification/level'] });
    },
  });

  // User levels system
  const userLevels: UserLevel[] = [
    {
      id: 1,
      name: 'Bronze Explorer',
      minCoins: 0,
      maxCoins: 499,
      color: 'from-amber-400 to-orange-500',
      icon: Shield,
      badgeColor: 'bg-amber-100 text-amber-800 dark:bg-amber-900/20 dark:text-amber-300',
      perks: ['Basic chat support', '2% cashback on purchases', 'Weekly price alerts']
    },
    {
      id: 2,
      name: 'Silver Trader',
      minCoins: 500,
      maxCoins: 1499,
      color: 'from-gray-400 to-gray-600',
      icon: Star,
      badgeColor: 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300',
      perks: ['Priority chat support', '5% cashback on purchases', 'Daily price alerts', 'Early sale access']
    },
    {
      id: 3,
      name: 'Gold Merchant',
      minCoins: 1500,
      maxCoins: 4999,
      color: 'from-yellow-400 to-yellow-600',
      icon: Crown,
      badgeColor: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300',
      perks: ['VIP chat support', '8% cashback on purchases', 'Real-time price alerts', 'Exclusive seller access', 'Free delivery on orders over ₵50']
    },
    {
      id: 4,
      name: 'Platinum Elite',
      minCoins: 5000,
      maxCoins: 999999,
      color: 'from-purple-400 to-pink-500',
      icon: Diamond,
      badgeColor: 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300',
      perks: ['Dedicated account manager', '12% cashback on purchases', 'Market insights', 'Credit line access', 'Free delivery on all orders', 'Monthly exclusive events']
    }
  ];

  // Mock user gamification data
  const userGameData = {
    totalCoins: 847,
    level: userLevels[1], // Silver Trader
    currentStreak: 7,
    totalPurchases: 23,
    totalShares: 45,
    totalReviews: 12,
    creditScore: 78,
    nextLevelProgress: 67,
    lifetimeCoinsEarned: 1247
  };

  // Sample coin transactions
  const coinTransactions: EmpawaCoin[] = [
    {
      id: 1,
      amount: 50,
      source: 'Purchase',
      description: 'Bought Kente cloth from Akua Fashion',
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      type: 'earned'
    },
    {
      id: 2,
      amount: 25,
      source: 'Review',
      description: 'Left review for Samsung Galaxy phone',
      createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
      type: 'earned'
    },
    {
      id: 3,
      amount: 100,
      source: 'Daily Login Bonus',
      description: '7-day streak bonus',
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      type: 'bonus'
    },
    {
      id: 4,
      amount: -30,
      source: 'Coupon',
      description: 'Used ₵30 discount coupon',
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      type: 'spent'
    }
  ];

  // Sample achievements
  const achievements: Achievement[] = [
    {
      id: 1,
      title: 'First Purchase',
      description: 'Made your first purchase on Empawa',
      icon: ShoppingBag,
      coinsReward: 100,
      isUnlocked: true,
      unlockedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      progress: 1,
      maxProgress: 1,
      category: 'shopping'
    },
    {
      id: 2,
      title: 'Social Butterfly',
      description: 'Share 50 products with friends',
      icon: Share2,
      coinsReward: 150,
      isUnlocked: false,
      progress: 45,
      maxProgress: 50,
      category: 'social'
    },
    {
      id: 3,
      title: 'Trusted Reviewer',
      description: 'Write 20 helpful product reviews',
      icon: Star,
      coinsReward: 200,
      isUnlocked: false,
      progress: 12,
      maxProgress: 20,
      category: 'engagement'
    },
    {
      id: 4,
      title: 'Loyalty Champion',
      description: 'Maintain 30-day login streak',
      icon: Flame,
      coinsReward: 300,
      isUnlocked: false,
      progress: 7,
      maxProgress: 30,
      category: 'engagement'
    },
    {
      id: 5,
      title: 'Big Spender',
      description: 'Spend over ₵1,000 in total',
      icon: Crown,
      coinsReward: 250,
      isUnlocked: true,
      unlockedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      progress: 1,
      maxProgress: 1,
      category: 'shopping'
    }
  ];

  // Sample daily challenges
  const challenges: Challenge[] = [
    {
      id: 1,
      title: 'Daily Login',
      description: 'Log in to Empawa today',
      reward: 10,
      progress: 1,
      target: 1,
      expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
      isCompleted: true,
      category: 'daily'
    },
    {
      id: 2,
      title: 'Browse Products',
      description: 'View 10 different products',
      reward: 15,
      progress: 7,
      target: 10,
      expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
      isCompleted: false,
      category: 'daily'
    },
    {
      id: 3,
      title: 'Social Engagement',
      description: 'Like and share 3 products',
      reward: 20,
      progress: 1,
      target: 3,
      expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
      isCompleted: false,
      category: 'daily'
    },
    {
      id: 4,
      title: 'Weekly Shopper',
      description: 'Make 3 purchases this week',
      reward: 100,
      progress: 2,
      target: 3,
      expiresAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
      isCompleted: false,
      category: 'weekly'
    }
  ];

  const getCoinTypeColor = (type: string) => {
    switch (type) {
      case 'earned': return 'text-green-600 bg-green-50 dark:bg-green-900/20';
      case 'spent': return 'text-red-600 bg-red-50 dark:bg-red-900/20';
      case 'bonus': return 'text-blue-600 bg-blue-50 dark:bg-blue-900/20';
      default: return 'text-gray-600 bg-gray-50 dark:bg-gray-900/20';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'social': return 'text-pink-600 bg-pink-50 dark:bg-pink-900/20';
      case 'shopping': return 'text-green-600 bg-green-50 dark:bg-green-900/20';
      case 'financial': return 'text-blue-600 bg-blue-50 dark:bg-blue-900/20';
      case 'engagement': return 'text-purple-600 bg-purple-50 dark:bg-purple-900/20';
      default: return 'text-gray-600 bg-gray-50 dark:bg-gray-900/20';
    }
  };

  const timeUntilExpiry = (expiresAt: string) => {
    const now = new Date();
    const expiry = new Date(expiresAt);
    const diff = expiry.getTime() - now.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) {
      return `${hours}h ${minutes}m left`;
    }
    return `${minutes}m left`;
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
                <Trophy className="w-6 h-6 mr-2 text-yellow-600" />
                Empawa Rewards
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Earn coins, unlock levels, and get exclusive perks
              </p>
            </div>
            <div className="text-right">
              <div className="flex items-center space-x-2">
                <Coins className="w-5 h-5 text-yellow-600" />
                <span className="text-2xl font-bold text-yellow-600">
                  {levelData?.coins || dailyRewards?.coins || userGameData.totalCoins}
                </span>
              </div>
              <Badge className={userGameData.level.badgeColor}>
                <userGameData.level.icon className="w-3 h-3 mr-1" />
                {levelData?.levelName || userGameData.level.name}
              </Badge>
            </div>
          </div>

          {/* Level Progress */}
          <Card className="mt-6">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">Level Progress</h3>
                  <p className="text-sm text-gray-500">
                    {levelData?.nextLevelCoins 
                      ? `${levelData.nextLevelCoins - (levelData.coins || 0)} coins to next level`
                      : 'Max level reached'
                    }
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">
                    {Math.round(levelData?.progress || userGameData.nextLevelProgress)}%
                  </div>
                  <div className="text-sm text-gray-500">
                    {levelData?.coins || userGameData.totalCoins}/{levelData?.nextLevelCoins || userGameData.level.maxCoins}
                  </div>
                </div>
              </div>
              <Progress value={levelData?.progress || userGameData.nextLevelProgress} className="h-3" />
              
              {/* Level Perks Preview */}
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">Current Perks</h4>
                  <div className="space-y-1">
                    {userGameData.level.perks.slice(0, 3).map((perk, index) => (
                      <div key={index} className="flex items-center text-sm text-green-600">
                        <CheckCircle className="w-3 h-3 mr-2" />
                        {perk}
                      </div>
                    ))}
                  </div>
                </div>
                {userLevels[userGameData.level.id] && (
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white mb-2">Next Level Perks</h4>
                    <div className="space-y-1">
                      {userLevels[userGameData.level.id].perks.slice(0, 3).map((perk, index) => (
                        <div key={index} className="flex items-center text-sm text-gray-500">
                          <Clock className="w-3 h-3 mr-2" />
                          {perk}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Daily Login Rewards */}
          {dailyRewards && (
            <Card className="mt-6 bg-gradient-to-r from-orange-50 to-yellow-50 dark:from-orange-900/20 dark:to-yellow-900/20 border-orange-200 dark:border-orange-800">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 rounded-full bg-orange-100 dark:bg-orange-800 flex items-center justify-center">
                      <Flame className="w-6 h-6 text-orange-600 dark:text-orange-300" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-white">Daily Login Streak</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-300">
                        Keep logging in daily to earn streak bonuses!
                      </p>
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-orange-600 dark:text-orange-400">
                      {dailyRewards.streak}
                    </div>
                    <div className="text-sm text-gray-500">days</div>
                  </div>
                </div>
                
                {dailyRewards.reward && !dailyRewards.reward.claimed && (
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-orange-200 dark:border-orange-700">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Gift className="w-5 h-5 text-yellow-600" />
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">
                            Day {dailyRewards.reward.streakDay} Reward Available
                          </div>
                          <div className="text-sm text-gray-500">
                            {dailyRewards.reward.coinsEarned} coins waiting to be claimed
                          </div>
                        </div>
                      </div>
                      <Button
                        onClick={() => claimRewardMutation.mutate(dailyRewards.reward.id)}
                        disabled={claimRewardMutation.isPending}
                        className="bg-orange-600 hover:bg-orange-700"
                      >
                        {claimRewardMutation.isPending ? 'Claiming...' : 'Claim Reward'}
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Tab Navigation */}
        <div className="flex space-x-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg mb-6">
          {[
            { id: 'overview', label: 'Overview', icon: Trophy },
            { id: 'achievements', label: 'Achievements', icon: Award },
            { id: 'challenges', label: 'Challenges', icon: Target },
            { id: 'leaderboard', label: 'Leaderboard', icon: Users }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-md transition-colors ${
                activeTab === tab.id
                  ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
              data-testid={`button-tab-${tab.id}`}
            >
              <tab.icon className="w-4 h-4" />
              <span className="font-medium hidden sm:block">{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Stats Overview */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <Card>
                    <CardContent className="p-4 text-center">
                      <Flame className="w-6 h-6 text-orange-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold text-gray-900 dark:text-white">
                        {userGameData.currentStreak}
                      </div>
                      <div className="text-sm text-gray-500">Day Streak</div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-4 text-center">
                      <ShoppingBag className="w-6 h-6 text-green-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold text-gray-900 dark:text-white">
                        {userGameData.totalPurchases}
                      </div>
                      <div className="text-sm text-gray-500">Purchases</div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-4 text-center">
                      <Share2 className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold text-gray-900 dark:text-white">
                        {userGameData.totalShares}
                      </div>
                      <div className="text-sm text-gray-500">Shares</div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-4 text-center">
                      <Star className="w-6 h-6 text-yellow-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold text-gray-900 dark:text-white">
                        {userGameData.totalReviews}
                      </div>
                      <div className="text-sm text-gray-500">Reviews</div>
                    </CardContent>
                  </Card>
                </div>

                {/* Recent Coin Activity */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Coins className="w-5 h-5 text-yellow-600" />
                      <span>Recent Coin Activity</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {coinTransactions.map((transaction) => (
                        <div key={transaction.id} className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${getCoinTypeColor(transaction.type)}`}>
                              {transaction.type === 'earned' ? '+' : transaction.type === 'spent' ? '-' : '★'}
                            </div>
                            <div>
                              <p className="font-medium text-gray-900 dark:text-white">
                                {transaction.description}
                              </p>
                              <p className="text-sm text-gray-500">
                                {transaction.source} • {new Date(transaction.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <div className={`font-bold ${
                            transaction.type === 'earned' || transaction.type === 'bonus' 
                              ? 'text-green-600' 
                              : 'text-red-600'
                          }`}>
                            {transaction.type === 'spent' ? '-' : '+'}
                            {transaction.amount} 
                            <Coins className="w-4 h-4 inline ml-1" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Achievements Tab */}
            {activeTab === 'achievements' && (
              <div className="space-y-6">
                <div className="grid gap-4">
                  {achievements.map((achievement) => (
                    <Card key={achievement.id} className={achievement.isUnlocked ? 'border-green-200 dark:border-green-800' : ''}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start space-x-3">
                            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                              achievement.isUnlocked 
                                ? 'bg-green-100 dark:bg-green-900/20 text-green-600' 
                                : 'bg-gray-100 dark:bg-gray-800 text-gray-400'
                            }`}>
                              <achievement.icon className="w-6 h-6" />
                            </div>
                            <div className="flex-1">
                              <h3 className="font-semibold text-gray-900 dark:text-white">
                                {achievement.title}
                              </h3>
                              <p className="text-sm text-gray-500 mb-2">
                                {achievement.description}
                              </p>
                              
                              {!achievement.isUnlocked && (
                                <div className="space-y-2">
                                  <div className="flex justify-between text-sm">
                                    <span>Progress</span>
                                    <span>{achievement.progress}/{achievement.maxProgress}</span>
                                  </div>
                                  <Progress 
                                    value={(achievement.progress / achievement.maxProgress) * 100} 
                                    className="h-2" 
                                  />
                                </div>
                              )}
                              
                              {achievement.isUnlocked && achievement.unlockedAt && (
                                <p className="text-xs text-green-600">
                                  Unlocked {new Date(achievement.unlockedAt).toLocaleDateString()}
                                </p>
                              )}
                            </div>
                          </div>
                          
                          <div className="text-right">
                            <Badge className={getCategoryColor(achievement.category)}>
                              {achievement.category}
                            </Badge>
                            <div className="flex items-center mt-2 text-yellow-600">
                              <Coins className="w-4 h-4 mr-1" />
                              <span className="font-bold">{achievement.coinsReward}</span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Challenges Tab */}
            {activeTab === 'challenges' && (
              <div className="space-y-6">
                {/* Daily Challenges */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Target className="w-5 h-5 text-blue-600" />
                      <span>Daily Challenges</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {(userChallenges || challenges).filter(c => c.category === 'daily').map((challenge) => (
                        <div key={challenge.id} className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-2">
                              <h3 className="font-medium text-gray-900 dark:text-white">
                                {challenge.title}
                              </h3>
                              <Badge className={challenge.isCompleted ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                                {challenge.isCompleted ? 'Completed' : timeUntilExpiry(challenge.expiresAt)}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-500 mb-2">
                              {challenge.description}
                            </p>
                            
                            {!challenge.isCompleted && (
                              <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                  <span>Progress</span>
                                  <span>{challenge.progress}/{challenge.target}</span>
                                </div>
                                <Progress 
                                  value={(challenge.progress / challenge.target) * 100} 
                                  className="h-2" 
                                />
                              </div>
                            )}
                          </div>
                          
                          <div className="ml-4 text-right">
                            <div className="flex items-center text-yellow-600">
                              <Coins className="w-4 h-4 mr-1" />
                              <span className="font-bold">{challenge.reward}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Weekly Challenges */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Calendar className="w-5 h-5 text-purple-600" />
                      <span>Weekly Challenges</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {(userChallenges || challenges).filter(c => c.category === 'weekly').map((challenge) => (
                        <div key={challenge.id} className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-2">
                              <h3 className="font-medium text-gray-900 dark:text-white">
                                {challenge.title}
                              </h3>
                              <Badge className="bg-purple-100 text-purple-800">
                                {timeUntilExpiry(challenge.expiresAt)}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-500 mb-2">
                              {challenge.description}
                            </p>
                            
                            <div className="space-y-2">
                              <div className="flex justify-between text-sm">
                                <span>Progress</span>
                                <span>{challenge.progress}/{challenge.target}</span>
                              </div>
                              <Progress 
                                value={(challenge.progress / challenge.target) * 100} 
                                className="h-2" 
                              />
                            </div>
                          </div>
                          
                          <div className="ml-4 text-right">
                            <div className="flex items-center text-yellow-600">
                              <Coins className="w-4 h-4 mr-1" />
                              <span className="font-bold">{challenge.reward}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-start">
                  <Gift className="w-4 h-4 mr-2" />
                  Redeem Coins
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Users className="w-4 h-4 mr-2" />
                  Refer Friends
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <TrendingUp className="w-4 h-4 mr-2" />
                  View Credit Score
                </Button>
              </CardContent>
            </Card>

            {/* Level Benefits */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Your Level Benefits</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {userGameData.level.perks.map((perk, index) => (
                    <div key={index} className="flex items-center text-sm">
                      <CheckCircle className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
                      <span className="text-gray-700 dark:text-gray-300">{perk}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Coin Earning Tips */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Earn More Coins</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  <div className="flex items-center">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                    <span>Daily login: <strong>10 coins</strong></span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                    <span>Product review: <strong>25 coins</strong></span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-2 h-2 bg-purple-500 rounded-full mr-2"></div>
                    <span>Social share: <strong>15 coins</strong></span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-2 h-2 bg-orange-500 rounded-full mr-2"></div>
                    <span>Purchase: <strong>5% cashback</strong></span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}