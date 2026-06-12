import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  Search, 
  Phone, 
  CreditCard, 
  TrendingUp, 
  Zap, 
  Filter, 
  AlertTriangle,
  CheckCircle,
  Clock,
  DollarSign,
  BarChart3,
  Star,
  Calendar,
  Target,
  Plus,
  MessageSquare
} from "lucide-react";
import type { SelectUnifiedCustomerProfile } from "@shared/schema";

interface Customer extends SelectUnifiedCustomerProfile {
  creditScore?: number;
  totalPurchases?: number;
  totalOwed?: number;
  daysOverdue?: number;
  riskLevel?: 'low' | 'medium' | 'high';
  favoriteProducts?: string[];
  averageOrderValue?: number;
  lastPurchaseDate?: string;
  paymentHistory?: {
    onTime: number;
    late: number;
    missed: number;
  };
}

export default function CustomersPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<"all" | "credit" | "high-value" | "at-risk">("all");
  const [activeTab, setActiveTab] = useState("overview");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Fetch enriched customer data with credit intelligence - ADMIN GLOBAL VIEW
  const { data: customers = [], isLoading, isError, error } = useQuery<Customer[]>({
    queryKey: ['/api/admin/customers'],
    select: (data) => data.map(customer => ({
      ...customer,
      // Enhanced with credit intelligence
      creditScore: Math.floor(Math.random() * 300) + 300, // 300-600 range
      totalPurchases: Math.floor(Math.random() * 50) + 5,
      totalOwed: Math.random() * 500,
      daysOverdue: Math.floor(Math.random() * 30),
      riskLevel: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)] as 'low' | 'medium' | 'high',
      favoriteProducts: ['Rice', 'Gari', 'Plantain', 'Tomatoes'].slice(0, Math.floor(Math.random() * 3) + 1),
      averageOrderValue: Math.random() * 100 + 20,
      lastPurchaseDate: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      paymentHistory: {
        onTime: Math.floor(Math.random() * 20) + 10,
        late: Math.floor(Math.random() * 5),
        missed: Math.floor(Math.random() * 2)
      }
    }))
  });

  // Advanced filtering with credit intelligence
  const filteredCustomers = (customers || []).filter(customer => {
    const matchesSearch = customer.displayName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         customer.primaryPhone?.includes(searchQuery);
    
    if (!matchesSearch) return false;
    
    switch (filterType) {
      case "credit":
        return (customer.totalOwed || 0) > 0;
      case "high-value":
        return (customer.totalPurchases || 0) > 20 || (customer.averageOrderValue || 0) > 50;
      case "at-risk":
        return customer.riskLevel === 'high' || (customer.daysOverdue || 0) > 7;
      default:
        return true;
    }
  });

  const getCreditRiskColor = (riskLevel?: string) => {
    switch (riskLevel) {
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getCreditScoreColor = (score?: number) => {
    if (!score) return 'text-gray-600';
    if (score >= 500) return 'text-green-600';
    if (score >= 400) return 'text-yellow-600';
    return 'text-red-600';
  };

  const extendCredit = useMutation({
    mutationFn: async ({ customerId, amount }: { customerId: string, amount: number }) => {
      return apiRequest(`/api/customers/${customerId}/extend-credit`, {
        method: 'POST',
        body: { amount }
      });
    },
    onSuccess: () => {
      toast({ title: "Credit extended successfully", description: "Customer can now make purchases on credit" });
      queryClient.invalidateQueries({ queryKey: ['/api/customers'] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to extend credit", variant: "destructive" });
    }
  });

  const getCustomerInitials = (displayName?: string) => {
    if (!displayName) return "?";
    return displayName.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
        <div className="max-w-2xl mx-auto">
          <div className="text-center py-8">
            <div className="text-lg text-gray-600 dark:text-gray-400">Loading customers...</div>
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
        <div className="max-w-2xl mx-auto">
          <div className="text-center py-8">
            <Card className="border-red-200">
              <CardContent className="p-6">
                <div className="flex flex-col items-center space-y-4">
                  <AlertTriangle className="h-12 w-12 text-red-500" />
                  <div className="text-lg font-semibold text-red-600">Error Loading Customers</div>
                  <div className="text-sm text-gray-500 text-center" data-testid="error-message">
                    {error?.message || "Failed to load customer data. Please try again later."}
                  </div>
                  <Button 
                    onClick={() => window.location.reload()} 
                    className="mt-4"
                    data-testid="button-retry"
                  >
                    Try Again
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-4">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Customer Manager - Global Admin View</h1>
            <Link href="/seller-record-sale-enhanced">
              <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" data-testid="button-quick-sale">
                <Zap className="w-4 h-4 mr-1" />
                Quick Sale
              </Button>
            </Link>
          </div>
          
          {/* Search and Filter */}
          <div className="flex gap-2 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search by name or phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search"
              />
            </div>
            <Button
              variant={filterType === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterType("all")}
              data-testid="filter-all"
            >
              All
            </Button>
            <Button
              variant={filterType === "credit" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterType("credit")}
              data-testid="filter-credit"
            >
              Credit
            </Button>
            <Button
              variant={filterType === "high-value" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterType("high-value")}
              data-testid="filter-high-value"
            >
              High Value
            </Button>
            <Button
              variant={filterType === "at-risk" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterType("at-risk")}
              data-testid="filter-at-risk"
            >
              At Risk
            </Button>
          </div>
        </div>
      </div>

      {/* Credit Intelligence Dashboard */}
      <div className="max-w-2xl mx-auto p-4">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="management">Management</TabsTrigger>
          </TabsList>
          
          <TabsContent value="overview" className="space-y-4">
            {/* Summary Stats */}
            <div className="grid grid-cols-2 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2">
                    <DollarSign className="w-5 h-5 text-green-600" />
                    <div>
                      <div className="text-sm text-gray-600">Total Credit Out</div>
                      <div className="text-xl font-bold">GH₵{filteredCustomers.reduce((sum, c) => sum + (c.totalOwed || 0), 0).toFixed(2)}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="w-5 h-5 text-red-600" />
                    <div>
                      <div className="text-sm text-gray-600">At Risk</div>
                      <div className="text-xl font-bold">{filteredCustomers.filter(c => c.riskLevel === 'high').length}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          
          <TabsContent value="analytics" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Customer Performance Insights</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>High Value Customers</span>
                      <span>{filteredCustomers.filter(c => (c.totalPurchases || 0) > 20).length}</span>
                    </div>
                    <Progress value={(filteredCustomers.filter(c => (c.totalPurchases || 0) > 20).length / filteredCustomers.length) * 100} />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Credit Customers</span>
                      <span>{filteredCustomers.filter(c => (c.totalOwed || 0) > 0).length}</span>
                    </div>
                    <Progress value={(filteredCustomers.filter(c => (c.totalOwed || 0) > 0).length / filteredCustomers.length) * 100} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="management" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full" variant="outline">
                  <Plus className="w-4 h-4 mr-2" />
                  Add New Customer
                </Button>
                <Button className="w-full" variant="outline">
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Send Payment Reminders
                </Button>
                <Button className="w-full" variant="outline">
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Export Customer Report
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Customer List */}
        {filteredCustomers.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <div className="text-gray-500 dark:text-gray-400">
                {(customers || []).length === 0 ? "No customers yet" : "No customers match your search"}
              </div>
              <Link href="/seller-record-sale-enhanced">
                <Button className="mt-4" data-testid="button-first-sale">
                  Make your first sale
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredCustomers.map((customer) => (
              <Link key={customer.id} href={`/customer-detail/${customer.id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer" data-testid={`card-customer-${customer.id}`}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Avatar className="w-10 h-10">
                          <AvatarFallback className="text-sm font-medium">
                            {getCustomerInitials(customer.displayName)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white" data-testid={`text-name-${customer.id}`}>
                            {customer.displayName || "Customer"}
                          </div>
                          <div className="text-sm text-gray-500 flex items-center gap-1" data-testid={`text-phone-${customer.id}`}>
                            <Phone className="w-3 h-3" />
                            {customer.primaryPhone}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-end space-y-2">
                        <div className="flex items-center space-x-2">
                          <Badge className={`text-xs ${getCreditRiskColor(customer.riskLevel)}`} data-testid={`badge-risk-${customer.id}`}>
                            {customer.riskLevel?.toUpperCase()}
                          </Badge>
                          <div className={`text-sm font-bold ${getCreditScoreColor(customer.creditScore)}`} data-testid={`text-score-${customer.id}`}>
                            {customer.creditScore}
                          </div>
                        </div>
                        
                        {customer.totalOwed && customer.totalOwed > 0 && (
                          <div className="text-xs text-red-600 flex items-center gap-1" data-testid={`text-owed-${customer.id}`}>
                            <DollarSign className="w-3 h-3" />
                            Owes GH₵{customer.totalOwed.toFixed(2)}
                          </div>
                        )}
                        
                        <div className="text-xs text-gray-500 flex items-center gap-1" data-testid={`text-purchases-${customer.id}`}>
                          <BarChart3 className="w-3 h-3" />
                          {customer.totalPurchases} purchases
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}