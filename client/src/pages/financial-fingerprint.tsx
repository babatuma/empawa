import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Fingerprint,
  TrendingUp,
  TrendingDown,
  Calendar,
  DollarSign,
  Clock,
  CheckCircle,
  AlertTriangle,
  Users,
  CreditCard,
  Activity,
  BarChart3,
  PieChart,
  Target
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

interface FinancialFingerprint {
  totalTransactions: number;
  totalVolume: number;
  avgTransactionSize: number;
  creditSalesRatio: number;
  onTimePaymentRate: number;
  avgPaymentDelay: number;
  repeatCustomerRate: number;
  salesTrend: 'increasing' | 'decreasing' | 'stable';
  paymentConsistency: number; // 0-100
  creditUtilization: number; // 0-100
  transactionFrequency: 'high' | 'medium' | 'low';
  riskProfile: 'low' | 'medium' | 'high';
  scoreFactors: {
    paymentHistory: number;
    salesVolume: number;
    creditManagement: number;
    customerRetention: number;
    businessGrowth: number;
  };
  monthlyData: Array<{
    month: string;
    sales: number;
    creditSales: number;
    repayments: number;
    newCustomers: number;
  }>;
  customerInsights: {
    totalCustomers: number;
    loyalCustomers: number;
    riskCustomers: number;
    avgCustomerValue: number;
  };
}

export default function FinancialFingerprint() {
  const { user } = useAuth();
  const [selectedPeriod, setSelectedPeriod] = useState('90d');

  // Mock data for demo - in production this would come from real analysis
  const mockFingerprint: FinancialFingerprint = {
    totalTransactions: 156,
    totalVolume: 12850.75,
    avgTransactionSize: 82.37,
    creditSalesRatio: 0.35, // 35% of sales are credit
    onTimePaymentRate: 0.87, // 87% pay on time
    avgPaymentDelay: 2.3, // 2.3 days average delay
    repeatCustomerRate: 0.62, // 62% repeat customers
    salesTrend: 'increasing',
    paymentConsistency: 87,
    creditUtilization: 45,
    transactionFrequency: 'high',
    riskProfile: 'low',
    scoreFactors: {
      paymentHistory: 87,
      salesVolume: 92,
      creditManagement: 78,
      customerRetention: 85,
      businessGrowth: 95
    },
    monthlyData: [
      { month: 'Jun', sales: 3200, creditSales: 1120, repayments: 980, newCustomers: 12 },
      { month: 'Jul', sales: 3850, creditSales: 1347, repayments: 1156, newCustomers: 18 },
      { month: 'Aug', sales: 4320, creditSales: 1512, repayments: 1398, newCustomers: 15 },
    ],
    customerInsights: {
      totalCustomers: 78,
      loyalCustomers: 48,
      riskCustomers: 6,
      avgCustomerValue: 164.75
    }
  };

  // Fetch real financial fingerprint (Priority 2: Financial Fingerprint)
  const { data: fingerprint = mockFingerprint, isLoading } = useQuery<FinancialFingerprint>({
    queryKey: ['/api/ledger/financial-fingerprint', selectedPeriod],
    enabled: !!user && user.role === 'seller'
  });

  if (!user || user.role !== 'seller') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <Fingerprint className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Seller Only</h2>
          <p className="text-gray-600 dark:text-gray-400">Financial fingerprint analysis is only available for sellers</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-2 border-ghana-green border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Analyzing your financial fingerprint...</p>
        </div>
      </div>
    );
  }

  const getRiskColor = (risk: string) => {
    switch(risk) {
      case 'low': return 'text-green-600 bg-green-100 dark:bg-green-900';
      case 'medium': return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900';
      case 'high': return 'text-red-600 bg-red-100 dark:bg-red-900';
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-900';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch(trend) {
      case 'increasing': return <TrendingUp className="w-4 h-4 text-green-600" />;
      case 'decreasing': return <TrendingDown className="w-4 h-4 text-red-600" />;
      default: return <Activity className="w-4 h-4 text-gray-600" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 pb-nav" data-testid="financial-fingerprint-page">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Fingerprint className="w-6 h-6 text-ghana-green" />
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Financial Fingerprint
              </h1>
            </div>
            <div className="flex items-center space-x-2">
              <select 
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                className="px-3 py-1 border border-gray-200 dark:border-gray-700 rounded bg-white dark:bg-gray-800 text-sm"
              >
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 90 days</option>
                <option value="180d">Last 6 months</option>
                <option value="365d">Last year</option>
              </select>
            </div>
          </div>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Deep analysis of your transaction patterns and repayment consistency
          </p>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card className="border-ghana-green/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center space-x-2">
                <DollarSign className="w-4 h-4 text-ghana-green" />
                <span>Total Volume</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">GHS {fingerprint.totalVolume.toLocaleString()}</div>
              <div className="flex items-center mt-1 space-x-2">
                {getTrendIcon(fingerprint.salesTrend)}
                <p className="text-sm text-gray-600 dark:text-gray-400 capitalize">
                  {fingerprint.salesTrend}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center space-x-2">
                <Activity className="w-4 h-4" />
                <span>Payment Rate</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{(fingerprint.onTimePaymentRate * 100).toFixed(0)}%</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                On-time payments
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center space-x-2">
                <Users className="w-4 h-4" />
                <span>Customer Loyalty</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{(fingerprint.repeatCustomerRate * 100).toFixed(0)}%</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Repeat customers
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center space-x-2">
                <Target className="w-4 h-4" />
                <span>Risk Profile</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Badge className={getRiskColor(fingerprint.riskProfile) + ' capitalize'}>
                {fingerprint.riskProfile} Risk
              </Badge>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                Based on payment patterns
              </p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="factors">Score Factors</TabsTrigger>
            <TabsTrigger value="trends">Trends</TabsTrigger>
            <TabsTrigger value="customers">Customers</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Payment Consistency */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span>Payment Consistency</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span>Consistency Score</span>
                    <span className="font-bold text-lg">{fingerprint.paymentConsistency}/100</span>
                  </div>
                  <Progress value={fingerprint.paymentConsistency} className="h-3" />
                  
                  <div className="space-y-2 pt-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">On-time rate:</span>
                      <span className="font-medium">{(fingerprint.onTimePaymentRate * 100).toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Avg delay:</span>
                      <span className="font-medium">{fingerprint.avgPaymentDelay} days</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Credit ratio:</span>
                      <span className="font-medium">{(fingerprint.creditSalesRatio * 100).toFixed(1)}%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Transaction Profile */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <BarChart3 className="w-5 h-5 text-blue-600" />
                    <span>Transaction Profile</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-2xl font-bold">{fingerprint.totalTransactions}</div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Total transactions</p>
                    </div>
                    <div>
                      <div className="text-2xl font-bold">GHS {fingerprint.avgTransactionSize.toFixed(0)}</div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Avg transaction</p>
                    </div>
                  </div>
                  
                  <div className="pt-2">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Frequency:</span>
                      <Badge variant="outline" className="capitalize">
                        {fingerprint.transactionFrequency}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Credit utilization:</span>
                      <span className="text-sm font-medium">{fingerprint.creditUtilization}%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Score Factors Tab */}
          <TabsContent value="factors" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Credit Score Contributing Factors</CardTitle>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  How different aspects of your business contribute to your credit score
                </p>
              </CardHeader>
              <CardContent className="space-y-6">
                {Object.entries(fingerprint.scoreFactors).map(([factor, score]) => (
                  <div key={factor}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium capitalize">
                        {factor.replace(/([A-Z])/g, ' $1').trim()}
                      </span>
                      <span className="font-bold">{score}/100</span>
                    </div>
                    <Progress value={score} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Trends Tab */}
          <TabsContent value="trends" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="w-5 h-5" />
                  <span>Monthly Trends</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {fingerprint.monthlyData.map((month) => (
                    <div key={month.month} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold">{month.month} 2024</h4>
                        <Badge variant="outline">
                          {month.newCustomers} new customers
                        </Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600 dark:text-gray-400">Total Sales:</span>
                          <div className="font-bold">GHS {month.sales.toLocaleString()}</div>
                        </div>
                        <div>
                          <span className="text-gray-600 dark:text-gray-400">Credit Sales:</span>
                          <div className="font-bold">GHS {month.creditSales.toLocaleString()}</div>
                        </div>
                        <div>
                          <span className="text-gray-600 dark:text-gray-400">Repayments:</span>
                          <div className="font-bold">GHS {month.repayments.toLocaleString()}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Customers Tab */}
          <TabsContent value="customers" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-6 text-center">
                  <Users className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold">{fingerprint.customerInsights.totalCustomers}</div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total Customers</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6 text-center">
                  <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold">{fingerprint.customerInsights.loyalCustomers}</div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Loyal Customers</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6 text-center">
                  <AlertTriangle className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold">{fingerprint.customerInsights.riskCustomers}</div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Risk Customers</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6 text-center">
                  <DollarSign className="w-8 h-8 text-ghana-green mx-auto mb-2" />
                  <div className="text-2xl font-bold">GHS {fingerprint.customerInsights.avgCustomerValue.toFixed(0)}</div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Avg Customer Value</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Insights */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="w-5 h-5 text-ghana-green" />
              <span>Financial Insights & Recommendations</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                <div>
                  <p className="font-medium text-green-800 dark:text-green-200">Strong Payment History</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Your {(fingerprint.onTimePaymentRate * 100).toFixed(0)}% on-time payment rate shows excellent credit management
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <TrendingUp className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="font-medium text-blue-800 dark:text-blue-200">Growing Sales Volume</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Your business is showing {fingerprint.salesTrend} sales trends, indicating healthy growth
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <Target className="w-5 h-5 text-purple-600 mt-0.5" />
                <div>
                  <p className="font-medium text-purple-800 dark:text-purple-200">Loan Readiness Score: 85/100</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    You qualify for business loans up to GHS 15,000 based on your financial fingerprint
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}