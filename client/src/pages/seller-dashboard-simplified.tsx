import { useState } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { formatCurrency } from "@/lib/auth-utils";
import { useFeatureFlag } from "@/lib/feature-flags";
import { useToast } from "@/hooks/use-toast";
import { 
  DollarSign, 
  Users, 
  TrendingUp,
  Clock,
  CheckCircle,
  ArrowRight,
  Sparkles,
  Phone,
  MessageSquare,
  Package
} from "lucide-react";

// Mock data for Feature Release - will be replaced with real API calls
const getMockSellerData = () => ({
  todaySales: 127.50,
  todayTransactions: 8,
  weekRevenue: 743.20,
  weekGrowth: 12.3,
  overdueAmount: 73.50,
  overdueCount: 2,
  totalOwed: 195.75,
  trustScore: 8.4,
  aiHint: "Afia usually buys plantain on Mondays. Send her a reminder?",
  quickActions: [
    { icon: DollarSign, label: "Sell Now", href: "/seller/record-sale", color: "bg-green-500" },
    { icon: Package, label: "POS System", href: "/pos", color: "bg-purple-500", description: "Smart Point of Sale" },
    { icon: Users, label: "Who Owes Me", href: "/seller/receivables", color: "bg-orange-500" },
    { icon: Phone, label: "Call Customer", href: "/seller/receivables?action=call", color: "bg-blue-500" }
  ]
});

export default function SellerDashboardSimplified() {
  const { user } = useAuth();
  const { toast } = useToast();
  const aiInvisibleMode = useFeatureFlag('FF_AI_INVISIBLE_MODE');
  const simplifiedUI = useFeatureFlag('FF_SIMPLIFIED_SELLER_UI');
  const productCatalogEnabled = useFeatureFlag('FF_PRODUCT_CATALOG');
  
  // Mock data - in real implementation would use proper API
  const data = getMockSellerData();

  if (!user || user.role !== 'seller') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
            <p className="text-muted-foreground">This page is only available to sellers.</p>
            <Link href="/">
              <Button>Go Home</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // If not using simplified UI, redirect to complex dashboard
  if (!simplifiedUI) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 dark:from-gray-900 dark:to-gray-800 pb-24">
        <div className="max-w-md mx-auto p-4">
          <Card>
            <CardContent className="p-6 text-center">
              <h2 className="text-xl font-semibold mb-2">Loading Dashboard...</h2>
              <p className="text-muted-foreground">Redirecting to full dashboard</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black pb-24" data-testid="simplified-seller-dashboard">
      <div className="max-w-md mx-auto">
        
        {/* Welcome Header - Cash App Style */}
        <div className="bg-black text-white px-6 pt-16 pb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-light text-white">Good morning</h1>
              <p className="text-gray-400 text-lg">{user.name}</p>
            </div>
            <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-lg">{user.name?.charAt(0)}</span>
            </div>
          </div>
        </div>

        {/* Today's Sales - Big Cash App Style Number */}
        <div className="bg-black text-white px-6 pb-8">
          <div className="text-center mb-8">
            <div className="text-6xl font-light text-white tracking-tight mb-2">
              {formatCurrency(data.todaySales)}
            </div>
            <div className="text-gray-400 text-xl font-light mb-2">earned today</div>
            <div className="flex items-center justify-center space-x-4 text-sm">
              <span className="text-gray-400">{data.todayTransactions} sales</span>
              <div className="w-1 h-1 bg-gray-600 rounded-full"></div>
              <span className="text-green-400">+{data.weekGrowth}% this week</span>
            </div>
          </div>
        </div>

        {/* Week Summary Cards */}
        <div className="px-6 space-y-3 mb-6">
          
          {/* This Week Revenue */}
          <Card className="bg-gray-900 border border-gray-800">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="text-white text-xl font-semibold">This Week</div>
                    <div className="text-gray-400 text-sm">Total revenue</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-white font-bold text-xl">{formatCurrency(data.weekRevenue)}</div>
                  <div className="text-green-400 text-sm">+{data.weekGrowth}%</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Money Owed Status */}
          {data.totalOwed > 0 && (
            <Card className="bg-gray-900 border border-gray-800">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center">
                      <Clock className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <div className="text-white text-xl font-semibold">Who Owes Me</div>
                      <div className="text-gray-400 text-sm">{data.overdueCount} customers</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-white font-bold text-xl">{formatCurrency(data.totalOwed)}</div>
                    {data.overdueAmount > 0 && (
                      <div className="text-orange-400 text-sm">{formatCurrency(data.overdueAmount)} overdue</div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Trust Score - Simplified */}
          <Card className="bg-gray-900 border border-gray-800">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="text-white text-xl font-semibold">Trust Score</div>
                    <div className="text-gray-400 text-sm">Business reputation</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-white font-bold text-xl">{data.trustScore}</div>
                  <div className="text-green-400 text-sm">Excellent</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions - Simple 3-button layout */}
        <div className="px-6 mb-8">
          <h2 className="text-white text-xl font-semibold mb-6">Quick Actions</h2>
          <div className="space-y-8">
            {data.quickActions.map((action, index) => {
                const IconComponent = action.icon;
                return (
                  <Link key={action.href} href={action.href}>
                    <Card className="bg-gray-900 border border-gray-800 hover:border-gray-700 transition-colors">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className={`w-10 h-10 ${action.color} rounded-full flex items-center justify-center`}>
                              <IconComponent className="w-5 h-5 text-white" />
                            </div>
                            <span className="text-white font-medium">{action.label}</span>
                          </div>
                          <ArrowRight className="w-5 h-5 text-gray-400" />
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
          </div>
        </div>

        {/* AI Hint - Invisible Mode (subtle suggestion) */}
        {aiInvisibleMode && data.aiHint && (
          <div className="px-6 mb-8">
            <Card className="bg-gray-900 border border-gray-800">
              <CardContent className="p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="text-white text-sm">{data.aiHint}</div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      toast({
                        title: "Reminder Sent! 📱",
                        description: "SMS reminder sent to Afia about her regular plantain order.",
                      });
                    }}
                    className="text-blue-400 border-blue-400 hover:bg-blue-400 hover:text-white"
                    data-testid="ai-suggestion-action"
                  >
                    <MessageSquare className="w-3 h-3 mr-1" />
                    Send
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Encouragement Footer */}
        <div className="px-6">
          <Card className="bg-gray-900 border border-gray-800">
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center space-x-2 mb-2">
                <Sparkles className="w-4 h-4 text-yellow-400" />
                <span className="text-white font-medium text-sm">Keep Growing</span>
              </div>
              <div className="text-gray-400 text-xs">
                Every sale builds your business reputation and unlocks more opportunities.
              </div>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}