import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { 
  Trophy, 
  Star, 
  Target, 
  Gift, 
  Flame, 
  Zap, 
  Crown, 
  Medal,
  TrendingUp,
  Calendar,
  Coins,
  ShoppingBag,
  Heart,
  Users,
  Award,
  ChevronRight,
  Sparkles
} from "lucide-react";
import { formatCurrency } from "@/lib/auth-utils";

interface UserStats {
  level: 'bronze' | 'silver' | 'gold' | 'platinum';
  empawaCoins: number;
  totalPurchases: number;
  dailyStreak: number;
  achievementBadges: string[];
  creditScore: number;
  creditLevel: string;
  nextLevelProgress: number;
  weeklyGoal: {
    target: number;
    current: number;
    type: 'purchases' | 'payments' | 'social';
  };
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  progress: number;
  target: number;
  reward: number;
  isCompleted: boolean;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

interface Challenge {
  id: string;
  title: string;
  description: string;
  type: 'daily' | 'weekly' | 'monthly';
  progress: number;
  target: number;
  reward: number;
  expiresAt: string;
  isCompleted: boolean;
}

const levelInfo = {
  bronze: { name: 'Bronze Explorer', color: 'bg-amber-600', minScore: 0, benefits: ['Basic seller contact', '5% cashback'] },
  silver: { name: 'Silver Trader', color: 'bg-gray-400', minScore: 300, benefits: ['Priority support', '7% cashback', 'Exclusive deals'] },
  gold: { name: 'Gold Merchant', color: 'bg-yellow-500', minScore: 600, benefits: ['VIP status', '10% cashback', 'Early access'] },
  platinum: { name: 'Platinum Elite', color: 'bg-purple-600', minScore: 900, benefits: ['Premium perks', '15% cashback', 'Personal advisor'] }
};

export function GamificationDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'achievements' | 'challenges'>('overview');

  // Mock data - in real app would come from API
  const userStats: UserStats = {
    level: 'silver',
    empawaCoins: 1247,
    totalPurchases: 23450,
    dailyStreak: 7,
    achievementBadges: ['first_purchase', 'social_butterfly', 'credit_builder'],
    creditScore: 485,
    creditLevel: 'Building',
    nextLevelProgress: 62,
    weeklyGoal: {
      target: 5,
      current: 3,
      type: 'purchases'
    }
  };

  const achievements: Achievement[] = [
    {
      id: 'first_purchase',
      title: 'First Steps',
      description: 'Make your first purchase on Empawa',
      icon: '🎯',
      progress: 1,
      target: 1,
      reward: 50,
      isCompleted: true,
      rarity: 'common'
    },
    {
      id: 'social_butterfly',
      title: 'Social Butterfly',
      description: 'Follow 10 different sellers',
      icon: '🦋',
      progress: 8,
      target: 10,
      reward: 100,
      isCompleted: false,
      rarity: 'rare'
    },
    {
      id: 'credit_master',
      title: 'Credit Master',
      description: 'Reach Gold credit level',
      icon: '👑',
      progress: 485,
      target: 600,
      reward: 500,
      isCompleted: false,
      rarity: 'epic'
    },
    {
      id: 'auction_winner',
      title: 'Auction Champion',
      description: 'Win 5 live auctions',
      icon: '🏆',
      progress: 2,
      target: 5,
      reward: 200,
      isCompleted: false,
      rarity: 'rare'
    }
  ];

  const challenges: Challenge[] = [
    {
      id: 'daily_login',
      title: 'Daily Check-in',
      description: 'Log in to Empawa today',
      type: 'daily',
      progress: 1,
      target: 1,
      reward: 10,
      expiresAt: '2024-08-27T00:00:00Z',
      isCompleted: true
    },
    {
      id: 'weekly_social',
      title: 'Social Week',
      description: 'Like and share 3 posts this week',
      type: 'weekly',
      progress: 1,
      target: 3,
      reward: 75,
      expiresAt: '2024-09-01T00:00:00Z',
      isCompleted: false
    },
    {
      id: 'payment_streak',
      title: 'Payment Streak',
      description: 'Make on-time payments for 30 days',
      type: 'monthly',
      progress: 7,
      target: 30,
      reward: 300,
      expiresAt: '2024-09-26T00:00:00Z',
      isCompleted: false
    }
  ];

  const currentLevel = levelInfo[userStats.level];
  const nextLevel = userStats.level === 'platinum' ? null : 
    Object.entries(levelInfo).find(([key, info]) => info.minScore > userStats.creditScore)?.[1];

  const getRarityColor = (rarity: Achievement['rarity']) => {
    const colors = {
      common: 'bg-gray-500',
      rare: 'bg-blue-500',
      epic: 'bg-purple-500',
      legendary: 'bg-gradient-to-r from-yellow-400 to-orange-500'
    };
    return colors[rarity];
  };

  const getTimeRemaining = (expiresAt: string) => {
    const now = new Date();
    const expires = new Date(expiresAt);
    const diff = expires.getTime() - now.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    
    if (hours < 24) return `${hours}h remaining`;
    const days = Math.floor(hours / 24);
    return `${days}d remaining`;
  };

  return (
    <div className="space-y-6">
      {/* Level & Stats Overview */}
      <Card className="border-0 shadow-lg bg-gradient-to-br from-ghana-green to-ghana-gold text-white overflow-hidden">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className={`w-12 h-12 ${currentLevel.color} rounded-full flex items-center justify-center`}>
                <Crown className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold">{currentLevel.name}</h3>
                <p className="text-white/80 text-sm">Credit Score: {userStats.creditScore}</p>
              </div>
            </div>
            <div className="text-right">
              <div className="flex items-center space-x-1 mb-1">
                <Coins className="w-4 h-4" />
                <span className="font-bold">{userStats.empawaCoins.toLocaleString()}</span>
              </div>
              <p className="text-xs text-white/80">Empawa Coins</p>
            </div>
          </div>

          {/* Progress to Next Level */}
          {nextLevel && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progress to {nextLevel.name}</span>
                <span>{userStats.nextLevelProgress}%</span>
              </div>
              <Progress value={userStats.nextLevelProgress} className="h-2 bg-white/20" />
            </div>
          )}

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-white/20">
            <div className="text-center">
              <div className="flex items-center justify-center space-x-1 mb-1">
                <Flame className="w-4 h-4" />
                <span className="font-bold">{userStats.dailyStreak}</span>
              </div>
              <p className="text-xs text-white/80">Day Streak</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center space-x-1 mb-1">
                <ShoppingBag className="w-4 h-4" />
                <span className="font-bold">{formatCurrency(userStats.totalPurchases)}</span>
              </div>
              <p className="text-xs text-white/80">Total Spent</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center space-x-1 mb-1">
                <Award className="w-4 h-4" />
                <span className="font-bold">{userStats.achievementBadges.length}</span>
              </div>
              <p className="text-xs text-white/80">Achievements</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tab Navigation */}
      <div className="flex space-x-1 bg-muted rounded-lg p-1">
        {[
          { key: 'overview', label: 'Overview', icon: TrendingUp },
          { key: 'achievements', label: 'Achievements', icon: Trophy },
          { key: 'challenges', label: 'Challenges', icon: Target }
        ].map(({ key, label, icon: Icon }) => (
          <Button
            key={key}
            variant={activeTab === key ? "default" : "ghost"}
            className={`flex-1 ${activeTab === key ? "bg-white shadow-sm" : ""}`}
            onClick={() => setActiveTab(key as any)}
          >
            <Icon className="w-4 h-4 mr-2" />
            {label}
          </Button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Weekly Goal */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="w-5 h-5 text-ghana-green" />
                <span>Weekly Goal</span>
              </CardTitle>
              <CardDescription>
                Complete your weekly challenge to earn bonus coins
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Make {userStats.weeklyGoal.target} purchases</span>
                  <Badge variant={userStats.weeklyGoal.current >= userStats.weeklyGoal.target ? "default" : "secondary"}>
                    {userStats.weeklyGoal.current}/{userStats.weeklyGoal.target}
                  </Badge>
                </div>
                <Progress 
                  value={(userStats.weeklyGoal.current / userStats.weeklyGoal.target) * 100} 
                  className="h-2"
                />
                <div className="flex justify-between items-center text-sm text-muted-foreground">
                  <span>Progress this week</span>
                  <span>Reward: 150 coins</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Achievements */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center space-x-2">
                  <Medal className="w-5 h-5 text-ghana-gold" />
                  <span>Recent Achievements</span>
                </CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setActiveTab('achievements')}>
                  View All <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {achievements.slice(0, 3).map((achievement) => (
                  <div key={achievement.id} className="flex items-center space-x-3 p-3 rounded-lg bg-muted/50">
                    <div className="text-2xl">{achievement.icon}</div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <p className="font-medium">{achievement.title}</p>
                        <Badge 
                          variant="outline" 
                          className={`text-xs ${getRarityColor(achievement.rarity)} text-white border-0`}
                        >
                          {achievement.rarity}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{achievement.description}</p>
                      {!achievement.isCompleted && (
                        <div className="mt-2">
                          <Progress value={(achievement.progress / achievement.target) * 100} className="h-1" />
                        </div>
                      )}
                    </div>
                    <div className="text-right">
                      {achievement.isCompleted ? (
                        <Badge className="bg-green-500">Completed</Badge>
                      ) : (
                        <div className="text-sm text-muted-foreground">
                          +{achievement.reward} coins
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'achievements' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {achievements.map((achievement) => (
            <Card key={achievement.id} className={`border-2 ${achievement.isCompleted ? 'border-green-500 bg-green-50 dark:bg-green-950' : 'border-muted'}`}>
              <CardContent className="p-4">
                <div className="flex items-start space-x-3">
                  <div className="text-3xl">{achievement.icon}</div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h3 className="font-semibold">{achievement.title}</h3>
                      <Badge 
                        variant="outline" 
                        className={`text-xs ${getRarityColor(achievement.rarity)} text-white border-0`}
                      >
                        {achievement.rarity}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">{achievement.description}</p>
                    
                    {achievement.isCompleted ? (
                      <Badge className="bg-green-500">
                        <Trophy className="w-3 h-3 mr-1" />
                        Completed
                      </Badge>
                    ) : (
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Progress</span>
                          <span>{achievement.progress}/{achievement.target}</span>
                        </div>
                        <Progress value={(achievement.progress / achievement.target) * 100} className="h-2" />
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-muted-foreground">
                            Reward: +{achievement.reward} coins
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {activeTab === 'challenges' && (
        <div className="space-y-4">
          {challenges.map((challenge) => (
            <Card key={challenge.id} className={`${challenge.isCompleted ? 'bg-green-50 dark:bg-green-950 border-green-500' : ''}`}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      challenge.type === 'daily' ? 'bg-blue-100 text-blue-600' :
                      challenge.type === 'weekly' ? 'bg-purple-100 text-purple-600' :
                      'bg-orange-100 text-orange-600'
                    }`}>
                      {challenge.type === 'daily' && <Calendar className="w-5 h-5" />}
                      {challenge.type === 'weekly' && <Star className="w-5 h-5" />}
                      {challenge.type === 'monthly' && <Crown className="w-5 h-5" />}
                    </div>
                    <div>
                      <h3 className="font-semibold">{challenge.title}</h3>
                      <p className="text-sm text-muted-foreground">{challenge.description}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge variant={challenge.type === 'daily' ? 'default' : challenge.type === 'weekly' ? 'secondary' : 'outline'}>
                      {challenge.type}
                    </Badge>
                    <p className="text-xs text-muted-foreground mt-1">
                      {getTimeRemaining(challenge.expiresAt)}
                    </p>
                  </div>
                </div>

                {challenge.isCompleted ? (
                  <div className="flex items-center justify-between">
                    <Badge className="bg-green-500">
                      <Sparkles className="w-3 h-3 mr-1" />
                      Completed
                    </Badge>
                    <span className="text-sm font-medium text-green-600">
                      +{challenge.reward} coins earned
                    </span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Progress</span>
                      <span>{challenge.progress}/{challenge.target}</span>
                    </div>
                    <Progress value={(challenge.progress / challenge.target) * 100} className="h-2" />
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-muted-foreground">
                        Reward: +{challenge.reward} coins
                      </span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}