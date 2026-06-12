import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { 
  ArrowLeft, 
  Wallet, 
  PlusCircle, 
  TrendingUp,
  Target,
  ArrowUpRight,
  ArrowDownLeft,
  Eye,
  EyeOff
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/use-auth";

const formatCurrency = (amount: number) => `GH₵${amount.toFixed(2)}`;

export default function MoneySimple() {
  const { user } = useAuth();
  const [balanceVisible, setBalanceVisible] = useState(true);
  
  // Demo money data
  const moneyData = {
    balance: 485.75,
    thisMonth: {
      saved: 67.50,
      spent: 234.25
    },
    savingsGoal: {
      target: 500.00,
      current: 335.00,
      progress: 67
    },
    recentActivity: [
      {
        id: 1,
        type: 'save',
        amount: 15.75,
        description: 'Price check savings',
        time: '2 hours ago'
      },
      {
        id: 2,
        type: 'spend',
        amount: 12.50,
        description: 'Gari purchase',
        time: '1 day ago'
      },
      {
        id: 3,
        type: 'save',
        amount: 8.25,
        description: 'Alert savings',
        time: '2 days ago'
      }
    ]
  };

  const quickActions = [
    {
      icon: PlusCircle,
      label: 'Add Money',
      color: 'bg-green-500',
      href: '/money/add'
    },
    {
      icon: Target,
      label: 'Set Goal',
      color: 'bg-blue-500',
      href: '/money/goals'
    },
    {
      icon: TrendingUp,
      label: 'Analytics',
      color: 'bg-purple-500',
      href: '/money/analytics'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 pb-24">
      <div className="max-w-md mx-auto">
        
        {/* Header - Like Cash App */}
        <div className="bg-white dark:bg-gray-900 p-4">
          <div className="flex items-center justify-between mb-6">
            <Link href="/me">
              <Button variant="ghost" size="sm" className="p-2">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <h1 className="text-xl font-bold">Money</h1>
            <Button 
              variant="ghost" 
              size="sm" 
              className="p-2"
              onClick={() => setBalanceVisible(!balanceVisible)}
            >
              {balanceVisible ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </Button>
          </div>

          {/* Balance Card - Clean like Cash App */}
          <Card className="border-0 bg-gradient-to-r from-green-500 to-green-600 text-white mb-6">
            <CardContent className="p-6 text-center">
              <div className="flex items-center justify-center space-x-2 mb-2">
                <Wallet className="w-5 h-5" />
                <span className="text-sm opacity-90">Total Balance</span>
              </div>
              <div className="text-3xl font-bold">
                {balanceVisible ? formatCurrency(moneyData.balance) : '••••••'}
              </div>
              <div className="text-sm opacity-90 mt-1">
                +{formatCurrency(moneyData.thisMonth.saved)} this month
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions - Simple row */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            {quickActions.map((action, index) => (
              <Link key={index} href={action.href}>
                <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-4 text-center">
                    <div className={`w-12 h-12 ${action.color} rounded-full flex items-center justify-center mx-auto mb-2`}>
                      <action.icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-sm font-medium">{action.label}</div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>

        {/* Savings Goal - Clean progress */}
        <div className="p-4">
          <Card className="mb-4">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold">Savings Goal</h3>
                <span className="text-sm text-muted-foreground">
                  {moneyData.savingsGoal.progress}%
                </span>
              </div>
              <Progress value={moneyData.savingsGoal.progress} className="mb-3" />
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  {formatCurrency(moneyData.savingsGoal.current)}
                </span>
                <span className="font-medium">
                  {formatCurrency(moneyData.savingsGoal.target)}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity - Simple list */}
          <Card>
            <CardContent className="p-4">
              <h3 className="font-semibold mb-4">Recent Activity</h3>
              <div className="space-y-3">
                {moneyData.recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        activity.type === 'save' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                      }`}>
                        {activity.type === 'save' ? (
                          <ArrowDownLeft className="w-4 h-4" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4" />
                        )}
                      </div>
                      <div>
                        <div className="font-medium text-sm">{activity.description}</div>
                        <div className="text-xs text-muted-foreground">{activity.time}</div>
                      </div>
                    </div>
                    <div className={`font-medium ${
                      activity.type === 'save' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {activity.type === 'save' ? '+' : '-'}{formatCurrency(activity.amount)}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}