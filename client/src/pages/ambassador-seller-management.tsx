import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRoute, Link } from 'wouter';
import { 
  Users, Settings, BarChart3, CreditCard, Plus, Search, Filter, 
  AlertCircle, CheckCircle, Clock, Ban, Eye, Edit, Trash2, 
  Phone, MessageCircle, HandHeart, UserCheck, TrendingUp, Target,
  ArrowLeft, MapPin, Calendar, Star, Activity
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

interface SellerSetupProgress {
  sellerId: string;
  sellerName: string;
  phone: string;
  businessType: string;
  region: string;
  registeredAt: string;
  lastActiveAt: string;
  setupProgress: {
    overall: number;
    identify: { completed: boolean; progress: number };
    payments: { completed: boolean; progress: number };
    catalog: { completed: boolean; progress: number };
    growth: { completed: boolean; progress: number };
  };
  intelligenceInsights: {
    successProbability: number;
    completionPrediction: number;
    blockers: string[];
    recommendations: string[];
  };
  ambassadorNotes: string;
  needsAssistance: boolean;
  lastContactedAt?: string;
  contactAttempts: number;
}

interface AmbassadorStats {
  totalSellers: number;
  activelySetupToday: number;
  completedSetupToday: number;
  needingAssistance: number;
  avgCompletionTime: number;
  successRate: number;
}

const BUSINESS_TYPE_COLORS: Record<string, string> = {
  restaurant: 'bg-orange-100 text-orange-800',
  retail: 'bg-blue-100 text-blue-800', 
  market_vendor: 'bg-green-100 text-green-800',
  services: 'bg-purple-100 text-purple-800'
};

const PRIORITY_COLORS = {
  high: 'bg-red-100 text-red-800 border-red-200',
  medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  low: 'bg-green-100 text-green-800 border-green-200'
};

export default function AmbassadorDashboard() {
  // Check if we're on a seller detail page
  const [match, params] = useRoute('/ambassador/sellers/:sellerId');
  const sellerId = params?.sellerId;
  
  const [searchQuery, setSearchQuery] = useState('');
  const [businessTypeFilter, setBusinessTypeFilter] = useState<string>('all');
  const [regionFilter, setRegionFilter] = useState<string>('all');
  const [progressFilter, setProgressFilter] = useState<string>('all');
  const [selectedSeller, setSelectedSeller] = useState<SellerSetupProgress | null>(null);
  const [showAssistanceDialog, setShowAssistanceDialog] = useState(false);
  const [assistanceAction, setAssistanceAction] = useState<string>('');
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch all sellers with setup progress
  const { data: sellers = [], isLoading } = useQuery<SellerSetupProgress[]>({
    queryKey: ['/api/ambassador/sellers-progress'],
    refetchInterval: 30000 // Refresh every 30 seconds
  });

  // Fetch individual seller data if viewing seller detail
  const { data: sellerDetail, isLoading: isLoadingDetail } = useQuery<SellerSetupProgress>({
    queryKey: ['/api/ambassador/seller', sellerId],
    enabled: !!sellerId,
    refetchInterval: 15000 // More frequent refresh for detail view
  });

  // Fetch ambassador stats
  const { data: stats } = useQuery<AmbassadorStats>({
    queryKey: ['/api/ambassador/stats']
  });

  // Provide assistance mutation
  const provideAssistanceMutation = useMutation({
    mutationFn: (data: { sellerId: string; action: string; notes?: string }) => 
      apiRequest('/api/ambassador/provide-assistance', 'POST', data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/ambassador/sellers-progress'] });
      queryClient.invalidateQueries({ queryKey: ['/api/ambassador/stats'] });
      setShowAssistanceDialog(false);
      toast({ 
        title: "✅ Assistance Provided",
        description: `Successfully assisted ${selectedSeller?.sellerName || 'seller'} with ${variables.action}` 
      });
      setSelectedSeller(null);
    },
    onError: (error: any) => {
      toast({ 
        description: error.message || 'Failed to provide assistance',
        variant: 'destructive'
      });
    }
  });

  // Contact seller mutation
  const contactSellerMutation = useMutation({
    mutationFn: (data: { sellerId: string; method: 'sms' | 'whatsapp' | 'call'; message?: string }) =>
      apiRequest('/api/ambassador/contact-seller', 'POST', data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/ambassador/sellers-progress'] });
      toast({ 
        title: "📞 Contact Initiated",
        description: `${variables.method.toUpperCase()} sent to ${selectedSeller?.sellerName}` 
      });
    }
  });

  // Filter sellers based on search and filters
  const filteredSellers = sellers.filter(seller => {
    const matchesSearch = seller.sellerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         seller.phone.includes(searchQuery);
    const matchesBusinessType = businessTypeFilter === 'all' || seller.businessType === businessTypeFilter;
    const matchesRegion = regionFilter === 'all' || seller.region === regionFilter;
    const matchesProgress = progressFilter === 'all' || 
                           (progressFilter === 'needs-help' && seller.needsAssistance) ||
                           (progressFilter === 'in-progress' && seller.setupProgress.overall < 100 && !seller.needsAssistance) ||
                           (progressFilter === 'completed' && seller.setupProgress.overall === 100);
    
    return matchesSearch && matchesBusinessType && matchesRegion && matchesProgress;
  });

  // Sort sellers by priority (needs assistance first, then by setup progress)
  const sortedSellers = [...filteredSellers].sort((a, b) => {
    if (a.needsAssistance && !b.needsAssistance) return -1;
    if (!a.needsAssistance && b.needsAssistance) return 1;
    return a.setupProgress.overall - b.setupProgress.overall;
  });

  const getSetupPriority = (seller: SellerSetupProgress): 'high' | 'medium' | 'low' => {
    if (seller.needsAssistance || seller.setupProgress.overall < 25) return 'high';
    if (seller.setupProgress.overall < 75) return 'medium';
    return 'low';
  };

  const getTimeAgo = (dateString: string) => {
    const diff = Date.now() - new Date(dateString).getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);
    
    if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    return 'Just now';
  };

  // If viewing seller detail, render detail view
  if (sellerId) {
    if (isLoadingDetail) {
      return (
        <div className="min-h-screen bg-gray-50 pb-24">
          <div className="flex items-center justify-center min-h-screen">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        </div>
      );
    }

    if (!sellerDetail) {
      return (
        <div className="min-h-screen bg-gray-50 pb-24">
          <div className="px-4 py-6">
            <div className="flex items-center gap-3 mb-6">
              <Link href="/ambassador/sellers">
                <Button variant="ghost" size="sm" className="flex items-center gap-2">
                  <ArrowLeft className="w-4 h-4" />
                  Back to Sellers
                </Button>
              </Link>
            </div>
            <Card>
              <CardContent className="flex items-center justify-center py-16">
                <div className="text-center">
                  <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Seller Not Found</h3>
                  <p className="text-gray-500">The seller you're looking for doesn't exist or you don't have access to view them.</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      );
    }

    // Render premium seller detail view
    return <SellerDetailView seller={sellerDetail} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="px-4 py-6 mx-auto max-w-7xl sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white" data-testid="ambassador-seller-management-title">
            Seller Management
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Monitor seller setup progress and provide targeted assistance
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-6 mb-8 sm:grid-cols-2 lg:grid-cols-6">
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm font-medium">Total Sellers</p>
                  <p className="text-3xl font-bold" data-testid="total-sellers">{stats?.totalSellers || 0}</p>
                </div>
                <Users className="w-8 h-8 text-blue-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm font-medium">Active Today</p>
                  <p className="text-3xl font-bold" data-testid="active-today">{stats?.activelySetupToday || 0}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-green-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm font-medium">Completed Today</p>
                  <p className="text-3xl font-bold" data-testid="completed-today">{stats?.completedSetupToday || 0}</p>
                </div>
                <CheckCircle className="w-8 h-8 text-purple-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-red-500 to-red-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-red-100 text-sm font-medium">Need Help</p>
                  <p className="text-3xl font-bold" data-testid="need-help">{stats?.needingAssistance || 0}</p>
                </div>
                <HandHeart className="w-8 h-8 text-red-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-100 text-sm font-medium">Avg. Completion</p>
                  <p className="text-3xl font-bold" data-testid="avg-completion">{stats?.avgCompletionTime || 0}d</p>
                </div>
                <Clock className="w-8 h-8 text-orange-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-teal-500 to-teal-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-teal-100 text-sm font-medium">Success Rate</p>
                  <p className="text-3xl font-bold" data-testid="success-rate">{stats?.successRate || 0}%</p>
                </div>
                <Target className="w-8 h-8 text-teal-200" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div className="space-y-2">
                <Label htmlFor="search">Search Sellers</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="search"
                    type="text"
                    placeholder="Name or phone number..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                    data-testid="search-sellers"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Business Type</Label>
                <Select value={businessTypeFilter} onValueChange={setBusinessTypeFilter}>
                  <SelectTrigger data-testid="filter-business-type">
                    <SelectValue placeholder="All business types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="restaurant">Restaurant</SelectItem>
                    <SelectItem value="retail">Retail</SelectItem>
                    <SelectItem value="market_vendor">Market Vendor</SelectItem>
                    <SelectItem value="services">Services</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Region</Label>
                <Select value={regionFilter} onValueChange={setRegionFilter}>
                  <SelectTrigger data-testid="filter-region">
                    <SelectValue placeholder="All regions" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Regions</SelectItem>
                    <SelectItem value="greater-accra">Greater Accra</SelectItem>
                    <SelectItem value="ashanti">Ashanti</SelectItem>
                    <SelectItem value="northern">Northern</SelectItem>
                    <SelectItem value="western">Western</SelectItem>
                    <SelectItem value="eastern">Eastern</SelectItem>
                    <SelectItem value="volta">Volta</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Setup Progress</Label>
                <Select value={progressFilter} onValueChange={setProgressFilter}>
                  <SelectTrigger data-testid="filter-progress">
                    <SelectValue placeholder="All progress levels" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Progress</SelectItem>
                    <SelectItem value="needs-help">Needs Help</SelectItem>
                    <SelectItem value="in-progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-end">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setSearchQuery('');
                    setBusinessTypeFilter('all');
                    setRegionFilter('all');
                    setProgressFilter('all');
                  }}
                  className="w-full"
                  data-testid="clear-filters"
                >
                  Clear Filters
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sellers List */}
        <div className="space-y-4">
          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-2 text-gray-500">Loading sellers...</p>
            </div>
          ) : sortedSellers.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No sellers found</h3>
                <p className="text-gray-500">Try adjusting your search or filters.</p>
              </CardContent>
            </Card>
          ) : (
            sortedSellers.map((seller) => (
              <Card 
                key={seller.sellerId} 
                className={`transition-all duration-200 hover:shadow-md ${
                  seller.needsAssistance ? 'border-red-200 bg-red-50 dark:bg-red-950/20' : ''
                }`}
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      {/* Seller Header */}
                      <div className="flex items-center space-x-3 mb-4">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white" data-testid={`seller-name-${seller.sellerId}`}>
                            {seller.sellerName}
                          </h3>
                          <div className="flex items-center space-x-3 mt-1">
                            <span className="text-sm text-gray-500">{seller.phone}</span>
                            <Badge className={BUSINESS_TYPE_COLORS[seller.businessType] || 'bg-gray-100 text-gray-800'}>
                              {seller.businessType.replace('_', ' ')}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {seller.region.replace('-', ' ')}
                            </Badge>
                            {seller.needsAssistance && (
                              <Badge className={PRIORITY_COLORS.high}>
                                Needs Help
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Setup Progress */}
                      <div className="space-y-3 mb-4">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            Overall Progress
                          </span>
                          <span className="text-sm font-semibold text-gray-900 dark:text-white" data-testid={`overall-progress-${seller.sellerId}`}>
                            {seller.setupProgress.overall}%
                          </span>
                        </div>
                        <Progress value={seller.setupProgress.overall} className="h-2" />
                        
                        {/* Individual Capabilities */}
                        <div className="grid grid-cols-2 gap-4 text-xs">
                          <div className="flex items-center space-x-2">
                            <div className={`w-2 h-2 rounded-full ${
                              seller.setupProgress.identify.completed ? 'bg-green-500' : 'bg-gray-300'
                            }`} />
                            <span>Identity ({seller.setupProgress.identify.progress}%)</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className={`w-2 h-2 rounded-full ${
                              seller.setupProgress.payments.completed ? 'bg-green-500' : 'bg-gray-300'
                            }`} />
                            <span>Payments ({seller.setupProgress.payments.progress}%)</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className={`w-2 h-2 rounded-full ${
                              seller.setupProgress.catalog.completed ? 'bg-green-500' : 'bg-gray-300'
                            }`} />
                            <span>Catalog ({seller.setupProgress.catalog.progress}%)</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className={`w-2 h-2 rounded-full ${
                              seller.setupProgress.growth.completed ? 'bg-green-500' : 'bg-gray-300'
                            }`} />
                            <span>Growth ({seller.setupProgress.growth.progress}%)</span>
                          </div>
                        </div>
                      </div>

                      {/* Intelligence Insights */}
                      <div className="bg-blue-50 dark:bg-blue-950/20 rounded-lg p-3 mb-4" data-testid={`intelligence-insights-${seller.sellerId}`}>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-blue-900 dark:text-blue-100" data-testid={`ai-insights-label-${seller.sellerId}`}>AI Insights</span>
                          <span className="text-sm font-semibold text-green-600" data-testid={`success-probability-${seller.sellerId}`}>
                            {seller.intelligenceInsights.successProbability}% Success Probability
                          </span>
                        </div>
                        {seller.intelligenceInsights.blockers.length > 0 && (
                          <div className="space-y-1" data-testid={`blockers-section-${seller.sellerId}`}>
                            <p className="text-xs text-red-600 font-medium" data-testid={`blockers-label-${seller.sellerId}`}>Blockers:</p>
                            {seller.intelligenceInsights.blockers.map((blocker, idx) => (
                              <p key={idx} className="text-xs text-red-700" data-testid={`blocker-${seller.sellerId}-${idx}`}>• {blocker}</p>
                            ))}
                          </div>
                        )}
                        {seller.intelligenceInsights.recommendations.length > 0 && (
                          <div className="space-y-1 mt-2" data-testid={`recommendations-section-${seller.sellerId}`}>
                            <p className="text-xs text-blue-600 font-medium" data-testid={`recommendations-label-${seller.sellerId}`}>Recommendations:</p>
                            {seller.intelligenceInsights.recommendations.slice(0, 2).map((rec, idx) => (
                              <p key={idx} className="text-xs text-blue-700" data-testid={`recommendation-${seller.sellerId}-${idx}`}>• {rec}</p>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Activity Timeline */}
                      <div className="flex items-center space-x-4 text-xs text-gray-500" data-testid={`activity-timeline-${seller.sellerId}`}>
                        <span data-testid={`registered-date-${seller.sellerId}`}>Registered {getTimeAgo(seller.registeredAt)}</span>
                        <span>•</span>
                        <span data-testid={`last-active-${seller.sellerId}`}>Active {getTimeAgo(seller.lastActiveAt)}</span>
                        {seller.lastContactedAt && (
                          <>
                            <span>•</span>
                            <span data-testid={`last-contacted-${seller.sellerId}`}>Contacted {getTimeAgo(seller.lastContactedAt)}</span>
                          </>
                        )}
                        {seller.contactAttempts > 0 && (
                          <>
                            <span>•</span>
                            <span data-testid={`contact-attempts-${seller.sellerId}`}>{seller.contactAttempts} contact attempts</span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col space-y-2 ml-4">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedSeller(seller);
                          setShowAssistanceDialog(true);
                        }}
                        className="text-xs"
                        data-testid={`provide-assistance-${seller.sellerId}`}
                      >
                        <HandHeart className="w-3 h-3 mr-1" />
                        Assist
                      </Button>
                      
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => contactSellerMutation.mutate({
                          sellerId: seller.sellerId,
                          method: 'sms',
                          message: 'Hi! I noticed you\'re setting up your business on Empawa. Need any help?'
                        })}
                        className="text-xs"
                        disabled={contactSellerMutation.isPending}
                        data-testid={`contact-sms-${seller.sellerId}`}
                      >
                        <MessageCircle className="w-3 h-3 mr-1" />
                        SMS
                      </Button>
                      
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => contactSellerMutation.mutate({
                          sellerId: seller.sellerId,
                          method: 'whatsapp',
                          message: 'Hi! I noticed you\'re setting up your business on Empawa. Need any help?'
                        })}
                        className="text-xs"
                        disabled={contactSellerMutation.isPending}
                        data-testid={`contact-whatsapp-${seller.sellerId}`}
                      >
                        <Phone className="w-3 h-3 mr-1" />
                        WhatsApp
                      </Button>
                      
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => contactSellerMutation.mutate({
                          sellerId: seller.sellerId,
                          method: 'call',
                          message: ''
                        })}
                        className="text-xs"
                        disabled={contactSellerMutation.isPending}
                        data-testid={`contact-call-${seller.sellerId}`}
                      >
                        <Phone className="w-3 h-3 mr-1" />
                        Call
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Assistance Dialog */}
        <Dialog open={showAssistanceDialog} onOpenChange={setShowAssistanceDialog} data-testid="assistance-dialog">
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Provide Assistance to {selectedSeller?.sellerName}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="assistance-action">Type of Assistance</Label>
                <Select value={assistanceAction} onValueChange={setAssistanceAction}>
                  <SelectTrigger className="w-full" data-testid="select-assistance-type">
                    <SelectValue placeholder="Select assistance type..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="complete-business-identity">Complete Business Identity</SelectItem>
                    <SelectItem value="setup-mobile-money">Setup Mobile Money</SelectItem>
                    <SelectItem value="add-products">Add Products to Catalog</SelectItem>
                    <SelectItem value="generate-qr-codes">Generate QR Codes</SelectItem>
                    <SelectItem value="configure-notifications">Configure Notifications</SelectItem>
                    <SelectItem value="general-guidance">Provide General Guidance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="assistance-notes">Notes (Optional)</Label>
                <Textarea
                  id="assistance-notes"
                  placeholder="Add any specific notes about the assistance provided..."
                  className="min-h-[80px]"
                  data-testid="textarea-assistance-notes"
                />
              </div>
              
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setShowAssistanceDialog(false)} data-testid="cancel-assistance">
                  Cancel
                </Button>
                <Button 
                  onClick={() => {
                    if (assistanceAction) {
                      provideAssistanceMutation.mutate({
                        sellerId: selectedSeller!.sellerId,
                        action: assistanceAction,
                        notes: (document.getElementById('assistance-notes') as HTMLTextAreaElement)?.value
                      });
                    }
                  }}
                  disabled={!assistanceAction || provideAssistanceMutation.isPending}
                  data-testid="confirm-assistance"
                >
                  {provideAssistanceMutation.isPending ? 'Providing...' : 'Provide Assistance'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

// Premium Seller Detail View Component
interface SellerDetailViewProps {
  seller: SellerSetupProgress;
}

function SellerDetailView({ seller }: SellerDetailViewProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const getTimeAgo = (dateString: string) => {
    const diff = Date.now() - new Date(dateString).getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);
    
    if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    return 'Just now';
  };

  const contactSellerMutation = useMutation({
    mutationFn: (data: { sellerId: string; method: 'sms' | 'whatsapp' | 'call'; message?: string }) =>
      apiRequest('/api/ambassador/contact-seller', 'POST', data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/ambassador/seller', seller.sellerId] });
      toast({ 
        title: "📞 Contact Initiated",
        description: `${variables.method.toUpperCase()} sent to ${seller.sellerName}` 
      });
    }
  });

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-4">
        <div className="flex items-center gap-3 mb-4">
          <Link href="/ambassador/sellers">
            <Button variant="ghost" size="sm" className="flex items-center gap-2" data-testid="back-to-sellers">
              <ArrowLeft className="w-4 h-4" />
              Back to Sellers
            </Button>
          </Link>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-display font-bold text-gray-900" data-testid="seller-detail-name">{seller.sellerName}</h1>
            <p className="text-caption text-gray-600 mt-1">Complete seller profile and assistance tools</p>
          </div>
          {seller.needsAssistance && (
            <Badge className="bg-red-500 text-white animate-pulse">
              Needs Help
            </Badge>
          )}
        </div>
      </div>

      {/* Seller Overview Cards */}
      <div className="px-4 py-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Phone className="w-8 h-8 text-blue-500" />
                <div>
                  <p className="text-caption text-gray-600">Phone</p>
                  <p className="text-title font-medium" data-testid="seller-phone">{seller.phone}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Users className="w-8 h-8 text-green-500" />
                <div>
                  <p className="text-caption text-gray-600">Business Type</p>
                  <p className="text-title font-medium capitalize" data-testid="seller-business-type">
                    {seller.businessType.replace('_', ' ')}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <MapPin className="w-8 h-8 text-purple-500" />
                <div>
                  <p className="text-caption text-gray-600">Region</p>
                  <p className="text-title font-medium capitalize" data-testid="seller-region">
                    {seller.region.replace('-', ' ')}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Star className="w-8 h-8 text-orange-500" />
                <div>
                  <p className="text-caption text-gray-600">Success Rate</p>
                  <p className="text-title font-medium" data-testid="seller-success-rate">
                    {seller.intelligenceInsights.successProbability}%
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Setup Progress Section */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Setup Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Overall Progress */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-title font-medium">Overall Progress</span>
                  <span className="text-title font-bold" data-testid="overall-progress">{seller.setupProgress.overall}%</span>
                </div>
                <Progress value={seller.setupProgress.overall} className="h-3" />
              </div>

              {/* Individual Capabilities */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-title font-medium">Identity Verification</span>
                    <div className="flex items-center gap-2">
                      {seller.setupProgress.identify.completed ? 
                        <CheckCircle className="w-4 h-4 text-green-500" /> : 
                        <Clock className="w-4 h-4 text-gray-400" />
                      }
                      <span className="text-caption font-semibold">{seller.setupProgress.identify.progress}%</span>
                    </div>
                  </div>
                  <Progress value={seller.setupProgress.identify.progress} className="h-2" />
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-title font-medium">Payment Setup</span>
                    <div className="flex items-center gap-2">
                      {seller.setupProgress.payments.completed ? 
                        <CheckCircle className="w-4 h-4 text-green-500" /> : 
                        <Clock className="w-4 h-4 text-gray-400" />
                      }
                      <span className="text-caption font-semibold">{seller.setupProgress.payments.progress}%</span>
                    </div>
                  </div>
                  <Progress value={seller.setupProgress.payments.progress} className="h-2" />
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-title font-medium">Product Catalog</span>
                    <div className="flex items-center gap-2">
                      {seller.setupProgress.catalog.completed ? 
                        <CheckCircle className="w-4 h-4 text-green-500" /> : 
                        <Clock className="w-4 h-4 text-gray-400" />
                      }
                      <span className="text-caption font-semibold">{seller.setupProgress.catalog.progress}%</span>
                    </div>
                  </div>
                  <Progress value={seller.setupProgress.catalog.progress} className="h-2" />
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-title font-medium">Growth Tools</span>
                    <div className="flex items-center gap-2">
                      {seller.setupProgress.growth.completed ? 
                        <CheckCircle className="w-4 h-4 text-green-500" /> : 
                        <Clock className="w-4 h-4 text-gray-400" />
                      }
                      <span className="text-caption font-semibold">{seller.setupProgress.growth.progress}%</span>
                    </div>
                  </div>
                  <Progress value={seller.setupProgress.growth.progress} className="h-2" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* AI Insights */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5" />
              AI Intelligence Insights
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                <span className="text-title font-medium">Success Probability</span>
                <span className="text-heading font-bold text-green-600" data-testid="success-probability">
                  {seller.intelligenceInsights.successProbability}%
                </span>
              </div>

              {seller.intelligenceInsights.blockers.length > 0 && (
                <div className="p-4 bg-red-50 rounded-lg">
                  <h4 className="text-title font-semibold text-red-900 mb-2">Identified Blockers</h4>
                  <ul className="space-y-1">
                    {seller.intelligenceInsights.blockers.map((blocker, idx) => (
                      <li key={idx} className="text-caption text-red-700 flex items-start gap-2" data-testid={`blocker-${idx}`}>
                        <AlertCircle className="w-3 h-3 mt-1 flex-shrink-0" />
                        {blocker}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {seller.intelligenceInsights.recommendations.length > 0 && (
                <div className="p-4 bg-blue-50 rounded-lg">
                  <h4 className="text-title font-semibold text-blue-900 mb-2">AI Recommendations</h4>
                  <ul className="space-y-2">
                    {seller.intelligenceInsights.recommendations.map((rec, idx) => (
                      <li key={idx} className="text-caption text-blue-700 flex items-start gap-2" data-testid={`recommendation-${idx}`}>
                        <CheckCircle className="w-3 h-3 mt-1 flex-shrink-0" />
                        {rec}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Contact & Action Buttons */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Ambassador Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Button 
                className="flex items-center gap-2"
                onClick={() => contactSellerMutation.mutate({
                  sellerId: seller.sellerId,
                  method: 'call'
                })}
                data-testid="button-call-seller"
              >
                <Phone className="w-4 h-4" />
                Call Seller
              </Button>
              
              <Button 
                variant="outline"
                className="flex items-center gap-2"
                onClick={() => contactSellerMutation.mutate({
                  sellerId: seller.sellerId,
                  method: 'whatsapp'
                })}
                data-testid="button-whatsapp-seller"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp
              </Button>

              <Button 
                variant="outline"
                className="flex items-center gap-2"
                data-testid="button-provide-assistance"
              >
                <HandHeart className="w-4 h-4" />
                Provide Assistance
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Activity Timeline */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Activity Timeline
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <Clock className="w-4 h-4 text-gray-500" />
                <div>
                  <p className="text-caption font-medium">Registered</p>
                  <p className="text-caption text-gray-600" data-testid="registered-date">{getTimeAgo(seller.registeredAt)}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <Activity className="w-4 h-4 text-green-500" />
                <div>
                  <p className="text-caption font-medium">Last Active</p>
                  <p className="text-caption text-gray-600" data-testid="last-active">{getTimeAgo(seller.lastActiveAt)}</p>
                </div>
              </div>

              {seller.lastContactedAt && (
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <MessageCircle className="w-4 h-4 text-blue-500" />
                  <div>
                    <p className="text-caption font-medium">Last Contacted</p>
                    <p className="text-caption text-gray-600" data-testid="last-contacted">{getTimeAgo(seller.lastContactedAt)}</p>
                  </div>
                </div>
              )}

              {seller.contactAttempts > 0 && (
                <div className="flex items-center gap-3 p-3 bg-yellow-50 rounded-lg">
                  <Phone className="w-4 h-4 text-yellow-600" />
                  <div>
                    <p className="text-caption font-medium">Contact Attempts</p>
                    <p className="text-caption text-yellow-700" data-testid="contact-attempts">{seller.contactAttempts} attempts made</p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}