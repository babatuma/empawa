import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Zap,
  TrendingUp,
  TrendingDown,
  Activity,
  Clock,
  DollarSign,
  Users,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  Target,
  BarChart3,
  Shield,
  Award
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface CreditScoreDetails {
  currentScore: number;
  previousScore: number;
  scoreChange: number;
  lastUpdated: string;
  riskLevel: 'low' | 'medium' | 'high';
  loanEligibility: {
    eligible: boolean;
    maxAmount: number;
    interestRate: number;
    term: number;
  };
  factors: {
    paymentHistory: { score: number; weight: number; impact: string; };
    creditUtilization: { score: number; weight: number; impact: string; };
    accountAge: { score: number; weight: number; impact: string; };
    salesVolume: { score: number; weight: number; impact: string; };
    socialEngagement: { score: number; weight: number; impact: string; };
    kycVerification: { score: number; weight: number; impact: string; };
  };
  recommendations: Array<{
    action: string;
    impact: number;
    description: string;
    timeframe: string;
  }>;
  historicalData: Array<{
    date: string;
    score: number;
    factors: any;
  }>;
}

export default function DynamicCreditScore() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedTimeframe, setSelectedTimeframe] = useState('3m');
  
  // Mock data for comprehensive credit score analysis
  const mockScoreDetails: CreditScoreDetails = {
    currentScore: 78,
    previousScore: 65,
    scoreChange: 13,
    lastUpdated: new Date().toISOString(),
    riskLevel: 'low',
    loanEligibility: {
      eligible: true,
      maxAmount: 15000,
      interestRate: 12.5,
      term: 24
    },
    factors: {
      paymentHistory: { score: 87, weight: 40, impact: 'positive' },
      creditUtilization: { score: 65, weight: 25, impact: 'neutral' },
      accountAge: { score: 92, weight: 15, impact: 'positive' },
      salesVolume: { score: 88, weight: 10, impact: 'positive' },
      socialEngagement: { score: 72, weight: 5, impact: 'neutral' },
      kycVerification: { score: 100, weight: 5, impact: 'positive' }
    },
    recommendations: [
      {
        action: 'Reduce credit sales ratio',
        impact: 8,
        description: 'Lower your credit sales to below 30% of total sales to improve credit utilization score',
        timeframe: '2-3 weeks'
      },
      {
        action: 'Maintain payment consistency',
        impact: 5,
        description: 'Continue your excellent 87% on-time payment rate to strengthen payment history',
        timeframe: 'Ongoing'
      },
      {
        action: 'Increase customer engagement',
        impact: 3,
        description: 'More social interactions with customers can improve engagement factor',
        timeframe: '1 month'
      }
    ],
    historicalData: [
      { date: '2024-06-01', score: 58, factors: { paymentHistory: 65, salesVolume: 70 } },
      { date: '2024-07-01', score: 65, factors: { paymentHistory: 75, salesVolume: 80 } },
      { date: '2024-08-01', score: 73, factors: { paymentHistory: 82, salesVolume: 85 } },
      { date: '2024-08-26', score: 78, factors: { paymentHistory: 87, salesVolume: 88 } }
    ]
  };

  // Fetch real-time credit score (Priority 2: Dynamic Credit Score)
  const { data: scoreDetails = mockScoreDetails, isLoading } = useQuery<CreditScoreDetails>({
    queryKey: ['/api/credit/dynamic-score', selectedTimeframe],
    enabled: !!user && user.role === 'seller',
    refetchInterval: 60000 // Refresh every minute for real-time updates
  });

  // Force score recalculation
  const recalculateScoreMutation = useMutation({
    mutationFn: async () => {
      return apiRequest('/api/credit/recalculate-score', 'POST', {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/credit/dynamic-score'] });
      toast({
        description: "✅ Credit score updated!",
        duration: 3000
      });
    },
    onError: () => {
      toast({
        description: "❌ Failed to update credit score",
        variant: "destructive",
        duration: 3000
      });
    }
  });

  if (!user || user.role !== 'seller') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <Zap className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Seller Only</h2>
          <p className="text-gray-600 dark:text-gray-400">Credit score analysis is only available for sellers</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-2 border-ghana-green border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Calculating your dynamic credit score...</p>
        </div>
      </div>
    );
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return 'bg-green-100 dark:bg-green-900';
    if (score >= 60) return 'bg-yellow-100 dark:bg-yellow-900';
    return 'bg-red-100 dark:bg-red-900';
  };

  const getRiskBadge = (risk: string) => {
    const colors = {
      low: 'bg-green-100 text-green-800',
      medium: 'bg-yellow-100 text-yellow-800',
      high: 'bg-red-100 text-red-800'
    };
    return colors[risk as keyof typeof colors] || colors.medium;
  };

  const getImpactIcon = (impact: string) => {
    switch(impact) {
      case 'positive': return <TrendingUp className="w-4 h-4 text-green-600" />;
      case 'negative': return <TrendingDown className="w-4 h-4 text-red-600" />;
      default: return <Activity className="w-4 h-4 text-gray-600" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 pb-nav" data-testid="dynamic-credit-score-page">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Zap className="w-6 h-6 text-ghana-green" />
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Dynamic Credit Score
              </h1>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => recalculateScoreMutation.mutate()}
                disabled={recalculateScoreMutation.isPending}
                data-testid="refresh-score"
              >
                {recalculateScoreMutation.isPending ? (
                  <div className="animate-spin w-3 h-3 border border-gray-400 border-t-transparent rounded-full mr-1"></div>
                ) : (
                  <RefreshCw className="w-3 h-3 mr-1" />
                )}
                Refresh
              </Button>
              <select 
                value={selectedTimeframe}
                onChange={(e) => setSelectedTimeframe(e.target.value)}
                className="px-3 py-1 border border-gray-200 dark:border-gray-700 rounded bg-white dark:bg-gray-800 text-sm"
              >
                <option value="1m">Last month</option>
                <option value="3m">Last 3 months</option>
                <option value="6m">Last 6 months</option>
                <option value="1y">Last year</option>
              </select>
            </div>
          </div>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Real-time credit score with behavioral analysis and loan readiness
          </p>
        </div>

        {/* Score Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Main Score Card */}
          <Card className="lg:col-span-1 border-ghana-green/20 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-ghana-green/5 to-ghana-gold/5"></div>
            <CardHeader className="relative text-center">
              <CardTitle className="text-sm font-medium">Credit Score</CardTitle>
            </CardHeader>
            <CardContent className="relative text-center">
              <div className={`text-6xl font-bold mb-2 ${getScoreColor(scoreDetails.currentScore)}`}>
                {scoreDetails.currentScore}
              </div>
              <div className="flex items-center justify-center space-x-2 mb-4">
                {scoreDetails.scoreChange > 0 ? (
                  <TrendingUp className="w-4 h-4 text-green-600" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-red-600" />
                )}
                <span className={`text-sm font-medium ${scoreDetails.scoreChange > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {scoreDetails.scoreChange > 0 ? '+' : ''}{scoreDetails.scoreChange} this month
                </span>
              </div>
              <Badge className={getRiskBadge(scoreDetails.riskLevel) + ' capitalize'}>
                {scoreDetails.riskLevel} Risk
              </Badge>
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                Updated {new Date(scoreDetails.lastUpdated).toLocaleString()}
              </p>
            </CardContent>
          </Card>

          {/* Loan Eligibility */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="w-5 h-5 text-blue-600" />
                <span>Loan Eligibility</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {scoreDetails.loanEligibility.eligible ? (
                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="font-semibold text-green-800 dark:text-green-200">
                      You qualify for business loans!
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded">
                      <DollarSign className="w-6 h-6 text-blue-600 mx-auto mb-1" />
                      <div className="text-2xl font-bold text-blue-600">
                        GHS {scoreDetails.loanEligibility.maxAmount.toLocaleString()}
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Maximum Amount</p>
                    </div>
                    
                    <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded">
                      <BarChart3 className="w-6 h-6 text-green-600 mx-auto mb-1" />
                      <div className="text-2xl font-bold text-green-600">
                        {scoreDetails.loanEligibility.interestRate}%
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Interest Rate</p>
                    </div>
                    
                    <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded">
                      <Clock className="w-6 h-6 text-purple-600 mx-auto mb-1" />
                      <div className="text-2xl font-bold text-purple-600">
                        {scoreDetails.loanEligibility.term}
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Months</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <AlertCircle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Not Yet Eligible</h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Continue building your credit score to qualify for loans
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="factors" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="factors">Score Factors</TabsTrigger>
            <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>

          {/* Score Factors Tab */}
          <TabsContent value="factors" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(scoreDetails.factors).map(([factorName, factor]) => (
                <Card key={factorName}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        {getImpactIcon(factor.impact)}
                        <h4 className="font-semibold capitalize">
                          {factorName.replace(/([A-Z])/g, ' $1').trim()}
                        </h4>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium">{factor.score}/100</span>
                        <Badge variant="outline" className="text-xs">
                          {factor.weight}% weight
                        </Badge>
                      </div>
                    </div>
                    
                    <Progress value={factor.score} className="h-2 mb-2" />
                    
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      Impact: <span className="capitalize font-medium">{factor.impact}</span>
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Recommendations Tab */}
          <TabsContent value="recommendations" className="space-y-4">
            <div className="space-y-4">
              {scoreDetails.recommendations.map((rec, index) => (
                <Card key={index} className="border-l-4 border-l-ghana-green">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-semibold">{rec.action}</h4>
                      <Badge className="bg-green-100 text-green-800">
                        +{rec.impact} points
                      </Badge>
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">
                      {rec.description}
                    </p>
                    <div className="flex items-center text-xs text-gray-500">
                      <Clock className="w-3 h-3 mr-1" />
                      Timeline: {rec.timeframe}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Score History</CardTitle>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Track your credit score improvements over time
                </p>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {scoreDetails.historicalData.map((data, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded">
                      <div>
                        <div className="font-medium">
                          {new Date(data.date).toLocaleDateString()}
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          Payment History: {data.factors.paymentHistory}/100
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-2xl font-bold ${getScoreColor(data.score)}`}>
                          {data.score}
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          Sales: {data.factors.salesVolume}/100
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Insights Tab */}
          <TabsContent value="insights" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Award className="w-5 h-5 text-gold-600" />
                    <span>Achievements</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <Shield className="w-5 h-5 text-green-600" />
                    <div>
                      <p className="font-medium">Reliable Payer</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">87% on-time payment rate</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Users className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="font-medium">Customer Favorite</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">High repeat customer rate</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <TrendingUp className="w-5 h-5 text-purple-600" />
                    <div>
                      <p className="font-medium">Growing Business</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Consistent sales growth</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Next Milestone</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-ghana-green mb-2">80</div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                      Target score for premium loan rates
                    </p>
                    <Progress value={(scoreDetails.currentScore / 80) * 100} className="mb-2" />
                    <p className="text-xs text-gray-500">
                      {80 - scoreDetails.currentScore} points to go
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Real-time Updates Notice */}
        <Card className="mt-6 border-blue-200 dark:border-blue-800">
          <CardContent className="p-4">
            <div className="flex items-start space-x-3">
              <Activity className="w-5 h-5 text-blue-600 mt-0.5" />
              <div>
                <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-1">
                  🔄 Real-time Score Updates
                </h4>
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  Your credit score updates automatically as you record sales and receive payments. 
                  Behavioral patterns are analyzed continuously to provide the most accurate lending profile.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}