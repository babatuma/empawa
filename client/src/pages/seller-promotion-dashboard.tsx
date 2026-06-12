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
  Megaphone, 
  TrendingUp, 
  ArrowLeft, 
  Clock, 
  DollarSign, 
  Users, 
  Target,
  Star,
  Trophy,
  Zap,
  Gift,
  Calendar,
  Eye,
  MousePointer,
  ShoppingCart,
  CreditCard,
  AlertTriangle,
  CheckCircle,
  Plus,
  Settings,
  BarChart3,
  TrendingDown,
  Flame,
  Timer
} from 'lucide-react';

interface SellerPromotion {
  id: number;
  sellerId: number;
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
}

interface HotDeal {
  id: number;
  sellerId: number;
  productName: string;
  originalPrice: number;
  dealPrice: number;
  discountPercentage: number;
  totalQuantity: number;
  quantityRemaining: number;
  startTime: string;
  endTime: string;
  views: number;
  reserved: number;
  sold: number;
  status: string;
  isFlashSale: boolean;
  isFeatured: boolean;
}

interface BuyerCreditScore {
  buyerId: number;
  buyerName: string;
  buyerPhone: string;
  creditLimit: number;
  trustScore: number;
  riskLevel: string;
  previousTransactions: number;
  averagePaymentDays: number;
  latePayments: number;
  totalCreditGiven: number;
  totalRepaid: number;
}

interface ReferenceTransaction {
  id: number;
  referenceCode: string;
  buyerId: number;
  buyerName?: string;
  sellerId: number;
  productName: string;
  estimatedPrice: string | null;
  actualPrice: string | null;
  productDescription: string | null;
  sellerContact: string | null;
  status: 'pending' | 'contacted' | 'negotiating' | 'completed' | 'expired' | 'cancelled';
  sellerNotes: string | null;
  buyerNotes: string | null;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
}

export default function SellerPromotionDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // State management
  const [activeTab, setActiveTab] = useState('promotions');
  const [showCreatePromotion, setShowCreatePromotion] = useState(false);
  const [showCreateHotDeal, setShowCreateHotDeal] = useState(false);
  const [newPromotion, setNewPromotion] = useState({
    type: 'featured_listing',
    title: '',
    description: '',
    durationDays: 7,
  });
  const [newHotDeal, setNewHotDeal] = useState({
    productName: '',
    originalPrice: '',
    discountPercentage: 20,
    totalQuantity: '',
    durationHours: 24,
    isFlashSale: false,
  });

  // Data fetching
  const { data: promotions = [], isLoading: loadingPromotions } = useQuery({
    queryKey: ['/api/seller/promotions'],
    enabled: !!user && user.role === 'seller'
  });

  const { data: hotDeals = [], isLoading: loadingHotDeals } = useQuery({
    queryKey: ['/api/seller/hot-deals'],
    enabled: !!user && user.role === 'seller'
  });

  // Reference transactions data - for tracking Fatima-generated referrals
  const { data: referenceTransactions = [], isLoading: loadingReferenceTransactions } = useQuery({
    queryKey: ['/api/reference-transactions/seller'],
    enabled: !!user && user.role === 'seller'
  });

  // Mutation for updating reference transaction status
  const updateReferenceTransactionMutation = useMutation({
    mutationFn: async ({ id, status, sellerNotes }: { id: number; status: string; sellerNotes?: string }) => {
      return await apiRequest("PATCH", `/api/reference-transactions/${id}`, {
        status,
        sellerNotes
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/reference-transactions/seller'] });
      toast({
        title: "Reference Updated",
        description: "Reference transaction status has been updated successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Update Failed", 
        description: "Failed to update reference transaction status.",
        variant: "destructive",
      });
    }
  });

  const { data: buyerCreditScores = [], isLoading: loadingBuyerScores } = useQuery({
    queryKey: ['/api/seller/buyer-credit-scores'],
    enabled: !!user && user.role === 'seller'
  });

  const { data: revenueAnalytics } = useQuery({
    queryKey: ['/api/seller/revenue-analytics'],
    enabled: !!user && user.role === 'seller'
  });

  // Mock data for demo
  const mockPromotions: SellerPromotion[] = [
    {
      id: 1,
      sellerId: parseInt(user?.id || '0'),
      promotionType: 'featured_listing',
      title: 'Featured Rice & Grains',
      description: 'Promote my rice and grain products',
      dailyRate: 5.50,
      totalCost: 38.50,
      durationDays: 7,
      startDate: '2025-09-07',
      endDate: '2025-09-14',
      impressions: 2450,
      clicks: 189,
      conversions: 23,
      status: 'active',
      paymentMethod: 'mobile_money'
    },
    {
      id: 2,
      sellerId: parseInt(user?.id || '0'),
      promotionType: 'hot_deal',
      title: 'Flash Sale - Palm Oil',
      description: '30% off premium palm oil',
      dailyRate: 8.00,
      totalCost: 24.00,
      durationDays: 3,
      startDate: '2025-09-05',
      endDate: '2025-09-08',
      impressions: 1820,
      clicks: 267,
      conversions: 45,
      status: 'expired',
      paymentMethod: 'empawa_coins'
    }
  ];

  const mockHotDeals: HotDeal[] = [
    {
      id: 1,
      sellerId: parseInt(user?.id || '0'),
      productName: 'Premium Palm Oil (1L)',
      originalPrice: 25.00,
      dealPrice: 17.50,
      discountPercentage: 30,
      totalQuantity: 50,
      quantityRemaining: 12,
      startTime: '2025-09-07T08:00:00',
      endTime: '2025-09-07T20:00:00',
      views: 892,
      reserved: 28,
      sold: 38,
      status: 'active',
      isFlashSale: true,
      isFeatured: true
    },
    {
      id: 2,
      sellerId: parseInt(user?.id || '0'),
      productName: 'Fresh Tomatoes (5kg)',
      originalPrice: 18.00,
      dealPrice: 14.40,
      discountPercentage: 20,
      totalQuantity: 100,
      quantityRemaining: 67,
      startTime: '2025-09-08T06:00:00',
      endTime: '2025-09-09T18:00:00',
      views: 456,
      reserved: 15,
      sold: 33,
      status: 'scheduled',
      isFlashSale: false,
      isFeatured: false
    }
  ];

  const mockBuyerScores: BuyerCreditScore[] = [
    {
      buyerId: 1,
      buyerName: 'Akosua Mensah',
      buyerPhone: '+233501234567',
      creditLimit: 150.00,
      trustScore: 87,
      riskLevel: 'low',
      previousTransactions: 12,
      averagePaymentDays: 8.5,
      latePayments: 1,
      totalCreditGiven: 450.00,
      totalRepaid: 430.00
    },
    {
      buyerId: 2,
      buyerName: 'Kwame Asante',
      buyerPhone: '+233241234568',
      creditLimit: 75.00,
      trustScore: 62,
      riskLevel: 'medium',
      previousTransactions: 6,
      averagePaymentDays: 12.3,
      latePayments: 2,
      totalCreditGiven: 180.00,
      totalRepaid: 165.00
    },
    {
      buyerId: 3,
      buyerName: 'Fatima Ibrahim',
      buyerPhone: '+233201234569',
      creditLimit: 200.00,
      trustScore: 94,
      riskLevel: 'low',
      previousTransactions: 18,
      averagePaymentDays: 6.8,
      latePayments: 0,
      totalCreditGiven: 720.00,
      totalRepaid: 720.00
    }
  ];

  const promoData = promotions.length > 0 ? promotions : mockPromotions;
  const dealData = hotDeals.length > 0 ? hotDeals : mockHotDeals;
  const scoreData = buyerCreditScores.length > 0 ? buyerCreditScores : mockBuyerScores;

  // Calculate summary metrics
  const totalImpressions = promoData.reduce((sum, p) => sum + p.impressions, 0);
  const totalClicks = promoData.reduce((sum, p) => sum + p.clicks, 0);
  const totalConversions = promoData.reduce((sum, p) => sum + p.conversions, 0);
  const totalSpent = promoData.reduce((sum, p) => sum + p.totalCost, 0);
  const conversionRate = totalClicks > 0 ? (totalConversions / totalClicks * 100) : 0;

  // Promotion pricing tiers
  const promotionPricing = {
    featured_listing: { daily: 5.50, description: 'Featured placement in search results' },
    priority_placement: { daily: 8.00, description: 'Top of category listings' },
    hot_deal: { daily: 3.50, description: 'Special offers section' },
    sponsored_post: { daily: 12.00, description: 'Promoted in social feed' },
    premium_badge: { daily: 4.00, description: 'Trust badge on your store' }
  };

  // Create promotion mutation
  const createPromotionMutation = useMutation({
    mutationFn: async (promotionData: any) => {
      const pricing = promotionPricing[promotionData.type as keyof typeof promotionPricing];
      const totalCost = pricing.daily * promotionData.durationDays;
      
      return await apiRequest('/api/seller/promotions', 'POST', {
        ...promotionData,
        dailyRate: pricing.daily,
        totalCost: totalCost,
      });
    },
    onSuccess: () => {
      toast({
        title: "🎯 Promotion Created!",
        description: "Your promotion is pending payment. Pay now to activate!",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/seller/promotions'] });
      setShowCreatePromotion(false);
      setNewPromotion({ type: 'featured_listing', title: '', description: '', durationDays: 7 });
    },
    onError: () => {
      toast({
        title: "Promotion Failed",
        description: "Unable to create promotion. Please try again.",
        variant: "destructive"
      });
    }
  });

  // Create hot deal mutation
  const createHotDealMutation = useMutation({
    mutationFn: async (dealData: any) => {
      const dealPrice = parseFloat(dealData.originalPrice) * (1 - dealData.discountPercentage / 100);
      const endTime = new Date();
      endTime.setHours(endTime.getHours() + dealData.durationHours);
      
      return await apiRequest('/api/seller/hot-deals', 'POST', {
        ...dealData,
        dealPrice: dealPrice,
        discountPercentage: dealData.discountPercentage,
        startTime: new Date().toISOString(),
        endTime: endTime.toISOString(),
        quantityRemaining: parseInt(dealData.totalQuantity),
      });
    },
    onSuccess: () => {
      toast({
        title: "🔥 Hot Deal Created!",
        description: "Your deal is live and ready for buyers!",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/seller/hot-deals'] });
      setShowCreateHotDeal(false);
      setNewHotDeal({
        productName: '',
        originalPrice: '',
        discountPercentage: 20,
        totalQuantity: '',
        durationHours: 24,
        isFlashSale: false,
      });
    },
    onError: () => {
      toast({
        title: "Deal Creation Failed",
        description: "Unable to create hot deal. Please try again.",
        variant: "destructive"
      });
    }
  });

  const getRiskLevelColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'low': return 'text-green-600 bg-green-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'high': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100';
      case 'scheduled': return 'text-blue-600 bg-blue-100';
      case 'expired': return 'text-gray-600 bg-gray-100';
      case 'pending_payment': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  if (!user || user.role !== 'seller') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <Megaphone className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Seller Only</h2>
          <p className="text-gray-600 dark:text-gray-400">Promotion dashboard is only available for sellers</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 pb-20" data-testid="seller-promotion-dashboard">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-4 relative overflow-hidden">
        <div className="absolute top-2 right-2 bg-yellow-400 text-purple-800 px-2 py-1 rounded-full text-xs font-bold animate-bounce">
          ROI: {conversionRate.toFixed(1)}% 📈
        </div>
        
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <Link href="/seller">
              <Button variant="ghost" size="sm" className="text-white hover:bg-white/20">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div className="text-3xl animate-bounce" style={{animationDuration: '2s'}}>📢</div>
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2">
                Promotion & Revenue Hub
                <Badge className="bg-yellow-400 text-purple-800 animate-pulse">
                  GH₵{totalSpent.toFixed(2)} invested
                </Badge>
              </h1>
              <p className="text-purple-100 text-sm">Grow your sales • Track ROI • Assess buyer credit</p>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-4 gap-4 mb-4">
            <div className="bg-white/10 rounded-lg p-3 text-center">
              <div className="text-lg font-bold">{totalImpressions.toLocaleString()}</div>
              <div className="text-xs text-purple-200">Impressions</div>
            </div>
            <div className="bg-white/10 rounded-lg p-3 text-center">
              <div className="text-lg font-bold">{totalClicks}</div>
              <div className="text-xs text-purple-200">Clicks</div>
            </div>
            <div className="bg-white/10 rounded-lg p-3 text-center">
              <div className="text-lg font-bold">{totalConversions}</div>
              <div className="text-xs text-purple-200">Sales</div>
            </div>
            <div className="bg-white/10 rounded-lg p-3 text-center">
              <div className="text-lg font-bold">{conversionRate.toFixed(1)}%</div>
              <div className="text-xs text-purple-200">Conversion</div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4 -mt-8">
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-6 bg-white shadow-lg">
            <TabsTrigger value="promotions" className="flex items-center gap-2">
              <Megaphone className="w-4 h-4" />
              Promotions
            </TabsTrigger>
            <TabsTrigger value="hot-deals" className="flex items-center gap-2">
              <Flame className="w-4 h-4" />
              Hot Deals
            </TabsTrigger>
            <TabsTrigger value="referrals" className="flex items-center gap-2">
              <Tag className="w-4 h-4" />
              Referrals {referenceTransactions.length > 0 && (
                <Badge variant="secondary" className="text-xs">
                  {referenceTransactions.filter(t => t.status === 'pending').length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="credit-scores" className="flex items-center gap-2">
              <CreditCard className="w-4 h-4" />
              Buyer Credit
            </TabsTrigger>
          </TabsList>

          {/* PROMOTIONS TAB */}
          <TabsContent value="promotions">
            <div className="space-y-6">
              
              {/* Create New Promotion */}
              <Card className="border-2 border-purple-200 bg-gradient-to-r from-purple-50 to-pink-50">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <Plus className="w-5 h-5 text-purple-600" />
                      Boost Your Sales
                    </CardTitle>
                    <Dialog open={showCreatePromotion} onOpenChange={setShowCreatePromotion}>
                      <DialogTrigger asChild>
                        <Button className="bg-purple-600 hover:bg-purple-700">
                          <Plus className="w-4 h-4 mr-2" />
                          Create Promotion
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[500px]">
                        <DialogHeader>
                          <DialogTitle>Create New Promotion</DialogTitle>
                          <DialogDescription>
                            Choose your promotion type and duration to boost visibility and sales.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <Label htmlFor="promotion-type">Promotion Type</Label>
                            <Select value={newPromotion.type} onValueChange={(value) => setNewPromotion({...newPromotion, type: value})}>
                              <SelectTrigger>
                                <SelectValue placeholder="Select promotion type" />
                              </SelectTrigger>
                              <SelectContent>
                                {Object.entries(promotionPricing).map(([key, value]) => (
                                  <SelectItem key={key} value={key}>
                                    {key.replace('_', ' ').toUpperCase()} - GH₵{value.daily}/day
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <p className="text-sm text-gray-600 mt-1">
                              {promotionPricing[newPromotion.type as keyof typeof promotionPricing]?.description}
                            </p>
                          </div>
                          <div>
                            <Label htmlFor="promotion-title">Campaign Title</Label>
                            <Input
                              id="promotion-title"
                              value={newPromotion.title}
                              onChange={(e) => setNewPromotion({...newPromotion, title: e.target.value})}
                              placeholder="e.g., Featured Rice & Grains"
                            />
                          </div>
                          <div>
                            <Label htmlFor="promotion-description">Description</Label>
                            <Textarea
                              id="promotion-description"
                              value={newPromotion.description}
                              onChange={(e) => setNewPromotion({...newPromotion, description: e.target.value})}
                              placeholder="Describe what you're promoting..."
                            />
                          </div>
                          <div>
                            <Label htmlFor="promotion-duration">Duration (days)</Label>
                            <Select value={newPromotion.durationDays.toString()} onValueChange={(value) => setNewPromotion({...newPromotion, durationDays: parseInt(value)})}>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="3">3 days - GH₵{(promotionPricing[newPromotion.type as keyof typeof promotionPricing]?.daily * 3).toFixed(2)}</SelectItem>
                                <SelectItem value="7">7 days - GH₵{(promotionPricing[newPromotion.type as keyof typeof promotionPricing]?.daily * 7).toFixed(2)}</SelectItem>
                                <SelectItem value="14">14 days - GH₵{(promotionPricing[newPromotion.type as keyof typeof promotionPricing]?.daily * 14).toFixed(2)}</SelectItem>
                                <SelectItem value="30">30 days - GH₵{(promotionPricing[newPromotion.type as keyof typeof promotionPricing]?.daily * 30).toFixed(2)}</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="flex gap-2 pt-4">
                            <Button 
                              onClick={() => createPromotionMutation.mutate(newPromotion)}
                              disabled={!newPromotion.title || createPromotionMutation.isPending}
                              className="flex-1"
                            >
                              {createPromotionMutation.isPending ? 'Creating...' : 'Create & Pay'}
                            </Button>
                            <Button 
                              variant="outline" 
                              onClick={() => setShowCreatePromotion(false)}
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
              </Card>

              {/* Active Promotions */}
              <div className="space-y-4">
                {promoData.map((promotion) => (
                  <Card key={promotion.id} className="hover:shadow-lg transition-all duration-200">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-800">{promotion.title}</h3>
                          <p className="text-sm text-gray-600">{promotion.description}</p>
                        </div>
                        <div className="text-right">
                          <Badge className={getStatusColor(promotion.status)}>
                            {promotion.status.toUpperCase()}
                          </Badge>
                          <div className="text-sm text-gray-500 mt-1">
                            GH₵{promotion.totalCost} • {promotion.durationDays} days
                          </div>
                        </div>
                      </div>

                      {/* Performance Metrics */}
                      <div className="grid grid-cols-3 gap-4 mb-4">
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
                          <div className="text-xs text-green-600">Sales</div>
                        </div>
                      </div>

                      {/* ROI Calculation */}
                      <div className="bg-yellow-50 rounded-lg p-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-yellow-800">Return on Investment</span>
                          <span className="text-lg font-bold text-yellow-600">
                            {promotion.clicks > 0 ? ((promotion.conversions / promotion.clicks) * 100).toFixed(1) : '0'}%
                          </span>
                        </div>
                        <Progress 
                          value={promotion.clicks > 0 ? (promotion.conversions / promotion.clicks) * 100 : 0} 
                          className="h-2 mt-2"
                        />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* HOT DEALS TAB */}
          <TabsContent value="hot-deals">
            <div className="space-y-6">
              
              {/* Create New Hot Deal */}
              <Card className="border-2 border-orange-200 bg-gradient-to-r from-orange-50 to-red-50">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <Flame className="w-5 h-5 text-orange-600" />
                      Create Hot Deal
                    </CardTitle>
                    <Dialog open={showCreateHotDeal} onOpenChange={setShowCreateHotDeal}>
                      <DialogTrigger asChild>
                        <Button className="bg-orange-600 hover:bg-orange-700">
                          <Flame className="w-4 h-4 mr-2" />
                          New Hot Deal
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[500px]">
                        <DialogHeader>
                          <DialogTitle>Create Hot Deal</DialogTitle>
                          <DialogDescription>
                            Create time-limited special offers to drive urgent sales.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <Label htmlFor="deal-product">Product Name</Label>
                            <Input
                              id="deal-product"
                              value={newHotDeal.productName}
                              onChange={(e) => setNewHotDeal({...newHotDeal, productName: e.target.value})}
                              placeholder="e.g., Premium Palm Oil (1L)"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label htmlFor="original-price">Original Price (GH₵)</Label>
                              <Input
                                id="original-price"
                                type="number"
                                step="0.01"
                                value={newHotDeal.originalPrice}
                                onChange={(e) => setNewHotDeal({...newHotDeal, originalPrice: e.target.value})}
                                placeholder="25.00"
                              />
                            </div>
                            <div>
                              <Label htmlFor="discount-percentage">Discount %</Label>
                              <Select value={newHotDeal.discountPercentage.toString()} onValueChange={(value) => setNewHotDeal({...newHotDeal, discountPercentage: parseInt(value)})}>
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="10">10% off</SelectItem>
                                  <SelectItem value="15">15% off</SelectItem>
                                  <SelectItem value="20">20% off</SelectItem>
                                  <SelectItem value="25">25% off</SelectItem>
                                  <SelectItem value="30">30% off</SelectItem>
                                  <SelectItem value="40">40% off</SelectItem>
                                  <SelectItem value="50">50% off</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          {newHotDeal.originalPrice && (
                            <div className="bg-green-50 p-3 rounded-lg">
                              <div className="text-sm text-green-700">
                                Deal Price: <strong>GH₵{(parseFloat(newHotDeal.originalPrice) * (1 - newHotDeal.discountPercentage / 100)).toFixed(2)}</strong>
                              </div>
                            </div>
                          )}
                          <div>
                            <Label htmlFor="total-quantity">Total Quantity</Label>
                            <Input
                              id="total-quantity"
                              type="number"
                              value={newHotDeal.totalQuantity}
                              onChange={(e) => setNewHotDeal({...newHotDeal, totalQuantity: e.target.value})}
                              placeholder="50"
                            />
                          </div>
                          <div>
                            <Label htmlFor="duration">Duration</Label>
                            <Select value={newHotDeal.durationHours.toString()} onValueChange={(value) => setNewHotDeal({...newHotDeal, durationHours: parseInt(value)})}>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="2">2 hours (Flash Sale)</SelectItem>
                                <SelectItem value="6">6 hours</SelectItem>
                                <SelectItem value="12">12 hours</SelectItem>
                                <SelectItem value="24">1 day</SelectItem>
                                <SelectItem value="48">2 days</SelectItem>
                                <SelectItem value="72">3 days</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="flex gap-2 pt-4">
                            <Button 
                              onClick={() => createHotDealMutation.mutate(newHotDeal)}
                              disabled={!newHotDeal.productName || !newHotDeal.originalPrice || !newHotDeal.totalQuantity || createHotDealMutation.isPending}
                              className="flex-1"
                            >
                              {createHotDealMutation.isPending ? 'Creating...' : 'Create Deal'}
                            </Button>
                            <Button 
                              variant="outline" 
                              onClick={() => setShowCreateHotDeal(false)}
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
              </Card>

              {/* Active Hot Deals */}
              <div className="space-y-4">
                {dealData.map((deal) => {
                  const timeRemaining = new Date(deal.endTime).getTime() - new Date().getTime();
                  const hoursRemaining = Math.max(0, Math.floor(timeRemaining / (1000 * 60 * 60)));
                  const percentageSold = ((deal.totalQuantity - deal.quantityRemaining) / deal.totalQuantity) * 100;
                  
                  return (
                    <Card key={deal.id} className={`hover:shadow-lg transition-all duration-200 ${deal.isFlashSale ? 'border-2 border-red-300 bg-gradient-to-r from-red-50 to-orange-50' : ''}`}>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="text-lg font-semibold text-gray-800">{deal.productName}</h3>
                              {deal.isFlashSale && (
                                <Badge className="bg-red-500 text-white animate-pulse">
                                  ⚡ FLASH SALE
                                </Badge>
                              )}
                              {deal.isFeatured && (
                                <Badge className="bg-purple-500 text-white">
                                  ⭐ FEATURED
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-4">
                              <div className="text-2xl font-bold text-green-600">GH₵{deal.dealPrice.toFixed(2)}</div>
                              <div className="text-lg text-gray-500 line-through">GH₵{deal.originalPrice.toFixed(2)}</div>
                              <Badge className="bg-green-100 text-green-800">{deal.discountPercentage}% OFF</Badge>
                            </div>
                          </div>
                          <div className="text-right">
                            <Badge className={getStatusColor(deal.status)}>
                              {deal.status.toUpperCase()}
                            </Badge>
                            {deal.status === 'active' && (
                              <div className="text-sm text-red-600 mt-1 flex items-center gap-1">
                                <Timer className="w-3 h-3" />
                                {hoursRemaining}h remaining
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Quantity Progress */}
                        <div className="mb-4">
                          <div className="flex justify-between text-sm mb-2">
                            <span>Sold: {deal.sold}/{deal.totalQuantity}</span>
                            <span>{percentageSold.toFixed(0)}% sold</span>
                          </div>
                          <Progress value={percentageSold} className="h-3" />
                          <div className="text-xs text-gray-500 mt-1">
                            {deal.quantityRemaining} remaining • {deal.reserved} reserved
                          </div>
                        </div>

                        {/* Performance Stats */}
                        <div className="grid grid-cols-3 gap-3">
                          <div className="text-center p-2 bg-blue-50 rounded">
                            <div className="font-bold text-blue-600">{deal.views}</div>
                            <div className="text-xs text-blue-600">Views</div>
                          </div>
                          <div className="text-center p-2 bg-purple-50 rounded">
                            <div className="font-bold text-purple-600">{deal.reserved}</div>
                            <div className="text-xs text-purple-600">Reserved</div>
                          </div>
                          <div className="text-center p-2 bg-green-50 rounded">
                            <div className="font-bold text-green-600">{deal.sold}</div>
                            <div className="text-xs text-green-600">Sold</div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          </TabsContent>

          {/* REFERRALS TAB - Fatima Generated Reference Transactions */}
          <TabsContent value="referrals">
            <div className="space-y-6">
              <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Tag className="w-5 h-5 text-green-600" />
                    Fatima AI Referrals
                  </CardTitle>
                  <CardDescription>
                    Track customers referred by Fatima AI with secure reference codes
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {referenceTransactions.length}
                      </div>
                      <div className="text-sm text-gray-600">Total Referrals</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        {referenceTransactions.filter(t => t.status === 'pending').length}
                      </div>
                      <div className="text-sm text-gray-600">Pending</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-600">
                        {referenceTransactions.filter(t => t.status === 'completed').length}
                      </div>
                      <div className="text-sm text-gray-600">Completed</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Reference Transactions List */}
              <div className="space-y-4">
                {loadingReferenceTransactions ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
                    <p className="text-gray-500 mt-2">Loading referrals...</p>
                  </div>
                ) : referenceTransactions.length === 0 ? (
                  <Card className="border-dashed border-2 border-gray-300">
                    <CardContent className="text-center py-12">
                      <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">No referrals yet</h3>
                      <p className="text-gray-600 mb-4">
                        When Fatima AI connects customers with you, they'll appear here with reference codes
                      </p>
                      <div className="text-sm text-gray-500">
                        💡 Tip: Encourage customers to chat with Fatima for personalized recommendations
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  referenceTransactions.map((transaction) => (
                    <Card key={transaction.id} className="border-l-4 border-l-green-500">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">
                                {transaction.referenceCode}
                              </span>
                              <Badge variant={
                                transaction.status === 'pending' ? 'secondary' :
                                transaction.status === 'completed' ? 'default' :
                                transaction.status === 'expired' ? 'destructive' :
                                'outline'
                              }>
                                {transaction.status}
                              </Badge>
                            </div>
                            <h3 className="font-semibold text-lg">{transaction.productName}</h3>
                            <p className="text-gray-600 text-sm">
                              Customer interested via Fatima AI
                            </p>
                          </div>
                          <div className="text-right">
                            {transaction.estimatedPrice && (
                              <div className="text-lg font-bold text-green-600">
                                {transaction.estimatedPrice}
                              </div>
                            )}
                            <div className="text-xs text-gray-500">
                              <Clock className="w-3 h-3 inline mr-1" />
                              Expires {formatDistanceToNow(new Date(transaction.expiresAt), { addSuffix: true })}
                            </div>
                          </div>
                        </div>
                        
                        {transaction.productDescription && (
                          <p className="text-sm text-gray-700 mb-3 bg-gray-50 p-2 rounded">
                            {transaction.productDescription}
                          </p>
                        )}
                        
                        <div className="flex justify-between items-center">
                          <div className="text-xs text-gray-500">
                            Created {formatDistanceToNow(new Date(transaction.createdAt), { addSuffix: true })}
                          </div>
                          <div className="flex gap-2">
                            {transaction.status === 'pending' && (
                              <>
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => {
                                    // Update status to contacted
                                    updateReferenceTransactionMutation.mutate({
                                      id: transaction.id,
                                      status: 'contacted',
                                      sellerNotes: 'Customer contacted via platform'
                                    });
                                  }}
                                >
                                  Mark Contacted
                                </Button>
                                <Button 
                                  size="sm"
                                  onClick={() => {
                                    // Update status to completed  
                                    updateReferenceTransactionMutation.mutate({
                                      id: transaction.id,
                                      status: 'completed',
                                      sellerNotes: 'Sale completed successfully'
                                    });
                                  }}
                                >
                                  Mark Sold
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </div>
          </TabsContent>

          {/* BUYER CREDIT SCORES TAB */}
          <TabsContent value="credit-scores">
            <div className="space-y-6">
              
              <Card className="border-2 border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-blue-600" />
                    Buyer Credit Assessment
                    <Badge className="bg-blue-100 text-blue-800">
                      {scoreData.length} assessed
                    </Badge>
                  </CardTitle>
                  <div className="text-sm text-gray-600">
                    Assess buyer creditworthiness before extending credit. Higher trust scores = lower risk.
                  </div>
                </CardHeader>
              </Card>

              {/* Credit Score Cards */}
              <div className="space-y-4">
                {scoreData.map((buyer) => (
                  <Card key={buyer.buyerId} className="hover:shadow-lg transition-all duration-200">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-800">{buyer.buyerName}</h3>
                          <p className="text-sm text-gray-600">{buyer.buyerPhone}</p>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-blue-600">{buyer.trustScore}</div>
                          <div className="text-sm text-gray-500">Trust Score</div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-6 mb-4">
                        <div>
                          <div className="space-y-2">
                            <div className="flex justify-between">
                              <span className="text-sm text-gray-600">Risk Level</span>
                              <Badge className={getRiskLevelColor(buyer.riskLevel)}>
                                {buyer.riskLevel.toUpperCase()}
                              </Badge>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-sm text-gray-600">Credit Limit</span>
                              <span className="font-medium">GH₵{buyer.creditLimit.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-sm text-gray-600">Avg Payment Days</span>
                              <span className="font-medium">{buyer.averagePaymentDays.toFixed(1)} days</span>
                            </div>
                          </div>
                        </div>
                        <div>
                          <div className="space-y-2">
                            <div className="flex justify-between">
                              <span className="text-sm text-gray-600">Transactions</span>
                              <span className="font-medium">{buyer.previousTransactions}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-sm text-gray-600">Late Payments</span>
                              <span className={`font-medium ${buyer.latePayments === 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {buyer.latePayments}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-sm text-gray-600">Repayment Rate</span>
                              <span className="font-medium text-green-600">
                                {((buyer.totalRepaid / buyer.totalCreditGiven) * 100).toFixed(1)}%
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Credit History Overview */}
                      <div className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-gray-700">Credit History</span>
                          <div className="flex items-center gap-4 text-sm">
                            <span>Given: GH₵{buyer.totalCreditGiven.toFixed(2)}</span>
                            <span>Repaid: GH₵{buyer.totalRepaid.toFixed(2)}</span>
                          </div>
                        </div>
                        <Progress 
                          value={(buyer.totalRepaid / buyer.totalCreditGiven) * 100} 
                          className="h-2"
                        />
                        <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
                          <span>
                            {buyer.trustScore >= 80 ? '✅ Highly Reliable' : 
                             buyer.trustScore >= 60 ? '⚠️ Moderate Risk' : 
                             '❌ High Risk'}
                          </span>
                          <span>
                            Outstanding: GH₵{(buyer.totalCreditGiven - buyer.totalRepaid).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}