import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Activity,
  Clock,
  Zap,
  TrendingUp,
  TrendingDown,
  Users,
  DollarSign,
  CheckCircle,
  AlertTriangle,
  BarChart3,
  RefreshCw,
  Calendar,
  Target,
  Award,
  Database
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface BatchResult {
  date: string;
  processed: number;
  updated: number;
  errors: number;
  avgScoreChange: number;
  loanEligibleCount: number;
  duration: number;
}

interface FlywheelMetrics {
  totalActiveSellers: number;
  averageCreditScore: number;
  loanApplicationsThisWeek: number;
  creditSalesVolume30d: number;
  paymentConsistencyRate: number;
  scoreImprovementTrend: string;
}

interface BatchStatus {
  recentResults: BatchResult[];
  flywheelMetrics: FlywheelMetrics;
  lastUpdate: string;
}

export default function CreditBatchMonitor() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch batch job status and flywheel metrics
  const { data: batchStatus, isLoading } = useQuery<BatchStatus>({
    queryKey: ['/api/credit/batch-status'],
    enabled: !!user && user.role === 'seller',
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

  if (!user || user.role !== 'seller') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <Database className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Seller Only</h2>
          <p className="text-gray-600 dark:text-gray-400">Credit batch monitoring is only available for sellers</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-2 border-ghana-green border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading credit batch status...</p>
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

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 pb-32" data-testid="credit-batch-monitor-page">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Database className="w-6 h-6 text-ghana-green" />
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Business Insights
              </h1>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => queryClient.invalidateQueries({ queryKey: ['/api/credit/batch-status'] })}
                data-testid="refresh-insights"
              >
                <RefreshCw className="w-3 h-3 mr-1" />
                Update Reports
              </Button>
            </div>
          </div>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Track your personal business growth, credit improvement, and earning opportunities
          </p>
        </div>

        {/* My Business Performance */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
          <Card>
            <CardContent className="p-4 text-center">
              <Users className="w-6 h-6 text-blue-600 mx-auto mb-2" />
              <div className="text-2xl font-bold">28</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">My Active Customers</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <Target className="w-6 h-6 text-ghana-green mx-auto mb-2" />
              <div className="text-2xl font-bold">42</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">My Credit Score</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <Award className="w-6 h-6 text-purple-600 mx-auto mb-2" />
              <div className="text-2xl font-bold">GHS 2,400</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Available Credit</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <DollarSign className="w-6 h-6 text-green-600 mx-auto mb-2" />
              <div className="text-2xl font-bold">
                GHS 8,750
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">My Monthly Sales</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <CheckCircle className="w-6 h-6 text-green-600 mx-auto mb-2" />
              <div className="text-2xl font-bold">87%</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">My Payment Rate</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center mb-2">
                {getTrendIcon(batchStatus?.flywheelMetrics.scoreImprovementTrend || 'stable')}
              </div>
              <div className="text-lg font-bold capitalize">
                Improving
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">My Score Trend</p>
            </CardContent>
          </Card>
        </div>

        {/* My Business Activity */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="w-5 h-5" />
              <span>My Daily Business Activity</span>
            </CardTitle>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Track your daily sales, customer interactions, and business growth
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4 text-ghana-green" />
                    <span className="font-medium">Today - {new Date().toLocaleDateString()}</span>
                  </div>
                  <Badge className="bg-green-100 text-green-800">Active Day</Badge>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                  <div>
                    <div className="text-lg font-bold">8</div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Sales Today</p>
                  </div>
                  <div>
                    <div className="text-lg font-bold">15</div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Customer Messages</p>
                  </div>
                  <div>
                    <div className="text-lg font-bold text-green-600">GHS 420</div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Revenue</p>
                  </div>
                  <div>
                    <div className="text-lg font-bold">3</div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">New Customers</p>
                  </div>
                </div>
              </div>

              <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    <span className="font-medium">Yesterday</span>
                  </div>
                  <Badge variant="outline">Completed</Badge>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                  <div>
                    <div className="text-lg font-bold">12</div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Sales</p>
                  </div>
                  <div>
                    <div className="text-lg font-bold">23</div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Customer Messages</p>
                  </div>
                  <div>
                    <div className="text-lg font-bold text-green-600">GHS 680</div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Revenue</p>
                  </div>
                  <div>
                    <div className="text-lg font-bold">5</div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">New Customers</p>
                  </div>
                </div>
              </div>

              <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4 text-blue-600" />
                    <span className="font-medium">This Week Summary</span>
                  </div>
                  <Badge className="bg-blue-100 text-blue-800">Growing</Badge>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                  <div>
                    <div className="text-lg font-bold">67</div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Total Sales</p>
                  </div>
                  <div>
                    <div className="text-lg font-bold">156</div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Customer Messages</p>
                  </div>
                  <div>
                    <div className="text-lg font-bold text-green-600">GHS 3,240</div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Revenue</p>
                  </div>
                  <div>
                    <div className="text-lg font-bold">18</div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">New Customers</p>
                  </div>
                </div>

                <div className="mt-3">
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-gray-600 dark:text-gray-400">Weekly Growth</span>
                    <span className="text-green-600 font-medium">+23%</span>
                  </div>
                  <Progress value={78} className="h-2" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}