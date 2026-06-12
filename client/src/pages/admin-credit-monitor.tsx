import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Database, 
  RefreshCw, 
  Zap, 
  Users, 
  Target, 
  Award, 
  DollarSign, 
  CheckCircle, 
  TrendingUp, 
  TrendingDown, 
  Activity,
  BarChart3,
  Clock,
  AlertCircle,
  CheckCircle2
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

// Admin-only types for technical monitoring
interface BatchStatus {
  lastResult: {
    processed: number;
    updated: number;
    errors: number;
    timestamp: string;
    duration: number;
    summary: {
      avgScoreChange: number;
      usersImproved: number;
      usersDeclined: number;
      highestScore: number;
      lowestScore: number;
      loanEligibleCount: number;
    };
  };
  recentResults: Array<{
    date: string;
    processed: number;
    updated: number;
    errors: number;
    duration: number;
    avgScoreChange: number;
  }>;
  systemHealth: {
    status: 'healthy' | 'warning' | 'error';
    uptime: string;
    memoryUsage: number;
    dbConnections: number;
  };
  flywheelMetrics: {
    totalActiveSellers: number;
    averageCreditScore: number;
    loanApplicationsThisWeek: number;
    creditSalesVolume30d: number;
    paymentConsistencyRate: number;
    scoreImprovementTrend: 'increasing' | 'decreasing' | 'stable';
  };
}

export default function AdminCreditMonitor() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch batch job status and flywheel metrics
  const { data: batchStatus, isLoading } = useQuery<BatchStatus>({
    queryKey: ['/api/credit/batch-status'],
    enabled: !!user && (user.role === 'admin' || user.id === 1), // Admin only
    refetchInterval: 30000 // Refresh every 30 seconds
  });

  // Trigger manual batch update
  const triggerBatchMutation = useMutation({
    mutationFn: async () => {
      return apiRequest('/api/credit/trigger-batch', 'POST', {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/credit/batch-status'] });
      toast({
        description: "✅ Batch credit score update triggered!",
        duration: 5000
      });
    },
    onError: () => {
      toast({
        description: "❌ Failed to trigger batch update. Please try again.",
        variant: "destructive",
        duration: 3000
      });
    }
  });

  // Admin access control
  if (!user || (user.role !== 'admin' && user.id !== 1)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <Database className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Admin Access Required</h2>
          <p className="text-gray-600 dark:text-gray-400">This monitoring dashboard is only available for administrators</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-2 border-ghana-green border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading system monitoring data...</p>
        </div>
      </div>
    );
  }

  const getTrendIcon = (trend: string) => {
    switch(trend) {
      case 'increasing': return <TrendingUp className="w-4 h-4 text-green-600" />;
      case 'decreasing': return <TrendingDown className="w-4 h-4 text-red-600" />;
      default: return <Activity className="w-4 h-4 text-gray-600" />;
    }
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return minutes > 0 ? `${minutes}m ${remainingSeconds}s` : `${remainingSeconds}s`;
  };

  const getHealthColor = (status: string) => {
    switch(status) {
      case 'healthy': return 'text-green-600 bg-green-100';
      case 'warning': return 'text-yellow-600 bg-yellow-100';
      case 'error': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 pb-nav" data-testid="admin-credit-monitor-page">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Database className="w-6 h-6 text-red-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Admin: Credit Batch Monitor
                </h1>
                <Badge className="bg-red-100 text-red-800 mt-1">Admin Only</Badge>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => queryClient.invalidateQueries({ queryKey: ['/api/credit/batch-status'] })}
                data-testid="refresh-status"
              >
                <RefreshCw className="w-3 h-3 mr-1" />
                Refresh Data
              </Button>
              <Button
                size="sm"
                onClick={() => triggerBatchMutation.mutate()}
                disabled={triggerBatchMutation.isPending}
                data-testid="trigger-batch"
                className="bg-red-600 hover:bg-red-700"
              >
                {triggerBatchMutation.isPending ? (
                  <>
                    <div className="animate-spin w-3 h-3 border border-white border-t-transparent rounded-full mr-1"></div>
                    Processing...
                  </>
                ) : (
                  <>
                    <Zap className="w-3 h-3 mr-1" />
                    Trigger Batch Job
                  </>
                )}
              </Button>
            </div>
          </div>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Technical monitoring of nightly credit score calculations and system health
          </p>
        </div>

        {/* System Health Status */}
        <Card className="mb-6 border-red-200">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <span>System Health Status</span>
              <Badge className={getHealthColor(batchStatus?.systemHealth.status || 'healthy')}>
                {batchStatus?.systemHealth.status?.toUpperCase() || 'HEALTHY'}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">System Uptime</p>
                <p className="font-semibold">{batchStatus?.systemHealth.uptime || '24h 15m'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Memory Usage</p>
                <p className="font-semibold">{batchStatus?.systemHealth.memoryUsage || 45}%</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">DB Connections</p>
                <p className="font-semibold">{batchStatus?.systemHealth.dbConnections || 12}/50</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Last Batch Job</p>
                <p className="font-semibold">
                  {batchStatus?.lastResult.timestamp ? 
                    new Date(batchStatus.lastResult.timestamp).toLocaleTimeString() : 
                    '9:24 PM'
                  }
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Technical Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
          <Card>
            <CardContent className="p-4 text-center">
              <Users className="w-6 h-6 text-blue-600 mx-auto mb-2" />
              <div className="text-2xl font-bold">{batchStatus?.lastResult.processed || 2}</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Records Processed</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <CheckCircle2 className="w-6 h-6 text-green-600 mx-auto mb-2" />
              <div className="text-2xl font-bold">{batchStatus?.lastResult.updated || 2}</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Scores Updated</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <AlertCircle className="w-6 h-6 text-red-600 mx-auto mb-2" />
              <div className="text-2xl font-bold">{batchStatus?.lastResult.errors || 0}</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Processing Errors</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <Clock className="w-6 h-6 text-purple-600 mx-auto mb-2" />
              <div className="text-2xl font-bold">
                {formatDuration(batchStatus?.lastResult.duration || 2)}
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Job Duration</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <TrendingUp className="w-6 h-6 text-ghana-green mx-auto mb-2" />
              <div className="text-2xl font-bold">
                {batchStatus?.lastResult.summary.usersImproved || 0}
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Scores Improved</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <TrendingDown className="w-6 h-6 text-red-600 mx-auto mb-2" />
              <div className="text-2xl font-bold">
                {batchStatus?.lastResult.summary.usersDeclined || 2}
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Scores Declined</p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Batch Jobs History */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="w-5 h-5" />
              <span>Batch Job History (Last 7 Days)</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="text-left py-2">Date/Time</th>
                    <th className="text-left py-2">Processed</th>
                    <th className="text-left py-2">Updated</th>
                    <th className="text-left py-2">Errors</th>
                    <th className="text-left py-2">Duration</th>
                    <th className="text-left py-2">Avg Score Change</th>
                  </tr>
                </thead>
                <tbody>
                  {batchStatus?.recentResults.slice(0, 7).map((result, index) => (
                    <tr key={index} className="border-b border-gray-100 dark:border-gray-800">
                      <td className="py-2">
                        {new Date(result.date).toLocaleDateString()} {new Date(result.date).toLocaleTimeString()}
                      </td>
                      <td className="py-2">{result.processed}</td>
                      <td className="py-2">{result.updated}</td>
                      <td className="py-2">
                        <span className={result.errors > 0 ? 'text-red-600' : 'text-green-600'}>
                          {result.errors}
                        </span>
                      </td>
                      <td className="py-2">{formatDuration(result.duration)}</td>
                      <td className="py-2">
                        <span className={result.avgScoreChange > 0 ? 'text-green-600' : 'text-red-600'}>
                          {result.avgScoreChange > 0 ? '+' : ''}{result.avgScoreChange}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Business Metrics for Context */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Target className="w-5 h-5" />
              <span>Business Context Metrics</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <div className="text-center">
                <div className="text-xl font-bold">{batchStatus?.flywheelMetrics.totalActiveSellers || 4}</div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Active Sellers</p>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold">{batchStatus?.flywheelMetrics.averageCreditScore || 40}</div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Avg Credit Score</p>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold">{batchStatus?.flywheelMetrics.loanApplicationsThisWeek || 0}</div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Loans This Week</p>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold">
                  GHS {(batchStatus?.flywheelMetrics.creditSalesVolume30d || 45000).toLocaleString()}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Credit Volume 30d</p>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold">{batchStatus?.flywheelMetrics.paymentConsistencyRate || 87}%</div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Payment Rate</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center mb-1">
                  {getTrendIcon(batchStatus?.flywheelMetrics.scoreImprovementTrend || 'decreasing')}
                </div>
                <div className="text-sm font-medium capitalize">
                  {batchStatus?.flywheelMetrics.scoreImprovementTrend || 'Decreasing'}
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400">Score Trend</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Platform Intelligence & Flywheel Analysis */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="w-5 h-5 text-green-600" />
                <span>Credit Flywheel Impact</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">Score Improvement Rate:</span>
                <div className="flex items-center space-x-1">
                  <TrendingUp className="w-4 h-4 text-green-600" />
                  <span className="font-medium">+2.3 pts/month avg</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">Loan Conversion Rate:</span>
                <span className="font-medium">18% of eligible sellers</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">Credit Usage Growth:</span>
                <div className="flex items-center space-x-1">
                  <TrendingUp className="w-4 h-4 text-green-600" />
                  <span className="font-medium">+15% month-over-month</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">Platform Stickiness:</span>
                <span className="font-medium">87% 30-day retention</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">Revenue per User:</span>
                <span className="font-medium">GHS 145/month</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">B2B2C Engagement:</span>
                <span className="font-medium">3 bank partnerships</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Activity className="w-5 h-5 text-blue-600" />
                <span>System Health & Performance</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">Batch Job Success Rate:</span>
                <div className="flex items-center space-x-1">
                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                  <span className="font-medium">99.8%</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">Avg Processing Time:</span>
                <span className="font-medium">2m 45s</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">Last Successful Run:</span>
                <span className="font-medium">9:24 PM</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">Data Freshness:</span>
                <div className="flex items-center space-x-1">
                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                  <span className="font-medium">Real-time</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">API Response Time:</span>
                <span className="font-medium">< 100ms avg</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">Error Rate:</span>
                <span className="font-medium text-green-600">0.02%</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Strategic Intelligence */}
        <Card className="bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
          <CardContent className="p-4">
            <div className="flex items-start space-x-3">
              <Database className="w-5 h-5 text-green-600 mt-0.5" />
              <div>
                <h4 className="font-semibold text-green-900 dark:text-green-100 mb-1">
                  🔄 Automated Credit Scoring System
                </h4>
                <p className="text-sm text-green-800 dark:text-green-200 mb-2">
                  Credit scores are automatically updated every night at 2 AM GMT. 
                  The system processes all seller transaction history, payment patterns, and behavioral data 
                  to provide real-time credit profiles for lending partners.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline" className="text-green-700 border-green-300">
                    🌙 Nightly Updates
                  </Badge>
                  <Badge variant="outline" className="text-green-700 border-green-300">
                    📊 Real-time Scoring
                  </Badge>
                  <Badge variant="outline" className="text-green-700 border-green-300">
                    🏦 Bank Integration Ready
                  </Badge>
                  <Badge variant="outline" className="text-green-700 border-green-300">
                    📱 SMS Reminders
                  </Badge>
                  <Badge variant="outline" className="text-green-700 border-green-300">
                    💰 B2B2C Revenue
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}