import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  ShoppingBag, 
  Users, 
  CreditCard, 
  Target, 
  CheckCircle,
  ArrowRight,
  Sparkles,
  TrendingUp,
  Star,
  Gift
} from "lucide-react";

interface FirstRunWizardProps {
  userRole: 'seller' | 'buyer';
  onComplete: (redirectPath: string) => void;
  redirectPath: string;
}

export default function FirstRunWizard({ userRole, onComplete, redirectPath }: FirstRunWizardProps) {
  const [, navigate] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  
  const totalSteps = userRole === 'seller' ? 4 : 3;
  const progress = (currentStep / totalSteps) * 100;

  const sellerGoals = [
    { id: 'grow-sales', label: 'Grow my sales', icon: '📈', description: 'Reach more customers online' },
    { id: 'track-credit', label: 'Track credit sales', icon: '📋', description: 'Never forget who owes me' },
    { id: 'build-reputation', label: 'Build my reputation', icon: '⭐', description: 'Get trusted by more buyers' },
    { id: 'save-money', label: 'Save money automatically', icon: '🪙', description: 'Build financial security' },
  ];

  const buyerGoals = [
    { id: 'find-deals', label: 'Find best deals', icon: '💰', description: 'Compare prices easily' },
    { id: 'trusted-sellers', label: 'Find trusted sellers', icon: '✅', description: 'Shop with confidence' },
    { id: 'save-money', label: 'Save money', icon: '🪙', description: 'Get cashback and rewards' },
    { id: 'local-goods', label: 'Buy local products', icon: '🏪', description: 'Support community sellers' },
  ];

  const goals = userRole === 'seller' ? sellerGoals : buyerGoals;

  const toggleGoal = (goalId: string) => {
    setSelectedGoals(prev => 
      prev.includes(goalId) 
        ? prev.filter(id => id !== goalId)
        : [...prev, goalId]
    );
  };

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    } else {
      // Store user preferences
      localStorage.setItem('userGoals', JSON.stringify(selectedGoals));
      localStorage.setItem('hasCompletedOnboarding', 'true');
      onComplete(redirectPath);
    }
  };

  const handleSkip = () => {
    localStorage.setItem('hasCompletedOnboarding', 'true');
    onComplete(redirectPath);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl font-bold text-ghana-green flex items-center space-x-2">
                <Sparkles className="w-6 h-6" />
                <span>Welcome to Empawa!</span>
              </CardTitle>
              <p className="text-muted-foreground mt-1">Let's get you started</p>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-600">Step {currentStep} of {totalSteps}</div>
              <Progress value={progress} className="w-20 mt-1" />
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Step 1: Welcome & Value Proposition */}
          {currentStep === 1 && (
            <div className="space-y-6 text-center">
              <div className="space-y-4">
                <div className="w-20 h-20 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center mx-auto">
                  {userRole === 'seller' ? (
                    <ShoppingBag className="w-10 h-10 text-white" />
                  ) : (
                    <Users className="w-10 h-10 text-white" />
                  )}
                </div>
                <h3 className="text-xl font-bold">
                  {userRole === 'seller' 
                    ? "Ghana's #1 Platform for Sellers" 
                    : "Shop Smart, Save More"
                  }
                </h3>
                <p className="text-muted-foreground">
                  {userRole === 'seller'
                    ? "Join thousands of sellers building their business and credit score with every sale"
                    : "Find the best deals from trusted local sellers and earn rewards"
                  }
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">
                  <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-2">
                    <TrendingUp className="w-4 h-4 text-white" />
                  </div>
                  <div className="font-medium text-green-800 dark:text-green-200">
                    {userRole === 'seller' ? 'Grow Sales' : 'Save Money'}
                  </div>
                  <div className="text-green-700 dark:text-green-300">
                    {userRole === 'seller' ? 'Reach more customers' : 'Compare & save'}
                  </div>
                </div>
                <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-2">
                    <Star className="w-4 h-4 text-white" />
                  </div>
                  <div className="font-medium text-blue-800 dark:text-blue-200">
                    {userRole === 'seller' ? 'Build Trust' : 'Earn Rewards'}
                  </div>
                  <div className="text-blue-700 dark:text-blue-300">
                    {userRole === 'seller' ? 'Credit scoring' : 'Get cashback'}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Goals Selection */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <div className="text-center mb-6">
                <Target className="w-12 h-12 text-purple-500 mx-auto mb-2" />
                <h3 className="text-lg font-bold">What's your main goal?</h3>
                <p className="text-sm text-muted-foreground">
                  Select what matters most to you (choose multiple)
                </p>
              </div>

              <div className="space-y-3">
                {goals.map((goal) => (
                  <div
                    key={goal.id}
                    onClick={() => toggleGoal(goal.id)}
                    className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      selectedGoals.includes(goal.id)
                        ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20'
                        : 'border-gray-200 hover:border-purple-300'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="text-2xl">{goal.icon}</div>
                      <div className="flex-1">
                        <div className="font-medium">{goal.label}</div>
                        <div className="text-sm text-muted-foreground">{goal.description}</div>
                      </div>
                      {selectedGoals.includes(goal.id) && (
                        <CheckCircle className="w-5 h-5 text-purple-500" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Quick Setup */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div className="text-center">
                <Gift className="w-12 h-12 text-green-500 mx-auto mb-2" />
                <h3 className="text-lg font-bold">You're almost ready!</h3>
                <p className="text-sm text-muted-foreground">
                  {userRole === 'seller' 
                    ? "Your personalized seller dashboard is being prepared"
                    : "Your shopping experience is being customized"
                  }
                </p>
              </div>

              <div className="bg-gradient-to-r from-green-500 to-blue-500 p-4 rounded-lg text-white">
                <div className="flex items-center space-x-2 mb-2">
                  <Sparkles className="w-5 h-5" />
                  <span className="font-medium">Special Welcome Bonus</span>
                </div>
                <p className="text-sm opacity-90">
                  {userRole === 'seller' 
                    ? "🎉 First 10 sales get double credit score boost!"
                    : "🎉 First purchase gets 20% cashback!"
                  }
                </p>
              </div>

              <div className="space-y-3">
                {userRole === 'seller' ? (
                  <>
                    <div className="flex items-center space-x-3 p-2">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <span className="text-sm">Credit tracking system activated</span>
                    </div>
                    <div className="flex items-center space-x-3 p-2">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <span className="text-sm">Trust score system enabled</span>
                    </div>
                    <div className="flex items-center space-x-3 p-2">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <span className="text-sm">Digital safe ready for auto-saving</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center space-x-3 p-2">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <span className="text-sm">Price comparison tools ready</span>
                    </div>
                    <div className="flex items-center space-x-3 p-2">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <span className="text-sm">Trusted seller network activated</span>
                    </div>
                    <div className="flex items-center space-x-3 p-2">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <span className="text-sm">Rewards system enabled</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Step 4: Seller-specific Features Overview (Seller Only) */}
          {userRole === 'seller' && currentStep === 4 && (
            <div className="space-y-4">
              <div className="text-center mb-4">
                <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-green-600 rounded-full flex items-center justify-center mx-auto mb-3">
                  <ShoppingBag className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-lg font-bold">Ready to grow your business!</h3>
                <p className="text-sm text-muted-foreground">
                  Here's what you can do right away
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-bold">1</span>
                    </div>
                    <span className="font-medium">Record your first sale</span>
                  </div>
                  <Badge>Start now</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-bold">2</span>
                    </div>
                    <span className="font-medium">Set up your shop profile</span>
                  </div>
                  <Badge variant="outline">Optional</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-bold">3</span>
                    </div>
                    <span className="font-medium">Invite your first customer</span>
                  </div>
                  <Badge variant="outline">Later</Badge>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-between pt-4">
            <Button
              variant="ghost"
              onClick={handleSkip}
              className="text-muted-foreground"
            >
              Skip setup
            </Button>
            <Button
              onClick={handleNext}
              disabled={currentStep === 2 && selectedGoals.length === 0}
              className="bg-ghana-green hover:bg-ghana-green/90"
            >
              {currentStep === totalSteps ? (
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4" />
                  <span>Get Started!</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}