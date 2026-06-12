import { useState } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Navigation } from "@/components/navigation";
import { useAuth } from "@/hooks/use-auth";
import { useIsMobile } from "@/hooks/use-mobile";
import { formatCurrency } from "@/lib/auth-utils";
import { WeeklyRecap } from "@/components/WeeklyRecap";
import { 
  ShoppingBag, 
  Heart, 
  Clock, 
  CheckCircle,
  Package,
  CreditCard,
  MapPin,
  Phone,
  Star,
  MessageCircle,
  Truck,
  TrendingUp,
  Target,
  Search,
  Bell,
  AlertTriangle,
  Settings,
  User,
  DollarSign,
  PiggyBank,
  Zap,
  BarChart3,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Eye,
  Plus,
  Sparkles,
  Building2,
  Wallet,
  PlusCircle,
  Store,
  Users,
  Shield,
  Brain
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

// Import transaction and credit types from shared schema
type TransactionWithDetails = any;
type CreditLedgerWithDetails = any;

export default function UnifiedBuyerDashboard() {
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const [priceHubExpanded, setPriceHubExpanded] = useState(false);
  const [moneyHubExpanded, setMoneyHubExpanded] = useState(false);
  const [alertsExpanded, setAlertsExpanded] = useState(false);

  // Consolidate all buyer data queries
  const { data: transactions, isLoading: transactionsLoading } = useQuery<TransactionWithDetails[]>({
    queryKey: ["/api/transactions/buyer", user?.id],
    enabled: !!user?.id,
  });

  const { data: creditLedger, isLoading: creditLoading } = useQuery<CreditLedgerWithDetails[]>({
    queryKey: ["/api/credit-ledger/buyer", user?.id],
    enabled: !!user?.id,
  });

  const { data: priceAlerts } = useQuery({
    queryKey: ["/api/price-alerts", user?.id],
    enabled: !!user?.id,
  });

  const { data: moneyData } = useQuery({
    queryKey: ['/api/money-hub'],
    enabled: !!user?.id,
  });

  const { data: dailyHighlight } = useQuery({
    queryKey: ['/api/price-check/daily-highlight', 'Accra'],
  });

  const { data: trendingProducts } = useQuery({
    queryKey: ['/api/price-check/trending', 'Accra'],
  });

  // Calculate comprehensive stats
  const stats = {
    totalOrders: transactions?.length || 0,
    completedOrders: transactions?.filter((t: any) => t.orderStatus === 'delivered').length || 0,
    pendingOrders: transactions?.filter((t: any) => t.orderStatus === 'pending').length || 0,
    totalSpent: transactions?.reduce((sum: number, t: any) => sum + parseFloat(t.totalAmount), 0) || 0,
    creditOwed: creditLedger?.filter((c: any) => c.status === 'active').reduce((sum: number, c: any) => sum + parseFloat(c.remainingAmount), 0) || 0,
    totalSavings: 189.50,
    activeAlerts: (priceAlerts as any)?.filter ? (priceAlerts as any).filter((a: any) => a.active)?.length || 0 : 0,
    digitalSafeBalance: (moneyData as any)?.digitalSafeBalance || 0,
  };

  // Enhanced gamification
  const userLevel = 12;
  const xpProgress = 850;
  const xpToNext = 1000;
  const empawaCoins = 1247;
  const currentStreak = 7;

  const recentAchievements = [
    { id: 1, title: "Savvy Shopper", description: "Saved 20% on 5 purchases", icon: "💰", earned: "2 days ago" },
    { id: 2, title: "Smart Buyer", description: "Used price alerts 10 times", icon: "📈", earned: "Today" },
    { id: 3, title: "Community Member", description: "Followed 10 sellers", icon: "👥", earned: "1 week ago" }
  ];

  if (!user || user.role !== 'buyer') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <ShoppingBag className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Buyer Only</h2>
          <p className="text-gray-600 dark:text-gray-400">This dashboard is only available for buyers</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-32" data-testid="unified-buyer-dashboard">
      <Navigation />
      
      <div className="max-w-7xl mx-auto p-4 space-y-6">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center space-x-3 mb-2">
            <ShoppingBag className="w-8 h-8 text-ghana-green" />
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              My Shopping Hub
            </h1>
            <Badge className="bg-ghana-green text-white">All-in-One</Badge>
          </div>
          <p className="text-gray-600 dark:text-gray-400">
            Shop smart, save money, and discover the best deals - everything in one place
          </p>
        </div>

        {/* Weekly Recap */}
        <WeeklyRecap />

        {/* Buyer Overview Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <DollarSign className="w-6 h-6 text-green-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-green-600">GH₵{stats.totalSavings.toFixed(0)}</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Saved</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <ShoppingBag className="w-6 h-6 text-blue-600 mx-auto mb-2" />
              <div className="text-2xl font-bold">{stats.totalOrders}</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Orders</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <Bell className="w-6 h-6 text-purple-600 mx-auto mb-2" />
              <div className="text-2xl font-bold">{stats.activeAlerts}</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Price Alerts</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <PiggyBank className="w-6 h-6 text-orange-600 mx-auto mb-2" />
              <div className="text-2xl font-bold">GH₵{stats.digitalSafeBalance.toFixed(0)}</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Digital Safe</p>
            </CardContent>
          </Card>
        </div>

        {/* Gamification & Level Section */}
        <Card className="border-ghana-green/20">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-ghana-green" />
              <span>Your Progress</span>
              <Badge className="bg-ghana-green text-white">Level {userLevel}</Badge>
            </CardTitle>
            <CardDescription>Keep shopping smart to earn rewards and level up!</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* XP Progress */}
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Experience Points</span>
                  <span>{xpProgress}/{xpToNext} XP</span>
                </div>
                <Progress value={(xpProgress / xpToNext) * 100} className="h-2 mb-2" />
                <p className="text-xs text-muted-foreground">Complete price checks to earn XP</p>
              </div>
              
              {/* Empawa Coins */}
              <div className="text-center">
                <div className="text-2xl font-bold text-ghana-green mb-1">{empawaCoins}</div>
                <div className="text-sm text-muted-foreground">Empawa Coins</div>
                <Button size="sm" variant="outline" className="mt-2">
                  <Zap className="h-4 w-4 mr-1" />
                  Spend Coins
                </Button>
              </div>
              
              {/* Streak */}
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600 mb-1">{currentStreak}</div>
                <div className="text-sm text-muted-foreground">Day Streak</div>
                <div className="text-xs text-orange-600 mt-1">🔥 Keep it up!</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Price Check Hub - Expandable */}
        <Collapsible open={priceHubExpanded} onOpenChange={setPriceHubExpanded}>
          <Card className="border-blue-200">
            <CollapsibleTrigger asChild>
              <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Search className="w-5 h-5 text-blue-600" />
                    <CardTitle>Price Check Hub</CardTitle>
                    <Badge className="bg-blue-100 text-blue-800">Save Money</Badge>
                  </div>
                  {priceHubExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </div>
                <CardDescription>Compare prices, set alerts, and discover the best deals in your area</CardDescription>
              </CardHeader>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <CardContent className="pt-0">
                {/* Quick Price Search */}
                <div className="mb-6">
                  <div className="flex space-x-3">
                    <Input 
                      placeholder="Search for products (e.g., Rice, Gari, Tomatoes)" 
                      className="flex-1"
                    />
                    <Button className="bg-blue-600 hover:bg-blue-700">
                      <Search className="h-4 w-4 mr-2" />
                      Check Price
                    </Button>
                  </div>
                </div>

                {/* Daily Highlight */}
                {dailyHighlight && (dailyHighlight as any)?.text && (
                  <Card className="mb-4 bg-blue-50 dark:bg-blue-900/20">
                    <CardContent className="p-4">
                      <div className="flex items-center space-x-2 mb-2">
                        <Zap className="h-4 w-4 text-blue-600" />
                        <span className="font-medium text-blue-800 dark:text-blue-200">Today's Deal Alert</span>
                      </div>
                      <p className="text-sm">{(dailyHighlight as any).text}</p>
                    </CardContent>
                  </Card>
                )}

                {/* Price Tools Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Link href="/price-check-hub">
                    <Button variant="outline" className="w-full h-16 flex-col gap-2">
                      <BarChart3 className="h-6 w-6" />
                      <span className="text-sm">Advanced Price Check</span>
                    </Button>
                  </Link>
                  <Link href="/buyer-alerts">
                    <Button variant="outline" className="w-full h-16 flex-col gap-2">
                      <Bell className="h-6 w-6" />
                      <span className="text-sm">Manage Alerts</span>
                    </Button>
                  </Link>
                  <Button variant="outline" className="w-full h-16 flex-col gap-2">
                    <MapPin className="h-6 w-6" />
                    <span className="text-sm">Nearby Sellers</span>
                  </Button>
                </div>
              </CardContent>
            </CollapsibleContent>
          </Card>
        </Collapsible>

        {/* Money Management Hub - Expandable */}
        <Collapsible open={moneyHubExpanded} onOpenChange={setMoneyHubExpanded}>
          <Card className="border-green-200">
            <CollapsibleTrigger asChild>
              <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Wallet className="w-5 h-5 text-green-600" />
                    <CardTitle>Money Management</CardTitle>
                    <Badge className="bg-green-100 text-green-800">Build Wealth</Badge>
                  </div>
                  {moneyHubExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </div>
                <CardDescription>Track savings, manage budget, and build your financial future</CardDescription>
              </CardHeader>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <CardContent className="pt-0">
                {/* Savings Overview */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="font-semibold">Digital Safe</h4>
                        <PiggyBank className="h-5 w-5 text-green-600" />
                      </div>
                      <div className="text-2xl font-bold text-green-600 mb-2">
                        GH₵{stats.digitalSafeBalance.toFixed(2)}
                      </div>
                      <p className="text-sm text-muted-foreground">Auto-saved from purchases</p>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="font-semibold">Monthly Savings</h4>
                        <Target className="h-5 w-5 text-blue-600" />
                      </div>
                      <div className="text-2xl font-bold text-blue-600 mb-2">
                        GH₵{stats.totalSavings.toFixed(2)}
                      </div>
                      <p className="text-sm text-muted-foreground">From smart price checking</p>
                    </CardContent>
                  </Card>
                </div>

                {/* Money Tools Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Link href="/money-hub">
                    <Button variant="outline" className="w-full h-16 flex-col gap-2">
                      <PiggyBank className="h-6 w-6" />
                      <span className="text-sm">Full Money Hub</span>
                    </Button>
                  </Link>
                  <Link href="/digital-safe">
                    <Button variant="outline" className="w-full h-16 flex-col gap-2">
                      <Shield className="h-6 w-6" />
                      <span className="text-sm">Digital Safe</span>
                    </Button>
                  </Link>
                  <Link href="/credit-payment">
                    <Button variant="outline" className="w-full h-16 flex-col gap-2">
                      <CreditCard className="h-6 w-6" />
                      <span className="text-sm">Pay Credit</span>
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </CollapsibleContent>
          </Card>
        </Collapsible>

        {/* Shopping & Orders Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Package className="w-5 h-5 text-purple-600" />
              <span>My Orders & Shopping</span>
            </CardTitle>
            <CardDescription>Track your purchases and discover new products</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Recent Orders */}
              <div>
                <h4 className="font-semibold mb-3 flex items-center">
                  <Clock className="h-4 w-4 mr-2" />
                  Recent Orders
                </h4>
                {transactionsLoading ? (
                  <div className="space-y-2">
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                  </div>
                ) : transactions && transactions.length > 0 ? (
                  <div className="space-y-3">
                    {transactions.slice(0, 3).map((transaction, index) => (
                      <Card key={transaction.id || index} className="p-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">{transaction.productName || `Order #${transaction.id}`}</p>
                            <p className="text-sm text-muted-foreground">
                              GH₵{transaction.totalAmount} • {transaction.orderStatus}
                            </p>
                          </div>
                          <Badge variant={transaction.orderStatus === 'delivered' ? 'default' : 'secondary'}>
                            {transaction.orderStatus}
                          </Badge>
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card className="p-4 text-center">
                    <Package className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No orders yet</p>
                    <Link href="/">
                      <Button size="sm" className="mt-2">Start Shopping</Button>
                    </Link>
                  </Card>
                )}
              </div>

              {/* Quick Actions */}
              <div>
                <h4 className="font-semibold mb-3 flex items-center">
                  <Zap className="h-4 w-4 mr-2" />
                  Quick Actions
                </h4>
                <div className="space-y-3">
                  <Link href="/">
                    <Button variant="outline" className="w-full justify-start">
                      <Store className="h-4 w-4 mr-2" />
                      Browse Products
                    </Button>
                  </Link>
                  <Link href="/stands/discover">
                    <Button variant="outline" className="w-full justify-start">
                      <Users className="h-4 w-4 mr-2" />
                      Discover Sellers
                    </Button>
                  </Link>
                  <Link href="/deliveries">
                    <Button variant="outline" className="w-full justify-start">
                      <Truck className="h-4 w-4 mr-2" />
                      Track Delivery
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Achievement Showcase */}
        <Card className="border-ghana-green/20">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Star className="w-5 h-5 text-ghana-green" />
              <span>Recent Achievements</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {recentAchievements.map(achievement => (
                <Card key={achievement.id} className="p-4 text-center">
                  <div className="text-2xl mb-2">{achievement.icon}</div>
                  <h4 className="font-semibold text-sm">{achievement.title}</h4>
                  <p className="text-xs text-muted-foreground mt-1">{achievement.description}</p>
                  <Badge variant="outline" className="mt-2 text-xs">
                    {achievement.earned}
                  </Badge>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}