import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { 
  ArrowLeft, 
  Wallet, 
  PlusCircle, 
  CreditCard, 
  TrendingUp,
  DollarSign,
  Zap,
  Target,
  Clock,
  ArrowUpRight,
  ArrowDownLeft,
  PiggyBank,
  ShoppingBag,
  CheckCircle,
  AlertCircle,
  Star,
  Eye,
  Settings
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

// Format currency helper
const formatCurrency = (amount: number) => `GH₵${amount.toFixed(2)}`;

interface MoneyHubData {
  digitalSafeBalance: number;
  savingsGoals: Array<{
    id: number;
    title: string;
    progress: number;
    targetAmount: number;
    currentAmount: number;
  }>;
  recentTransactions: Array<{
    id: number;
    type: 'auto_save' | 'deposit' | 'withdrawal';
    amount: number;
    description: string;
    createdAt: string;
  }>;
  ledgerSummary: {
    totalSales: number;
    creditSales: number;
    outstandingAmount: number;
    paidThisWeek: number;
  };
  buyerBudget?: {
    monthlyBudget: number;
    spentThisMonth: number;
    savingsTarget: number;
    progressToTarget: number;
  };
  quickActions: Array<{
    id: string;
    title: string;
    description: string;
    icon: string;
    route: string;
    color: string;
  }>;
  buyerSavings?: {
    monthlyTotal: number;
    yearToDateTotal: number;
    avgSavingsPerCheck: number;
    priceChecksCount: number;
    bestSavingProduct: string;
    bestSavingAmount: number;
  };
}

export default function MoneyHub() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'year'>('month');

  // Fetch money hub data
  const { data: moneyData, isLoading } = useQuery({
    queryKey: ['/api/money-hub'],
    queryFn: () => Promise.resolve({
      digitalSafeBalance: 485.75,
      ledgerSummary: {
        totalSales: 2450.00,
        creditSales: 890.50,
        outstandingAmount: 485.30,
        paidThisWeek: 125.00
      },
      savingsGoals: [
        {
          id: 1,
          title: 'Emergency Fund',
          progress: 67,
          targetAmount: 500.00,
          currentAmount: 335.00
        },
        {
          id: 2,
          title: 'Inventory Expansion',
          progress: 23,
          targetAmount: 1000.00,
          currentAmount: 230.00
        }
      ],
      recentTransactions: [
        {
          id: 1,
          type: 'auto_save' as const,
          amount: 15.75,
          description: 'Auto-save from rice sale',
          createdAt: '2024-08-30T14:30:00Z'
        },
        {
          id: 2,
          type: 'auto_save' as const,
          amount: 12.50,
          description: 'Auto-save from tomato sale',
          createdAt: '2024-08-30T10:15:00Z'
        },
        {
          id: 3,
          type: 'deposit' as const,
          amount: 50.00,
          description: 'Manual save to Emergency Fund',
          createdAt: '2024-08-29T16:45:00Z'
        }
      ],
      quickActions: [
        {
          id: 'record-sale',
          title: 'Record Sale',
          description: 'Log new transaction',
          icon: 'plus',
          route: '/seller/record-sale',
          color: 'green'
        },
        {
          id: 'check-receivables',
          title: 'Who Owes Me',
          description: 'Manage credit sales',
          icon: 'users',
          route: '/seller/receivables',
          color: 'blue'
        },
        {
          id: 'add-goal',
          title: 'New Goal',
          description: 'Set savings target',
          icon: 'target',
          route: '/money?action=add-goal',
          color: 'purple'
        }
      ]
    })
  });

  // Auto-save toggle mutation
  const toggleAutoSaveMutation = useMutation({
    mutationFn: async (enabled: boolean) => {
      return apiRequest('/api/settings/auto-save', 'POST', { enabled });
    },
    onSuccess: (_, enabled) => {
      queryClient.invalidateQueries({ queryKey: ['/api/money-hub'] });
      toast({
        title: enabled ? "🎯 Auto-Save Enabled!" : "⏸️ Auto-Save Paused",
        description: enabled 
          ? "15% of cash sales will be automatically saved"
          : "Auto-save is now disabled",
      });
    },
  });

  const getPeriodData = (period: string) => {
    const base = moneyData?.ledgerSummary;
    if (!base) return { sales: 0, saved: 0, growth: 0 };
    
    switch (period) {
      case 'week':
        return { 
          sales: base.totalSales * 0.25, 
          saved: moneyData.digitalSafeBalance * 0.15,
          growth: 12.5 
        };
      case 'year':
        return { 
          sales: base.totalSales * 12, 
          saved: moneyData.digitalSafeBalance * 5.2,
          growth: 45.8 
        };
      default: // month
        return { 
          sales: base.totalSales, 
          saved: moneyData.digitalSafeBalance,
          growth: 23.4 
        };
    }
  };

  const periodData = getPeriodData(selectedPeriod);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 p-4">
        <div className="max-w-md mx-auto space-y-6">
          <Card className="h-32" />
          <Card className="h-48" />
          <Card className="h-64" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="max-w-md mx-auto space-y-6">
        
        {/* Header - Like CashApp's Money Tab */}
        <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <Link href="/seller">
                <Button variant="ghost" size="sm" className="text-white hover:bg-white/20">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div className="text-center">
                <h1 className="text-xl font-bold">Money Hub</h1>
                <p className="text-green-100 text-sm">Your financial command center</p>
              </div>
              <Button variant="ghost" size="sm" className="text-white hover:bg-white/20">
                <Settings className="w-5 h-5" />
              </Button>
            </div>
            
            {/* Total Digital Safe Balance - Like CashApp's Main Balance */}
            <div className="text-center">
              <p className="text-green-200 text-sm mb-1">Total in Digital Safe</p>
              <div className="text-4xl font-bold mb-2">
                {formatCurrency(moneyData?.digitalSafeBalance || 0)}
              </div>
              <div className="flex items-center justify-center space-x-4 text-sm">
                <div className="flex items-center space-x-1">
                  <TrendingUp className="w-4 h-4" />
                  <span>+{periodData.growth}% this {selectedPeriod}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Period Selector - Like CashApp's Time Range */}
        <Card>
          <CardContent className="p-4">
            <div className="flex space-x-2">
              {(['week', 'month', 'year'] as const).map((period) => (
                <Button
                  key={period}
                  variant={selectedPeriod === period ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedPeriod(period)}
                  className="flex-1 capitalize"
                >
                  {period}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Key Metrics Grid - Like CashApp's Overview */}
        <div className="grid grid-cols-2 gap-4">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-blue-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-blue-700 dark:text-blue-300 font-medium">SALES THIS {selectedPeriod.toUpperCase()}</p>
                  <p className="text-2xl font-bold text-blue-800 dark:text-blue-200">
                    {formatCurrency(periodData.sales)}
                  </p>
                </div>
                <ShoppingBag className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-green-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-green-700 dark:text-green-300 font-medium">AUTO-SAVED</p>
                  <p className="text-2xl font-bold text-green-800 dark:text-green-200">
                    {formatCurrency(periodData.saved * 0.15)}
                  </p>
                </div>
                <Zap className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 border-orange-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-orange-700 dark:text-orange-300 font-medium">OUTSTANDING</p>
                  <p className="text-2xl font-bold text-orange-800 dark:text-orange-200">
                    {formatCurrency(moneyData?.ledgerSummary.outstandingAmount || 0)}
                  </p>
                </div>
                <Clock className="w-8 h-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 border-purple-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-purple-700 dark:text-purple-300 font-medium">COLLECTED</p>
                  <p className="text-2xl font-bold text-purple-800 dark:text-purple-200">
                    {formatCurrency(moneyData?.ledgerSummary.paidThisWeek || 0)}
                  </p>
                </div>
                <CheckCircle className="w-8 h-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Savings Goals Progress - Like CashApp's Investment Goals */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center justify-between">
              <div className="flex items-center">
                <Target className="w-5 h-5 mr-2" />
                <span>Savings Goals</span>
              </div>
              <Link href="/money?section=goals">
                <Button variant="ghost" size="sm" className="text-blue-600">
                  View All
                </Button>
              </Link>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {moneyData?.savingsGoals?.slice(0, 2).map((goal) => (
              <div key={goal.id} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="font-semibold">{goal.title}</h3>
                  <Badge variant="secondary">{goal.progress}%</Badge>
                </div>
                <div className="space-y-2">
                  <Progress value={goal.progress} className="h-2" />
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>{formatCurrency(goal.currentAmount)}</span>
                    <span>{formatCurrency(goal.targetAmount)}</span>
                  </div>
                </div>
              </div>
            ))}
            
            {(!moneyData?.savingsGoals || moneyData.savingsGoals.length === 0) && (
              <div className="text-center py-6 text-muted-foreground">
                <Target className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p className="text-sm">No savings goals yet</p>
                <p className="text-xs mb-3">Set your first goal to start saving!</p>
                <Link href="/money?section=goals">
                  <Button size="sm" variant="outline">
                    <PlusCircle className="w-4 h-4 mr-1" />
                    Create Goal
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions - Like CashApp's Action Buttons */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center">
              <Zap className="w-5 h-5 mr-2" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {moneyData?.quickActions?.map((action) => (
              <Link key={action.id} href={action.route}>
                <Button 
                  variant="outline" 
                  className="w-full h-16 justify-start border-2 hover:border-blue-400"
                >
                  <div className="flex items-center space-x-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      action.color === 'green' ? 'bg-green-100 text-green-600' :
                      action.color === 'blue' ? 'bg-blue-100 text-blue-600' :
                      'bg-purple-100 text-purple-600'
                    }`}>
                      {action.icon === 'plus' && <PlusCircle className="w-6 h-6" />}
                      {action.icon === 'users' && <CreditCard className="w-6 h-6" />}
                      {action.icon === 'target' && <Target className="w-6 h-6" />}
                    </div>
                    <div className="text-left">
                      <p className="font-semibold">{action.title}</p>
                      <p className="text-sm text-muted-foreground">{action.description}</p>
                    </div>
                  </div>
                </Button>
              </Link>
            ))}
          </CardContent>
        </Card>

        {/* Recent Activity - Like CashApp's Transaction History */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center justify-between">
              <div className="flex items-center">
                <Clock className="w-5 h-5 mr-2" />
                <span>Recent Activity</span>
              </div>
              <Link href="/money?section=transactions">
                <Button variant="ghost" size="sm" className="text-blue-600">
                  View All
                </Button>
              </Link>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {moneyData?.recentTransactions?.slice(0, 4).map((transaction) => (
              <div key={transaction.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    transaction.type === 'auto_save' ? 'bg-green-100 text-green-600' :
                    transaction.type === 'deposit' ? 'bg-blue-100 text-blue-600' :
                    'bg-orange-100 text-orange-600'
                  }`}>
                    {transaction.type === 'auto_save' && <Zap className="w-5 h-5" />}
                    {transaction.type === 'deposit' && <ArrowUpRight className="w-5 h-5" />}
                    {transaction.type === 'withdrawal' && <ArrowDownLeft className="w-5 h-5" />}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{transaction.description}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(transaction.createdAt).toLocaleDateString()} at {new Date(transaction.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-semibold ${
                    transaction.type === 'withdrawal' ? 'text-red-600' : 'text-green-600'
                  }`}>
                    {transaction.type === 'withdrawal' ? '-' : '+'}
                    {formatCurrency(transaction.amount)}
                  </p>
                  <Badge variant="secondary" className="text-xs">
                    {transaction.type === 'auto_save' ? 'Auto' : 'Manual'}
                  </Badge>
                </div>
              </div>
            ))}
            
            {(!moneyData?.recentTransactions || moneyData.recentTransactions.length === 0) && (
              <div className="text-center py-8 text-muted-foreground">
                <Wallet className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p className="text-sm">No transactions yet</p>
                <p className="text-xs">Your activity will appear here!</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Auto-Save Status */}
        <Card className="bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-green-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Zap className="w-8 h-8 text-green-600" />
                <div>
                  <p className="font-semibold text-green-800 dark:text-green-200">Auto-Save Active</p>
                  <p className="text-sm text-green-700 dark:text-green-300">
                    15% of cash sales saved automatically
                  </p>
                </div>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => toggleAutoSaveMutation.mutate(false)}
                className="border-green-400 text-green-700 hover:bg-green-100"
                disabled={toggleAutoSaveMutation.isPending}
              >
                {toggleAutoSaveMutation.isPending ? 'Updating...' : 'Pause'}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Bottom Spacing */}
        <div className="h-20"></div>
      </div>
    </div>
  );
}