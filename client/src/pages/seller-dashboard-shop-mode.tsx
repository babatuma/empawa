import React from 'react';
import { Link } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SellerRegistryStatusCard } from '@/components/SellerRegistryStatusCard';
import { 
  DollarSign, 
  Plus, 
  CreditCard,
  Package,
  Truck,
  Store,
  BarChart3,
  Settings,
  MessageSquare,
  ArrowRight,
  TrendingUp,
  Users
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';

// Format currency helper
const formatCurrency = (amount: number) => `GH₵${amount.toFixed(2)}`;

export default function SellerDashboardShopMode() {
  // Fetch comprehensive dashboard data
  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ['/api/seller'],
    queryFn: () => Promise.resolve({
      todaySales: 445.50,
      totalOwed: 1240.75,
      overdueCount: 5,
      totalProducts: 34,
      lowStockItems: 8,
      pendingOrders: 12,
      ambassadorName: 'Jennifer',
      monthlyRevenue: 8340.25,
      customerCount: 67
    }),
    staleTime: 30000
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }
  
  const { 
    todaySales, 
    totalOwed, 
    overdueCount, 
    totalProducts,
    lowStockItems,
    pendingOrders,
    ambassadorName,
    monthlyRevenue,
    customerCount
  } = dashboardData || {};

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-24">
      <div className="max-w-4xl mx-auto p-4 space-y-6">
        
        {/* BUSINESS OVERVIEW - Comprehensive */}
        <Card className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl font-bold mb-1">Business Dashboard</h1>
                <div className="text-blue-200">Complete business management</div>
              </div>
              <Store className="w-10 h-10 text-blue-200" />
            </div>
            
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-3xl font-bold">{formatCurrency(todaySales || 0)}</div>
                <div className="text-blue-200 text-sm">Today's Sales</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold">{formatCurrency(monthlyRevenue || 0)}</div>
                <div className="text-blue-200 text-sm">Monthly Revenue</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold">{customerCount || 0}</div>
                <div className="text-blue-200 text-sm">Customers</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* PRIMARY ACTIONS COLUMN */}
          <div className="lg:col-span-2 space-y-4">
            
            {/* Core Actions Grid */}
            <div className="grid grid-cols-2 gap-4">
              
              {/* Record Sale */}
              <Link href="/seller/record-sale">
                <Card className="h-24 bg-blue-600 hover:bg-blue-700 text-white cursor-pointer transition-all active:scale-95">
                  <CardContent className="p-4 flex items-center justify-center">
                    <div className="text-center">
                      <Plus className="w-6 h-6 mx-auto mb-1" />
                      <div className="font-bold">Record Sale</div>
                    </div>
                  </CardContent>
                </Card>
              </Link>

              {/* Add Product */}
              <Link href="/seller/add-product">
                <Card className="h-24 bg-green-600 hover:bg-green-700 text-white cursor-pointer transition-all active:scale-95">
                  <CardContent className="p-4 flex items-center justify-center">
                    <div className="text-center">
                      <Package className="w-6 h-6 mx-auto mb-1" />
                      <div className="font-bold">Add Product</div>
                    </div>
                  </CardContent>
                </Card>
              </Link>

              {/* Inventory */}
              <Link href="/inventory">
                <Card className="h-24 bg-purple-600 hover:bg-purple-700 text-white cursor-pointer transition-all active:scale-95">
                  <CardContent className="p-4 flex items-center justify-center">
                    <div className="text-center">
                      <Store className="w-6 h-6 mx-auto mb-1" />
                      <div className="font-bold">Inventory</div>
                      {(lowStockItems || 0) > 0 && (
                        <Badge className="absolute -top-1 -right-1 bg-red-500 text-white text-xs">
                          {lowStockItems}
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>

              {/* Reference Codes */}
              <Link href="/seller/reference-management">
                <Card className="h-24 bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer transition-all active:scale-95">
                  <CardContent className="p-4 flex items-center justify-center">
                    <div className="text-center">
                      <BarChart3 className="w-6 h-6 mx-auto mb-1" />
                      <div className="font-bold">Reference Hub</div>
                      <div className="text-xs opacity-75">AI Analytics</div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </div>

            {/* Who Owes Me - Prominent Secondary Action */}
            <Link href="/seller/receivables">
              <Card className="bg-gradient-to-r from-red-500 to-orange-500 text-white cursor-pointer hover:shadow-lg transition-all">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <CreditCard className="w-8 h-8" />
                      <div>
                        <div className="text-xl font-bold">WHO OWES ME</div>
                        <div className="text-orange-100">Track credit sales</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold">{formatCurrency(totalOwed || 0)}</div>
                      {(overdueCount || 0) > 0 && (
                        <div className="text-orange-200 text-sm">{overdueCount} overdue</div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          </div>

          {/* BUSINESS INSIGHTS SIDEBAR */}
          <div className="space-y-4">
            
            {/* Quick Stats */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Quick Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Products</span>
                  <span className="font-semibold">{totalProducts || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Low Stock</span>
                  <span className="font-semibold text-orange-600">{lowStockItems || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Pending Orders</span>
                  <span className="font-semibold text-blue-600">{pendingOrders || 0}</span>
                </div>
              </CardContent>
            </Card>

            {/* Seller Registry Status */}
            <SellerRegistryStatusCard variant="shop" />

            {/* Ambassador Support */}
            <Card className="bg-purple-50 dark:bg-purple-900/20">
              <CardContent className="p-4">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-sm">J</span>
                  </div>
                  <div>
                    <div className="font-medium">{ambassadorName}</div>
                    <div className="text-sm text-purple-600">Business Advisor</div>
                  </div>
                </div>
                <Link href="/messages">
                  <Button size="sm" className="w-full bg-purple-600 hover:bg-purple-700">
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Get Help
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Business Analytics Access */}
            <Link href="/me">
              <Card className="cursor-pointer hover:shadow-md transition-all">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <BarChart3 className="w-5 h-5 text-blue-600" />
                      <div>
                        <div className="font-medium">Business Tools</div>
                        <div className="text-sm text-gray-600">Analytics & Reports</div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-gray-400" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}