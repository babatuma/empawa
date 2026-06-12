import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'wouter';
import { Users, TrendingUp, ShoppingBag, CheckCircle, Star, Trophy, Heart, Sparkles, BarChart3, Mic, Globe, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { VoiceCelebration } from '@/components/VoiceCelebration';
import { ShareStoryModal } from '@/components/ShareStoryModal';
import { useToast } from '@/hooks/use-toast';

interface CommunityMilestone {
  newUsersJoined: number;
  totalSavingsGenerated: number;
  successfulTransactions: number;
  verifiedSellers: number;
}

interface Celebration {
  message: string;
  voiceText: string;
  animation: string;
  followUpActions: string[];
  timestamp: string;
}

export default function CommunityMilestones() {
  const { toast } = useToast();
  const [selectedPeriod, setSelectedPeriod] = useState<'today' | 'thisWeek'>('today');
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  // Fetch community milestone data
  const { data: milestoneData, isLoading } = useQuery({
    queryKey: ['/api/celebrations/community', selectedPeriod],
    refetchInterval: 30000, // Refresh every 30 seconds for real-time feel
  });

  const handleActionSelect = (action: string) => {
    toast({
      title: "Community Action",
      description: `Feature: ${action} - Coming soon!`,
    });
  };

  const getMilestoneIcon = (type: string, value: number) => {
    switch (type) {
      case 'users':
        return <Users className={`w-6 h-6 ${value >= 50 ? 'text-green-500' : 'text-blue-500'}`} />;
      case 'savings':
        return <TrendingUp className={`w-6 h-6 ${value >= 5000 ? 'text-green-500' : 'text-yellow-500'}`} />;
      case 'transactions':
        return <ShoppingBag className={`w-6 h-6 ${value >= 200 ? 'text-green-500' : 'text-purple-500'}`} />;
      case 'sellers':
        return <CheckCircle className={`w-6 h-6 ${value >= 10 ? 'text-green-500' : 'text-orange-500'}`} />;
      default:
        return <Star className="w-6 h-6 text-gray-500" />;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-GH', {
      style: 'currency',
      currency: 'GHS',
      minimumFractionDigits: 0
    }).format(amount);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
        <div className="max-w-6xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-64"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-32 bg-gray-200 dark:bg-gray-700 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const { milestones, celebrations = [] } = milestoneData || {};

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header with Ghana flag and community spirit */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Trophy className="w-8 h-8 text-yellow-500" />
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Community Milestones
            </h1>
            <Heart className="w-8 h-8 text-red-500" />
          </div>
          <p className="text-gray-600 dark:text-gray-400">
            🇬🇭 <strong>Together We Rise!</strong> Celebrating achievements of the Empawa community
          </p>
        </div>

        {/* Period selector */}
        <div className="flex justify-center">
          <Tabs value={selectedPeriod} onValueChange={(value) => setSelectedPeriod(value as any)} className="w-full max-w-md">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="today">Today</TabsTrigger>
              <TabsTrigger value="thisWeek">This Week</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Milestone cards */}
        {milestones && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* New Users Joined */}
            <Card className="border-l-4 border-l-blue-500">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    New Members
                  </CardTitle>
                  {getMilestoneIcon('users', milestones.newUsersJoined)}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">
                    {milestones.newUsersJoined.toLocaleString()}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    people joined Empawa {selectedPeriod === 'today' ? 'today' : 'this week'}
                  </div>
                  {milestones.newUsersJoined >= 30 && (
                    <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                      🎉 Milestone reached!
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Total Savings Generated */}
            <Card className="border-l-4 border-l-green-500">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    Community Savings
                  </CardTitle>
                  {getMilestoneIcon('savings', milestones.totalSavingsGenerated)}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">
                    {formatCurrency(milestones.totalSavingsGenerated)}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    saved by all users {selectedPeriod === 'today' ? 'today' : 'this week'}
                  </div>
                  {milestones.totalSavingsGenerated >= 3000 && (
                    <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                      💰 Amazing impact!
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Successful Transactions */}
            <Card className="border-l-4 border-l-purple-500">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    Market Activity
                  </CardTitle>
                  {getMilestoneIcon('transactions', milestones.successfulTransactions)}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">
                    {milestones.successfulTransactions.toLocaleString()}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    successful purchases {selectedPeriod === 'today' ? 'today' : 'this week'}
                  </div>
                  {milestones.successfulTransactions >= 150 && (
                    <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
                      🚀 Business booming!
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Verified Sellers */}
            <Card className="border-l-4 border-l-orange-500">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    New Verified Sellers
                  </CardTitle>
                  {getMilestoneIcon('sellers', milestones.verifiedSellers)}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">
                    {milestones.verifiedSellers}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    sellers got verified {selectedPeriod === 'today' ? 'today' : 'this week'}
                  </div>
                  {milestones.verifiedSellers >= 10 && (
                    <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200">
                      ✅ Trust growing!
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>

          </div>
        )}

        {/* Community Celebrations */}
        {celebrations.length > 0 && (
          <div className="space-y-4">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                🎉 Community Celebrations
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Let's celebrate our collective achievements with authentic Ghana spirit!
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {celebrations.map((celebration: Celebration, index: number) => (
                <VoiceCelebration
                  key={index}
                  celebration={{
                    ...celebration,
                    timestamp: celebration.timestamp || new Date().toISOString()
                  }}
                  onActionSelect={handleActionSelect}
                  autoPlay={index === 0} // Auto-play the first celebration
                />
              ))}
            </div>
          </div>
        )}

        {/* Community Stories & Achievements */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-500" />
              Community Stories
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            
            {/* Sample community achievements */}
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white font-bold">
                  AK
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-semibold text-gray-900 dark:text-white">Akosua from Kumasi</p>
                    <Badge variant="secondary" className="text-xs">Buyer Champion</Badge>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    "Chale! I save over ₵200 this month using Empawa price comparisons. My family dey eat well and save money too!"
                  </p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                    <span>🏆 ₵200+ saved</span>
                    <span>⭐ 4.9 rating</span>
                    <span>📅 2 days ago</span>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                  KA
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-semibold text-gray-900 dark:text-white">Kofi from Accra</p>
                    <Badge variant="secondary" className="text-xs">Verified Seller</Badge>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    "Empawa connect me with 50+ customers this week! My plantain business don improve paa. Thank you!"
                  </p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                    <span>🛒 50+ customers</span>
                    <span>⭐ 4.8 seller rating</span>
                    <span>📅 1 day ago</span>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                  MA
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-semibold text-gray-900 dark:text-white">Mama Ama</p>
                    <Badge variant="secondary" className="text-xs">Community Leader</Badge>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    "I'm Ambassador for my area now! Helping 20+ sellers get verified. Community dey grow strong!"
                  </p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                    <span>👥 20+ sellers helped</span>
                    <span>🎯 Top Ambassador</span>
                    <span>📅 3 days ago</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Call to action */}
            <div className="text-center pt-4 border-t border-gray-100 dark:border-gray-800">
              <Button 
                className="bg-green-600 hover:bg-green-700"
                onClick={() => setIsShareModalOpen(true)}
                data-testid="share-success-story"
              >
                Share Your Success Story
              </Button>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                Join our community of successful buyers, sellers, and ambassadors
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Strategic Cross-Feature Hook: Community Milestones → Market Intelligence */}
        <Card className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <BarChart3 className="w-6 h-6 text-blue-600" />
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Ask Fatima About Market Trends
                  </h4>
                </div>
                <p className="text-gray-600 dark:text-gray-400 mb-3">
                  You see! Your community saving big money. Want to know what prices are trending? 
                  Ask Fatima for real-time market intelligence across Ghana!
                </p>
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <span className="flex items-center gap-1">
                    <Mic className="w-4 h-4" />
                    Voice enabled
                  </span>
                  <span className="flex items-center gap-1">
                    <Globe className="w-4 h-4" />
                    All regions
                  </span>
                </div>
              </div>
              <Link href="/market-intelligence">
                <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
                  <BarChart3 className="w-5 h-5 mr-2" />
                  Check Market Trends
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Ghana Context Footer */}
        <div className="text-center py-6 border-t border-gray-200 dark:border-gray-700">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            🇬🇭 <strong>Proudly Ghanaian</strong> • Building the future of informal commerce together
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
            "When we come together, we achieve more" - Community Spirit
          </p>
        </div>

      </div>
      
      {/* Share Story Modal */}
      <ShareStoryModal 
        isOpen={isShareModalOpen} 
        onClose={() => setIsShareModalOpen(false)} 
      />
    </div>
  );
}