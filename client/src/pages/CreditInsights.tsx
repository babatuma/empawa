import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TrendingUp, TrendingDown, Award, Shield, Clock, Activity, Gift, Sparkles, Zap, Target } from "lucide-react";
import { GamificationDashboard } from "@/components/gamification-dashboard";

interface CreditInsights {
  score: number;
  level: string;
  creditLimit: number;
  isEligible: boolean;
  trends: {
    isImproving: boolean;
    monthlyChange: number;
  };
  factors: {
    paymentHistory: number;
    activity: number;
    engagement: number;
    verification: number;
  };
}

export default function CreditInsights() {
  const [insights, setInsights] = useState<CreditInsights | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Use mock data for demo
    const mockInsights: CreditInsights = {
      score: 720,
      level: "Silver",
      creditLimit: 500,
      isEligible: true,
      trends: {
        isImproving: true,
        monthlyChange: 15
      },
      factors: {
        paymentHistory: 85,
        activity: 78,
        engagement: 92,
        verification: 60
      }
    };
    
    // Simulate loading
    setTimeout(() => {
      setInsights(mockInsights);
      setLoading(false);
    }, 1000);
  }, []);

  const updateCreditScore = async () => {
    try {
      const sessionId = localStorage.getItem('sessionId');
      if (!sessionId) return;

      const userResponse = await fetch('/api/auth/me', {
        headers: { 'Authorization': `Bearer ${sessionId}` }
      });
      const user = await userResponse.json();

      await fetch(`/api/credit-score/${user.id}/update`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${sessionId}` }
      });
      
      // Refresh insights
      fetchCreditInsights();
    } catch (error) {
      console.error('Error updating credit score:', error);
    }
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'Excellent': return 'bg-green-500';
      case 'Good': return 'bg-blue-500';
      case 'Building': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-blue-600';
    if (score >= 40) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (loading) {
    return (
      <div className="p-4 space-y-4">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
          <div className="h-48 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (error || !insights) {
    return (
      <div className="p-4">
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-red-600">{error}</p>
            <Button onClick={fetchCreditInsights} className="mt-4">
              Retry
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Your Credit Profile</h1>
        <Button onClick={updateCreditScore} variant="outline" size="sm">
          <Activity className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <Tabs defaultValue="insights" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="insights">Credit Score</TabsTrigger>
          <TabsTrigger value="gamification">Rewards & Achievements</TabsTrigger>
        </TabsList>
        
        <TabsContent value="insights" className="space-y-6 mt-6">
      {/* Credit Score Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="w-5 h-5" />
            Credit Score
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className={`text-4xl font-bold ${getScoreColor(insights.score)}`}>
                {insights.score}
              </div>
              <div className="text-sm text-gray-600">out of 100</div>
            </div>
            <div className="text-right">
              <Badge className={getLevelColor(insights.level)}>
                {insights.level}
              </Badge>
              <div className="flex items-center mt-2 text-sm">
                {insights.trends.isImproving ? (
                  <TrendingUp className="w-4 h-4 text-green-600 mr-1" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-red-600 mr-1" />
                )}
                <span className={insights.trends.isImproving ? 'text-green-600' : 'text-red-600'}>
                  {insights.trends.isImproving ? '+' : ''}{insights.trends.monthlyChange}% this month
                </span>
              </div>
            </div>
          </div>
          <Progress value={insights.score} className="h-2" />
        </CardContent>
      </Card>

      {/* Credit Eligibility */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Credit Eligibility
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex justify-between items-center">
            <div>
              <div className="text-lg font-semibold">
                {insights.isEligible ? 'Eligible for Credit' : 'Building Eligibility'}
              </div>
              <div className="text-sm text-gray-600">
                Current limit: GH₵ {insights.creditLimit.toLocaleString()}
              </div>
            </div>
            <Badge variant={insights.isEligible ? 'default' : 'secondary'}>
              {insights.isEligible ? 'Approved' : 'In Progress'}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Score Factors */}
      <Card>
        <CardHeader>
          <CardTitle>Score Factors</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Payment History
                </span>
                <span className="font-medium">{insights.factors.paymentHistory}%</span>
              </div>
              <Progress value={insights.factors.paymentHistory} className="h-2" />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="flex items-center gap-2">
                  <Activity className="w-4 h-4" />
                  Platform Activity
                </span>
                <span className="font-medium">{insights.factors.activity}%</span>
              </div>
              <Progress value={insights.factors.activity} className="h-2" />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  Social Engagement
                </span>
                <span className="font-medium">{insights.factors.engagement}%</span>
              </div>
              <Progress value={insights.factors.engagement} className="h-2" />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  Account Verification
                </span>
                <span className="font-medium">{insights.factors.verification}%</span>
              </div>
              <Progress value={insights.factors.verification} className="h-2" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Improvement Tips */}
      <Card>
        <CardHeader>
          <CardTitle>How to Improve Your Score</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
              <div>
                <div className="font-medium">Make timely payments</div>
                <div className="text-sm text-gray-600">Pay for your orders on time to build payment history</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
              <div>
                <div className="font-medium">Stay active on the platform</div>
                <div className="text-sm text-gray-600">Regular browsing and engagement shows platform trust</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
              <div>
                <div className="font-medium">Complete your profile</div>
                <div className="text-sm text-gray-600">Verify your Ghana Card for higher trust scores</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
              <div>
                <div className="font-medium">Build social connections</div>
                <div className="text-sm text-gray-600">Follow channels and engage with content</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
        </TabsContent>
        
        <TabsContent value="gamification" className="mt-6">
          <GamificationDashboard />
        </TabsContent>
      </Tabs>
    </div>
  );
}