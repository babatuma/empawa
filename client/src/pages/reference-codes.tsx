import React, { useState } from 'react';
import { useLocation, Link } from 'wouter';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { 
  ArrowLeft, 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  QrCode,
  Copy,
  Eye,
  EyeOff,
  Zap,
  Calendar,
  Phone,
  MessageSquare,
  ExternalLink,
  RotateCcw,
  BarChart3,
  Plus,
  Users,
  ShoppingCart,
  CreditCard,
  TrendingUp,
  Package,
  DollarSign,
  Target,
  Globe,
  Smartphone,
  Wifi,
  Star
} from 'lucide-react';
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

interface ReferenceTransaction {
  id: number;
  referenceCode: string;
  buyerId: number;
  buyerName?: string;
  sellerId: number;
  sellerName?: string;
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

interface BulkReferenceForm {
  products: Array<{
    productName: string;
    estimatedPrice: number;
    quantity: string;
  }>;
  shoppingTrip: string;
  deadline: string;
}

interface GroupBuyingForm {
  productName: string;
  targetQuantity: number;
  targetPrice: number;
  deadline: string;
}

interface ScheduledReferenceForm {
  productName: string;
  estimatedPrice: number;
  scheduledFor: string;
  recurring: {
    frequency: 'daily' | 'weekly' | 'monthly';
    endDate: string;
  } | null;
}

interface AnalyticsData {
  today?: {
    completionRate: number;
    change: {
      completionRate: number;
    };
    averageResponseTime: number;
    averageDealValue: number;
  };
  active?: {
    pending: number;
    quoted: number;
  };
}

interface ChannelPerformance {
  channelPerformance?: Array<{
    channel: string;
    completionRate: number;
    created: number;
  }>;
}

interface UserProfile {
  creditImpact?: {
    currentScore: number;
  };
  referenceActivity?: {
    totalSavings: number;
  };
}

interface SellerMatches {
  matches?: Array<{
    id: number;
    name: string;
    rating: number;
    price: number;
  }>;
}

export default function ReferenceCodesPage() {
  const [location, navigate] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedCode, setSelectedCode] = useState<ReferenceTransaction | null>(null);
  const [showCodeModal, setShowCodeModal] = useState(false);
  const [revealedCodes, setRevealedCodes] = useState<Set<string>>(new Set());
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [showGroupBuyingModal, setShowGroupBuyingModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  // Enhanced form states
  const [bulkForm, setBulkForm] = useState<BulkReferenceForm>({
    products: [{ productName: '', estimatedPrice: 0, quantity: '' }],
    shoppingTrip: '',
    deadline: ''
  });

  const [groupBuyingForm, setGroupBuyingForm] = useState<GroupBuyingForm>({
    productName: '',
    targetQuantity: 1,
    targetPrice: 0,
    deadline: ''
  });

  const [scheduleForm, setScheduleForm] = useState<ScheduledReferenceForm>({
    productName: '',
    estimatedPrice: 0,
    scheduledFor: '',
    recurring: null
  });

  // Fetch buyer's reference transactions
  const { data: referenceTransactions = [], isLoading } = useQuery<ReferenceTransaction[]>({
    queryKey: ['/api/reference-transactions/buyer'],
    enabled: !!user
  });

  // Fetch analytics dashboard data
  const { data: analyticsData, isLoading: analyticsLoading } = useQuery<AnalyticsData>({
    queryKey: ['/api/references/analytics/dashboard'],
    enabled: !!user && showAnalytics
  });

  // Fetch user profile with integrations
  const { data: userProfile } = useQuery<UserProfile>({
    queryKey: [`/api/references/profile/${user?.id}`],
    enabled: !!user?.id
  });

  // Fetch channel performance
  const { data: channelPerformance } = useQuery<ChannelPerformance>({
    queryKey: ['/api/references/analytics/channels'],
    enabled: !!user
  });

  // Fetch seller matches for a specific reference (when needed)
  const [selectedReferenceForMatching, setSelectedReferenceForMatching] = useState<string | null>(null);
  const { data: sellerMatches } = useQuery<SellerMatches>({
    queryKey: [`/api/references/${selectedReferenceForMatching}/matches`],
    enabled: !!selectedReferenceForMatching
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'contacted': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'negotiating': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      case 'completed': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'expired': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'cancelled': return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getTimeRemaining = (expiresAt: string) => {
    const now = new Date();
    const expiry = new Date(expiresAt);
    const diff = expiry.getTime() - now.getTime();
    
    if (diff <= 0) return 'Expired';
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 24) {
      const days = Math.floor(hours / 24);
      return `${days}d ${hours % 24}h`;
    }
    return `${hours}h ${minutes}m`;
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "✅ Copied!",
      description: `${label} copied to clipboard`,
      duration: 2000
    });
  };

  const toggleCodeVisibility = (code: string) => {
    const newRevealed = new Set(revealedCodes);
    if (newRevealed.has(code)) {
      newRevealed.delete(code);
    } else {
      newRevealed.add(code);
    }
    setRevealedCodes(newRevealed);
  };

  const generateQRCode = (code: string) => {
    // Simple QR code placeholder - in production would use actual QR library
    const qrData = `EMPAWA-REF:${code}`;
    return `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(qrData)}`;
  };

  const activeCodes = referenceTransactions.filter((t: ReferenceTransaction) => 
    ['pending', 'contacted', 'negotiating'].includes(t.status) && 
    new Date(t.expiresAt) > new Date()
  );

  const expiredCodes = referenceTransactions.filter((t: ReferenceTransaction) => 
    t.status === 'expired' || new Date(t.expiresAt) <= new Date()
  );

  const completedCodes = referenceTransactions.filter((t: ReferenceTransaction) => 
    t.status === 'completed'
  );

  // Enhanced mutations for new features
  const createBulkReferencesMutation = useMutation({
    mutationFn: async (data: BulkReferenceForm) => {
      const response = await apiRequest('POST', '/api/references/bulk-create', {
        buyerId: user?.id,
        products: data.products,
        sharedMetadata: {
          shoppingTrip: data.shoppingTrip,
          deadline: data.deadline ? new Date(data.deadline) : undefined
        }
      });
      return await response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "🎯 Bulk References Created!",
        description: `${data.referenceCodes.length} reference codes generated successfully`,
        duration: 4000
      });
      setShowBulkModal(false);
      queryClient.invalidateQueries({ queryKey: ['/api/reference-transactions/buyer'] });
    }
  });

  const createGroupBuyingMutation = useMutation({
    mutationFn: async (data: GroupBuyingForm) => {
      const response = await apiRequest('POST', '/api/references/group-buying', {
        organizerId: user?.id,
        ...data,
        deadline: new Date(data.deadline)
      });
      return await response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "👥 Group Buying Session Created!",
        description: `Session ${data.sessionId} is now open for participants`,
        duration: 4000
      });
      setShowGroupBuyingModal(false);
    }
  });

  const scheduleReferenceMutation = useMutation({
    mutationFn: async (data: ScheduledReferenceForm) => {
      const response = await apiRequest('POST', '/api/references/schedule', {
        buyerId: user?.id,
        ...data,
        scheduledFor: new Date(data.scheduledFor),
        recurring: data.recurring ? {
          ...data.recurring,
          endDate: data.recurring.endDate ? new Date(data.recurring.endDate) : undefined
        } : undefined
      });
      return await response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "⏰ Reference Scheduled!",
        description: `Reference ${data.scheduledId} will be created automatically`,
        duration: 4000
      });
      setShowScheduleModal(false);
    }
  });

  const setupPaymentMutation = useMutation({
    mutationFn: async ({ referenceCode, sellerPhone, amount }: { referenceCode: string, sellerPhone: string, amount: number }) => {
      const response = await apiRequest('POST', `/api/references/${referenceCode}/payment/setup`, {
        buyerPhone: user?.phone || '+233123456789',
        sellerPhone,
        amount,
        escrowEnabled: true
      });
      return await response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "💳 Payment Setup Complete!",
        description: `Transaction ${data.transactionId} ready for processing`,
        duration: 4000
      });
    }
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-48 mb-6"></div>
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-32 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Enhanced Header with Quick Actions */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              onClick={() => navigate('/buyer-credit-dashboard')}
              className="shrink-0"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Smart Reference Hub</h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">Advanced reference management with AI-powered insights</p>
            </div>
          </div>
          
          {/* Quick Action Buttons */}
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => setShowAnalytics(!showAnalytics)}
              variant={showAnalytics ? "default" : "outline"}
              size="sm"
              data-testid="button-toggle-analytics"
            >
              <BarChart3 className="h-4 w-4 mr-1" />
              Analytics
            </Button>
            
            <Dialog open={showBulkModal} onOpenChange={setShowBulkModal}>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline" data-testid="button-bulk-create">
                  <Plus className="h-4 w-4 mr-1" />
                  Bulk Create
                </Button>
              </DialogTrigger>
            </Dialog>
            
            <Dialog open={showGroupBuyingModal} onOpenChange={setShowGroupBuyingModal}>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline" data-testid="button-group-buying">
                  <Users className="h-4 w-4 mr-1" />
                  Group Buy
                </Button>
              </DialogTrigger>
            </Dialog>
            
            <Dialog open={showScheduleModal} onOpenChange={setShowScheduleModal}>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline" data-testid="button-schedule">
                  <Calendar className="h-4 w-4 mr-1" />
                  Schedule
                </Button>
              </DialogTrigger>
            </Dialog>
          </div>
        </div>

        {/* Enhanced Analytics Dashboard */}
        {showAnalytics && analyticsData && (
          <Card className="mb-6 border-blue-200 bg-gradient-to-r from-blue-50 to-green-50 dark:from-blue-900/20 dark:to-green-900/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-blue-600" />
                Real-Time Analytics Dashboard
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="performance">Performance</TabsTrigger>
                  <TabsTrigger value="channels">Channels</TabsTrigger>
                  <TabsTrigger value="trends">Trends</TabsTrigger>
                </TabsList>
                
                <TabsContent value="overview" className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border">
                      <div className="flex items-center gap-2 mb-2">
                        <TrendingUp className="h-4 w-4 text-green-600" />
                        <span className="text-sm font-medium">Success Rate</span>
                      </div>
                      <div className="text-2xl font-bold text-green-600">
                        {analyticsData.today?.completionRate?.toFixed(1)}%
                      </div>
                      <div className="text-xs text-gray-500">
                        +{analyticsData.today?.change?.completionRate?.toFixed(1)}% vs yesterday
                      </div>
                    </div>
                    
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border">
                      <div className="flex items-center gap-2 mb-2">
                        <Clock className="h-4 w-4 text-blue-600" />
                        <span className="text-sm font-medium">Avg Response</span>
                      </div>
                      <div className="text-2xl font-bold text-blue-600">
                        {analyticsData.today?.averageResponseTime?.toFixed(0)}m
                      </div>
                    </div>
                    
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border">
                      <div className="flex items-center gap-2 mb-2">
                        <DollarSign className="h-4 w-4 text-yellow-600" />
                        <span className="text-sm font-medium">Avg Deal</span>
                      </div>
                      <div className="text-2xl font-bold text-yellow-600">
                        GHS {analyticsData.today?.averageDealValue?.toFixed(0)}
                      </div>
                    </div>
                    
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border">
                      <div className="flex items-center gap-2 mb-2">
                        <Target className="h-4 w-4 text-purple-600" />
                        <span className="text-sm font-medium">Active</span>
                      </div>
                      <div className="text-2xl font-bold text-purple-600">
                        {(analyticsData.active?.pending || 0) + (analyticsData.active?.quoted || 0)}
                      </div>
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="channels" className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {channelPerformance?.channelPerformance?.map((channel: any) => (
                      <div key={channel.channel} className="bg-white dark:bg-gray-800 p-4 rounded-lg border">
                        <div className="flex items-center gap-2 mb-2">
                          {channel.channel === 'sms' && <Smartphone className="h-4 w-4" />}
                          {channel.channel === 'whatsapp' && <MessageSquare className="h-4 w-4" />}
                          {channel.channel === 'ussd' && <Phone className="h-4 w-4" />}
                          {channel.channel === 'web' && <Globe className="h-4 w-4" />}
                          <span className="font-medium capitalize">{channel.channel}</span>
                        </div>
                        <div className="text-lg font-bold">{channel.completionRate.toFixed(1)}%</div>
                        <div className="text-sm text-gray-500">{channel.created} codes created</div>
                      </div>
                    ))}
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        )}

        {/* Enhanced Quick Stats with User Profile Integration */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          <Card className="bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-green-600 dark:text-green-400">{activeCodes.length}</div>
                  <div className="text-sm text-green-600 dark:text-green-400">Active</div>
                </div>
                <CheckCircle className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{completedCodes.length}</div>
                  <div className="text-sm text-blue-600 dark:text-blue-400">Completed</div>
                </div>
                <Zap className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                    {userProfile?.creditImpact?.currentScore || 650}
                  </div>
                  <div className="text-sm text-purple-600 dark:text-purple-400">Credit Score</div>
                </div>
                <Star className="h-8 w-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                    GHS {userProfile?.referenceActivity?.totalSavings?.toFixed(0) || 0}
                  </div>
                  <div className="text-sm text-yellow-600 dark:text-yellow-400">Total Savings</div>
                </div>
                <DollarSign className="h-8 w-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-red-600 dark:text-red-400">{expiredCodes.length}</div>
                  <div className="text-sm text-red-600 dark:text-red-400">Expired</div>
                </div>
                <AlertTriangle className="h-8 w-8 text-red-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Active Reference Codes */}
        <div className="space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              Active Reference Codes ({activeCodes.length})
            </h2>
            
            {activeCodes.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <QrCode className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No Active Reference Codes</h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    Chat with Fatima AI to get personalized product recommendations and reference codes
                  </p>
                  <Link href="/fatima-chat">
                    <Button className="bg-green-500 hover:bg-green-600">
                      <MessageSquare className="h-4 w-4 mr-2" />
                      Chat with Fatima AI
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {activeCodes.map((transaction: ReferenceTransaction) => (
                  <Card key={transaction.id} className="border-l-4 border-l-green-500">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-gray-900 dark:text-white">{transaction.productName}</h3>
                            <Badge className={getStatusColor(transaction.status)}>
                              {transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)}
                            </Badge>
                          </div>
                          {transaction.productDescription && (
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{transaction.productDescription}</p>
                          )}
                          {transaction.estimatedPrice && (
                            <p className="text-sm text-gray-700 dark:text-gray-300">
                              Estimated Price: <span className="font-medium text-green-600 dark:text-green-400">GHS {transaction.estimatedPrice}</span>
                            </p>
                          )}
                        </div>
                        <div className="text-right ml-4">
                          <div className="flex items-center gap-1 text-sm text-orange-600 dark:text-orange-400 mb-1">
                            <Clock className="h-4 w-4" />
                            {getTimeRemaining(transaction.expiresAt)}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            Expires {new Date(transaction.expiresAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>

                      {/* Reference Code Display */}
                      <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 mb-3">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Reference Code:</span>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => toggleCodeVisibility(transaction.referenceCode)}
                              className="h-7 px-2"
                            >
                              {revealedCodes.has(transaction.referenceCode) ? (
                                <EyeOff className="h-3 w-3" />
                              ) : (
                                <Eye className="h-3 w-3" />
                              )}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => copyToClipboard(transaction.referenceCode, 'Reference code')}
                              className="h-7 px-2"
                            >
                              <Copy className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                        <div className="font-mono text-lg tracking-wider text-center py-2">
                          {revealedCodes.has(transaction.referenceCode) 
                            ? transaction.referenceCode 
                            : '••••••••••••'
                          }
                        </div>
                      </div>

                      {/* Enhanced Action Buttons */}
                      <div className="flex gap-2 flex-wrap">
                        <Button
                          size="sm"
                          onClick={() => {
                            setSelectedCode(transaction);
                            setShowCodeModal(true);
                          }}
                          className="bg-green-500 hover:bg-green-600"
                        >
                          <QrCode className="h-4 w-4 mr-1" />
                          Show QR Code
                        </Button>
                        
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedReferenceForMatching(transaction.referenceCode)}
                          data-testid={`button-find-sellers-${transaction.id}`}
                        >
                          <Users className="h-4 w-4 mr-1" />
                          Find Sellers
                        </Button>
                        
                        {transaction.sellerContact && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setupPaymentMutation.mutate({
                              referenceCode: transaction.referenceCode,
                              sellerPhone: transaction.sellerContact!,
                              amount: parseFloat(transaction.estimatedPrice || '0')
                            })}
                            disabled={setupPaymentMutation.isPending}
                          >
                            <CreditCard className="h-4 w-4 mr-1" />
                            Setup Payment
                          </Button>
                        )}
                        
                        {transaction.sellerContact && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => copyToClipboard(transaction.sellerContact!, 'Seller contact')}
                          >
                            <Phone className="h-4 w-4 mr-1" />
                            Copy Contact
                          </Button>
                        )}
                        
                        <Link href="/price-check-simple">
                          <Button size="sm" variant="outline">
                            <ExternalLink className="h-4 w-4 mr-1" />
                            Price Check
                          </Button>
                        </Link>
                      </div>

                      {/* Seller Info */}
                      {transaction.sellerName && (
                        <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700 text-sm text-gray-600 dark:text-gray-400">
                          <span className="font-medium">Seller:</span> {transaction.sellerName}
                          {transaction.sellerContact && (
                            <span className="ml-4">📱 {transaction.sellerContact}</span>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Completed Codes */}
          {completedCodes.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Zap className="h-5 w-5 text-blue-500" />
                Completed Transactions ({completedCodes.length})
              </h2>
              <div className="space-y-3">
                {completedCodes.slice(0, 3).map((transaction: ReferenceTransaction) => (
                  <Card key={transaction.id} className="border-l-4 border-l-blue-500">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-medium text-gray-900 dark:text-white">{transaction.productName}</h3>
                          <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                            <span>Code: {transaction.referenceCode}</span>
                            {transaction.actualPrice && (
                              <span className="text-green-600 dark:text-green-400 font-medium">
                                Paid: GHS {transaction.actualPrice}
                              </span>
                            )}
                          </div>
                        </div>
                        <Badge className={getStatusColor(transaction.status)}>
                          Completed
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Expired Codes */}
          {expiredCodes.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-red-500" />
                Expired Codes ({expiredCodes.length})
              </h2>
              <div className="space-y-3">
                {expiredCodes.slice(0, 2).map((transaction: ReferenceTransaction) => (
                  <Card key={transaction.id} className="border-l-4 border-l-red-500 opacity-75">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-medium text-gray-900 dark:text-white">{transaction.productName}</h3>
                          <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                            <span>Code: {transaction.referenceCode}</span>
                            <span>Expired: {new Date(transaction.expiresAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Badge className={getStatusColor(transaction.status)}>
                            Expired
                          </Badge>
                          <Link href="/fatima-chat">
                            <Button size="sm" variant="outline">
                              <RotateCcw className="h-4 w-4 mr-1" />
                              Get New Code
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Enhanced QR Code Modal with Seller Matching */}
        {showCodeModal && selectedCode && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
              <div className="text-center">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Show this to the seller
                </h3>
                
                {/* QR Code */}
                <div className="bg-white p-4 rounded-lg mb-4 inline-block">
                  <img 
                    src={generateQRCode(selectedCode.referenceCode)} 
                    alt="QR Code"
                    className="w-40 h-40 mx-auto"
                  />
                </div>
                
                {/* Manual Code */}
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 mb-4">
                  <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">Reference Code:</div>
                  <div className="font-mono text-lg tracking-wider font-bold text-gray-900 dark:text-white">
                    {selectedCode.referenceCode}
                  </div>
                </div>
                
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Product: <span className="font-medium">{selectedCode.productName}</span>
                  {selectedCode.estimatedPrice && (
                    <div>Estimated: <span className="text-green-600 dark:text-green-400 font-medium">GHS {selectedCode.estimatedPrice}</span></div>
                  )}
                </div>

                {/* Show matched sellers if available */}
                {sellerMatches && sellerMatches.matches && sellerMatches.matches.length > 0 && (
                  <div className="mb-4 text-left">
                    <h4 className="text-sm font-medium mb-2">Recommended Sellers:</h4>
                    <div className="space-y-2 max-h-32 overflow-y-auto">
                      {sellerMatches.matches?.slice(0, 3).map((match: any, idx: number) => (
                        <div key={idx} className="bg-blue-50 dark:bg-blue-900/20 p-2 rounded text-xs">
                          <div className="font-medium">{match.seller.name}</div>
                          <div className="text-gray-600 dark:text-gray-400">
                            📍 {match.seller.location} • ⭐ {(match.matchScore * 100).toFixed(0)}% match
                          </div>
                          {match.reasons.length > 0 && (
                            <div className="text-green-600 dark:text-green-400">
                              {match.reasons[0]}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => copyToClipboard(selectedCode.referenceCode, 'Reference code')}
                    className="flex-1"
                  >
                    <Copy className="h-4 w-4 mr-1" />
                    Copy Code
                  </Button>
                  <Button
                    onClick={() => setShowCodeModal(false)}
                    className="flex-1"
                  >
                    Close
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Bulk Reference Creation Modal */}
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Bulk Reference Creation</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="shoppingTrip">Shopping Trip Name</Label>
                <Input
                  id="shoppingTrip"
                  value={bulkForm.shoppingTrip}
                  onChange={(e) => setBulkForm({ ...bulkForm, shoppingTrip: e.target.value })}
                  placeholder="e.g., Weekly Market Visit"
                />
              </div>
              <div>
                <Label htmlFor="deadline">Deadline</Label>
                <Input
                  id="deadline"
                  type="datetime-local"
                  value={bulkForm.deadline}
                  onChange={(e) => setBulkForm({ ...bulkForm, deadline: e.target.value })}
                />
              </div>
            </div>
            
            {bulkForm.products.map((product, index) => (
              <div key={index} className="grid grid-cols-3 gap-2 p-3 border rounded">
                <Input
                  placeholder="Product name"
                  value={product.productName}
                  onChange={(e) => {
                    const newProducts = [...bulkForm.products];
                    newProducts[index].productName = e.target.value;
                    setBulkForm({ ...bulkForm, products: newProducts });
                  }}
                />
                <Input
                  type="number"
                  placeholder="Price"
                  value={product.estimatedPrice}
                  onChange={(e) => {
                    const newProducts = [...bulkForm.products];
                    newProducts[index].estimatedPrice = parseFloat(e.target.value) || 0;
                    setBulkForm({ ...bulkForm, products: newProducts });
                  }}
                />
                <Input
                  placeholder="Quantity"
                  value={product.quantity}
                  onChange={(e) => {
                    const newProducts = [...bulkForm.products];
                    newProducts[index].quantity = e.target.value;
                    setBulkForm({ ...bulkForm, products: newProducts });
                  }}
                />
              </div>
            ))}
            
            <Button
              variant="outline"
              onClick={() => setBulkForm({
                ...bulkForm,
                products: [...bulkForm.products, { productName: '', estimatedPrice: 0, quantity: '' }]
              })}
            >
              <Plus className="h-4 w-4 mr-1" />
              Add Product
            </Button>
            
            <div className="flex gap-2">
              <Button
                onClick={() => createBulkReferencesMutation.mutate(bulkForm)}
                disabled={createBulkReferencesMutation.isPending}
                className="flex-1"
              >
                {createBulkReferencesMutation.isPending ? 'Creating...' : 'Create Bulk References'}
              </Button>
            </div>
          </div>
        </DialogContent>

        {/* Group Buying Modal */}
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create Group Buying Session</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="productName">Product Name</Label>
              <Input
                id="productName"
                value={groupBuyingForm.productName}
                onChange={(e) => setGroupBuyingForm({ ...groupBuyingForm, productName: e.target.value })}
                placeholder="e.g., Rice (25kg bag)"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="targetQuantity">Target Quantity</Label>
                <Input
                  id="targetQuantity"
                  type="number"
                  value={groupBuyingForm.targetQuantity}
                  onChange={(e) => setGroupBuyingForm({ ...groupBuyingForm, targetQuantity: parseInt(e.target.value) || 1 })}
                />
              </div>
              <div>
                <Label htmlFor="targetPrice">Target Price (GHS)</Label>
                <Input
                  id="targetPrice"
                  type="number"
                  step="0.01"
                  value={groupBuyingForm.targetPrice}
                  onChange={(e) => setGroupBuyingForm({ ...groupBuyingForm, targetPrice: parseFloat(e.target.value) || 0 })}
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="groupDeadline">Deadline</Label>
              <Input
                id="groupDeadline"
                type="datetime-local"
                value={groupBuyingForm.deadline}
                onChange={(e) => setGroupBuyingForm({ ...groupBuyingForm, deadline: e.target.value })}
              />
            </div>
            
            <Button
              onClick={() => createGroupBuyingMutation.mutate(groupBuyingForm)}
              disabled={createGroupBuyingMutation.isPending}
              className="w-full"
            >
              {createGroupBuyingMutation.isPending ? 'Creating...' : 'Create Group Session'}
            </Button>
          </div>
        </DialogContent>

        {/* Schedule Reference Modal */}
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Schedule Reference Creation</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="scheduleProductName">Product Name</Label>
              <Input
                id="scheduleProductName"
                value={scheduleForm.productName}
                onChange={(e) => setScheduleForm({ ...scheduleForm, productName: e.target.value })}
                placeholder="e.g., Weekly groceries"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="schedulePrice">Estimated Price (GHS)</Label>
                <Input
                  id="schedulePrice"
                  type="number"
                  step="0.01"
                  value={scheduleForm.estimatedPrice}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, estimatedPrice: parseFloat(e.target.value) || 0 })}
                />
              </div>
              <div>
                <Label htmlFor="scheduleDate">Schedule For</Label>
                <Input
                  id="scheduleDate"
                  type="datetime-local"
                  value={scheduleForm.scheduledFor}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, scheduledFor: e.target.value })}
                />
              </div>
            </div>
            
            <Button
              onClick={() => scheduleReferenceMutation.mutate(scheduleForm)}
              disabled={scheduleReferenceMutation.isPending}
              className="w-full"
            >
              {scheduleReferenceMutation.isPending ? 'Scheduling...' : 'Schedule Reference'}
            </Button>
          </div>
        </DialogContent>
      </div>
    </div>
  );
}