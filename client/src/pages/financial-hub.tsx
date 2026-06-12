import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { 
  DollarSign,
  Plus,
  Users,
  PiggyBank,
  Target,
  Clock,
  CheckCircle,
  CreditCard,
  Smartphone,
  Package,
  Building2,
  Search,
  TrendingUp
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Navigation } from "@/components/navigation";
import { formatCurrency } from "@/lib/auth-utils";
import { Link } from "wouter";

export default function FinancialHub() {
  const { user } = useAuth();
  const [saleAmount, setSaleAmount] = useState("");
  const [savingsAmount, setSavingsAmount] = useState("");

  const handleRecordSale = () => {
    if (!saleAmount) return;
    // TODO: Connect to actual sale recording endpoint
    console.log(`Recording sale: GHS ${saleAmount}`);
    setSaleAmount("");
  };

  const handleSaveNow = () => {
    if (!savingsAmount) return;
    // TODO: Connect to actual savings endpoint
    console.log(`Saving: GHS ${savingsAmount}`);
    setSavingsAmount("");
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-semibold mb-2">Please Login</h2>
            <p className="text-muted-foreground">Login to access your financial hub.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Simplified data based on persona
  const todayStats = user.role === 'seller' ? {
    totalSales: 245.80,
    cashReceived: 180.50,
    creditDue: 65.30,
    netProfit: 200.60
  } : {
    totalSpent: 156.40,
    savedToday: 28.50,
    creditScore: 742,
    susuContributions: 150.00
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="container mx-auto px-4 py-6 pb-24 space-y-6 max-w-2xl">
        
        {/* Clean Header */}
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold">
            {user.role === 'seller' ? '💼 Business Money' : '💰 My Money'}
          </h1>
          <p className="text-muted-foreground text-sm">
            {user.role === 'seller' ? 'Track sales and grow your business' : 'Save smart and build your future'}
          </p>
        </div>

        {/* Buyer Addiction Dashboard - Clean Design */}
        {user.role === 'buyer' ? (
          <>
            {/* Daily Streak & Rewards - Simplified */}
            <Card className="border-2 border-orange-300">
              <CardContent className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h3 className="font-bold text-xl text-gray-900 dark:text-white">🔥 7 Day Streak!</h3>
                    <p className="text-gray-700 dark:text-gray-300 font-medium">Keep shopping to stay on track</p>
                  </div>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-orange-600">1,247</p>
                    <p className="text-gray-700 dark:text-gray-300 font-medium">Coins</p>
                  </div>
                </div>
                <div className="bg-yellow-100 dark:bg-yellow-900/30 p-3 rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-gray-900 dark:text-white">Tomorrow's bonus:</span>
                    <span className="font-bold text-green-700 dark:text-green-400">+50 coins</span>
                  </div>
                  <Progress value={85} className="h-3 mt-2" />
                  <p className="text-center mt-2 text-gray-800 dark:text-gray-200 font-medium">
                    Buy anything today to keep streak!
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Today's Money Wins - Clean */}
            <Card>
              <CardContent className="p-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <p className="text-3xl font-bold text-green-700 dark:text-green-400">GHS 47.50</p>
                    <p className="text-gray-800 dark:text-gray-200 font-medium">Money Saved Today</p>
                  </div>
                  <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <p className="text-3xl font-bold text-blue-700 dark:text-blue-400">+12</p>
                    <p className="text-gray-800 dark:text-gray-200 font-medium">Credit Score Boost</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Daily Challenges - Clean */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="text-gray-900 dark:text-white text-lg">Today's Challenges</span>
                  <Badge className="bg-red-600 text-white font-bold">4h left!</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border-2 border-green-200 dark:border-green-700">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white">Smart Shopper</p>
                      <p className="text-gray-700 dark:text-gray-300">Buy 2 items, get 20% off next purchase</p>
                    </div>
                    <div className="text-right">
                      <CheckCircle className="w-6 h-6 text-green-600 mx-auto" />
                      <p className="text-green-700 dark:text-green-400 font-medium">Done!</p>
                    </div>
                  </div>
                </div>
                
                <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg border-2 border-purple-200 dark:border-purple-700">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white">Susu Contributor</p>
                      <p className="text-gray-700 dark:text-gray-300">Make your weekly Susu payment</p>
                    </div>
                    <Button className="bg-purple-600 hover:bg-purple-700 text-white font-bold">
                      +100 Coins
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        ) : (
          // Seller version - simplified
          <Card>
            <CardContent className="p-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="text-center">
                  <p className="text-3xl font-bold text-green-600">{formatCurrency(todayStats.totalSales || 0)}</p>
                  <p className="text-sm text-gray-600">Today's Sales</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-orange-600">{formatCurrency(todayStats.creditDue || 0)}</p>
                  <p className="text-sm text-gray-600">Credit Due</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Action - Persona Specific */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              {user.role === 'seller' ? '📝 Record Sale' : '🏦 Save Money'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex space-x-3">
              <Input
                type="number"
                placeholder={user.role === 'seller' ? "Sale amount (GHS)" : "Amount to save (GHS)"}
                value={user.role === 'seller' ? saleAmount : savingsAmount}
                onChange={(e) => user.role === 'seller' ? setSaleAmount(e.target.value) : setSavingsAmount(e.target.value)}
                className="flex-1"
                data-testid={user.role === 'seller' ? "input-sale-amount" : "input-savings-amount"}
              />
              <Button 
                onClick={user.role === 'seller' ? handleRecordSale : handleSaveNow}
                className={user.role === 'seller' ? "bg-green-600 hover:bg-green-700" : "bg-blue-600 hover:bg-blue-700"}
                data-testid={user.role === 'seller' ? "button-record-sale" : "button-save-money"}
              >
                {user.role === 'seller' ? 'Record' : 'Save'}
              </Button>
            </div>
            
            {/* Quick amounts */}
            <div className="flex space-x-2">
              {(user.role === 'seller' ? [50, 100, 200] : [10, 25, 50]).map(amount => (
                <Button
                  key={amount}
                  variant="outline"
                  size="sm"
                  onClick={() => user.role === 'seller' ? setSaleAmount(amount.toString()) : setSavingsAmount(amount.toString())}
                  className="flex-1"
                  data-testid={`button-quick-${amount}`}
                >
                  GHS {amount}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Mobile Money Payments - Priority 5 Integration */}
        <Card className="border-2 border-blue-300 dark:border-blue-600">
          <CardContent className="p-6">
            <div className="text-center space-y-4">
              <div>
                <Smartphone className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Mobile Money Payments</h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm">
                  Pay with MTN MoMo, Vodafone Cash & AirtelTigo
                </p>
              </div>
              
              <Link href="/mobile-money-payment">
                <Button 
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold"
                  data-testid="button-mobile-money-payment"
                >
                  <CreditCard className="w-4 h-4 mr-2" />
                  Make Payment 📱
                </Button>
              </Link>
              
              <div className="flex items-center justify-center space-x-4 text-sm text-gray-500">
                <span>🟡 MTN MoMo</span>
                <span>🔴 Vodafone Cash</span>
                <span>🟠 AirtelTigo</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Digital Safe - New Financial Feature */}
        <Card className="border-2 border-emerald-300 dark:border-emerald-600">
          <CardContent className="p-6">
            <div className="text-center space-y-4">
              <div>
                <PiggyBank className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Digital Safe 🔐</h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm">
                  Auto-save, set goals & build your financial future
                </p>
              </div>
              
              <div className="bg-emerald-50 dark:bg-emerald-900/20 p-3 rounded-lg">
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <p className="text-xl font-bold text-emerald-700 dark:text-emerald-400">
                      {user.role === 'seller' ? 'GHS 1,247.80' : 'GHS 345.60'}
                    </p>
                    <p className="text-xs text-gray-600">Total Saved</p>
                  </div>
                  <div>
                    <p className="text-xl font-bold text-blue-700 dark:text-blue-400">
                      {user.role === 'seller' ? '3' : '2'}
                    </p>
                    <p className="text-xs text-gray-600">Active Goals</p>
                  </div>
                </div>
              </div>
              
              <Link href="/digital-safe">
                <Button 
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                  data-testid="button-digital-safe"
                >
                  <Target className="w-4 h-4 mr-2" />
                  Open Digital Safe 💰
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Price Check Tool */}
        <Card className="border-2 border-purple-300 dark:border-purple-600">
          <CardContent className="p-6">
            <div className="text-center space-y-4">
              <div>
                <Search className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Price Check 🔍</h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm">
                  Compare prices across Ghana & find the best deals
                </p>
              </div>
              
              <div className="bg-purple-50 dark:bg-purple-900/20 p-3 rounded-lg">
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <p className="text-xl font-bold text-purple-700 dark:text-purple-400">12</p>
                    <p className="text-xs text-gray-600">Recent Checks</p>
                  </div>
                  <div>
                    <p className="text-xl font-bold text-green-700 dark:text-green-400">23%</p>
                    <p className="text-xs text-gray-600">Avg Savings</p>
                  </div>
                </div>
              </div>
              
              <Link href="/price-check">
                <Button 
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold"
                  data-testid="button-price-check"
                >
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Check Prices Now 💰
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Buying Opportunities - Clean Design */}
        {user.role === 'buyer' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="text-gray-900 dark:text-white text-lg">Smart Shopping Deals</span>
                <Badge className="bg-red-600 text-white font-bold animate-pulse">Ending Soon!</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Group Buy - Clear Layout */}
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border-2 border-blue-300 dark:border-blue-600">
                <div className="flex justify-between items-center mb-3">
                  <div>
                    <p className="font-bold text-gray-900 dark:text-white text-lg">Rice Group Buy</p>
                    <p className="text-gray-700 dark:text-gray-300 font-medium">Save GHS 60 • Only 2 spots left!</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">GHS 180</p>
                    <p className="text-gray-500 dark:text-gray-400 line-through">GHS 240</p>
                  </div>
                </div>
                <div className="bg-white dark:bg-gray-800 p-3 rounded-lg mb-3">
                  <p className="text-center text-gray-800 dark:text-gray-200 font-medium">
                    💰 Earn 36 coins + Smart Shopper badge
                  </p>
                </div>
                <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold" data-testid="button-join-group-buy">
                  Join & Save GHS 60
                </Button>
              </div>

              {/* Susu Payment - Clear Layout */}
              <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border-2 border-green-300 dark:border-green-600">
                <div className="flex justify-between items-center mb-3">
                  <div>
                    <p className="font-bold text-gray-900 dark:text-white text-lg">Susu Payment Due</p>
                    <p className="text-gray-700 dark:text-gray-300 font-medium">Family Grocery Circle</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">GHS 50</p>
                    <p className="text-purple-600 dark:text-purple-400 font-medium">Get GHS 300 next week!</p>
                  </div>
                </div>
                <div className="bg-white dark:bg-gray-800 p-3 rounded-lg mb-3">
                  <p className="text-center text-gray-800 dark:text-gray-200 font-medium">
                    📈 +10 credit score + Susu Streak badge
                  </p>
                </div>
                <Button className="w-full bg-green-600 hover:bg-green-700 text-white font-bold" data-testid="button-pay-susu">
                  Pay Susu Now
                </Button>
              </div>

              {/* Daily Double Coins */}
              <div className="p-4 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg border-2 border-yellow-400">
                <p className="text-center text-gray-900 dark:text-white font-bold text-lg">
                  🚀 Today Only: Double Coins on Any Purchase!
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Digital Susu for Sellers */}
        {user.role === 'seller' && (
          <Card className="border-green-200 bg-green-50 dark:bg-green-950/20">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2 text-lg">
                <Users className="w-5 h-5 text-green-600" />
                <span>Digital Susu</span>
                <Badge className="bg-green-600">2 Active</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-medium">Business Growth Susu</p>
                    <p className="text-sm text-gray-600">5 sellers • GHS 100/week</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-600">Week 3</p>
                    <p className="text-xs">Your turn!</p>
                  </div>
                </div>
              </div>
              <Button variant="outline" className="w-full" data-testid="button-view-susu-details">
                View All Susu Circles
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Business Management - For Sellers */}
        {user.role === 'seller' && (
          <Card className="border-blue-200 bg-blue-50 dark:bg-blue-950/20">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2 text-lg">
                <Package className="w-5 h-5 text-blue-600" />
                <span>Business Management</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Link href="/inventory">
                  <Button variant="outline" className="w-full h-16 flex flex-col justify-center" data-testid="hub-inventory-button">
                    <Package className="w-5 h-5 mb-1 text-blue-600" />
                    <span className="text-sm">Inventory</span>
                  </Button>
                </Link>
                <Link href="/suppliers">
                  <Button variant="outline" className="w-full h-16 flex flex-col justify-center" data-testid="hub-suppliers-button">
                    <Building2 className="w-5 h-5 mb-1 text-blue-600" />
                    <span className="text-sm">Suppliers</span>
                  </Button>
                </Link>
              </div>
              <div className="text-center text-xs text-gray-600">
                💡 Smart inventory tracking and B2B marketplace
              </div>
            </CardContent>
          </Card>
        )}

        {/* Persona-Specific Feature */}
        {user.role === 'seller' ? (
          <Card className="border-orange-200 bg-orange-50 dark:bg-orange-950/20">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2 text-lg">
                <Clock className="w-5 h-5 text-orange-600" />
                <span>Credit Management</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                  <div>
                    <p className="font-medium">Afia Market</p>
                    <p className="text-sm text-red-600">2 days overdue</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">GHS 35.50</p>
                    <Button size="sm" variant="destructive" data-testid="button-call-customer">
                      Call
                    </Button>
                  </div>
                </div>
                <Button variant="outline" className="w-full" data-testid="button-view-all-credit">
                  View All Credit Due
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-purple-200 bg-purple-50 dark:bg-purple-950/20">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2 text-lg">
                <Target className="w-5 h-5 text-purple-600" />
                <span>Savings Goal</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span>Monthly Goal: GHS 200</span>
                  <span className="font-bold">65% Complete</span>
                </div>
                <Progress value={65} className="h-2" />
                <p className="text-center text-sm text-gray-600">
                  GHS 70 more to reach your goal! 🎯
                </p>
              </div>
            </CardContent>
          </Card>
        )}

      </div>
    </div>
  );
}