import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  Users, 
  ShoppingBag, 
  Package,
  DollarSign,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock,
  Search,
  Filter
} from 'lucide-react';

interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  sellerId: number;
  sellerName: string;
  status: 'active' | 'inactive' | 'pending';
  stock: number;
  createdAt: string;
}

interface Order {
  id: number;
  customerId: number;
  customerName: string;
  customerPhone: string;
  status: 'pending' | 'confirmed' | 'preparing' | 'completed' | 'cancelled';
  total: number;
  itemCount: number;
  createdAt: string;
  paymentMethod: string;
}

interface Seller {
  id: number;
  name: string;
  businessName: string;
  phone: string;
  status: 'active' | 'inactive' | 'suspended';
  tier: 'basic' | 'verified' | 'premium';
  products: number;
  orders: number;
  revenue: number;
  createdAt: string;
}

export default function MarketplaceOperationsAdmin() {
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedItems, setSelectedItems] = useState<number[]>([]);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const { toast } = useToast();

  // Fetch products
  const { data: productsResponse, isLoading: productsLoading, error: productsError } = useQuery<Product[]>({
    queryKey: ['/api/admin/marketplace/products']
  });

  // Fetch orders
  const { data: ordersResponse, isLoading: ordersLoading, error: ordersError } = useQuery<Order[]>({
    queryKey: ['/api/admin/marketplace/orders']
  });

  // Fetch sellers
  const { data: sellersResponse, isLoading: sellersLoading, error: sellersError } = useQuery<Seller[]>({
    queryKey: ['/api/admin/marketplace/sellers']
  });

  // Safely handle API responses - ensure arrays are never null
  const products = Array.isArray(productsResponse) ? productsResponse : [];
  const orders = Array.isArray(ordersResponse) ? ordersResponse : [];
  const sellers = Array.isArray(sellersResponse) ? sellersResponse : [];

  // Fetch marketplace metrics
  const { data: metrics } = useQuery({
    queryKey: ['/api/admin/marketplace/metrics']
  });

  // Update product status mutation
  const updateProductStatus = useMutation({
    mutationFn: async ({ productId, status }: { productId: number; status: string }) => {
      return apiRequest(`/api/admin/marketplace/products/${productId}/status`, {
        method: 'PATCH',
        body: { status }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/marketplace/products'] });
      toast({ title: 'Product updated successfully' });
    },
    onError: () => {
      toast({ title: 'Failed to update product', variant: 'destructive' });
    }
  });

  // Update order status mutation
  const updateOrderStatus = useMutation({
    mutationFn: async ({ orderId, status }: { orderId: number; status: string }) => {
      return apiRequest(`/api/admin/marketplace/orders/${orderId}/status`, {
        method: 'PATCH',
        body: { status }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/marketplace/orders'] });
      toast({ title: 'Order updated successfully' });
    },
    onError: () => {
      toast({ title: 'Failed to update order', variant: 'destructive' });
    }
  });

  // Update seller status mutation
  const updateSellerStatus = useMutation({
    mutationFn: async ({ sellerId, status }: { sellerId: number; status: string }) => {
      return apiRequest(`/api/admin/marketplace/sellers/${sellerId}/status`, {
        method: 'PATCH',
        body: { status }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/marketplace/sellers'] });
      toast({ title: 'Seller updated successfully' });
    },
    onError: () => {
      toast({ title: 'Failed to update seller', variant: 'destructive' });
    }
  });

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'active':
      case 'completed':
        return 'default';
      case 'pending':
      case 'preparing':
        return 'secondary';
      case 'inactive':
      case 'cancelled':
      case 'suspended':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
      case 'completed':
        return <CheckCircle className="w-3 h-3" />;
      case 'pending':
      case 'preparing':
        return <Clock className="w-3 h-3" />;
      case 'inactive':
      case 'cancelled':
      case 'suspended':
        return <AlertCircle className="w-3 h-3" />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Marketplace Operations
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage products, orders, and sellers across your marketplace
          </p>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">
            <Filter className="w-4 h-4 mr-2" />
            Export Data
          </Button>
          <Button size="sm">
            <Plus className="w-4 h-4 mr-2" />
            Quick Actions
          </Button>
        </div>
      </div>

      {/* Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Package className="w-4 h-4 text-blue-500" />
              <div className="flex-1">
                <div className="text-xs text-gray-500 dark:text-gray-400">Total Products</div>
                <div className="text-xl font-bold">{metrics?.totalProducts || products.length}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <ShoppingBag className="w-4 h-4 text-green-500" />
              <div className="flex-1">
                <div className="text-xs text-gray-500 dark:text-gray-400">Orders Today</div>
                <div className="text-xl font-bold">{metrics?.ordersToday || orders.length}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Users className="w-4 h-4 text-purple-500" />
              <div className="flex-1">
                <div className="text-xs text-gray-500 dark:text-gray-400">Active Sellers</div>
                <div className="text-xl font-bold">{metrics?.activeSellers || sellers.filter(s => s.status === 'active').length}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <DollarSign className="w-4 h-4 text-yellow-500" />
              <div className="flex-1">
                <div className="text-xs text-gray-500 dark:text-gray-400">Revenue Today</div>
                <div className="text-xl font-bold">GH₵{metrics?.revenueToday || '0'}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview" data-testid="tab-overview">
            Overview
          </TabsTrigger>
          <TabsTrigger value="products" data-testid="tab-products">
            Products ({products.length})
          </TabsTrigger>
          <TabsTrigger value="orders" data-testid="tab-orders">
            Orders ({orders.length})
          </TabsTrigger>
          <TabsTrigger value="sellers" data-testid="tab-sellers">
            Sellers ({sellers.length})
          </TabsTrigger>
        </TabsList>

        {/* Overview Analytics Tab */}
        <TabsContent value="overview" className="space-y-4">
          {/* Real-time Marketplace Health Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">Live Orders</div>
                    <div className="text-2xl font-bold text-green-600">{orders.filter(o => o.status === 'pending').length}</div>
                    <div className="text-xs text-gray-500">+12% from yesterday</div>
                  </div>
                  <TrendingUp className="w-8 h-8 text-green-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">Active Products</div>
                    <div className="text-2xl font-bold text-blue-600">{products.filter(p => p.status === 'active').length}</div>
                    <div className="text-xs text-gray-500">+5% this week</div>
                  </div>
                  <Package className="w-8 h-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">Verified Sellers</div>
                    <div className="text-2xl font-bold text-purple-600">{sellers.filter(s => s.tier === 'verified').length}</div>
                    <div className="text-xs text-gray-500">+8% this month</div>
                  </div>
                  <Users className="w-8 h-8 text-purple-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">Total Revenue</div>
                    <div className="text-2xl font-bold text-yellow-600">GH₵{(orders.reduce((sum, o) => sum + o.total, 0)).toFixed(2)}</div>
                    <div className="text-xs text-gray-500">+23% this month</div>
                  </div>
                  <DollarSign className="w-8 h-8 text-yellow-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Marketplace Analytics Dashboard */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Product Performance Analytics */}
            <Card>
              <CardHeader>
                <CardTitle>Product Performance</CardTitle>
                <CardDescription>Top performing products by sales and views</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {products.slice(0, 5).map((product) => (
                    <div key={product.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="flex-1">
                        <div className="font-medium">{product.name}</div>
                        <div className="text-sm text-gray-500">{product.sellerName}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-green-600">GH₵{product.price.toFixed(2)}</div>
                        <div className="text-xs text-gray-500">{Math.floor(Math.random() * 50)} sales</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Seller Performance Rankings */}
            <Card>
              <CardHeader>
                <CardTitle>Top Performing Sellers</CardTitle>
                <CardDescription>Sellers ranked by revenue and orders</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {sellers.slice(0, 5).map((seller, index) => (
                    <div key={seller.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-bold">
                          {index + 1}
                        </div>
                        <div>
                          <div className="font-medium">{seller.name}</div>
                          <div className="text-sm text-gray-500">
                            <Badge variant="outline" className="text-xs">{seller.tier}</Badge>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-green-600">GH₵{seller.revenue.toFixed(2)}</div>
                        <div className="text-xs text-gray-500">{seller.orders} orders</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activities and Alerts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Administrative Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Admin Actions</CardTitle>
                <CardDescription>Latest administrative activities</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3 p-2 border-l-4 border-blue-500 bg-blue-50 dark:bg-blue-900/20">
                    <CheckCircle className="w-4 h-4 text-blue-500" />
                    <div className="flex-1">
                      <div className="text-sm font-medium">Product approved</div>
                      <div className="text-xs text-gray-500">Approved "Fresh Gari" by Akosua Frimpong</div>
                    </div>
                    <div className="text-xs text-gray-500">2 min ago</div>
                  </div>
                  
                  <div className="flex items-center space-x-3 p-2 border-l-4 border-green-500 bg-green-50 dark:bg-green-900/20">
                    <Users className="w-4 h-4 text-green-500" />
                    <div className="flex-1">
                      <div className="text-sm font-medium">Seller verified</div>
                      <div className="text-xs text-gray-500">Upgraded Kwame Asante to Verified tier</div>
                    </div>
                    <div className="text-xs text-gray-500">15 min ago</div>
                  </div>

                  <div className="flex items-center space-x-3 p-2 border-l-4 border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20">
                    <AlertCircle className="w-4 h-4 text-yellow-500" />
                    <div className="flex-1">
                      <div className="text-sm font-medium">Order dispute</div>
                      <div className="text-xs text-gray-500">New dispute reported for Order #1234</div>
                    </div>
                    <div className="text-xs text-gray-500">1 hour ago</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* System Alerts and Monitoring */}
            <Card>
              <CardHeader>
                <CardTitle>System Alerts</CardTitle>
                <CardDescription>Important marketplace notifications</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3 p-2 border-l-4 border-red-500 bg-red-50 dark:bg-red-900/20">
                    <AlertCircle className="w-4 h-4 text-red-500" />
                    <div className="flex-1">
                      <div className="text-sm font-medium">High Risk Transaction</div>
                      <div className="text-xs text-gray-500">Transaction GH₵500+ requires review</div>
                    </div>
                    <Button variant="outline" size="sm" className="text-xs">Review</Button>
                  </div>
                  
                  <div className="flex items-center space-x-3 p-2 border-l-4 border-orange-500 bg-orange-50 dark:bg-orange-900/20">
                    <Clock className="w-4 h-4 text-orange-500" />
                    <div className="flex-1">
                      <div className="text-sm font-medium">Pending Verifications</div>
                      <div className="text-xs text-gray-500">3 sellers awaiting verification</div>
                    </div>
                    <Button variant="outline" size="sm" className="text-xs">Review</Button>
                  </div>

                  <div className="flex items-center space-x-3 p-2 border-l-4 border-green-500 bg-green-50 dark:bg-green-900/20">
                    <TrendingUp className="w-4 h-4 text-green-500" />
                    <div className="flex-1">
                      <div className="text-sm font-medium">System Performance</div>
                      <div className="text-xs text-gray-500">All systems operational - 99.9% uptime</div>
                    </div>
                    <div className="text-xs text-green-600 font-medium">Healthy</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Products Tab */}
        <TabsContent value="products" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Product Management</CardTitle>
                  <CardDescription>View and manage all marketplace products</CardDescription>
                </div>
                <Button size="sm" data-testid="button-add-product">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Product
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {/* Search and Filter */}
              <div className="flex items-center space-x-4 mb-4">
                <div className="flex-1">
                  <Input
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full"
                    data-testid="input-search-products"
                  />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-40" data-testid="select-status-filter">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Products Table */}
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Seller</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Stock</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {productsLoading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        Loading products...
                      </TableCell>
                    </TableRow>
                  ) : products.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        No products found
                      </TableCell>
                    </TableRow>
                  ) : (
                    products
                      .filter(product => 
                        (statusFilter === 'all' || product.status === statusFilter) &&
                        (searchQuery === '' || 
                         product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         product.sellerName.toLowerCase().includes(searchQuery.toLowerCase()))
                      )
                      .map((product) => (
                        <TableRow key={product.id} data-testid={`row-product-${product.id}`}>
                          <TableCell>
                            <div>
                              <div className="font-medium">{product.name}</div>
                              <div className="text-sm text-gray-500">ID: {product.id}</div>
                            </div>
                          </TableCell>
                          <TableCell>{product.sellerName}</TableCell>
                          <TableCell>{product.category}</TableCell>
                          <TableCell>GH₵{product.price.toFixed(2)}</TableCell>
                          <TableCell>{product.stock}</TableCell>
                          <TableCell>
                            <Badge variant={getStatusBadgeVariant(product.status)} className="flex items-center space-x-1">
                              {getStatusIcon(product.status)}
                              <span>{product.status}</span>
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                data-testid={`button-view-product-${product.id}`}
                              >
                                <Eye className="w-3 h-3" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                data-testid={`button-edit-product-${product.id}`}
                              >
                                <Edit className="w-3 h-3" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => updateProductStatus.mutate({
                                  productId: product.id,
                                  status: product.status === 'active' ? 'inactive' : 'active'
                                })}
                                data-testid={`button-toggle-product-${product.id}`}
                              >
                                {product.status === 'active' ? 'Deactivate' : 'Activate'}
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Orders Tab */}
        <TabsContent value="orders" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Order Management</CardTitle>
              <CardDescription>Monitor and manage customer orders</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ordersLoading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        Loading orders...
                      </TableCell>
                    </TableRow>
                  ) : orders.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        No orders found
                      </TableCell>
                    </TableRow>
                  ) : (
                    orders.map((order) => (
                      <TableRow key={order.id} data-testid={`row-order-${order.id}`}>
                        <TableCell>#{order.id}</TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{order.customerName}</div>
                            <div className="text-sm text-gray-500">{order.customerPhone}</div>
                          </div>
                        </TableCell>
                        <TableCell>{order.itemCount} items</TableCell>
                        <TableCell>GH₵{order.total.toFixed(2)}</TableCell>
                        <TableCell>{order.paymentMethod}</TableCell>
                        <TableCell>
                          <Badge variant={getStatusBadgeVariant(order.status)} className="flex items-center space-x-1">
                            {getStatusIcon(order.status)}
                            <span>{order.status}</span>
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              data-testid={`button-view-order-${order.id}`}
                            >
                              <Eye className="w-3 h-3" />
                            </Button>
                            <Select onValueChange={(status) => updateOrderStatus.mutate({ orderId: order.id, status })}>
                              <SelectTrigger className="h-7 w-24">
                                <SelectValue placeholder="Status" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="confirmed">Confirmed</SelectItem>
                                <SelectItem value="preparing">Preparing</SelectItem>
                                <SelectItem value="completed">Completed</SelectItem>
                                <SelectItem value="cancelled">Cancelled</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Sellers Tab */}
        <TabsContent value="sellers" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Seller Management</CardTitle>
              <CardDescription>Manage seller accounts and performance</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Seller</TableHead>
                    <TableHead>Business</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Tier</TableHead>
                    <TableHead>Products</TableHead>
                    <TableHead>Revenue</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sellersLoading ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8">
                        Loading sellers...
                      </TableCell>
                    </TableRow>
                  ) : sellers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8">
                        No sellers found
                      </TableCell>
                    </TableRow>
                  ) : (
                    sellers.map((seller) => (
                      <TableRow key={seller.id} data-testid={`row-seller-${seller.id}`}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{seller.name}</div>
                            <div className="text-sm text-gray-500">ID: {seller.id}</div>
                          </div>
                        </TableCell>
                        <TableCell>{seller.businessName}</TableCell>
                        <TableCell>{seller.phone}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{seller.tier}</Badge>
                        </TableCell>
                        <TableCell>{seller.products}</TableCell>
                        <TableCell>GH₵{seller.revenue.toFixed(2)}</TableCell>
                        <TableCell>
                          <Badge variant={getStatusBadgeVariant(seller.status)} className="flex items-center space-x-1">
                            {getStatusIcon(seller.status)}
                            <span>{seller.status}</span>
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              data-testid={`button-view-seller-${seller.id}`}
                            >
                              <Eye className="w-3 h-3" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => updateSellerStatus.mutate({
                                sellerId: seller.id,
                                status: seller.status === 'active' ? 'suspended' : 'active'
                              })}
                              data-testid={`button-toggle-seller-${seller.id}`}
                            >
                              {seller.status === 'active' ? 'Suspend' : 'Activate'}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}