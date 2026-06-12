import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Brain, Target, Trophy, TrendingUp, Users, Award } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

interface SmartShoppingDashboardProps {
  userId: number;
  selectedCity: string;
}

export function SmartShoppingDashboard({ userId, selectedCity }: SmartShoppingDashboardProps) {
  // Fetch user's smart shopping stats
  const { data: smartStats } = useQuery({
    queryKey: [`/api/fatima/smart-dashboard/${userId}`],
    queryFn: async () => {
      const response = await fetch(`/api/fatima/smart-dashboard/${userId}`);
      if (!response.ok) throw new Error('Failed to fetch smart shopping stats');
      return response.json();
    },
  });

  // Fetch community stats for social proof
  const { data: communityStats } = useQuery({
    queryKey: ['/api/fatima/community-stats', selectedCity],
    queryFn: async () => {
      const response = await fetch(`/api/fatima/community-stats?location=${selectedCity}`);
      if (!response.ok) throw new Error('Failed to fetch community stats');
      return response.json();
    },
  });

  const formatCurrency = (amount: number) => `GH₵${amount.toFixed(2)}`;

  return (
    <div className="space-y-4 mb-6">
      {/* Smart Shopping Score Card */}
      <Card className="border-purple-200 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold flex items-center">
              <Brain className="w-4 h-4 mr-2 text-purple-600" />
              Smart Shopping Score
            </h3>
            <Badge variant="secondary" className="bg-purple-100 text-purple-800">
              {smartStats?.smartShoppingScore || 85}/100
            </Badge>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white/70 rounded-lg p-3">
              <div className="text-sm text-gray-600">This Month</div>
              <div className="font-semibold">{smartStats?.priceChecksThisMonth || 15} checks</div>
              <div className="text-xs text-gray-500">{smartStats?.marketsCheckedThisMonth || 3} markets</div>
            </div>
            
            <div className="bg-white/70 rounded-lg p-3">
              <div className="text-sm text-gray-600">Potential Savings</div>
              <div className="font-semibold text-green-600">
                {formatCurrency(smartStats?.estimatedPotentialSavings || 52.50)}
              </div>
              <div className="text-xs text-gray-500">Identified opportunities</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Community Stats Card */}
      <Card className="border-green-200 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold flex items-center">
              <Users className="w-4 h-4 mr-2 text-green-600" />
              Community Impact
            </h3>
            <div className="flex items-center gap-1">
              <Trophy className="w-4 h-4 text-yellow-500" />
              <span className="text-sm font-medium">Top {smartStats?.communityRanking || 15}%</span>
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Smart shoppers in {selectedCity}</span>
              <span className="font-semibold">{communityStats?.totalUsersActive || 2847}</span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Total savings discovered</span>
              <span className="font-semibold text-green-600">
                {formatCurrency(communityStats?.totalPotentialSavingsDiscovered || 15000)}
              </span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Average price difference</span>
              <span className="font-semibold">{communityStats?.averagePriceDifferencePercentage || 23}%</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Insight Card - Fatima's Smart Shopping Tip */}
      <Card className="border-orange-200 bg-gradient-to-br from-orange-50 to-yellow-50 dark:from-orange-900/20 dark:to-yellow-900/20">
        <CardContent className="p-4">
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center flex-shrink-0">
              <Target className="w-4 h-4 text-white" />
            </div>
            <div className="flex-1">
              <div className="font-medium text-orange-800 dark:text-orange-200 mb-1">
                💡 Fatima's Smart Shopping Tip
              </div>
              <div className="text-sm text-orange-700 dark:text-orange-300">
                You're checking prices more often! Your potential savings have increased by{" "}
                {formatCurrency(smartStats?.avgPriceDifferenceDiscovered || 3.50)} compared to last month.
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}