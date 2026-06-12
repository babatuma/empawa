import { useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, TrendingUp, TrendingDown, DollarSign, PieChart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const formatCurrency = (amount: number) => `GH₵${amount.toFixed(2)}`;

export default function MoneyAnalytics() {
  const [selectedPeriod, setSelectedPeriod] = useState('month');

  const analyticsData = {
    overview: {
      totalSaved: 145.75,
      avgMonthlySaving: 48.58,
      bestMonth: 'August 2025',
      savingsStreak: 12
    },
    categories: [
      { name: 'Price Alerts', amount: 85.30, percentage: 58, color: 'bg-green-500' },
      { name: 'Bulk Buying', amount: 32.45, percentage: 22, color: 'bg-blue-500' },
      { name: 'Seasonal Deals', amount: 18.20, percentage: 13, color: 'bg-purple-500' },
      { name: 'Negotiations', amount: 9.80, percentage: 7, color: 'bg-orange-500' }
    ],
    monthlyTrend: [
      { month: 'Jun', saved: 34.20, spent: 256.80 },
      { month: 'Jul', saved: 42.15, spent: 289.35 },
      { month: 'Aug', saved: 69.40, spent: 278.60 },
      { month: 'Sep', saved: 48.58, spent: 301.42 }
    ],
    achievements: [
      { title: 'First Alert Save', description: 'Saved GH₵5.50 on Gari', icon: '🎯', date: '3 weeks ago' },
      { title: 'Bulk Buyer', description: 'Saved 15% buying rice in bulk', icon: '📦', date: '1 week ago' },
      { title: 'Smart Shopper', description: 'Used 5 price alerts this month', icon: '🧠', date: '2 days ago' }
    ]
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 pb-24">
      <div className="max-w-md mx-auto">
        
        {/* Header */}
        <div className="bg-white dark:bg-gray-900 border-b p-4">
          <div className="flex items-center space-x-3">
            <Link href="/money">
              <Button variant="ghost" size="sm" className="p-2">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-bold">Money Analytics</h1>
              <p className="text-sm text-muted-foreground">Track your savings progress</p>
            </div>
          </div>
        </div>

        <div className="p-4">
          <Tabs defaultValue="overview" className="space-y-4">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="trends">Trends</TabsTrigger>
              <TabsTrigger value="achievements">Wins</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4">
              {/* Key Metrics */}
              <div className="grid grid-cols-2 gap-3">
                <Card>
                  <CardContent className="p-4 text-center">
                    <TrendingUp className="w-8 h-8 text-green-500 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-green-600">
                      {formatCurrency(analyticsData.overview.totalSaved)}
                    </div>
                    <div className="text-xs text-muted-foreground">Total Saved</div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4 text-center">
                    <DollarSign className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-blue-600">
                      {formatCurrency(analyticsData.overview.avgMonthlySaving)}
                    </div>
                    <div className="text-xs text-muted-foreground">Monthly Avg</div>
                  </CardContent>
                </Card>
              </div>

              {/* Savings Categories */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <PieChart className="w-5 h-5 mr-2" />
                    Savings Breakdown
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {analyticsData.categories.map((category, index) => (
                    <div key={index} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span>{category.name}</span>
                        <span className="font-medium">{formatCurrency(category.amount)}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`${category.color} h-2 rounded-full`}
                          style={{ width: `${category.percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="trends" className="space-y-4">
              {/* Monthly Trend */}
              <Card>
                <CardHeader>
                  <CardTitle>Monthly Trend</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analyticsData.monthlyTrend.map((month, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <div>
                          <div className="font-medium">{month.month} 2025</div>
                          <div className="text-sm text-muted-foreground">
                            Spent: {formatCurrency(month.spent)}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold text-green-600">
                            {formatCurrency(month.saved)}
                          </div>
                          <div className="text-xs text-muted-foreground">saved</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Insights */}
              <Card className="bg-blue-50 dark:bg-blue-900/30">
                <CardContent className="p-4">
                  <h4 className="font-semibold mb-2 text-blue-700 dark:text-blue-300">
                    📊 Key Insights
                  </h4>
                  <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
                    <li>• Your best savings month was {analyticsData.overview.bestMonth}</li>
                    <li>• You're on a {analyticsData.overview.savingsStreak}-day savings streak!</li>
                    <li>• Price alerts are your biggest money saver</li>
                  </ul>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="achievements" className="space-y-4">
              {/* Achievements */}
              {analyticsData.achievements.map((achievement, index) => (
                <Card key={index}>
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-3">
                      <div className="text-3xl">{achievement.icon}</div>
                      <div className="flex-1">
                        <h4 className="font-semibold">{achievement.title}</h4>
                        <p className="text-sm text-muted-foreground">
                          {achievement.description}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {achievement.date}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {/* Next Achievement */}
              <Card className="border-dashed border-2 border-gray-300">
                <CardContent className="p-4 text-center">
                  <div className="text-4xl mb-2">🏆</div>
                  <h4 className="font-semibold mb-1">Next Achievement</h4>
                  <p className="text-sm text-muted-foreground">
                    Save GH₵200 total to unlock "Savings Champion"
                  </p>
                  <p className="text-xs text-green-600 mt-1">
                    GH₵54.25 to go!
                  </p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}