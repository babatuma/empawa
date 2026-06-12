import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Play, 
  MessageCircle, 
  Heart, 
  ShoppingCart, 
  Users, 
  TrendingUp,
  Award,
  ArrowRight,
  CheckCircle
} from "lucide-react";
import { Link } from "wouter";

interface DemoStep {
  id: number;
  title: string;
  description: string;
  action: string;
  page: string;
  icon: React.ComponentType<any>;
  color: string;
}

export default function Demo() {
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  
  const demoSteps: DemoStep[] = [
    {
      id: 1,
      title: "Discover Products",
      description: "Swipe through TikTok-style product videos from Ghanaian sellers. Like, comment, and share products you love.",
      action: "Browse the vertical feed and interact with posts",
      page: "/",
      icon: Play,
      color: "bg-pink-500"
    },
    {
      id: 2,
      title: "Message Sellers",
      description: "Tap the comment button on any product and choose 'Message seller directly' to start a WhatsApp-style conversation.",
      action: "Comment on a post → Choose 'Message Seller'",
      page: "/",
      icon: MessageCircle,
      color: "bg-green-500"
    },
    {
      id: 3,
      title: "Chat WhatsApp-Style",
      description: "See your conversations with sellers in an authentic WhatsApp interface with online status and chat bubbles.",
      action: "View your message conversations",
      page: "/messages",
      icon: MessageCircle,
      color: "bg-green-600"
    },
    {
      id: 4,
      title: "Explore Channels",
      description: "Discover seller channels and follow your favorites. Each seller has their own product collection and stories.",
      action: "Browse seller channels and follow interesting ones",
      page: "/channels",
      icon: Users,
      color: "bg-blue-500"
    },
    {
      id: 5,
      title: "Join Live Auctions",
      description: "Participate in real-time auctions with countdown timers. Bid on exclusive products from top sellers.",
      action: "Place bids on live auction items",
      page: "/auctions",
      icon: TrendingUp,
      color: "bg-orange-500"
    },
    {
      id: 6,
      title: "Build Your Credit",
      description: "Every interaction, purchase, and payment builds your credit score silently. Track your progress and unlock benefits.",
      action: "Check your credit insights dashboard",
      page: "/credit-insights",
      icon: Award,
      color: "bg-purple-500"
    }
  ];

  const markStepComplete = (stepId: number) => {
    if (!completedSteps.includes(stepId)) {
      setCompletedSteps([...completedSteps, stepId]);
    }
  };

  const progress = (completedSteps.length / demoSteps.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-ghana-green/10 via-blue-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 pb-nav">
      <div className="max-w-4xl mx-auto p-4">
        {/* Header */}
        <div className="text-center mb-8 pt-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Welcome to Empawa Demo! 🇬🇭
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 mb-4">
            Experience Ghana's first social commerce platform
          </p>
          
          {/* Progress Bar */}
          <div className="max-w-md mx-auto">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600 dark:text-gray-400">Progress</span>
              <span className="text-sm font-medium text-ghana-green">
                {completedSteps.length}/{demoSteps.length} completed
              </span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
              <div 
                className="bg-ghana-green h-3 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Demo Steps */}
        <div className="grid gap-4 md:grid-cols-2">
          {demoSteps.map((step, index) => {
            const isCompleted = completedSteps.includes(step.id);
            const Icon = step.icon;
            
            return (
              <Card 
                key={step.id} 
                className={`hover:shadow-lg transition-shadow ${
                  isCompleted ? 'ring-2 ring-ghana-green bg-green-50 dark:bg-green-900/20' : ''
                }`}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-10 h-10 rounded-lg ${step.color} flex items-center justify-center`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <Badge variant="outline" className="mb-1">
                          Step {step.id}
                        </Badge>
                        <CardTitle className="text-lg">{step.title}</CardTitle>
                      </div>
                    </div>
                    {isCompleted && (
                      <CheckCircle className="w-6 h-6 text-ghana-green" />
                    )}
                  </div>
                </CardHeader>
                
                <CardContent>
                  <p className="text-gray-600 dark:text-gray-300 mb-4">
                    {step.description}
                  </p>
                  
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 mb-4">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      What to do:
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {step.action}
                    </p>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Link href={step.page}>
                      <Button 
                        className="flex-1 bg-ghana-green hover:bg-ghana-green/90"
                        onClick={() => markStepComplete(step.id)}
                      >
                        Go Try It
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </Link>
                    
                    {!isCompleted && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => markStepComplete(step.id)}
                      >
                        Mark Done
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Quick Start Tips */}
        <Card className="mt-8 bg-gradient-to-r from-ghana-green/10 to-blue-500/10 border-ghana-green/20">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Heart className="w-5 h-5 text-ghana-green" />
              <span>Quick Start Tips</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="flex items-start space-x-2">
                <div className="w-2 h-2 bg-ghana-green rounded-full mt-2"></div>
                <div>
                  <p className="font-medium">TikTok Feed Navigation</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Swipe up/down or use scroll wheel to browse videos
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-2">
                <div className="w-2 h-2 bg-ghana-green rounded-full mt-2"></div>
                <div>
                  <p className="font-medium">Start Conversations</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Click comment → Choose "Message seller directly"
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-2">
                <div className="w-2 h-2 bg-ghana-green rounded-full mt-2"></div>
                <div>
                  <p className="font-medium">Follow Sellers</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Go to Channels → Click follow on interesting sellers
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-2">
                <div className="w-2 h-2 bg-ghana-green rounded-full mt-2"></div>
                <div>
                  <p className="font-medium">Bottom Navigation</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Use the white bar at bottom to switch between sections
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Completion Message */}
        {completedSteps.length === demoSteps.length && (
          <Card className="mt-6 bg-gradient-to-r from-ghana-green to-green-600 text-white">
            <CardContent className="text-center py-8">
              <CheckCircle className="w-16 h-16 mx-auto mb-4" />
              <h3 className="text-2xl font-bold mb-2">Demo Complete! 🎉</h3>
              <p className="text-green-100 mb-4">
                You've experienced all the key features of Empawa's social commerce platform.
              </p>
              <p className="text-green-100 text-sm">
                Continue exploring to see how sellers and buyers connect, trade, and build credit together!
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}