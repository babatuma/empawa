import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Plus,
  QrCode,
  Clock,
  CheckCircle,
  MessageCircle,
  Phone,
  AlertCircle,
  TrendingUp,
  Package,
  DollarSign,
  Users,
  Calendar,
  BarChart3,
  Target,
  Star,
  Bell
} from 'lucide-react';
import type { ReferenceTransaction } from '@shared/schema';

interface CreateReferenceFormData {
  productName: string;
  estimatedPrice: number;
  quantity: string;
  description: string;
  location: string;
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'contacted': return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'negotiating': return 'bg-orange-100 text-orange-800 border-orange-200';
    case 'completed': return 'bg-green-100 text-green-800 border-green-200';
    case 'abandoned': return 'bg-gray-100 text-gray-800 border-gray-200';
    case 'expired': return 'bg-red-100 text-red-800 border-red-200';
    default: return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'pending': return <Clock className="w-4 h-4" />;
    case 'contacted': return <Phone className="w-4 h-4" />;
    case 'negotiating': return <MessageCircle className="w-4 h-4" />;
    case 'completed': return <CheckCircle className="w-4 h-4" />;
    case 'abandoned': return <AlertCircle className="w-4 h-4" />;
    case 'expired': return <AlertCircle className="w-4 h-4" />;
    default: return <Clock className="w-4 h-4" />;
  }
};

export default function SellerReferenceManagement() {
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [formData, setFormData] = useState<CreateReferenceFormData>({
    productName: '',
    estimatedPrice: 0,
    quantity: '',
    description: '',
    location: 'Accra'
  });
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get seller's reference transactions
  const { data: referenceTransactions = [], isLoading } = useQuery<ReferenceTransaction[]>({
    queryKey: ['/api/reference-transactions/seller'],
    queryFn: async () => {
      const response = await apiRequest('/api/reference-transactions/seller', 'GET');
      return await response.json();
    }
  });

  // Fetch seller analytics dashboard data
  const { data: sellerAnalytics } = useQuery({
    queryKey: ['/api/references/analytics/seller-dashboard'],
    enabled: showAnalytics
  });

  // Create reference code mutation
  const createReferenceMutation = useMutation({
    mutationFn: async (data: CreateReferenceFormData) => {
      const response = await apiRequest('/api/auto-reference', 'POST', {
        sellerId: 1,
        productName: data.productName,
        estimatedPrice: data.estimatedPrice,
        quantity: data.quantity,
        context: 'seller_creation',
        conversationId: `seller-${Date.now()}`,
        metadata: {
          description: data.description,
          location: data.location,
          createdBy: 'seller',
          directSale: true
        }
      });
      return await response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "🏷️ Reference Code Created!",
        description: `Code ${data.referenceCode} is ready for sharing`,
        duration: 4000
      });
      setShowCreateDialog(false);
      setFormData({
        productName: '',
        estimatedPrice: 0,
        quantity: '',
        description: '',
        location: 'Accra'
      });
      queryClient.invalidateQueries({ queryKey: ['/api/reference-transactions/seller'] });
    }
  });

  // Update reference status mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      const response = await apiRequest(`/api/reference-transactions/${id}`, 'PATCH', {
        status
      });
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Status Updated",
        description: "Reference transaction status updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/reference-transactions/seller'] });
    }
  });

  const handleCreateReference = () => {
    if (!formData.productName || !formData.estimatedPrice || !formData.quantity) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }
    createReferenceMutation.mutate(formData);
  };

  const handleStatusUpdate = (id: number, status: string) => {
    updateStatusMutation.mutate({ id, status });
  };

  // Filter transactions by status
  const filteredTransactions = referenceTransactions.filter(transaction => 
    selectedStatus === 'all' || transaction.status === selectedStatus
  );

  // Enhanced statistics with analytics integration
  const stats = {
    total: referenceTransactions.length,
    pending: referenceTransactions.filter(t => t.status === 'pending').length,
    active: referenceTransactions.filter(t => ['contacted', 'negotiating'].includes(t.status!)).length,
    completed: referenceTransactions.filter(t => t.status === 'completed').length,
    totalRevenue: referenceTransactions
      .filter(t => t.status === 'completed' && t.actualPrice)
      .reduce((sum, t) => sum + parseFloat(t.actualPrice!), 0),
    averageResponseTime: sellerAnalytics?.performance?.averageResponseTime || 0,
    successRate: sellerAnalytics?.performance?.completionRate || 0,
    repeatCustomers: sellerAnalytics?.performance?.repeatCustomerRate || 0
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-300 rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[1,2,3,4].map(i => (
              <div key={i} className="h-24 bg-gray-300 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Enhanced Header with Seller Analytics */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Smart Seller Hub
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Advanced reference management with AI-powered seller insights
          </p>
        </div>
        
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={() => setShowAnalytics(!showAnalytics)}
            variant={showAnalytics ? "default" : "outline"}
            size="sm"
            data-testid="button-toggle-seller-analytics"
          >
            <BarChart3 className="h-4 w-4 mr-1" />
            Analytics
          </Button>
          
          <Dialog>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline" data-testid="button-notification-settings">
                <Bell className="h-4 w-4 mr-1" />
                Notifications
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Notification Settings</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Notify when:</label>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2">
                      <input type="checkbox" defaultChecked />
                      <span className="text-sm">New buyer interest</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input type="checkbox" defaultChecked />
                      <span className="text-sm">Price match opportunities</span>
                    </label>
                  </div>
                </div>
                <Button className="w-full">
                  Save Settings
                </Button>
              </div>
            </DialogContent>
          </Dialog>
          
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button className="bg-ghana-gold hover:bg-ghana-gold/90" data-testid="button-create-reference">
                <Plus className="w-4 h-4 mr-2" />
                Create Reference Code
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Create New Reference Code</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="productName">Product Name *</Label>
                  <Input
                    id="productName"
                    value={formData.productName}
                    onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
                    placeholder="e.g., Fresh Tomatoes, Rice (5kg bag)"
                    data-testid="input-product-name"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="estimatedPrice">Price (GHS) *</Label>
                    <Input
                      id="estimatedPrice"
                      type="number"
                      step="0.01"
                      value={formData.estimatedPrice}
                      onChange={(e) => setFormData({ ...formData, estimatedPrice: parseFloat(e.target.value) || 0 })}
                      placeholder="0.00"
                      data-testid="input-estimated-price"
                    />
                  </div>
                  <div>
                    <Label htmlFor="quantity">Quantity *</Label>
                    <Input
                      id="quantity"
                      value={formData.quantity}
                      onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                      placeholder="e.g., 5kg, 1 bag"
                      data-testid="input-quantity"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="location">Location</Label>
                  <Select 
                    value={formData.location} 
                    onValueChange={(value) => setFormData({ ...formData, location: value })}
                  >
                    <SelectTrigger data-testid="select-location">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Accra">Accra</SelectItem>
                      <SelectItem value="Kumasi">Kumasi</SelectItem>
                      <SelectItem value="Tamale">Tamale</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Additional details about the product..."
                    rows={3}
                    data-testid="textarea-description"
                  />
                </div>

                <Button
                  onClick={handleCreateReference}
                  disabled={createReferenceMutation.isPending}
                  className="w-full"
                  data-testid="button-confirm-create"
                >
                  {createReferenceMutation.isPending ? 'Creating...' : 'Create Reference Code'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Enhanced Seller Analytics Dashboard */}
      {showAnalytics && sellerAnalytics && (
        <Card className="mb-6 border-green-200 bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-green-600" />
              Seller Performance Dashboard
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="performance">Performance</TabsTrigger>
                <TabsTrigger value="insights">AI Insights</TabsTrigger>
              </TabsList>
              
              <TabsContent value="overview" className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border">
                    <div className="flex items-center gap-2 mb-2">
                      <Target className="h-4 w-4 text-green-600" />
                      <span className="text-sm font-medium">Success Rate</span>
                    </div>
                    <div className="text-2xl font-bold text-green-600">
                      {stats.successRate.toFixed(1)}%
                    </div>
                  </div>
                  
                  <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border">
                    <div className="flex items-center gap-2 mb-2">
                      <Clock className="h-4 w-4 text-blue-600" />
                      <span className="text-sm font-medium">Avg Response</span>
                    </div>
                    <div className="text-2xl font-bold text-blue-600">
                      {stats.averageResponseTime.toFixed(0)}m
                    </div>
                  </div>
                  
                  <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border">
                    <div className="flex items-center gap-2 mb-2">
                      <Users className="h-4 w-4 text-purple-600" />
                      <span className="text-sm font-medium">Repeat Rate</span>
                    </div>
                    <div className="text-2xl font-bold text-purple-600">
                      {stats.repeatCustomers.toFixed(1)}%
                    </div>
                  </div>
                  
                  <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border">
                    <div className="flex items-center gap-2 mb-2">
                      <Star className="h-4 w-4 text-yellow-600" />
                      <span className="text-sm font-medium">Rating</span>
                    </div>
                    <div className="text-2xl font-bold text-yellow-600">
                      {sellerAnalytics?.reputation?.averageRating?.toFixed(1) || '4.8'}
                    </div>
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="insights" className="space-y-4">
                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border">
                  <h4 className="font-medium mb-3">🤖 AI Recommendations</h4>
                  <div className="space-y-2 text-sm">
                    <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded">
                      💡 Consider offering bulk discounts - 78% of your buyers ask for quantities over 5kg
                    </div>
                    <div className="p-2 bg-green-50 dark:bg-green-900/20 rounded">
                      📈 Your response time is 23% faster than average - great job!
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}

      {/* Enhanced Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <QrCode className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Total Codes</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Clock className="w-5 h-5 text-yellow-600" />
              <div>
                <p className="text-sm text-gray-600">Pending</p>
                <p className="text-xl font-bold text-yellow-600">{stats.pending}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Users className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Active</p>
                <p className="text-xl font-bold text-blue-600">{stats.active}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <div>
                <p className="text-sm text-gray-600">Completed</p>
                <p className="text-xl font-bold text-green-600">{stats.completed}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <DollarSign className="w-5 h-5 text-ghana-gold" />
              <div>
                <p className="text-sm text-gray-600">Revenue</p>
                <p className="text-xl font-bold text-ghana-gold">GH₵{stats.totalRevenue.toFixed(2)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-purple-600" />
              <div>
                <p className="text-sm text-gray-600">Growth</p>
                <p className="text-xl font-bold text-purple-600">+{((stats.completed / (stats.total || 1)) * 100).toFixed(0)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter and Transaction List */}
      <div className="space-y-4">
        <div className="flex gap-4 items-center">
          <Label>Filter by Status:</Label>
          <Select value={selectedStatus} onValueChange={setSelectedStatus}>
            <SelectTrigger className="w-48" data-testid="select-status-filter">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="contacted">Contacted</SelectItem>
              <SelectItem value="negotiating">Negotiating</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {filteredTransactions.length === 0 ? (
          <Card className="p-8">
            <div className="text-center">
              <QrCode className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                No Reference Codes Yet
              </h3>
              <p className="text-gray-600 mb-4">
                Create your first reference code to start tracking sales
              </p>
            </div>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredTransactions.map((transaction) => (
              <Card key={transaction.id} className="p-4">
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <div className="flex items-center gap-1">
                          {getStatusIcon(transaction.status!)}
                          <span className="font-mono text-sm font-semibold text-blue-600 dark:text-blue-400">
                            {transaction.referenceCode}
                          </span>
                        </div>
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {transaction.productType}
                        </span>
                      </div>
                      <Badge className={`${getStatusColor(transaction.status!)} flex items-center gap-1`}>
                        {getStatusIcon(transaction.status!)}
                        {transaction.status}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <Package className="w-4 h-4 text-gray-500" />
                        <span className="font-medium">{transaction.productType}</span>
                        <span className="text-gray-500">({transaction.quantity})</span>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-gray-500" />
                        <span>GH₵{parseFloat(transaction.estimatedPrice || '0').toFixed(2)}</span>
                        {transaction.actualPrice && (
                          <span className="text-green-600">→ GH₵{parseFloat(transaction.actualPrice).toFixed(2)}</span>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-500" />
                        <span>{new Date(transaction.referralMadeAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    {transaction.fatimaRecommendation && (
                      <p className="text-sm text-gray-600 bg-blue-50 dark:bg-blue-900/20 p-2 rounded">
                        💬 {transaction.fatimaRecommendation}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    {transaction.status === 'pending' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStatusUpdate(transaction.id, 'contacted')}
                        data-testid={`button-mark-contacted-${transaction.id}`}
                      >
                        <Phone className="w-4 h-4 mr-1" />
                        Mark Contacted
                      </Button>
                    )}
                    {transaction.status === 'contacted' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStatusUpdate(transaction.id, 'negotiating')}
                        data-testid={`button-mark-negotiating-${transaction.id}`}
                      >
                        <MessageCircle className="w-4 h-4 mr-1" />
                        Negotiating
                      </Button>
                    )}
                    {['contacted', 'negotiating'].includes(transaction.status!) && (
                      <Button
                        size="sm"
                        className="bg-green-600 hover:bg-green-700"
                        onClick={() => handleStatusUpdate(transaction.id, 'completed')}
                        data-testid={`button-mark-completed-${transaction.id}`}
                      >
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Complete
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}