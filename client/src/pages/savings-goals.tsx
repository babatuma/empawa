import { useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, Target, Plus, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

const formatCurrency = (amount: number) => `GH₵${amount.toFixed(2)}`;

interface SavingsGoal {
  id: string;
  name: string;
  target: number;
  current: number;
  deadline: string;
  icon: string;
}

export default function SavingsGoals() {
  const [goals] = useState<SavingsGoal[]>([
    {
      id: '1',
      name: 'Emergency Fund',
      target: 1000,
      current: 450,
      deadline: '2025-12-31',
      icon: '🛡️'
    },
    {
      id: '2',
      name: 'New Phone',
      target: 800,
      current: 320,
      deadline: '2025-06-30',
      icon: '📱'
    },
    {
      id: '3',
      name: 'Business Capital',
      target: 2000,
      current: 680,
      deadline: '2025-09-30',
      icon: '💼'
    }
  ]);

  const totalSaved = goals.reduce((sum, goal) => sum + goal.current, 0);
  const totalTarget = goals.reduce((sum, goal) => sum + goal.target, 0);
  const overallProgress = (totalSaved / totalTarget) * 100;

  const getProgress = (current: number, target: number) => (current / target) * 100;

  const formatDeadline = (deadline: string) => {
    const date = new Date(deadline);
    const now = new Date();
    const diffTime = date.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'Overdue';
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    if (diffDays < 30) return `${diffDays} days left`;
    
    const months = Math.floor(diffDays / 30);
    return `${months} month${months > 1 ? 's' : ''} left`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 pb-24">
      <div className="max-w-md mx-auto">
        
        {/* Header */}
        <div className="bg-white dark:bg-gray-900 border-b p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Link href="/money">
                <Button variant="ghost" size="sm" className="p-2">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-xl font-bold">Savings Goals</h1>
                <p className="text-sm text-muted-foreground">{goals.length} active goals</p>
              </div>
            </div>
            <Button size="sm" className="bg-green-500 hover:bg-green-600">
              <Plus className="w-4 h-4 mr-1" />
              Add Goal
            </Button>
          </div>
        </div>

        <div className="p-4 space-y-4">
          {/* Overall Progress */}
          <Card className="border-0 bg-gradient-to-r from-green-500 to-green-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold">Total Progress</h3>
                <TrendingUp className="w-5 h-5" />
              </div>
              <div className="text-2xl font-bold mb-2">
                {formatCurrency(totalSaved)} / {formatCurrency(totalTarget)}
              </div>
              <Progress value={overallProgress} className="bg-green-400" />
              <div className="text-sm opacity-90 mt-2">
                {overallProgress.toFixed(1)}% of total goals completed
              </div>
            </CardContent>
          </Card>

          {/* Individual Goals */}
          {goals.map((goal) => (
            <Card key={goal.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="text-2xl">{goal.icon}</div>
                    <div>
                      <h4 className="font-semibold">{goal.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        {formatDeadline(goal.deadline)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">
                      {formatCurrency(goal.current)}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      of {formatCurrency(goal.target)}
                    </div>
                  </div>
                </div>
                
                <Progress value={getProgress(goal.current, goal.target)} className="mb-2" />
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">
                    {getProgress(goal.current, goal.target).toFixed(1)}% complete
                  </span>
                  <Button variant="outline" size="sm">
                    Add Money
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}

          {/* Tips */}
          <Card className="bg-blue-50 dark:bg-blue-900/30 border-blue-200">
            <CardContent className="p-4">
              <h4 className="font-semibold mb-2 text-blue-700 dark:text-blue-300">
                💡 Savings Tips
              </h4>
              <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
                <li>• Set up automatic transfers to reach your goals faster</li>
                <li>• Use price alerts to save money on purchases</li>
                <li>• Track your progress weekly to stay motivated</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}