import React, { useEffect } from 'react';
import { Link } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  DollarSign, 
  Plus, 
  Clock, 
  CheckCircle,
  CreditCard,
  AlertTriangle,
  Users,
  Store,
  Target,
  ArrowRight,
  TrendingUp
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { DashboardSkeleton } from '@/components/seller-loading-states';
import ContextualHelp, { useContextualHelp } from '@/components/contextual-help';
import { ProgressiveDisclosure, useProgressiveFeatures } from '@/components/progressive-disclosure';
import { AnimatedCounter, ProgressRing, useCelebration, MilestoneCelebration } from '@/components/micro-interactions';
import { useKeyboardShortcuts } from '@/components/keyboard-shortcuts';

// Format currency helper
const formatCurrency = (amount: number) => `GH₵${amount.toFixed(2)}`;

// Trust Score Color System - Like Uber's driver ratings
const getTrustScoreBadge = (score: number) => {
  if (score >= 80) return { color: 'bg-green-500', text: 'text-white', label: 'Excellent', icon: '🟢' };
  if (score >= 60) return { color: 'bg-yellow-500', text: 'text-white', label: 'Good', icon: '🟡' };
  return { color: 'bg-red-500', text: 'text-white', label: 'Caution', icon: '🔴' };
};

export default function SellerDashboardMVP() {
  // BRUTAL MVP: Focus on the seller painkiller - "I forget who owes me, chasing payments stresses me"
  const { activeContext, showHelp, hideHelp } = useContextualHelp();
  const { userLevel, isFeatureUnlocked } = useProgressiveFeatures();
  const { activeCelebration, celebrate, clearCelebration } = useCelebration();
  
  // Enable keyboard shortcuts
  useKeyboardShortcuts();
  
  // Show help for first-time users
  useEffect(() => {
    const hasCompletedOnboarding = localStorage.getItem('hasCompletedOnboarding');
    if (hasCompletedOnboarding && !localStorage.getItem('seenHelp')?.includes('dashboard')) {
      setTimeout(() => showHelp('dashboard'), 1000);
    }
  }, [showHelp]);
  
  // Fetch dashboard data with loading state
  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ['/api/seller'],
    queryFn: () => Promise.resolve({
      todaySales: 127.50,
      salesCount: 8,
      totalOwed: 340.75,
      overdueCount: 3,
      ambassadorData: {
        ambassadorName: 'Jennifer',
        territory: 'East Legon',
        customersThisMonth: 12,
        revenueGenerated: 342.50,
        digitalVisibility: 89,
        onlineOrders: 23,
        socialReach: 156
      },
      recentCreditCustomers: [
        { name: 'Afia Serwaa', amount: 45.00, trustScore: 82, dueDate: '2024-02-15', status: 'active' },
        { name: 'Kojo Mensah', amount: 28.50, trustScore: 45, dueDate: '2024-02-10', status: 'overdue' },
        { name: 'Ama Boateng', amount: 67.25, trustScore: 78, dueDate: '2024-02-20', status: 'active' },
      ]
    }),
    staleTime: 30000 // 30 seconds
  });

  // Show loading skeleton
  if (isLoading) {
    return <DashboardSkeleton />;
  }
  
  const {
    todaySales,
    salesCount,
    totalOwed,
    overdueCount,
    ambassadorData,
    recentCreditCustomers
  } = dashboardData || {};
  

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 pb-24">
      <div className="max-w-md mx-auto space-y-6">
        
        {/* CASH FLOW HERO - Like Uber's Earnings Focus */}
        <Card className="bg-gradient-to-r from-emerald-600 to-green-700 text-white border-0 rounded-none md:rounded-b-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <DollarSign className="w-6 h-6" />
                </div>
                <div>
                  <h1 className="text-xl font-bold">Sales Operations</h1>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-emerald-300 rounded-full animate-pulse"></div>
                    <span className="text-emerald-100">Making Money</span>
                  </div>
                </div>
              </div>
              <TrendingUp className="w-8 h-8 text-emerald-200" />
            </div>
            
            {/* MONEY PIPELINE - Hero Focus */}
            <div className="space-y-4">
              <div className="text-center">
                <div className="text-4xl font-bold text-white mb-1">{formatCurrency(todaySales || 0)}</div>
                <div className="text-emerald-200">Cash In Today</div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/10 rounded-lg p-3 text-center">
                  <div className="text-xl font-bold">{formatCurrency(totalOwed || 0)}</div>
                  <div className="text-emerald-200 text-sm">Credit Out</div>
                  {(overdueCount || 0) > 0 && (
                    <div className="text-yellow-300 text-xs mt-1">{overdueCount} overdue</div>
                  )}
                </div>
                <div className="bg-white/10 rounded-lg p-3 text-center">
                  <div className="text-xl font-bold">{salesCount}</div>
                  <div className="text-emerald-200 text-sm">Transactions</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="px-4 space-y-6">
          
          {/* CORE MVP: Two Giant Action Buttons - FIXED SPACING */}
          <div className="space-y-6">
            
            {/* GIANT Record Sale Button - Like Uber's "GO ONLINE" */}
            <Card className="p-1 bg-gradient-to-r from-blue-500 to-blue-600 shadow-2xl rounded-3xl">
              <Link href="/seller/record-sale">
                <Button 
                  size="lg" 
                  className="w-full h-20 bg-white text-blue-600 hover:bg-blue-50 border-0 text-xl font-bold rounded-3xl transition-all duration-200 active:scale-95"
                  data-testid="button-record-sale-giant"
                >
                  <Plus className="w-8 h-8 mr-3" />
                  RECORD SALE
                </Button>
              </Link>
            </Card>

            {/* GIANT Who Owes Me Button - Equal prominence */}
            <Card className="p-1 bg-gradient-to-r from-orange-500 to-red-500 shadow-2xl rounded-3xl">
              <Link href="/seller/receivables">
                <Button 
                  size="lg" 
                  className="w-full h-20 bg-white text-red-600 hover:bg-red-50 border-0 text-xl font-bold rounded-3xl transition-all duration-200 active:scale-95 relative"
                  data-testid="button-who-owes-me-giant"
                >
                  <CreditCard className="w-8 h-8 mr-3" />
                  WHO OWES ME
                  {(overdueCount || 0) > 0 && (
                    <Badge className="absolute -top-1 -right-1 bg-red-500 text-white font-bold text-xs px-2 py-1">
                      {overdueCount || 0}
                    </Badge>
                  )}
                </Button>
              </Link>
            </Card>

            {/* GIANT Add Product Button with Ambassador Intelligence */}
            <Card className="p-1 bg-gradient-to-r from-purple-500 to-purple-600 shadow-2xl rounded-3xl">
              <Link href="/seller/add-product">
                <Button 
                  size="lg" 
                  className="w-full h-20 bg-white text-purple-600 hover:bg-purple-50 border-0 text-xl font-bold rounded-3xl transition-all duration-200 active:scale-95 relative"
                  data-testid="button-add-product-giant"
                >
                  <div className="flex items-center justify-center">
                    <Plus className="w-8 h-8 mr-3" />
                    <div className="text-center">
                      <div>ADD PRODUCT</div>
                      <div className="text-xs font-normal text-purple-500">with Jennifer's pricing insights</div>
                    </div>
                  </div>
                </Button>
              </Link>
            </Card>
          </div>

          {/* Money Overview - Like CashApp's balance cards */}
          <Card className="bg-white dark:bg-gray-800 shadow-lg border-0">
            <CardContent className="p-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="text-center">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <DollarSign className="w-6 h-6 text-green-600" />
                  </div>
                  <div className="text-2xl font-bold text-green-600">{formatCurrency(totalOwed || 0)}</div>
                  <div className="text-sm text-muted-foreground">Total Owed</div>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <AlertTriangle className="w-6 h-6 text-orange-600" />
                  </div>
                  <div className="text-2xl font-bold text-orange-600">{overdueCount || 0}</div>
                  <div className="text-sm text-muted-foreground">Overdue</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Credit Customers - Trust Score Preview */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center space-x-2">
                  <Users className="w-5 h-5" />
                  <span>Recent Credit Sales</span>
                </span>
                <Link href="/seller/receivables">
                  <Button variant="ghost" size="sm" className="text-green-600">
                    View All
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {(recentCreditCustomers || []).map((customer, index) => {
                  const trustBadge = getTrustScoreBadge(customer.trustScore);
                  const isOverdue = customer.status === 'overdue';
                  
                  return (
                    <Link key={index} href="/seller/receivables">
                      <Card className={`p-4 border-2 hover:shadow-lg transition-all cursor-pointer ${
                        isOverdue ? 'border-red-200 bg-red-50 dark:bg-red-900/20' : 'border-gray-200 hover:border-blue-300'
                      }`}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                              <span className="text-blue-600 font-semibold text-sm">
                                {customer.name.split(' ').map(n => n[0]).join('')}
                              </span>
                            </div>
                            <div className="min-w-0 flex-1">
                              <h4 className="font-medium text-foreground truncate">{customer.name}</h4>
                              <div className="flex items-center space-x-2">
                                <Badge className={`${trustBadge.color} ${trustBadge.text} text-xs`}>
                                  {trustBadge.icon} {customer.trustScore}
                                </Badge>
                                <span className="text-xs text-muted-foreground">
                                  Due {new Date(customer.dueDate).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className={`font-bold ${isOverdue ? 'text-red-600' : 'text-foreground'}`}>
                              {formatCurrency(customer.amount)}
                            </div>
                            {isOverdue && (
                              <Badge variant="destructive" className="text-xs mt-1">
                                OVERDUE
                              </Badge>
                            )}
                          </div>
                        </div>
                      </Card>
                    </Link>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Ambassador Network Section - NEW! */}
          <Card className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 border-purple-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-purple-800 dark:text-purple-300">
                <Users className="w-5 h-5" />
                Your Digital Partner
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              
              {/* Ambassador Profile */}
              <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold">J</span>
                  </div>
                  <div>
                    <div className="font-semibold">{ambassadorData?.ambassadorName}</div>
                    <div className="text-sm text-muted-foreground">Ambassador • {ambassadorData?.territory}</div>
                  </div>
                </div>
                <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                  Active
                </Badge>
              </div>

              {/* Ambassador Performance Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white dark:bg-gray-800 rounded-lg p-3 text-center">
                  <div className="text-lg font-bold text-blue-600">{ambassadorData?.customersThisMonth}</div>
                  <div className="text-xs text-muted-foreground">New Customers</div>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-lg p-3 text-center">
                  <div className="text-lg font-bold text-green-600">{ambassadorData?.onlineOrders}</div>
                  <div className="text-xs text-muted-foreground">Online Orders</div>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-lg p-3 text-center">
                  <div className="text-lg font-bold text-purple-600">{ambassadorData?.digitalVisibility}%</div>
                  <div className="text-xs text-muted-foreground">Visibility</div>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-lg p-3 text-center">
                  <div className="text-lg font-bold text-orange-600">{ambassadorData?.socialReach}</div>
                  <div className="text-xs text-muted-foreground">Social Reach</div>
                </div>
              </div>

              {/* Ambassador Impact Summary */}
              <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-4 text-white">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm">Monthly Revenue Impact</span>
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div className="text-2xl font-bold">+{formatCurrency(ambassadorData?.revenueGenerated || 0)}</div>
                <div className="text-green-100 text-sm">45% increase from digital customers</div>
              </div>

              {/* Quick Actions */}
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="flex-1 border-purple-300 text-purple-600 hover:bg-purple-50"
                  onClick={() => {
                    window.location.href = `tel:+233244123456`;
                  }}
                >
                  📞 Call Jennifer
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="flex-1 border-purple-300 text-purple-600 hover:bg-purple-50"
                  onClick={() => {
                    window.location.href = `/ambassador/performance`;
                  }}
                >
                  📊 View Stats
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Cash App Style: Business Tools Hub */}
          <Card className="border-blue-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Store className="w-5 h-5" />
                Business Tools
              </CardTitle>
              <p className="text-sm text-muted-foreground">Manage your operations efficiently</p>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                {/* Primary Actions */}
                <Link href="/seller/add-product">
                  <Button className="w-full h-14 bg-green-500 hover:bg-green-600 rounded-xl text-white flex flex-col items-center gap-1">
                    <Plus className="w-5 h-5" />
                    <span className="text-sm font-medium">Add Product</span>
                  </Button>
                </Link>
                
                <Link href="/seller/record-sale">
                  <Button className="w-full h-14 bg-blue-500 hover:bg-blue-600 rounded-xl text-white flex flex-col items-center gap-1">
                    <DollarSign className="w-5 h-5" />
                    <span className="text-sm font-medium">Record Sale</span>
                  </Button>
                </Link>

                {/* Business Management */}
                <Link href="/inventory">
                  <Button variant="outline" className="w-full h-14 rounded-xl flex flex-col items-center gap-1 hover:bg-gray-50">
                    <Store className="w-5 h-5" />
                    <span className="text-sm font-medium">Inventory</span>
                  </Button>
                </Link>

                <Link href="/suppliers">
                  <Button variant="outline" className="w-full h-14 rounded-xl flex flex-col items-center gap-1 hover:bg-gray-50">
                    <Users className="w-5 h-5" />
                    <span className="text-sm font-medium">Suppliers</span>
                  </Button>
                </Link>

                {/* Operations */}
                <Link href="/deliveries">
                  <Button variant="outline" className="w-full h-14 rounded-xl flex flex-col items-center gap-1 hover:bg-gray-50">
                    <Target className="w-5 h-5" />
                    <span className="text-sm font-medium">Deliveries</span>
                  </Button>
                </Link>

                <Link href="/payment-reminders">
                  <Button variant="outline" className="w-full h-14 rounded-xl flex flex-col items-center gap-1 hover:bg-gray-50">
                    <Clock className="w-5 h-5" />
                    <span className="text-sm font-medium">Reminders</span>
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats - Motivation like fitness apps */}
          <Card className="bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900/20 dark:to-blue-900/20 border-purple-200">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-purple-800 dark:text-purple-200">Building Your Credit Profile</h3>
                  <p className="text-sm text-purple-700 dark:text-purple-300">
                    Track sales consistently to improve your business score
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      
      {/* Contextual Help */}
      {activeContext === 'dashboard' && (
        <ContextualHelp context="dashboard" trigger="auto" onDismiss={hideHelp} />
      )}
      <ContextualHelp context="dashboard" trigger="manual" />
    </div>
  );
}