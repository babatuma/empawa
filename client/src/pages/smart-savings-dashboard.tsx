import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { TrendingUp, DollarSign, Target, Calendar, Sparkles, Trophy, PiggyBank, Zap, Users, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { VoiceCelebration } from '@/components/VoiceCelebration';
import { useToast } from '@/hooks/use-toast';
import { Link } from 'wouter';

interface SavingsData {
  userId: number;
  period: string;
  currency: string;
  totalSaved: number;
  comparedToLastPeriod: number;
  percentImprovement: number;
  breakdown: {
    smartTiming: number;
    priceComparison: number;
    bulkDiscounts: number;
    avoidedOverpricing: number;
  };
  topSavingsActions: Array<{
    action: string;
    savedAmount: number;
    date: string;
    celebration: string;
  }>;
  projections: {
    nextMonth: {
      potentialSavings: number;
      confidenceLevel: number;
      recommendation: string;
    };
    yearEnd: {
      potentialSavings: number;
      celebration: string;
    };
  };
  culturalContext: {
    milestone: (totalSaved: number) => string;
    nextGoal: string;
    encouragement: string;
  };
  celebrationTriggered?: any;
}

export default function SmartSavingsDashboard() {
  const { toast } = useToast();
  const [selectedPeriod, setSelectedPeriod] = useState<'month' | 'week'>('month');

  // Fetch savings data with celebration triggers
  const { data: savingsData, isLoading } = useQuery<SavingsData>({
    queryKey: ['/api/savings/visualization', selectedPeriod],
    refetchInterval: 60000, // Refresh every minute for live data
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-GH', {
      style: 'currency',
      currency: 'GHS',
      minimumFractionDigits: 2
    }).format(amount);
  };

  const getSavingsColor = (amount: number) => {
    if (amount >= 100) return 'text-green-600 dark:text-green-400';
    if (amount >= 50) return 'text-blue-600 dark:text-blue-400';
    if (amount >= 20) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-gray-600 dark:text-gray-400';
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 80) return 'bg-green-500';
    if (percentage >= 60) return 'bg-blue-500';
    if (percentage >= 40) return 'bg-yellow-500';
    return 'bg-gray-400';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-64"></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-32 bg-gray-200 dark:bg-gray-700 rounded"></div>
              ))}
            </div>
            <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!savingsData) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardContent className="p-6 text-center">
              <PiggyBank className="w-16 h-16 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-semibold text-gray-600 dark:text-gray-400">
                No savings data available
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">
                Start using Empawa to track your smart savings!
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const nextGoalAmount = 100; // Next milestone: ₵100 savings club
  const progressToNextGoal = (savingsData.totalSaved / nextGoalAmount) * 100;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 pb-24">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Header with Ghana context */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2 mb-2">
            <PiggyBank className="w-8 h-8 text-green-600" />
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Smart Savings
            </h1>
            <Sparkles className="w-8 h-8 text-yellow-500" />
          </div>
          <p className="text-gray-600 dark:text-gray-400">
            🇬🇭 <strong>Your Money Wisdom</strong> • Track every cedi saved with Empawa intelligence
          </p>
        </div>

        {/* Celebration triggered */}
        {savingsData.celebrationTriggered && (
          <VoiceCelebration
            celebration={savingsData.celebrationTriggered}
            autoPlay={true}
            onActionSelect={(action) => toast({ title: "Celebration Action", description: action })}
          />
        )}

        {/* Period selector */}
        <div className="flex justify-center">
          <Tabs value={selectedPeriod} onValueChange={(value) => setSelectedPeriod(value as any)} className="w-full max-w-sm">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="month">This Month</TabsTrigger>
              <TabsTrigger value="week">This Week</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Main savings summary cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* Total Saved */}
          <Card className="border-l-4 border-l-green-500">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Total Saved
                </CardTitle>
                <DollarSign className="w-5 h-5 text-green-500" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className={`text-3xl font-bold ${getSavingsColor(savingsData.totalSaved)}`}>
                  {formatCurrency(savingsData.totalSaved)}
                </div>
                <div className="flex items-center gap-2">
                  <TrendingUp className={`w-4 h-4 ${savingsData.comparedToLastPeriod > 0 ? 'text-green-500' : 'text-red-500'}`} />
                  <span className={`text-sm ${savingsData.comparedToLastPeriod > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {savingsData.comparedToLastPeriod > 0 ? '+' : ''}
                    {formatCurrency(savingsData.comparedToLastPeriod)} vs last {selectedPeriod}
                  </span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {savingsData.culturalContext.milestone}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Improvement */}
          <Card className="border-l-4 border-l-blue-500">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Improvement
                </CardTitle>
                <Trophy className="w-5 h-5 text-blue-500" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                  +{savingsData.percentImprovement.toFixed(1)}%
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Better than last {selectedPeriod}
                </div>
                <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 text-xs">
                  You dey improve paa! 🎯
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Next Goal Progress */}
          <Card className="border-l-4 border-l-purple-500">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Next Goal
                </CardTitle>
                <Target className="w-5 h-5 text-purple-500" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="text-lg font-bold text-gray-900 dark:text-white">
                  ₵100 Savings Club
                </div>
                <Progress 
                  value={Math.min(progressToNextGoal, 100)} 
                  className="h-2"
                />
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  {formatCurrency(nextGoalAmount - savingsData.totalSaved)} to go
                </div>
                <p className="text-xs text-purple-600 dark:text-purple-400">
                  {Math.round(progressToNextGoal)}% complete
                </p>
              </div>
            </CardContent>
          </Card>

        </div>

        {/* Savings Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-yellow-500" />
              Where Your Savings Come From
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            
            {/* Smart Timing */}
            <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                  <Calendar className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">Smart Timing</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Bought at the right time</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-green-600">{formatCurrency(savingsData.breakdown.smartTiming)}</p>
                <p className="text-xs text-gray-500">
                  {((savingsData.breakdown.smartTiming / savingsData.totalSaved) * 100).toFixed(1)}%
                </p>
              </div>
            </div>

            {/* Price Comparison */}
            <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">Best Prices</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Chose cheapest sellers</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-blue-600">{formatCurrency(savingsData.breakdown.priceComparison)}</p>
                <p className="text-xs text-gray-500">
                  {((savingsData.breakdown.priceComparison / savingsData.totalSaved) * 100).toFixed(1)}%
                </p>
              </div>
            </div>

            {/* Bulk Discounts */}
            <div className="flex items-center justify-between p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                  <Users className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">Bulk Discounts</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Quantity savings</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-purple-600">{formatCurrency(savingsData.breakdown.bulkDiscounts)}</p>
                <p className="text-xs text-gray-500">
                  {((savingsData.breakdown.bulkDiscounts / savingsData.totalSaved) * 100).toFixed(1)}%
                </p>
              </div>
            </div>

            {/* Avoided Overpricing */}
            <div className="flex items-center justify-between p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">Smart Avoidance</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Dodged expensive sellers</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-orange-600">{formatCurrency(savingsData.breakdown.avoidedOverpricing)}</p>
                <p className="text-xs text-gray-500">
                  {((savingsData.breakdown.avoidedOverpricing / savingsData.totalSaved) * 100).toFixed(1)}%
                </p>
              </div>
            </div>

          </CardContent>
        </Card>

        {/* Top Savings Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-500" />
              Your Best Savings Moves
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {savingsData.topSavingsActions.map((action, index) => (
              <div key={index} className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                <div className="flex-1">
                  <p className="font-medium text-gray-900 dark:text-white mb-1">
                    {action.action}
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    {new Date(action.date).toLocaleDateString('en-GH', { 
                      weekday: 'long', 
                      month: 'short', 
                      day: 'numeric' 
                    })}
                  </p>
                  <p className="text-xs text-green-600 dark:text-green-400 italic mt-1">
                    💬 "{action.celebration}"
                  </p>
                </div>
                <div className="text-right">
                  <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                    +{formatCurrency(action.savedAmount)}
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Future Projections */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-500" />
              Your Savings Future
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            
            {/* Next Month Projection */}
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-gray-900 dark:text-white">Next Month Potential</h3>
                <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                  {Math.round(savingsData.projections.nextMonth.confidenceLevel * 100)}% confidence
                </Badge>
              </div>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-2">
                {formatCurrency(savingsData.projections.nextMonth.potentialSavings)}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {savingsData.projections.nextMonth.recommendation}
              </p>
            </div>

            {/* Year End Projection */}
            <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Year End Potential</h3>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400 mb-2">
                {formatCurrency(savingsData.projections.yearEnd.potentialSavings)}
              </p>
              <p className="text-sm text-green-600 dark:text-green-400 italic">
                💫 {savingsData.projections.yearEnd.celebration}
              </p>
            </div>

          </CardContent>
        </Card>

        {/* Cultural Encouragement */}
        <Card className="border-l-4 border-l-yellow-500">
          <CardContent className="p-6 text-center">
            <div className="space-y-3">
              <div className="text-4xl">🇬🇭</div>
              <h3 className="font-bold text-gray-900 dark:text-white">
                {savingsData.culturalContext.encouragement}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {savingsData.culturalContext.nextGoal}
              </p>
              <div className="flex justify-center gap-3 pt-4">
                <Link href="/market-intelligence">
                  <Button size="sm" className="bg-green-600 hover:bg-green-700">
                    Find More Deals
                  </Button>
                </Link>
                <Link href="/community-milestones">
                  <Button size="sm" className="bg-purple-600 hover:bg-purple-700 flex items-center gap-2">
                    <Trophy className="w-4 h-4" />
                    Share Your Success
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}