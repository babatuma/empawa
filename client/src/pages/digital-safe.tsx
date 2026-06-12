import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  PiggyBank, 
  Target, 
  Plus, 
  Zap, 
  TrendingUp, 
  Calendar, 
  DollarSign, 
  Trophy,
  ArrowUp,
  Wallet,
  Smartphone,
  AlertTriangle,
  CheckCircle,
  Clock,
  Award,
  ArrowLeft,
  Star
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

// Format currency helper
const formatCurrency = (amount: number) => `GH₵${amount.toFixed(2)}`;

interface SavingsGoal {
  id: number;
  title: string;
  description: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  status: 'active' | 'completed' | 'paused';
  category: 'emergency' | 'business' | 'personal' | 'family' | 'inventory' | 'equipment';
  progress: number;
  daysRemaining: number;
  isOnTrack: boolean;
}

interface SaveTransaction {
  id: number;
  type: 'deposit' | 'withdrawal' | 'auto_save';
  amount: number;
  description: string;
  goalTitle: string;
  createdAt: string;
}

export default function DigitalSafe() {
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [newGoal, setNewGoal] = useState({
    title: '',
    targetAmount: 0,
    targetDate: '',
    category: 'business' as const
  });

  // Fetch savings data
  const { data: savingsData } = useQuery({
    queryKey: ['/api/money-hub'],
    queryFn: () => Promise.resolve({
      totalSavingsBalance: 165.75,
      activeGoals: 2,
      completedGoals: 1,
      autoSavingsEnabled: true,
      thisMonthSaved: 85.50,
      goals: [
        {
          id: 1,
          title: 'Emergency Fund',
          description: 'Safety net for unexpected expenses',
          targetAmount: 500.00,
          currentAmount: 165.75,
          targetDate: '2024-12-31',
          status: 'active' as const,
          category: 'emergency' as const,
          progress: 33.15,
          daysRemaining: 89,
          isOnTrack: true
        },
        {
          id: 2,
          title: 'Inventory Fund',
          description: 'Stock up for busy season',
          targetAmount: 300.00,
          currentAmount: 45.00,
          targetDate: '2024-10-15',
          status: 'active' as const,
          category: 'inventory' as const,
          progress: 15.00,
          daysRemaining: 45,
          isOnTrack: false
        }
      ],
      recentTransactions: [
        {
          id: 1,
          type: 'auto_save' as const,
          amount: 12.50,
          description: 'Auto-save from cash sale',
          goalTitle: 'Emergency Fund',
          createdAt: '2024-08-30T10:30:00Z'
        },
        {
          id: 2,
          type: 'auto_save' as const,
          amount: 8.75,
          description: 'Auto-save from cash sale',
          goalTitle: 'Emergency Fund',
          createdAt: '2024-08-29T14:15:00Z'
        }
      ]
    })
  });

  // Add new goal mutation
  const addGoalMutation = useMutation({
    mutationFn: async (goalData: any) => {
      return apiRequest('/api/savings/goals', 'POST', goalData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/money-hub'] });
      setShowAddGoal(false);
      setNewGoal({ title: '', targetAmount: 0, targetDate: '', category: 'business' });
      toast({
        title: "🎯 Goal Created!",
        description: "Your savings goal has been added to your Digital Safe.",
      });
    },
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'emergency': return '🛡️';
      case 'business': return '🏪';
      case 'inventory': return '📦';
      case 'equipment': return '🔧';
      case 'personal': return '🎯';
      case 'family': return '👨‍👩‍👧‍👦';
      default: return '💰';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'emergency': return 'bg-red-100 text-red-800 border-red-200';
      case 'business': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'inventory': return 'bg-green-100 text-green-800 border-green-200';
      case 'equipment': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'personal': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'family': return 'bg-pink-100 text-pink-800 border-pink-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="max-w-md mx-auto space-y-6">
        
        {/* Header - Like CashApp's Savings Balance */}
        <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <Link href="/seller">
                <Button variant="ghost" size="sm" className="text-white hover:bg-white/20">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div className="text-center">
                <h1 className="text-xl font-bold">Digital Safe</h1>
                <p className="text-green-100 text-sm">Your money, growing safely</p>
              </div>
              <div className="w-8"></div>
            </div>
            
            {/* Total Balance - Like CashApp's Main Balance */}
            <div className="text-center">
              <p className="text-green-200 text-sm mb-1">Total Saved</p>
              <div className="text-4xl font-bold mb-2">
                {formatCurrency(savingsData?.totalSavingsBalance || 0)}
              </div>
              <div className="flex items-center justify-center space-x-4 text-sm">
                <div className="flex items-center space-x-1">
                  <ArrowUp className="w-4 h-4" />
                  <span>{formatCurrency(savingsData?.thisMonthSaved || 0)} this month</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats - Like CashApp's Overview */}
        <div className="grid grid-cols-3 gap-3">
          <Card className="bg-white dark:bg-gray-800">
            <CardContent className="p-4 text-center">
              <Target className="w-6 h-6 mx-auto mb-2 text-blue-600" />
              <p className="text-lg font-bold">{savingsData?.activeGoals || 0}</p>
              <p className="text-xs text-muted-foreground">Active Goals</p>
            </CardContent>
          </Card>
          
          <Card className="bg-white dark:bg-gray-800">
            <CardContent className="p-4 text-center">
              <Trophy className="w-6 h-6 mx-auto mb-2 text-green-600" />
              <p className="text-lg font-bold">{savingsData?.completedGoals || 0}</p>
              <p className="text-xs text-muted-foreground">Completed</p>
            </CardContent>
          </Card>
          
          <Card className="bg-white dark:bg-gray-800">
            <CardContent className="p-4 text-center">
              <Zap className="w-6 h-6 mx-auto mb-2 text-orange-600" />
              <p className="text-lg font-bold">15%</p>
              <p className="text-xs text-muted-foreground">Auto-Save</p>
            </CardContent>
          </Card>
        </div>

        {/* Savings Goals - Like CashApp's Investment Goals */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center">
                <Target className="w-5 h-5 mr-2" />
                Savings Goals
              </CardTitle>
              <Dialog open={showAddGoal} onOpenChange={setShowAddGoal}>
                <DialogTrigger asChild>
                  <Button size="sm" variant="outline">
                    <Plus className="w-4 h-4 mr-1" />
                    Add Goal
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create New Savings Goal</DialogTitle>
                    <DialogDescription>
                      Set a target to save towards and track your progress
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="goal-title">Goal Name</Label>
                      <Input
                        id="goal-title"
                        placeholder="e.g., New Equipment, Emergency Fund"
                        value={newGoal.title}
                        onChange={(e) => setNewGoal(prev => ({ ...prev, title: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="goal-amount">Target Amount (GH₵)</Label>
                      <Input
                        id="goal-amount"
                        type="number"
                        placeholder="500"
                        value={newGoal.targetAmount || ''}
                        onChange={(e) => setNewGoal(prev => ({ ...prev, targetAmount: parseFloat(e.target.value) || 0 }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="goal-date">Target Date</Label>
                      <Input
                        id="goal-date"
                        type="date"
                        value={newGoal.targetDate}
                        onChange={(e) => setNewGoal(prev => ({ ...prev, targetDate: e.target.value }))}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setShowAddGoal(false)}>
                      Cancel
                    </Button>
                    <Button 
                      onClick={() => addGoalMutation.mutate(newGoal)}
                      disabled={!newGoal.title || !newGoal.targetAmount || addGoalMutation.isPending}
                    >
                      Create Goal
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {savingsData?.goals?.map((goal: SavingsGoal) => (
              <Card key={goal.id} className="bg-gray-50 dark:bg-gray-800 border">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="text-2xl">{getCategoryIcon(goal.category)}</div>
                      <div>
                        <h3 className="font-semibold">{goal.title}</h3>
                        <p className="text-xs text-muted-foreground">{goal.description}</p>
                      </div>
                    </div>
                    <Badge className={getCategoryColor(goal.category)}>
                      {goal.category}
                    </Badge>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>{formatCurrency(goal.currentAmount)} saved</span>
                      <span>{formatCurrency(goal.targetAmount)} goal</span>
                    </div>
                    <Progress value={goal.progress} className="h-2" />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>{goal.progress.toFixed(1)}% complete</span>
                      <span>{goal.daysRemaining} days left</span>
                    </div>
                  </div>
                  
                  {!goal.isOnTrack && (
                    <div className="mt-3 flex items-center space-x-1 text-orange-600">
                      <AlertTriangle className="w-4 h-4" />
                      <span className="text-xs">Behind target - need {formatCurrency((goal.targetAmount - goal.currentAmount) / goal.daysRemaining)} daily</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
            
            {(!savingsData?.goals || savingsData.goals.length === 0) && (
              <div className="text-center py-8 text-muted-foreground">
                <Target className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p className="text-sm">No savings goals yet</p>
                <p className="text-xs">Create your first goal to start saving!</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Auto-Save Status */}
        <Card className="bg-gradient-to-r from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 border-orange-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Zap className="w-8 h-8 text-orange-600" />
                <div>
                  <p className="font-semibold text-orange-800 dark:text-orange-200">Auto-Save Active</p>
                  <p className="text-sm text-orange-700 dark:text-orange-300">
                    15% of cash sales saved automatically
                  </p>
                </div>
              </div>
              <CheckCircle className="w-6 h-6 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity - Like CashApp's Transaction History */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center">
              <Clock className="w-5 h-5 mr-2" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {savingsData?.recentTransactions?.map((transaction: SaveTransaction) => (
              <div key={transaction.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                    {transaction.type === 'auto_save' ? <Zap className="w-5 h-5" /> : <ArrowUp className="w-5 h-5" />}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{transaction.description}</p>
                    <p className="text-xs text-muted-foreground">
                      {transaction.goalTitle} • {new Date(transaction.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-green-600">+{formatCurrency(transaction.amount)}</p>
                  <Badge variant="secondary" className="text-xs">
                    {transaction.type === 'auto_save' ? 'Auto' : 'Manual'}
                  </Badge>
                </div>
              </div>
            ))}
            
            {(!savingsData?.recentTransactions || savingsData.recentTransactions.length === 0) && (
              <div className="text-center py-8 text-muted-foreground">
                <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p className="text-sm">No transactions yet</p>
                <p className="text-xs">Your auto-saves will appear here!</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Withdrawal Notice */}
        <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <Smartphone className="w-8 h-8 text-blue-600" />
              <div>
                <p className="font-semibold text-blue-800 dark:text-blue-200">
                  Withdrawals Coming Soon
                </p>
                <p className="text-sm text-blue-700 dark:text-blue-300">
                  Mobile Money integration will enable withdrawals. Keep saving for now!
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bottom Spacing */}
        <div className="h-20"></div>
      </div>
    </div>
  );
}