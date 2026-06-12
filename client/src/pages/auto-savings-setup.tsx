import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  Zap, 
  Plus, 
  TrendingUp, 
  Calendar, 
  DollarSign, 
  Settings,
  Target,
  Clock,
  CheckCircle,
  AlertTriangle,
  Percent,
  ShoppingCart,
  Repeat,
  PiggyBank
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Navigation } from "@/components/navigation";
import { formatCurrency } from "@/lib/auth-utils";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface AutoSavingsRule {
  id: number;
  ruleName: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'per_sale';
  amount?: number;
  percentage?: number;
  goalTitle: string;
  goalId: number;
  isActive: boolean;
  totalSaved: number;
  triggerCondition: string;
  createdAt: string;
}

interface SavingsGoal {
  id: number;
  title: string;
  targetAmount: number;
  currentAmount: number;
  category: string;
}

export default function AutoSavingsSetup() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const [showNewRuleDialog, setShowNewRuleDialog] = useState(false);
  const [newRule, setNewRule] = useState({
    ruleName: "",
    frequency: "per_sale" as const,
    amount: "",
    percentage: "",
    goalId: "",
    triggerCondition: "every_sale",
    ruleType: "percentage" as const
  });

  // Fetch digital safe data for goals
  const { data: digitalSafe } = useQuery({
    queryKey: ['/api/digital-safe'],
    refetchOnWindowFocus: false,
  });

  // Fetch existing auto-savings rules
  const { data: existingRules, isLoading } = useQuery<AutoSavingsRule[]>({
    queryKey: ['/api/auto-savings-rules'],
    refetchOnWindowFocus: false,
  });

  // Create rule mutation
  const createRuleMutation = useMutation({
    mutationFn: async (ruleData: any) => {
      return apiRequest('/api/auto-savings-rules', {
        method: 'POST',
        body: ruleData,
      });
    },
    onSuccess: () => {
      setShowNewRuleDialog(false);
      setNewRule({
        ruleName: "",
        frequency: "per_sale",
        amount: "",
        percentage: "",
        goalId: "",
        triggerCondition: "every_sale",
        ruleType: "percentage"
      });
      queryClient.invalidateQueries({ queryKey: ['/api/auto-savings-rules'] });
      queryClient.invalidateQueries({ queryKey: ['/api/digital-safe'] });
      toast({
        title: "Auto-Savings Rule Created!",
        description: "Your new savings rule is now active.",
      });
    },
  });

  const handleCreateRule = () => {
    if (!newRule.ruleName || !newRule.goalId) return;
    
    const selectedGoal = digitalSafe?.goals?.find(g => g.id === parseInt(newRule.goalId));
    
    const ruleData = {
      ...newRule,
      goalId: parseInt(newRule.goalId),
      amount: newRule.ruleType === 'fixed' && newRule.amount ? parseFloat(newRule.amount) : null,
      percentage: newRule.ruleType === 'percentage' && newRule.percentage ? parseFloat(newRule.percentage) : null,
      goalTitle: selectedGoal?.title || 'Unknown Goal'
    };
    
    createRuleMutation.mutate(ruleData);
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-semibold mb-2">Please Login</h2>
            <p className="text-muted-foreground">Login to set up auto-savings rules.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const frequencyLabels = {
    daily: "Every Day",
    weekly: "Weekly",
    monthly: "Monthly",
    per_sale: "On Every Sale"
  };

  const triggerConditions = {
    every_sale: "Every sale transaction",
    weekly_sales: "Weekly sales target met",
    daily_profit: "Daily profit above GHS 50",
    monthly_revenue: "Monthly revenue milestone"
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="container mx-auto px-4 py-6 pb-24 space-y-6 max-w-4xl">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold flex items-center justify-center space-x-2">
            <Zap className="w-8 h-8 text-yellow-500" />
            <span>Auto-Savings Setup</span>
          </h1>
          <p className="text-muted-foreground">
            Set up rules to automatically save money towards your goals
          </p>
        </div>

        {/* Current Rules */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold flex items-center space-x-2">
              <Settings className="w-6 h-6 text-blue-600" />
              <span>Your Auto-Savings Rules</span>
            </h2>
            
            <Dialog open={showNewRuleDialog} onOpenChange={setShowNewRuleDialog}>
              <DialogTrigger asChild>
                <Button data-testid="create-rule-button">
                  <Plus className="w-4 h-4 mr-2" />
                  New Rule
                </Button>
              </DialogTrigger>
            </Dialog>
          </div>

          {isLoading ? (
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-lg">Loading your savings rules...</div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {digitalSafe?.autoSavingsRules?.map((rule) => (
                <Card key={rule.id} className="border-l-4 border-l-yellow-500">
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      <div className="flex items-start justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center space-x-3">
                            <h3 className="text-lg font-semibold">{rule.ruleName}</h3>
                            <Badge variant={rule.isActive ? "default" : "secondary"}>
                              {rule.isActive ? "Active" : "Paused"}
                            </Badge>
                          </div>
                          <div className="space-y-1 text-sm text-gray-600">
                            <p className="flex items-center space-x-2">
                              <Repeat className="w-4 h-4" />
                              <span>{frequencyLabels[rule.frequency]}</span>
                            </p>
                            <p className="flex items-center space-x-2">
                              <Percent className="w-4 h-4" />
                              <span>Save {rule.percentage}% from each sale</span>
                            </p>
                            <p className="flex items-center space-x-2">
                              <Target className="w-4 h-4" />
                              <span>Goal: {rule.goalTitle}</span>
                            </p>
                          </div>
                        </div>
                        <div className="text-right space-y-1">
                          <p className="text-2xl font-bold text-green-600">
                            {formatCurrency(rule.totalSaved)}
                          </p>
                          <p className="text-sm text-gray-600">Total Saved</p>
                          <Switch 
                            checked={rule.isActive}
                            data-testid={`toggle-rule-${rule.id}`}
                          />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )) || (
                <Card>
                  <CardContent className="p-8 text-center space-y-4">
                    <Zap className="w-12 h-12 text-gray-400 mx-auto" />
                    <div>
                      <h3 className="text-lg font-semibold mb-2">No Auto-Savings Rules Yet</h3>
                      <p className="text-gray-600 mb-4">
                        Create your first rule to start automatically saving towards your goals.
                      </p>
                      <Button 
                        onClick={() => setShowNewRuleDialog(true)}
                        data-testid="create-first-rule"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Create Your First Rule
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </div>

        {/* Rule Suggestions */}
        <Card className="border-blue-200 bg-blue-50 dark:bg-blue-950/20">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-blue-600" />
              <span>Smart Savings Suggestions</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3">
              <div className="p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200">
                <h4 className="font-medium">Emergency Fund Builder</h4>
                <p className="text-sm text-gray-600">Save 10% from every sale towards emergency fund</p>
                <Button size="sm" variant="outline" className="mt-2" data-testid="use-suggestion-emergency">
                  Use This Rule
                </Button>
              </div>
              
              <div className="p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200">
                <h4 className="font-medium">Business Growth Fund</h4>
                <p className="text-sm text-gray-600">Save GHS 20 every week for business expansion</p>
                <Button size="sm" variant="outline" className="mt-2" data-testid="use-suggestion-business">
                  Use This Rule
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Create Rule Dialog */}
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create Auto-Savings Rule</DialogTitle>
            <DialogDescription>
              Set up a rule to automatically save money towards your financial goals.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6">
            <div>
              <Label htmlFor="rule-name">Rule Name</Label>
              <Input
                id="rule-name"
                placeholder="e.g. Emergency Fund Auto-Save"
                value={newRule.ruleName}
                onChange={(e) => setNewRule({ ...newRule, ruleName: e.target.value })}
                data-testid="rule-name-input"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="rule-type">Savings Type</Label>
                <Select 
                  value={newRule.ruleType} 
                  onValueChange={(value: any) => setNewRule({ ...newRule, ruleType: value })}
                >
                  <SelectTrigger data-testid="rule-type-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percentage">Percentage of Sales</SelectItem>
                    <SelectItem value="fixed">Fixed Amount</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="frequency">Frequency</Label>
                <Select 
                  value={newRule.frequency} 
                  onValueChange={(value: any) => setNewRule({ ...newRule, frequency: value })}
                >
                  <SelectTrigger data-testid="frequency-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="per_sale">On Every Sale</SelectItem>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              {newRule.ruleType === 'percentage' ? (
                <div>
                  <Label htmlFor="percentage">Percentage (%)</Label>
                  <Input
                    id="percentage"
                    type="number"
                    placeholder="5"
                    min="1"
                    max="50"
                    value={newRule.percentage}
                    onChange={(e) => setNewRule({ ...newRule, percentage: e.target.value })}
                    data-testid="percentage-input"
                  />
                </div>
              ) : (
                <div>
                  <Label htmlFor="amount">Amount (GHS)</Label>
                  <Input
                    id="amount"
                    type="number"
                    placeholder="20"
                    min="1"
                    value={newRule.amount}
                    onChange={(e) => setNewRule({ ...newRule, amount: e.target.value })}
                    data-testid="amount-input"
                  />
                </div>
              )}
              
              <div>
                <Label htmlFor="goal">Target Goal</Label>
                <Select 
                  value={newRule.goalId} 
                  onValueChange={(value) => setNewRule({ ...newRule, goalId: value })}
                >
                  <SelectTrigger data-testid="goal-select">
                    <SelectValue placeholder="Select a goal" />
                  </SelectTrigger>
                  <SelectContent>
                    {digitalSafe?.goals?.map((goal) => (
                      <SelectItem key={goal.id} value={goal.id.toString()}>
                        {goal.title} ({formatCurrency(goal.targetAmount)})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div>
              <Label htmlFor="trigger">Trigger Condition</Label>
              <Select 
                value={newRule.triggerCondition} 
                onValueChange={(value) => setNewRule({ ...newRule, triggerCondition: value })}
              >
                <SelectTrigger data-testid="trigger-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(triggerConditions).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="p-4 bg-yellow-50 dark:bg-yellow-950 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <AlertTriangle className="w-5 h-5 text-yellow-600" />
                <span className="font-medium">Rule Preview</span>
              </div>
              <p className="text-sm text-gray-600">
                {newRule.ruleType === 'percentage' && newRule.percentage
                  ? `Save ${newRule.percentage}% from every sale towards your goal`
                  : newRule.ruleType === 'fixed' && newRule.amount
                  ? `Save GHS ${newRule.amount} ${frequencyLabels[newRule.frequency].toLowerCase()}`
                  : 'Configure your rule to see preview'}
              </p>
            </div>
          </div>
          
          <DialogFooter>
            <Button 
              onClick={handleCreateRule}
              disabled={createRuleMutation.isPending || !newRule.ruleName || !newRule.goalId}
              data-testid="create-rule-submit"
            >
              {createRuleMutation.isPending ? "Creating..." : "Create Rule"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </div>
    </div>
  );
}