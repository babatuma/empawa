import { useState } from "react";
import { Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Navigation } from "@/components/navigation";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useAuth } from "@/hooks/use-auth";
import { useIsMobile } from "@/hooks/use-mobile";
import { formatCurrency } from "@/lib/auth-utils";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  Plus, 
  Package, 
  DollarSign, 
  Users, 
  TrendingUp,
  Edit,
  Trash2,
  Eye,
  MoreHorizontal,
  CreditCard,
  Zap,
  Building2,
  ChevronDown,
  ChevronUp,
  Bell,
  Fingerprint,
  Database,
  Target,
  BarChart3,
  Clock,
  CheckCircle,
  ArrowRight,
  BookOpen
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SellerColorCues, TrustScoreTracker } from "@/components/SellerColorCues";
import { WeeklyRecap } from "@/components/WeeklyRecap";

// Using any types for now since the specific types aren't exported from schema
interface ProductWithSeller {
  id: number;
  name: string;
  price: number;
  isAvailable: boolean;
  [key: string]: any;
}

interface TransactionWithDetails {
  id: number;
  totalAmount: string;
  [key: string]: any;
}

interface CreditLedgerWithDetails {
  id: number;
  status: string;
  remainingAmount: string;
  [key: string]: any;
}

export default function SellerDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isMobile = useIsMobile();
  const [activeTab, setActiveTab] = useState("overview");
  const [creditSectionExpanded, setCreditSectionExpanded] = useState(false);

  const { data: products, isLoading: productsLoading } = useQuery<ProductWithSeller[]>({
    queryKey: ["/api/seller/products"],
    enabled: !!user?.id && user.role === 'seller',
    queryFn: async () => {
      // Use credentials-only auth for seller routes (HTTP-only cookies)
      const response = await fetch('/api/seller/products', {
        credentials: 'include', // Use HTTP-only cookies for auth
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error(`${response.status}: ${await response.text()}`);
      }
      
      const data = await response.json();
      return data.products || [];
    }
  });

  const { data: transactions, isLoading: transactionsLoading } = useQuery<TransactionWithDetails[]>({
    queryKey: ["/api/transactions/seller", user?.id],
    enabled: !!user?.id,
  });

  const { data: creditLedger, isLoading: creditLoading } = useQuery<CreditLedgerWithDetails[]>({
    queryKey: ["/api/credit-ledger/seller", user?.id],
    enabled: !!user?.id,
  });

  // Get credit score data and ledger overview
  const { data: creditScore } = useQuery({
    queryKey: ["/api/credit/flywheel"],
    retry: false,
    queryFn: () => Promise.resolve({
      currentScore: 78,
      scoreChange: 12,
      onTimePayments: 94.2,
      totalCustomers: 47,
      averageSaleSize: 103.19,
      loanReadiness: { amount: 7500, isReady: false }
    })
  });

  const { data: ledgerOverview } = useQuery({
    queryKey: ['/api/ledger/summary'],
    enabled: !!user && user.role === 'seller',
  });

  // Edit product mutation
  const editProductMutation = useMutation({
    mutationFn: async ({ productId, data }: { productId: number, data: any }) => {
      return apiRequest(`/api/seller/products/edit/${productId}`, "PATCH", data);
    },
    onSuccess: () => {
      toast({
        title: "Product updated successfully!",
        description: "Your product changes have been saved.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/seller/products"] });
    },
    onError: (error) => {
      toast({
        title: "Failed to update product",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive",
      });
    },
  });

  // Delete product mutation
  const deleteProductMutation = useMutation({
    mutationFn: async (productId: number) => {
      return apiRequest(`/api/seller/products/delete/${productId}`, "DELETE");
    },
    onSuccess: () => {
      toast({
        title: "Product deleted successfully!",
        description: "Your product has been removed from the marketplace.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/seller/products"] });
    },
    onError: (error) => {
      toast({
        title: "Failed to delete product",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive",
      });
    },
  });

  // Calculate comprehensive dashboard stats - with defensive programming for API failures
  const safeProducts = Array.isArray(products) ? products : [];
  const safeTransactions = Array.isArray(transactions) ? transactions : [];
  const safeCreditLedger = Array.isArray(creditLedger) ? creditLedger : [];
  
  const stats = {
    totalProducts: safeProducts.length,
    activeProducts: safeProducts.filter(p => p.isAvailable).length,
    totalSales: safeTransactions.reduce((sum, t) => sum + parseFloat(t.totalAmount), 0),
    creditOut: safeCreditLedger.filter(c => c.status === 'active').reduce((sum, c) => sum + parseFloat(c.remainingAmount), 0),
    overdueCredits: safeCreditLedger.filter(c => c.status === 'overdue').length,
    overdueAmount: safeCreditLedger.filter(c => c.status === 'overdue').reduce((sum, c) => sum + parseFloat(c.remainingAmount), 0),
    onTimeCredits: safeCreditLedger.filter(c => c.status === 'paid').length,
    // Credit specific stats
    totalCreditSales: (ledgerOverview as any)?.totalCreditSales || 0,
    activeCreditCustomers: (ledgerOverview as any)?.activeCreditCustomers || 0,
    paymentRate: (ledgerOverview as any)?.paymentRate || 85,
  };

  if (!user || user.role !== 'seller') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
            <p className="text-muted-foreground">This page is only available to sellers.</p>
            <Link href="/" className="mt-4 inline-block">
              <Button>Go Home</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Business Summary Header Component
  const BusinessSummaryHeader = () => {
    return (
      <Card className="mb-6 bg-gradient-to-r from-ghana-green/5 to-ghana-gold/5 border-ghana-green/20">
        <CardContent className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-6 text-sm">
              <div className="flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-ghana-green" />
                <div>
                  <div className="font-semibold text-ghana-green">
                    {formatCurrency(stats.totalSales)}
                  </div>
                  <div className="text-xs text-muted-foreground">Total Sales</div>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <Package className="h-5 w-5 text-blue-600" />
                <div>
                  <div className="font-semibold text-blue-600">
                    {stats.activeProducts}
                  </div>
                  <div className="text-xs text-muted-foreground">Active Products</div>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-purple-600" />
                <div>
                  <div className="font-semibold text-purple-600">
                    {stats.onTimeCredits}
                  </div>
                  <div className="text-xs text-muted-foreground">Happy Customers</div>
                </div>
              </div>
            </div>
            
            <div className="flex gap-2">
              <Link href="/record-sale">
                <Button className="bg-ghana-green hover:bg-ghana-green/90" data-testid="record-sale-quick">
                  <Plus className="h-4 w-4 mr-2" />
                  Record Sale
                </Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const OverviewTab = () => (
    <div className="space-y-6">
      {/* Weekly Recap */}
      <WeeklyRecap className="" />
      
      {/* Trust Score Tracker */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <TrustScoreTracker 
              currentScore={8.4}
              previousScore={7.9}
              trend="up"
              className="flex-1"
            />
            <div className="text-right">
              <div className="text-xs text-muted-foreground">This month</div>
              <div className="text-sm font-medium text-ghana-green">+0.5 improvement</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Business Performance Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Sales Performance */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-ghana-green" />
              Sales Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Total Sales</span>
                <span className="font-semibold text-ghana-green">{formatCurrency(stats.totalSales)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Credit Outstanding</span>
                <span className="font-semibold text-orange-600">{formatCurrency(stats.creditOut)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Overdue Amount</span>
                <span className="font-semibold text-red-600">{formatCurrency(stats.overdueAmount)}</span>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Products Overview */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Package className="h-5 w-5 text-blue-600" />
              Products
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Total Products</span>
                <span className="font-semibold">{stats.totalProducts}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Active Products</span>
                <span className="font-semibold text-ghana-green">{stats.activeProducts}</span>
              </div>
              <Link href="/add-product">
                <Button size="sm" className="w-full mt-2">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Product
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
        
        {/* Customer Trust */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Users className="h-5 w-5 text-purple-600" />
              Customer Trust
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">On-Time Payments</span>
                <span className="font-semibold text-ghana-green">{stats.onTimeCredits}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Overdue Payments</span>
                <span className="font-semibold text-red-600">{stats.overdueCredits}</span>
              </div>
              <Link href="/seller-receivables">
                <Button size="sm" variant="outline" className="w-full mt-2">
                  <Eye className="h-4 w-4 mr-2" />
                  View Details
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Credit Management Section - Expandable */}
      <Collapsible open={creditSectionExpanded} onOpenChange={setCreditSectionExpanded}>
        <Card className="border-ghana-green/20">
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <CreditCard className="w-5 h-5 text-ghana-green" />
                  <CardTitle>Credit Management Hub</CardTitle>
                  <Badge className="bg-ghana-green text-white">Complete Suite</Badge>
                </div>
                {creditSectionExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </div>
              <CardDescription>Everything you need to manage credit sales and grow your business</CardDescription>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="pt-0">
              {/* Credit Overview Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <Card>
                  <CardContent className="p-4 text-center">
                    <DollarSign className="w-6 h-6 text-green-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold">GHS {stats.totalCreditSales}</div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Credit Sales</p>
                    <SellerColorCues 
                      receivableAmount={42.50}
                      daysPastDue={3}
                      className="mt-2 justify-center"
                    />
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <Users className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold">{stats.activeCreditCustomers}</div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Credit Customers</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <Target className="w-6 h-6 text-purple-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold">{creditScore?.currentScore || 50}</div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Credit Score</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <BarChart3 className="w-6 h-6 text-orange-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold">{stats.paymentRate}%</div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Payment Rate</p>
                  </CardContent>
                </Card>
              </div>

              {/* Credit Tools Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { icon: Plus, title: "Record Sales", description: "Quick sale entry for cash & credit", href: "/record-sale", color: "bg-blue-500" },
                  { icon: Bell, title: "Get Paid Faster", description: "Automatic payment reminders", href: "/payment-reminders", color: "bg-orange-500" },
                  { icon: Fingerprint, title: "Business History", description: "Your complete sales record", href: "/financial-fingerprint", color: "bg-purple-500" },
                  { icon: TrendingUp, title: "Business Score", description: "Track your business growth", href: "/dynamic-credit-score", color: "bg-green-500" },
                  { icon: CreditCard, title: "Get Funding", description: "Access loans from partner banks", href: "/loan-gateway", color: "bg-red-500" },
                  { icon: Database, title: "Advanced Analytics", description: "Deep-dive credit analytics & AI insights", href: "/credit-ledger", color: "bg-purple-600" }
                ].map((tool, index) => {
                  const Icon = tool.icon;
                  return (
                    <Link key={tool.href} href={tool.href}>
                      <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-ghana-green/50" data-testid={`credit-tool-${index + 1}`}>
                        <CardContent className="p-4">
                          <div className="flex items-start space-x-3">
                            <div className={`w-10 h-10 rounded-lg ${tool.color} flex items-center justify-center`}>
                              <Icon className="w-5 h-5 text-white" />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <h3 className="font-semibold">{tool.title}</h3>
                                <div className="flex items-center space-x-1">
                                  <CheckCircle className="w-4 h-4 text-green-600" />
                                  <ArrowRight className="w-4 h-4 text-gray-400" />
                                </div>
                              </div>
                              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                {tool.description}
                              </p>
                              <Badge variant="outline" className="mt-2 text-xs">
                                Ready to Use
                              </Badge>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  );
                })}
              </div>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>
      
      {/* Credit Score Section - Simplified */}
      {creditScore && (
        <Card className="border-ghana-green/20">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Zap className="w-5 h-5 text-ghana-green" />
              <span>Business Credit Score</span>
            </CardTitle>
            <CardDescription>Track your business creditworthiness for future loans</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-center">
                <div className="text-3xl font-bold text-ghana-green mb-1">
                  {creditScore.currentScore}
                </div>
                <div className="text-sm text-muted-foreground">Current Score</div>
              </div>
              
              <div className="flex-1 mx-8">
                <div className="flex justify-between text-sm mb-2">
                  <span>Progress to Loan Eligibility</span>
                  <span>80 target</span>
                </div>
                <Progress value={(creditScore.currentScore / 80) * 100} className="h-2" />
              </div>
              
              <div className="text-center">
                <div className="text-lg font-bold text-blue-600 mb-1">
                  GHS {creditScore.loanReadiness.amount.toLocaleString()}
                </div>
                <div className="text-sm text-muted-foreground mb-3">
                  Potential Loan
                </div>
                <Link href="/record-sale">
                  <Button size="sm" className="bg-ghana-green hover:bg-ghana-green/90">
                    Record Sale
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common business tasks</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Link href="/record-sale">
              <Button variant="outline" className="h-20 flex-col gap-2 w-full">
                <Plus className="h-5 w-5" />
                <span className="text-sm">Record Sale</span>
              </Button>
            </Link>
            <Link href="/add-product">
              <Button variant="outline" className="h-20 flex-col gap-2 w-full">
                <Package className="h-5 w-5" />
                <span className="text-sm">Add Product</span>
              </Button>
            </Link>
            <Link href="/seller-receivables">
              <Button variant="outline" className="h-20 flex-col gap-2 w-full">
                <CreditCard className="h-5 w-5" />
                <span className="text-sm">View Receivables</span>
              </Button>
            </Link>
            <Link href="/inventory">
              <Button variant="outline" className="h-20 flex-col gap-2 w-full">
                <Building2 className="h-5 w-5" />
                <span className="text-sm">Manage Inventory</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const ProductsTab = () => (
    <div className="space-y-6">
      {safeProducts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {safeProducts.map((product: any) => (
            <Card key={product.id} className="group hover:shadow-lg transition-shadow">
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground mb-1" data-testid={`product-name-${product.id}`}>
                      {product.name}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-2">
                      {product.description?.length > 50 
                        ? `${product.description.substring(0, 50)}...`
                        : product.description || "No description"
                      }
                    </p>
                    <div className="flex items-center space-x-4 text-sm">
                      <span className="font-semibold text-ghana-green">
                        {formatCurrency(product.price)}
                      </span>
                      <Badge variant={product.isAvailable ? "default" : "secondary"}>
                        {product.isAvailable ? "Available" : "Unavailable"}
                      </Badge>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" data-testid={`product-menu-${product.id}`}>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => window.open(`/product/${product.id}`, '_blank')}>
                        <Eye className="w-4 h-4 mr-2" />
                        View Product
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => {
                        // TODO: Implement edit dialog/modal
                        toast({
                          title: "Edit Product",
                          description: `Editing functionality for "${product.name}" will be implemented soon.`,
                        });
                      }}>
                        <Edit className="w-4 h-4 mr-2" />
                        Edit Product
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        className="text-red-600"
                        onClick={() => {
                          if (window.confirm(`Are you sure you want to delete "${product.name}"? This action cannot be undone.`)) {
                            deleteProductMutation.mutate(product.id);
                          }
                        }}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete Product
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-12 text-center" data-testid="no-products">
            <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No products yet</h3>
            <p className="text-muted-foreground mb-6">Start building your store by adding your first product</p>
            <Link href="/add-product">
              <Button className="bg-ghana-green hover:bg-ghana-green/90">
                <Plus className="w-4 h-4 mr-2" />
                Add Your First Product
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );

  return (
    <div className={`min-h-screen bg-background ${isMobile ? 'pb-20' : ''}`}>
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="dashboard-title">
            My Business
          </h1>
          <p className="text-muted-foreground">
            Welcome back, {(user as any)?.businessName || user.name}! Grow your business with Empawa.
          </p>
        </div>
        
        {/* MVP Business Header - Simplified */}
        <Card className="mb-6 bg-gradient-to-r from-ghana-green/5 to-ghana-gold/5 border-ghana-green/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-ghana-green">My Shop Dashboard</h2>
                <p className="text-sm text-muted-foreground">Today's business overview</p>
              </div>
              <Link href="/record-sale">
                <Button className="bg-ghana-green hover:bg-ghana-green/90" data-testid="record-sale-quick">
                  <Plus className="h-4 w-4 mr-2" />
                  Record Sale
                </Button>
              </Link>
            </div>
            
            {/* Quick MVP Stats */}
            <div className="grid grid-cols-3 gap-4 mt-4">
              <div className="text-center">
                <div className="text-lg font-bold text-ghana-green">{formatCurrency(stats.totalSales)}</div>
                <div className="text-xs text-muted-foreground">Today's Sales</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-orange-600">{formatCurrency(stats.creditOut)}</div>
                <div className="text-xs text-muted-foreground">Credit Out</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-purple-600">{stats.onTimeCredits}</div>
                <div className="text-xs text-muted-foreground">Happy Customers</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="today" data-testid="tab-today">Today's Sales</TabsTrigger>
            <TabsTrigger value="receivables" data-testid="tab-receivables">Who Owes Me</TabsTrigger>
            <TabsTrigger value="products" data-testid="tab-products">My Products ({stats.totalProducts})</TabsTrigger>
          </TabsList>

          <TabsContent value="today" className="space-y-6">
            {/* Today's Sales Tab - MVP Simple */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Clock className="w-5 h-5 text-blue-600" />
                  <span>Today's Activity</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Business Safe Balance - View Only */}
                  <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-green-800 dark:text-green-200">Business Safe Balance</p>
                        <p className="text-sm text-green-600 dark:text-green-400">Auto-saved from cash sales</p>
                      </div>
                      <div className="text-2xl font-bold text-green-600">GH₵{((stats.totalSales || 0) * 0.15).toFixed(2)}</div>
                    </div>
                  </div>
                  
                  {/* Today's Summary */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-center">
                      <div className="text-lg font-bold text-blue-600">2</div>
                      <div className="text-sm text-blue-700 dark:text-blue-300">Cash Sales</div>
                    </div>
                    <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg text-center">
                      <div className="text-lg font-bold text-orange-600">1</div>
                      <div className="text-sm text-orange-700 dark:text-orange-300">Credit Sales</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="receivables" className="space-y-6">
            {/* Who Owes Me Tab - CHUNK 5 Integration */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <CreditCard className="w-5 h-5 text-orange-600" />
                  <span>Who Owes Me Money</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {(creditLedger || []).filter(c => c.status === 'active' || c.status === 'overdue').map((credit: any, index: number) => (
                    <div key={credit.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div>
                        <p className="font-medium">{credit.customerName || `Customer ${index + 1}`}</p>
                        <p className="text-sm text-muted-foreground">Due: {credit.dueDate || 'No due date'}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-orange-600">GH₵{credit.remainingAmount}</p>
                        <Button size="sm" variant="outline" className="mt-1 text-xs">
                          <Bell className="w-3 h-3 mr-1" />
                          Send Reminder
                        </Button>
                      </div>
                    </div>
                  ))}
                  {(creditLedger || []).filter(c => c.status === 'active' || c.status === 'overdue').length === 0 && (
                    <div className="text-center py-8">
                      <CreditCard className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                      <p className="text-muted-foreground">No outstanding credit sales</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="products" className="space-y-6">
            <ProductsTab />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}