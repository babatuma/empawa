import React, { useState } from 'react';
import { Link } from 'wouter';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { 
  Shield, 
  Users, 
  ArrowLeft, 
  Clock, 
  DollarSign, 
  Target,
  Star,
  Trophy,
  Zap,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Plus,
  Settings,
  BarChart3,
  TrendingUp,
  Eye,
  MousePointer,
  ShoppingCart,
  Crown,
  Megaphone,
  Flame,
  Filter,
  Search,
  Download,
  Upload,
  Calendar
} from 'lucide-react';

interface AdminPromotionView {
  id: number;
  sellerId: number;
  sellerName: string;
  sellerPhone: string;
  promotionType: string;
  title: string;
  description: string;
  dailyRate: number;
  totalCost: number;
  durationDays: number;
  startDate: string;
  endDate: string;
  impressions: number;
  clicks: number;
  conversions: number;
  status: string;
  paymentMethod: string;
  createdAt: string;
  paidAt: string | null;
}

interface PlatformRevenue {
  totalPromotionRevenue: number;
  activePromotions: number;
  pendingPromotions: number;
  monthlyGrowthRate: number;
  topSellersBySpend: Array<{
    sellerId: number;
    sellerName: string;
    totalSpend: number;
    activePromotions: number;
    roi: number;
  }>;
}

export default function AdminPromotionManagement() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // State management
  const [activeTab, setActiveTab] = useState('all-promotions');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateBulkPromotion, setShowCreateBulkPromotion] = useState(false);
  const [bulkPromotionData, setBulkPromotionData] = useState({
    promotionType: 'featured_listing',
    title: '',
    description: '',
    durationDays: 7,
    targetSellerTier: 'all', // 'all', 'top_performers', 'new_sellers'
    maxBudget: 1000,
  });

  // Data fetching
  const { data: allPromotions = [], isLoading: loadingPromotions } = useQuery({
    queryKey: ['/api/admin/promotions'],
    enabled: !!user && (user.role === 'admin' || user.role === 'ambassador')
  });

  const { data: pendingPromotions = [], isLoading: loadingPending } = useQuery({
    queryKey: ['/api/admin/promotions/pending'],
    enabled: !!user && (user.role === 'admin' || user.role === 'ambassador')
  });

  const { data: platformRevenue } = useQuery({
    queryKey: ['/api/admin/platform-revenue'],
    enabled: !!user && (user.role === 'admin' || user.role === 'ambassador')
  });

  // Mock data for demo
  const mockPromotions: AdminPromotionView[] = [
    {
      id: 1,
      sellerId: 101,
      sellerName: 'Akosua Rice Store',
      sellerPhone: '+233501234567',
      promotionType: 'featured_listing',
      title: 'Premium Rice & Grains',
      description: 'High quality rice varieties',
      dailyRate: 5.50,
      totalCost: 38.50,
      durationDays: 7,
      startDate: '2025-09-07',
      endDate: '2025-09-14',
      impressions: 2450,
      clicks: 189,
      conversions: 23,
      status: 'active',
      paymentMethod: 'mobile_money',
      createdAt: '2025-09-05T10:00:00Z',
      paidAt: '2025-09-05T10:15:00Z'
    },
    {
      id: 2,
      sellerId: 102,
      sellerName: 'Kwame Palm Oil',
      sellerPhone: '+233241234568',
      promotionType: 'sponsored_post',
      title: 'Organic Palm Oil Campaign',
      description: 'Premium organic palm oil promotion',
      dailyRate: 12.00,
      totalCost: 84.00,
      durationDays: 7,
      startDate: '2025-09-08',
      endDate: '2025-09-15',
      impressions: 1200,
      clicks: 98,
      conversions: 15,
      status: 'pending_payment',
      paymentMethod: 'empawa_coins',
      createdAt: '2025-09-06T14:30:00Z',
      paidAt: null
    },
    {
      id: 3,
      sellerId: 103,
      sellerName: 'Fatima Tomato Farm',
      sellerPhone: '+233201234569',
      promotionType: 'hot_deal',
      title: 'Fresh Tomato Flash Sale',
      description: '30% off all tomatoes this week',
      dailyRate: 3.50,
      totalCost: 10.50,
      durationDays: 3,
      startDate: '2025-09-07',
      endDate: '2025-09-10',
      impressions: 890,
      clicks: 156,
      conversions: 34,
      status: 'pending_approval',
      paymentMethod: 'mobile_money',
      createdAt: '2025-09-07T08:00:00Z',
      paidAt: '2025-09-07T08:30:00Z'
    }
  ];

  const mockRevenue: PlatformRevenue = {
    totalPromotionRevenue: 2340.50,
    activePromotions: 15,
    pendingPromotions: 8,
    monthlyGrowthRate: 23.4,
    topSellersBySpend: [
      {
        sellerId: 101,
        sellerName: 'Akosua Rice Store',
        totalSpend: 180.50,
        activePromotions: 3,
        roi: 245.8
      },
      {
        sellerId: 104,
        sellerName: 'Mohammed Yam Supplier',
        totalSpend: 156.00,
        activePromotions: 2,
        roi: 189.2
      },
      {
        sellerId: 103,
        sellerName: 'Fatima Tomato Farm',
        totalSpend: 98.75,
        activePromotions: 1,
        roi: 156.4
      }
    ]
  };

  const promoData = allPromotions.length > 0 ? allPromotions : mockPromotions;
  const revenueData = platformRevenue || mockRevenue;

  // Filter promotions
  const filteredPromotions = promoData.filter(promo => {
    const matchesStatus = statusFilter === 'all' || promo.status === statusFilter;
    const matchesSearch = searchTerm === '' || 
      promo.sellerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      promo.title.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  // Approval mutations
  const approvePromotionMutation = useMutation({
    mutationFn: async (promotionId: number) => {
      return await apiRequest(`/api/admin/promotions/${promotionId}/approve`, 'POST');
    },
    onSuccess: () => {
      toast({
        title: "✅ Promotion Approved!",
        description: "The promotion is now active and visible to buyers.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/promotions'] });
    },
    onError: () => {
      toast({
        title: "Approval Failed",
        description: "Unable to approve promotion. Please try again.",
        variant: "destructive"
      });
    }
  });

  const rejectPromotionMutation = useMutation({
    mutationFn: async ({ promotionId, reason }: { promotionId: number; reason: string }) => {
      return await apiRequest(`/api/admin/promotions/${promotionId}/reject`, 'POST', { reason });
    },
    onSuccess: () => {
      toast({
        title: "❌ Promotion Rejected",
        description: "The seller has been notified of the rejection.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/promotions'] });
    },
    onError: () => {
      toast({
        title: "Rejection Failed",
        description: "Unable to reject promotion. Please try again.",
        variant: "destructive"
      });
    }
  });

  // Bulk promotion creation
  const createBulkPromotionMutation = useMutation({
    mutationFn: async (bulkData: any) => {
      return await apiRequest('/api/admin/promotions/bulk-create', 'POST', bulkData);
    },
    onSuccess: () => {
      toast({
        title: "🚀 Bulk Promotions Created!",
        description: "Promotions have been created for selected sellers.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/promotions'] });
      setShowCreateBulkPromotion(false);
    },
    onError: () => {
      toast({
        title: "Bulk Creation Failed",
        description: "Unable to create bulk promotions. Please try again.",
        variant: "destructive"
      });
    }
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100';
      case 'pending_approval': return 'text-yellow-600 bg-yellow-100';
      case 'pending_payment': return 'text-orange-600 bg-orange-100';
      case 'rejected': return 'text-red-600 bg-red-100';
      case 'expired': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getPromotionTypeIcon = (type: string) => {
    switch (type) {
      case 'featured_listing': return <Star className="w-4 h-4" />;
      case 'sponsored_post': return <Megaphone className="w-4 h-4" />;
      case 'hot_deal': return <Flame className="w-4 h-4" />;
      case 'priority_placement': return <Trophy className="w-4 h-4" />;
      case 'premium_badge': return <Crown className="w-4 h-4" />;
      default: return <Target className="w-4 h-4" />;
    }
  };

  if (!user || (user.role !== 'admin' && user.role !== 'ambassador')) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <Shield className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Access Restricted</h2>
          <p className="text-gray-600 dark:text-gray-400">Only admins and ambassadors can access promotion management</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 pb-20" data-testid="admin-promotion-management">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-4 relative overflow-hidden">
        <div className="absolute top-2 right-2 bg-yellow-400 text-blue-800 px-2 py-1 rounded-full text-xs font-bold animate-bounce">
          GH₵{revenueData.totalPromotionRevenue.toFixed(0)} Revenue 💰
        </div>
        
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <Link href="/ops">
              <Button variant="ghost" size="sm" className="text-white hover:bg-white/20">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div className="text-3xl animate-bounce" style={{animationDuration: '2s'}}>🏛️</div>
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2">
                Promotion Management Hub
                <Badge className="bg-yellow-400 text-blue-800 animate-pulse">
                  {user.role.toUpperCase()}
                </Badge>
              </h1>
              <p className="text-blue-100 text-sm">Oversee seller promotions • Approve campaigns • Track platform revenue</p>
            </div>
          </div>

          {/* Platform Stats */}
          <div className="grid grid-cols-4 gap-4 mb-4">
            <div className="bg-white/10 rounded-lg p-3 text-center">
              <div className="text-lg font-bold">{revenueData.activePromotions}</div>
              <div className="text-xs text-blue-200">Active Promotions</div>
            </div>
            <div className="bg-white/10 rounded-lg p-3 text-center">
              <div className="text-lg font-bold">{revenueData.pendingPromotions}</div>
              <div className="text-xs text-blue-200">Pending Review</div>
            </div>
            <div className="bg-white/10 rounded-lg p-3 text-center">
              <div className="text-lg font-bold">GH₵{revenueData.totalPromotionRevenue.toFixed(0)}</div>
              <div className="text-xs text-blue-200">Revenue</div>
            </div>
            <div className="bg-white/10 rounded-lg p-3 text-center">
              <div className="text-lg font-bold">+{revenueData.monthlyGrowthRate}%</div>
              <div className="text-xs text-blue-200">Growth</div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-4 -mt-8">
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-6 bg-white shadow-lg">
            <TabsTrigger value="all-promotions" className="flex items-center gap-2">
              <Megaphone className="w-4 h-4" />
              All Promotions
            </TabsTrigger>
            <TabsTrigger value="pending-approval" className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              Pending Review
              {revenueData.pendingPromotions > 0 && (
                <Badge className="bg-yellow-500 text-white ml-1">
                  {revenueData.pendingPromotions}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="bulk-tools" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Bulk Tools
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Analytics
            </TabsTrigger>
          </TabsList>

          {/* ALL PROMOTIONS TAB */}
          <TabsContent value="all-promotions">
            <div className="space-y-6">
              
              {/* Filters & Search */}
              <Card className="border-2 border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <div className="flex-1">
                      <div className="relative">
                        <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                          placeholder="Search sellers or promotions..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="pl-10"
                        />
                      </div>
                    </div>
                    <div className="w-48">
                      <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Status</SelectItem>
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="pending_approval">Pending Approval</SelectItem>
                          <SelectItem value="pending_payment">Pending Payment</SelectItem>
                          <SelectItem value="expired">Expired</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button variant="outline" size="sm">
                      <Download className="w-4 h-4 mr-2" />
                      Export
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Promotions List */}
              <div className="space-y-4">
                {filteredPromotions.map((promotion) => (
                  <Card key={promotion.id} className="hover:shadow-lg transition-all duration-200">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-100 rounded-lg">
                            {getPromotionTypeIcon(promotion.promotionType)}
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-gray-800">{promotion.title}</h3>
                            <p className="text-sm text-gray-600">{promotion.sellerName} • {promotion.sellerPhone}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge className={getStatusColor(promotion.status)}>
                            {promotion.status.replace('_', ' ').toUpperCase()}
                          </Badge>
                          <div className="text-sm text-gray-500 mt-1">
                            GH₵{promotion.totalCost} • {promotion.durationDays} days
                          </div>
                        </div>
                      </div>

                      {/* Performance Metrics */}
                      <div className="grid grid-cols-4 gap-4 mb-4">
                        <div className="text-center p-3 bg-blue-50 rounded-lg">
                          <div className="flex items-center justify-center gap-1 mb-1">
                            <Eye className="w-4 h-4 text-blue-600" />
                            <span className="text-lg font-bold text-blue-600">{promotion.impressions.toLocaleString()}</span>
                          </div>
                          <div className="text-xs text-blue-600">Impressions</div>
                        </div>
                        <div className="text-center p-3 bg-purple-50 rounded-lg">
                          <div className="flex items-center justify-center gap-1 mb-1">
                            <MousePointer className="w-4 h-4 text-purple-600" />
                            <span className="text-lg font-bold text-purple-600">{promotion.clicks}</span>
                          </div>
                          <div className="text-xs text-purple-600">Clicks</div>
                        </div>
                        <div className="text-center p-3 bg-green-50 rounded-lg">
                          <div className="flex items-center justify-center gap-1 mb-1">
                            <ShoppingCart className="w-4 h-4 text-green-600" />
                            <span className="text-lg font-bold text-green-600">{promotion.conversions}</span>
                          </div>
                          <div className="text-xs text-green-600">Conversions</div>
                        </div>
                        <div className="text-center p-3 bg-yellow-50 rounded-lg">
                          <div className="text-lg font-bold text-yellow-600">
                            {promotion.clicks > 0 ? ((promotion.conversions / promotion.clicks) * 100).toFixed(1) : '0'}%
                          </div>
                          <div className="text-xs text-yellow-600">CVR</div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      {promotion.status === 'pending_approval' && (
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            onClick={() => approvePromotionMutation.mutate(promotion.id)}
                            disabled={approvePromotionMutation.isPending}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Approve
                          </Button>
                          <Button 
                            size="sm" 
                            variant="destructive"
                            onClick={() => rejectPromotionMutation.mutate({ promotionId: promotion.id, reason: 'Does not meet guidelines' })}
                            disabled={rejectPromotionMutation.isPending}
                          >
                            <XCircle className="w-4 h-4 mr-2" />
                            Reject
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* PENDING APPROVAL TAB */}
          <TabsContent value="pending-approval">
            <div className="space-y-6">
              <Card className="border-2 border-yellow-200 bg-gradient-to-r from-yellow-50 to-orange-50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-yellow-600" />
                    Promotions Awaiting Review
                    <Badge className="bg-yellow-100 text-yellow-800">
                      {filteredPromotions.filter(p => p.status === 'pending_approval').length} pending
                    </Badge>
                  </CardTitle>
                  <div className="text-sm text-gray-600">
                    Review and approve seller promotion campaigns before they go live.
                  </div>
                </CardHeader>
              </Card>

              <div className="space-y-4">
                {filteredPromotions
                  .filter(p => p.status === 'pending_approval')
                  .map((promotion) => (
                    <Card key={promotion.id} className="border-2 border-yellow-200 hover:shadow-lg transition-all duration-200">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-yellow-100 rounded-lg">
                              {getPromotionTypeIcon(promotion.promotionType)}
                            </div>
                            <div>
                              <h3 className="text-lg font-semibold text-gray-800">{promotion.title}</h3>
                              <p className="text-sm text-gray-600">{promotion.sellerName}</p>
                              <p className="text-xs text-gray-500">{promotion.description}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-2xl font-bold text-green-600">GH₵{promotion.totalCost}</div>
                            <div className="text-sm text-gray-500">{promotion.durationDays} days</div>
                          </div>
                        </div>

                        <div className="bg-gray-50 rounded-lg p-4 mb-4">
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="text-gray-500">Type:</span>
                              <span className="ml-2 font-medium">{promotion.promotionType.replace('_', ' ')}</span>
                            </div>
                            <div>
                              <span className="text-gray-500">Daily Rate:</span>
                              <span className="ml-2 font-medium">GH₵{promotion.dailyRate}</span>
                            </div>
                            <div>
                              <span className="text-gray-500">Start Date:</span>
                              <span className="ml-2 font-medium">{promotion.startDate}</span>
                            </div>
                            <div>
                              <span className="text-gray-500">Payment:</span>
                              <span className="ml-2 font-medium">{promotion.paymentMethod === 'mobile_money' ? 'Mobile Money' : 'Empawa Coins'}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Button 
                            onClick={() => approvePromotionMutation.mutate(promotion.id)}
                            disabled={approvePromotionMutation.isPending}
                            className="flex-1 bg-green-600 hover:bg-green-700"
                          >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            {approvePromotionMutation.isPending ? 'Approving...' : 'Approve Promotion'}
                          </Button>
                          <Button 
                            variant="destructive"
                            onClick={() => rejectPromotionMutation.mutate({ promotionId: promotion.id, reason: 'Does not meet promotion guidelines' })}
                            disabled={rejectPromotionMutation.isPending}
                            className="flex-1"
                          >
                            <XCircle className="w-4 h-4 mr-2" />
                            {rejectPromotionMutation.isPending ? 'Rejecting...' : 'Reject'}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
              </div>
            </div>
          </TabsContent>

          {/* BULK TOOLS TAB */}
          <TabsContent value="bulk-tools">
            <div className="space-y-6">
              
              <Card className="border-2 border-purple-200 bg-gradient-to-r from-purple-50 to-pink-50">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <Users className="w-5 h-5 text-purple-600" />
                      Bulk Promotion Tools
                    </CardTitle>
                    <Dialog open={showCreateBulkPromotion} onOpenChange={setShowCreateBulkPromotion}>
                      <DialogTrigger asChild>
                        <Button className="bg-purple-600 hover:bg-purple-700">
                          <Plus className="w-4 h-4 mr-2" />
                          Create Bulk Promotion
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[600px]">
                        <DialogHeader>
                          <DialogTitle>Create Bulk Promotion Campaign</DialogTitle>
                          <DialogDescription>
                            Create promotions for multiple sellers at once based on criteria.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label>Promotion Type</Label>
                              <Select value={bulkPromotionData.promotionType} onValueChange={(value) => setBulkPromotionData({...bulkPromotionData, promotionType: value})}>
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="featured_listing">Featured Listing</SelectItem>
                                  <SelectItem value="priority_placement">Priority Placement</SelectItem>
                                  <SelectItem value="sponsored_post">Sponsored Post</SelectItem>
                                  <SelectItem value="premium_badge">Premium Badge</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label>Target Sellers</Label>
                              <Select value={bulkPromotionData.targetSellerTier} onValueChange={(value) => setBulkPromotionData({...bulkPromotionData, targetSellerTier: value})}>
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="all">All Sellers</SelectItem>
                                  <SelectItem value="top_performers">Top Performers</SelectItem>
                                  <SelectItem value="new_sellers">New Sellers</SelectItem>
                                  <SelectItem value="struggling_sellers">Need Support</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          <div>
                            <Label>Campaign Title</Label>
                            <Input
                              value={bulkPromotionData.title}
                              onChange={(e) => setBulkPromotionData({...bulkPromotionData, title: e.target.value})}
                              placeholder="e.g., Holiday Season Boost"
                            />
                          </div>
                          <div>
                            <Label>Campaign Description</Label>
                            <Textarea
                              value={bulkPromotionData.description}
                              onChange={(e) => setBulkPromotionData({...bulkPromotionData, description: e.target.value})}
                              placeholder="Describe the bulk promotion campaign..."
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label>Duration (days)</Label>
                              <Select value={bulkPromotionData.durationDays.toString()} onValueChange={(value) => setBulkPromotionData({...bulkPromotionData, durationDays: parseInt(value)})}>
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="3">3 days</SelectItem>
                                  <SelectItem value="7">7 days</SelectItem>
                                  <SelectItem value="14">14 days</SelectItem>
                                  <SelectItem value="30">30 days</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label>Max Budget (GH₵)</Label>
                              <Input
                                type="number"
                                value={bulkPromotionData.maxBudget}
                                onChange={(e) => setBulkPromotionData({...bulkPromotionData, maxBudget: parseInt(e.target.value)})}
                                placeholder="1000"
                              />
                            </div>
                          </div>
                          <div className="flex gap-2 pt-4">
                            <Button 
                              onClick={() => createBulkPromotionMutation.mutate(bulkPromotionData)}
                              disabled={!bulkPromotionData.title || createBulkPromotionMutation.isPending}
                              className="flex-1"
                            >
                              {createBulkPromotionMutation.isPending ? 'Creating...' : 'Create Bulk Campaign'}
                            </Button>
                            <Button 
                              variant="outline" 
                              onClick={() => setShowCreateBulkPromotion(false)}
                              className="flex-1"
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4">
                    <Button variant="outline" className="h-20 flex flex-col">
                      <Upload className="w-8 h-8 mb-2 text-blue-600" />
                      <span>Import CSV</span>
                    </Button>
                    <Button variant="outline" className="h-20 flex flex-col">
                      <Settings className="w-8 h-8 mb-2 text-purple-600" />
                      <span>Bulk Edit</span>
                    </Button>
                    <Button variant="outline" className="h-20 flex flex-col">
                      <Calendar className="w-8 h-8 mb-2 text-green-600" />
                      <span>Schedule Campaign</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* ANALYTICS TAB */}
          <TabsContent value="analytics">
            <div className="space-y-6">
              
              {/* Revenue Overview */}
              <div className="grid grid-cols-2 gap-6">
                <Card className="border-2 border-green-200">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <DollarSign className="w-5 h-5 text-green-600" />
                      Platform Revenue
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-green-600 mb-2">
                      GH₵{revenueData.totalPromotionRevenue.toFixed(2)}
                    </div>
                    <div className="text-sm text-gray-600 mb-4">Total promotion revenue</div>
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-green-600" />
                      <span className="text-green-600 font-medium">+{revenueData.monthlyGrowthRate}%</span>
                      <span className="text-gray-500">this month</span>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-2 border-blue-200">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Target className="w-5 h-5 text-blue-600" />
                      Active Campaigns
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-blue-600 mb-2">
                      {revenueData.activePromotions}
                    </div>
                    <div className="text-sm text-gray-600 mb-4">Currently running</div>
                    <div className="text-sm text-gray-500">
                      {revenueData.pendingPromotions} pending approval
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Top Sellers by Spend */}
              <Card className="border-2 border-purple-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Crown className="w-5 h-5 text-purple-600" />
                    Top Sellers by Ad Spend
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {revenueData.topSellersBySpend.map((seller, index) => (
                      <div key={seller.sellerId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="text-lg font-bold text-purple-600">#{index + 1}</div>
                          <div>
                            <div className="font-semibold">{seller.sellerName}</div>
                            <div className="text-sm text-gray-500">{seller.activePromotions} active promotions</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold text-green-600">GH₵{seller.totalSpend.toFixed(2)}</div>
                          <div className="text-sm text-gray-500">{seller.roi.toFixed(1)}% ROI</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}