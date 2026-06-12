import { useState } from "react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { 
  BarChart3,
  TrendingUp,
  TrendingDown,
  Database,
  Users,
  DollarSign,
  Target,
  Calendar,
  ArrowLeft,
  Download,
  Filter,
  Clock,
  AlertTriangle,
  CheckCircle,
  LineChart,
  PieChart,
  Activity,
  Zap,
  Brain
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { formatCurrency } from "@/lib/auth-utils";

export default function AdvancedCreditAnalytics() {
  const { user } = useAuth();
  const [selectedTimeframe, setSelectedTimeframe] = useState('3m');
  const [selectedAnalysis, setSelectedAnalysis] = useState('overview');

  // Advanced analytics data
  const { data: analyticsData, isLoading } = useQuery({
    queryKey: ['/api/credit/advanced-analytics', selectedTimeframe],
    enabled: !!user && user.role === 'seller',
  });

  const { data: creditTrends } = useQuery({
    queryKey: ['/api/credit/trends', selectedTimeframe],
    enabled: !!user && user.role === 'seller',
  });

  const { data: riskAnalysis } = useQuery({
    queryKey: ['/api/credit/risk-analysis'],
    enabled: !!user && user.role === 'seller',
  });

  if (!user || user.role !== 'seller') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <Database className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Seller Only</h2>
          <p className="text-gray-600 dark:text-gray-400">Advanced credit analytics is only available for sellers</p>
        </div>
      </div>
    );
  }

  // Mock advanced analytics data for demo
  const mockAnalytics = {
    creditUtilization: 67,
    averageCollectionDays: 18,
    defaultRate: 2.3,
    customerGrowthRate: 12.5,
    revenueFromCredit: 45.2,
    seasonalTrends: {
      peak: 'December',
      low: 'February',
      variance: 28
    },
    riskSegments: {
      low: 68,
      medium: 27,
      high: 5
    },
    predictedDefaults: 3,
    creditScoreDistribution: [15, 25, 35, 20, 5]
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 pb-32" data-testid="advanced-credit-analytics">
      <div className="max-w-7xl mx-auto">
        {/* Header with Navigation */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-4">
              <Link href="/seller">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
              <div>
                <div className="flex items-center space-x-3 mb-2">
                  <Brain className="w-8 h-8 text-purple-600" />
                  <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                    Advanced Credit Analytics
                  </h1>
                  <Badge className="bg-purple-100 text-purple-800">Power User</Badge>
                </div>
                <p className="text-gray-600 dark:text-gray-400">
                  Deep insights into your credit operations, risk analysis, and predictive intelligence
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export Report
              </Button>
              <Button variant="outline" size="sm">
                <Filter className="w-4 h-4 mr-2" />
                Filters
              </Button>
            </div>
          </div>
          
          {/* Time Range Selector */}
          <div className="flex space-x-2">
            {['1m', '3m', '6m', '1y'].map((range) => (
              <Button
                key={range}
                variant={selectedTimeframe === range ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedTimeframe(range)}
              >
                {range === '1m' ? '1 Month' : range === '3m' ? '3 Months' : range === '6m' ? '6 Months' : '1 Year'}
              </Button>
            ))}
          </div>
        </div>

        {/* Advanced KPI Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="border-l-4 border-l-blue-500">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Credit Utilization</p>
                  <p className="text-3xl font-bold text-blue-600">{mockAnalytics.creditUtilization}%</p>
                  <p className="text-xs text-green-600 flex items-center mt-1">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    +2.3% vs last period
                  </p>
                </div>
                <BarChart3 className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Avg Collection Days</p>
                  <p className="text-3xl font-bold text-green-600">{mockAnalytics.averageCollectionDays}</p>
                  <p className="text-xs text-green-600 flex items-center mt-1">
                    <TrendingDown className="w-3 h-3 mr-1" />
                    -1.2 days improvement
                  </p>
                </div>
                <Clock className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-red-500">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Default Rate</p>
                  <p className="text-3xl font-bold text-red-600">{mockAnalytics.defaultRate}%</p>
                  <p className="text-xs text-red-600 flex items-center mt-1">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    +0.4% vs last period
                  </p>
                </div>
                <AlertTriangle className="h-8 w-8 text-red-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Credit Revenue</p>
                  <p className="text-3xl font-bold text-purple-600">{mockAnalytics.revenueFromCredit}%</p>
                  <p className="text-xs text-green-600 flex items-center mt-1">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    +5.2% of total revenue
                  </p>
                </div>
                <DollarSign className="h-8 w-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Advanced Analytics Tabs */}
        <Tabs value={selectedAnalysis} onValueChange={setSelectedAnalysis} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Risk Overview</TabsTrigger>
            <TabsTrigger value="trends">Trend Analysis</TabsTrigger>
            <TabsTrigger value="segments">Customer Segments</TabsTrigger>
            <TabsTrigger value="predictions">Predictions</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Risk Distribution */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Target className="w-5 h-5 text-red-500" />
                    <span>Risk Distribution</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-green-600">Low Risk</span>
                      <span className="text-sm font-bold">{mockAnalytics.riskSegments.low}%</span>
                    </div>
                    <Progress value={mockAnalytics.riskSegments.low} className="h-2" />
                    
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-yellow-600">Medium Risk</span>
                      <span className="text-sm font-bold">{mockAnalytics.riskSegments.medium}%</span>
                    </div>
                    <Progress value={mockAnalytics.riskSegments.medium} className="h-2" />
                    
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-red-600">High Risk</span>
                      <span className="text-sm font-bold">{mockAnalytics.riskSegments.high}%</span>
                    </div>
                    <Progress value={mockAnalytics.riskSegments.high} className="h-2" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Activity className="w-5 h-5 text-blue-500" />
                    <span>Collection Performance</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <CheckCircle className="w-6 h-6 text-green-600" />
                        <div>
                          <p className="font-semibold text-green-800 dark:text-green-200">On-Time Collections</p>
                          <p className="text-sm text-green-600">Past 30 days</p>
                        </div>
                      </div>
                      <p className="text-2xl font-bold text-green-600">84%</p>
                    </div>
                    
                    <div className="flex items-center justify-between p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <Clock className="w-6 h-6 text-orange-600" />
                        <div>
                          <p className="font-semibold text-orange-800 dark:text-orange-200">Late Collections</p>
                          <p className="text-sm text-orange-600">1-30 days overdue</p>
                        </div>
                      </div>
                      <p className="text-2xl font-bold text-orange-600">13%</p>
                    </div>
                    
                    <div className="flex items-center justify-between p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <AlertTriangle className="w-6 h-6 text-red-600" />
                        <div>
                          <p className="font-semibold text-red-800 dark:text-red-200">Problem Accounts</p>
                          <p className="text-sm text-red-600">30+ days overdue</p>
                        </div>
                      </div>
                      <p className="text-2xl font-bold text-red-600">3%</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="trends" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <LineChart className="w-5 h-5 text-blue-500" />
                  <span>Credit Trends Analysis</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center p-6 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <TrendingUp className="w-8 h-8 text-blue-600 mx-auto mb-3" />
                    <p className="text-2xl font-bold text-blue-600">+12.5%</p>
                    <p className="text-sm text-blue-700">Customer Growth</p>
                    <p className="text-xs text-muted-foreground mt-1">vs last quarter</p>
                  </div>
                  
                  <div className="text-center p-6 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <DollarSign className="w-8 h-8 text-green-600 mx-auto mb-3" />
                    <p className="text-2xl font-bold text-green-600">+18.3%</p>
                    <p className="text-sm text-green-700">Credit Volume</p>
                    <p className="text-xs text-muted-foreground mt-1">vs last quarter</p>
                  </div>
                  
                  <div className="text-center p-6 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                    <Target className="w-8 h-8 text-purple-600 mx-auto mb-3" />
                    <p className="text-2xl font-bold text-purple-600">+5.2</p>
                    <p className="text-sm text-purple-700">Credit Score Avg</p>
                    <p className="text-xs text-muted-foreground mt-1">vs last quarter</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="segments" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Users className="w-5 h-5 text-green-500" />
                  <span>Customer Segmentation</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[
                    { name: 'VIP Customers', count: 23, color: 'green', description: 'Always pay on time, high value' },
                    { name: 'Regular Customers', count: 67, color: 'blue', description: 'Mostly reliable, medium value' },
                    { name: 'New Customers', count: 34, color: 'purple', description: 'Recently onboarded, building trust' },
                    { name: 'At-Risk Customers', count: 12, color: 'orange', description: 'Showing payment delays' },
                    { name: 'Problem Customers', count: 4, color: 'red', description: 'Frequent late payments' },
                    { name: 'Churned Customers', count: 8, color: 'gray', description: 'No recent activity' }
                  ].map((segment) => (
                    <Card key={segment.name} className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold text-sm">{segment.name}</h4>
                        <Badge 
                          variant="outline" 
                          className={`text-${segment.color}-600 border-${segment.color}-200`}
                        >
                          {segment.count}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{segment.description}</p>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="predictions" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Zap className="w-5 h-5 text-yellow-500" />
                    <span>Predictive Insights</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                      <h4 className="font-semibold text-yellow-800 dark:text-yellow-200 mb-2">
                        🔮 Next 30 Days Forecast
                      </h4>
                      <ul className="space-y-2 text-sm">
                        <li className="flex justify-between">
                          <span>Expected Collections:</span>
                          <span className="font-semibold">GHS 2,340</span>
                        </li>
                        <li className="flex justify-between">
                          <span>Potential Defaults:</span>
                          <span className="font-semibold text-red-600">{mockAnalytics.predictedDefaults}</span>
                        </li>
                        <li className="flex justify-between">
                          <span>New Credit Demand:</span>
                          <span className="font-semibold text-green-600">High</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Brain className="w-5 h-5 text-purple-500" />
                    <span>AI Recommendations</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <p className="text-sm font-medium text-blue-800 dark:text-blue-200">
                        💡 Increase credit limit for 5 VIP customers
                      </p>
                      <p className="text-xs text-blue-600 mt-1">Expected revenue increase: +8%</p>
                    </div>
                    
                    <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                      <p className="text-sm font-medium text-orange-800 dark:text-orange-200">
                        ⚠️ Send payment reminders to 12 customers
                      </p>
                      <p className="text-xs text-orange-600 mt-1">Risk of late payment: High</p>
                    </div>
                    
                    <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                      <p className="text-sm font-medium text-green-800 dark:text-green-200">
                        ✨ Your credit score is improving steadily
                      </p>
                      <p className="text-xs text-green-600 mt-1">Loan eligibility in 2-3 months</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Quick Access Tools for Power Users */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Database className="w-5 h-5 text-gray-600" />
              <span>Advanced Tools</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link href="/dynamic-credit-score">
                <Button variant="outline" className="w-full h-16 flex-col gap-2">
                  <Target className="h-6 w-6" />
                  <span className="text-sm">Dynamic Credit Score</span>
                </Button>
              </Link>
              <Link href="/loan-gateway">
                <Button variant="outline" className="w-full h-16 flex-col gap-2">
                  <DollarSign className="h-6 w-6" />
                  <span className="text-sm">Loan Gateway</span>
                </Button>
              </Link>
              <Link href="/credit-batch-monitor">
                <Button variant="outline" className="w-full h-16 flex-col gap-2">
                  <BarChart3 className="h-6 w-6" />
                  <span className="text-sm">Batch Monitor</span>
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}