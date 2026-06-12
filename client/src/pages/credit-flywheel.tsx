import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { TrendingUp, DollarSign, Clock, Users, Zap, Target, ArrowRight, CheckCircle } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Link } from "wouter";

interface CreditFlywheelData {
  currentScore: number;
  scoreChange: number;
  totalSales90d: number;
  creditSales90d: number;
  onTimePayments: number;
  totalCustomers: number;
  averageSaleSize: number;
  creditUtilization: number;
  nextMilestone: {
    score: number;
    benefit: string;
    progress: number;
  };
  flywheelSteps: Array<{
    step: number;
    title: string;
    description: string;
    impact: string;
    completed: boolean;
    value: number;
  }>;
  loanReadiness: {
    isReady: boolean;
    amount: number;
    requirements: Array<{
      met: boolean;
      requirement: string;
      current: string;
      target: string;
    }>;
  };
}

export default function CreditFlywheel() {
  const { user } = useAuth();
  const [animatedScore, setAnimatedScore] = useState(0);

  // Get credit flywheel data
  const { data: flywheelData, isLoading } = useQuery({
    queryKey: ["/api/credit/flywheel"],
    retry: false,
    // Mock data for demo
    queryFn: () => Promise.resolve({
      currentScore: 78,
      scoreChange: +12,
      totalSales90d: 4850.00,
      creditSales90d: 1920.00,
      onTimePayments: 94.2,
      totalCustomers: 47,
      averageSaleSize: 103.19,
      creditUtilization: 39.6,
      nextMilestone: {
        score: 85,
        benefit: "Unlock GHS 10,000 business loan",
        progress: 71.4
      },
      flywheelSteps: [
        {
          step: 1,
          title: "Record Every Sale",
          description: "Cash and credit transactions build your financial footprint",
          impact: "Base score foundation",
          completed: true,
          value: 15
        },
        {
          step: 2,
          title: "Build Customer Trust",
          description: "Regular customers and repeat sales show business stability",
          impact: "Relationship score boost",
          completed: true,
          value: 20
        },
        {
          step: 3,
          title: "Manage Credit Well",
          description: "On-time payments and low disputes prove reliability",
          impact: "Risk assessment improvement",
          completed: true,
          value: 25
        },
        {
          step: 4,
          title: "Grow Revenue Consistently",
          description: "Steady growth and diversified income streams",
          impact: "Capacity evaluation upgrade",
          completed: false,
          value: 18
        }
      ],
      loanReadiness: {
        isReady: false,
        amount: 7500,
        requirements: [
          {
            met: true,
            requirement: "90-day sales history",
            current: "✓ 4 months active",
            target: "3 months minimum"
          },
          {
            met: true,
            requirement: "Credit transaction volume",
            current: "39.6% of total sales",
            target: "30% minimum"
          },
          {
            met: true,
            requirement: "Payment reliability",
            current: "94.2% on-time rate",
            target: "85% minimum"
          },
          {
            met: false,
            requirement: "Credit score threshold",
            current: "78/100",
            target: "80+ required"
          }
        ]
      }
    } as CreditFlywheelData)
  });

  // Animate score counter
  useEffect(() => {
    if (flywheelData?.currentScore) {
      const target = flywheelData.currentScore;
      const duration = 2000;
      const steps = 60;
      const increment = target / steps;
      let current = 0;
      
      const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
          setAnimatedScore(target);
          clearInterval(timer);
        } else {
          setAnimatedScore(Math.floor(current));
        }
      }, duration / steps);

      return () => clearInterval(timer);
    }
  }, [flywheelData?.currentScore]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-ghana-green"></div>
      </div>
    );
  }

  const data = flywheelData!;
  const completedSteps = data.flywheelSteps.filter(step => step.completed).length;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 pb-nav">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center justify-center space-x-2">
            <Zap className="w-8 h-8 text-ghana-gold" />
            <span>Credit Flywheel</span>
          </h1>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Every sale builds your credit score. Every score increase unlocks bigger opportunities. 
            This is how micro-sellers become bankable businesses.
          </p>
        </div>

        {/* Current Credit Score - Hero Section */}
        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-ghana-green/10 to-ghana-gold/10"></div>
          <CardContent className="relative pt-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              {/* Score Display */}
              <div className="text-center">
                <div className="text-6xl font-bold text-ghana-green mb-2">
                  {animatedScore}
                </div>
                <div className="flex items-center justify-center space-x-2">
                  <span className="text-gray-600 dark:text-gray-400">Credit Score</span>
                  <Badge variant={data.scoreChange > 0 ? "default" : "destructive"} className="bg-green-100 text-green-800">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    +{data.scoreChange} this month
                  </Badge>
                </div>
              </div>

              {/* Progress to Next Milestone */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Next: {data.nextMilestone.benefit}</span>
                  <span>{data.nextMilestone.score} target</span>
                </div>
                <Progress value={data.nextMilestone.progress} className="h-3" />
                <p className="text-xs text-gray-600 dark:text-gray-400 text-center">
                  {Math.ceil((data.nextMilestone.score - data.currentScore) * 10)} more sales needed
                </p>
              </div>

              {/* Loan Readiness */}
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600 mb-1">
                  GHS {data.loanReadiness.amount.toLocaleString()}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  {data.loanReadiness.isReady ? "Loan Pre-approved" : "Potential Loan Amount"}
                </div>
                {data.loanReadiness.isReady ? (
                  <Badge className="mt-2 bg-green-100 text-green-800">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Ready to Apply
                  </Badge>
                ) : (
                  <Badge variant="outline" className="mt-2">
                    <Clock className="w-3 h-3 mr-1" />
                    Almost Ready
                  </Badge>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* The 4-Step Credit Flywheel */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Target className="w-5 h-5 text-ghana-green" />
              <span>The Credit Flywheel Process</span>
            </CardTitle>
            <CardDescription>
              Each step amplifies the next, creating momentum that builds your bankable profile
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {data.flywheelSteps.map((step, index) => (
                <div key={step.step} className="relative">
                  <Card className={`h-full transition-all duration-300 ${
                    step.completed 
                      ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' 
                      : 'bg-gray-50 dark:bg-gray-800'
                  }`}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                          step.completed 
                            ? 'bg-green-500 text-white' 
                            : 'bg-gray-300 dark:bg-gray-600 text-gray-600 dark:text-gray-300'
                        }`}>
                          {step.completed ? <CheckCircle className="w-4 h-4" /> : step.step}
                        </div>
                        <Badge variant="outline" className="text-xs">
                          +{step.value} pts
                        </Badge>
                      </div>
                      
                      <h3 className="font-semibold text-sm mb-2">{step.title}</h3>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">
                        {step.description}
                      </p>
                      <div className="text-xs font-medium text-ghana-green">
                        {step.impact}
                      </div>
                    </CardContent>
                  </Card>
                  
                  {/* Arrow between steps */}
                  {index < data.flywheelSteps.length - 1 && (
                    <div className="hidden lg:block absolute top-1/2 -right-2 transform -translate-y-1/2 z-10">
                      <ArrowRight className="w-4 h-4 text-ghana-green" />
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-6 p-4 bg-ghana-green/5 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <Zap className="w-4 h-4 text-ghana-green" />
                <span className="font-medium">Flywheel Status</span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Steps Complete:</span>
                  <div className="font-bold">{completedSteps}/4</div>
                </div>
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Momentum:</span>
                  <div className="font-bold text-ghana-green">
                    {completedSteps >= 3 ? "High" : completedSteps >= 2 ? "Medium" : "Building"}
                  </div>
                </div>
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Next Action:</span>
                  <div className="font-bold">
                    {completedSteps === 4 ? "Maintain" : "Record more sales"}
                  </div>
                </div>
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Impact:</span>
                  <div className="font-bold text-blue-600">+{data.flywheelSteps.reduce((sum, step) => sum + (step.completed ? step.value : 0), 0)} score points</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Business Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <DollarSign className="w-5 h-5 text-ghana-green" />
                <div>
                  <div className="text-2xl font-bold">GHS {data.totalSales90d.toLocaleString()}</div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total Sales (90d)</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <TrendingUp className="w-5 h-5 text-blue-600" />
                <div>
                  <div className="text-2xl font-bold">{data.onTimePayments}%</div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">On-Time Payments</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <Users className="w-5 h-5 text-purple-600" />
                <div>
                  <div className="text-2xl font-bold">{data.totalCustomers}</div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Active Customers</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <Target className="w-5 h-5 text-ghana-gold" />
                <div>
                  <div className="text-2xl font-bold">GHS {data.averageSaleSize.toFixed(0)}</div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Average Sale Size</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Loan Readiness Details */}
        <Card>
          <CardHeader>
            <CardTitle>Loan Readiness Assessment</CardTitle>
            <CardDescription>
              Banks and financial institutions evaluate these criteria to determine your loan eligibility
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.loanReadiness.requirements.map((req, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-800">
                  <div className="flex items-center space-x-3">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                      req.met ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
                    }`}>
                      {req.met ? (
                        <CheckCircle className="w-4 h-4 text-white" />
                      ) : (
                        <Clock className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                      )}
                    </div>
                    <div>
                      <div className="font-medium">{req.requirement}</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        Current: {req.current} | Target: {req.target}
                      </div>
                    </div>
                  </div>
                  <Badge variant={req.met ? "default" : "secondary"}>
                    {req.met ? "✓ Met" : "Pending"}
                  </Badge>
                </div>
              ))}
            </div>

            <Separator className="my-6" />

            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/record-sale" className="flex-1">
                <Button className="w-full bg-ghana-green hover:bg-ghana-green/90" data-testid="button-record-sale">
                  Record New Sale
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              
              <Button variant="outline" className="flex-1" disabled={!data.loanReadiness.isReady} data-testid="button-apply-loan">
                {data.loanReadiness.isReady ? "Apply for Loan" : "Not Ready Yet"}
              </Button>
            </div>

            {!data.loanReadiness.isReady && (
              <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <p className="text-sm text-blue-600 dark:text-blue-400">
                  💡 <strong>Pro Tip:</strong> Record 3-5 more credit sales to reach the 80-point threshold and unlock loan approval!
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* B2B2C Monetization Preview */}
        <Card className="border-ghana-green/20">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-ghana-green">
              <TrendingUp className="w-5 h-5" />
              <span>Financial Institution Dashboard</span>
            </CardTitle>
            <CardDescription>
              How your data creates value for banks and microfinance institutions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">Risk Score</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Based on payment history</div>
                <div className="text-lg font-semibold mt-1">Low Risk</div>
              </div>
              
              <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <div className="text-2xl font-bold text-green-600">Business Health</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Revenue trend analysis</div>
                <div className="text-lg font-semibold mt-1">Growing</div>
              </div>
              
              <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">Market Segment</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Customer base analysis</div>
                <div className="text-lg font-semibold mt-1">Fashion Retail</div>
              </div>
            </div>
            
            <div className="mt-4 p-3 bg-ghana-gold/10 rounded-lg">
              <p className="text-sm text-center">
                🏦 <strong>Revenue Model:</strong> Financial institutions pay for verified credit insights, 
                creating sustainable income while helping micro-sellers access capital.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}