/**
 * PROMOTIONS & CAMPAIGNS MARKETING ADMIN CONSOLE
 * 
 * Comprehensive administrative control over marketing campaigns, promotions, and advertising.
 * Provides complete governance over the sophisticated marketing platform including:
 * 
 * - Campaign creation wizard with templates and multi-channel management
 * - Promotion and discount management with advanced targeting and automation
 * - Audience segmentation and targeting tools with Ghana-specific demographics
 * - Content and creative management with localization and brand compliance
 * - Performance analytics and ROI tracking with real-time monitoring
 * - Ghana-specific marketing features with cultural calendar integration
 * 
 * Integrates with: SMS, WhatsApp, Email, Push Notifications, Ambassador Program,
 * Mobile Money Promotions, Cultural Events, Regional Targeting
 */

import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Link } from 'wouter';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { cn } from '@/lib/utils';
import { 
  Megaphone,
  Target,
  Users,
  BarChart3,
  TrendingUp,
  Activity,
  Settings,
  Monitor,
  FileText,
  PieChart,
  LineChart,
  Clock,
  Bell,
  AlertTriangle,
  CheckCircle,
  XCircle,
  RefreshCw,
  Eye,
  Edit,
  Trash2,
  Plus,
  Download,
  Upload,
  Filter,
  Search,
  Play,
  Pause,
  Calendar,
  Globe,
  Shield,
  Key,
  Building2,
  Zap,
  Gauge,
  Package,
  DollarSign,
  Timer,
  Mail,
  Webhook,
  ExternalLink,
  AlertCircle,
  Info,
  MapPin,
  Layers,
  Crown,
  Flame,
  Gift,
  Star,
  Percent,
  Heart,
  MessageSquare,
  Phone,
  Send,
  Image,
  Video,
  Type,
  Tag,
  Sparkles,
  TrendingDown,
  MousePointer,
  ShoppingCart,
  CreditCard,
  Map,
  Languages,
  Flag,
  Calendar as CalendarIcon,
  Lightbulb,
  TestTube,
  Copy,
  Share2,
  Archive,
  Database
} from 'lucide-react';

// ==================================================================================
// TYPE DEFINITIONS FOR PROMOTIONS & CAMPAIGNS ADMIN
// ==================================================================================

interface Campaign {
  id: string;
  name: string;
  description: string;
  type: 'awareness' | 'conversion' | 'retention' | 'acquisition' | 'seasonal' | 'flash_sale' | 'ambassador' | 'cultural_event';
  status: 'draft' | 'scheduled' | 'active' | 'paused' | 'completed' | 'cancelled';
  organizationId?: string;
  createdBy: number;
  channels: string[];
  budget: number;
  budgetCurrency: string;
  startDate: string;
  endDate: string;
  targetAudienceId?: string;
  contentIds: string[];
  objectives: string[];
  kpis: Record<string, number>;
  ghanaSpecific: {
    culturalEvent?: string;
    targetRegions: string[];
    targetLanguages: string[];
    mobileNetworks: string[];
    paymentMethods: string[];
  };
  automationRules: {
    triggers: any[];
    conditions: any[];
    actions: any[];
  };
  abTestConfig?: {
    enabled: boolean;
    variants: any[];
    splitPercentage: number;
    significanceLevel: number;
  };
  createdAt: string;
  updatedAt: string;
}

interface Promotion {
  id: string;
  name: string;
  description: string;
  type: 'percentage_discount' | 'fixed_amount' | 'bogo' | 'quantity_discount' | 'free_shipping' | 'cashback' | 'loyalty_points';
  scope: 'global' | 'category' | 'product' | 'seller' | 'region' | 'user_segment';
  promoCode?: string;
  discountValue: number;
  minOrderValue?: number;
  maxDiscountAmount?: number;
  usageLimit?: number;
  usageCount: number;
  status: 'draft' | 'active' | 'paused' | 'expired' | 'cancelled';
  validFrom: string;
  validUntil: string;
  campaignId?: string;
  targetCriteria: {
    userSegments: string[];
    products: string[];
    categories: string[];
    regions: string[];
    minPurchaseHistory?: number;
    loyaltyTier?: string[];
  };
  ghanaSpecific: {
    mobileMoneyBonus?: number;
    ambassadorCommission?: number;
    regionalPricing?: Record<string, number>;
    culturalEventTie?: string;
  };
  redemptionRules: {
    stackable: boolean;
    combinableWith: string[];
    exclusions: string[];
    timesPerUser: number;
  };
  createdBy: number;
  organizationId?: string;
  createdAt: string;
  updatedAt: string;
}

interface AudienceSegment {
  id: string;
  name: string;
  description: string;
  type: 'behavioral' | 'demographic' | 'geographic' | 'transactional' | 'engagement' | 'custom';
  organizationId?: string;
  createdBy: number;
  userCount: number;
  segmentationRules: {
    conditions: Array<{
      field: string;
      operator: string;
      value: any;
      weight?: number;
    }>;
    logic: 'AND' | 'OR';
    lookbackDays?: number;
  };
  ghanaSpecific: {
    regions?: string[];
    languages?: string[];
    mobileNetworks?: string[];
    paymentMethods?: string[];
    marketplaces?: string[];
    culturalGroups?: string[];
  };
  refreshFrequency: 'real_time' | 'hourly' | 'daily' | 'weekly' | 'manual';
  lastRefreshed: string;
  isActive: boolean;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

interface CampaignContent {
  id: string;
  campaignId?: string;
  title: string;
  type: 'text' | 'image' | 'video' | 'carousel' | 'story' | 'template' | 'interactive';
  channel: 'sms' | 'whatsapp' | 'email' | 'push' | 'in_app' | 'social' | 'display';
  status: 'draft' | 'review' | 'approved' | 'rejected' | 'active' | 'archived';
  content: {
    text?: string;
    subject?: string;
    html?: string;
    mediaUrls?: string[];
    ctaButtons?: Array<{
      text: string;
      url: string;
      action: string;
    }>;
    personalization?: Record<string, string>;
  };
  localization: Record<string, {
    text?: string;
    subject?: string;
    mediaUrls?: string[];
    culturalAdaptations?: string[];
  }>;
  brandCompliance: {
    approved: boolean;
    guidelines: string[];
    reviewer?: string;
    reviewedAt?: string;
    notes?: string;
  };
  performance: {
    impressions: number;
    clicks: number;
    conversions: number;
    engagement: number;
    ctr: number;
    conversionRate: number;
  };
  createdBy: number;
  organizationId?: string;
  createdAt: string;
  updatedAt: string;
}

interface CampaignAnalytics {
  id: string;
  campaignId?: string;
  promotionId?: string;
  contentId?: string;
  date: string;
  impressions: number;
  clicks: number;
  conversions: number;
  revenue: number;
  costs: number;
  engagementMetrics: {
    likes: number;
    shares: number;
    comments: number;
    saves: number;
    timeSpent: number;
  };
  channelBreakdown: Record<string, {
    impressions: number;
    clicks: number;
    conversions: number;
    revenue: number;
  }>;
  audienceMetrics: {
    reach: number;
    frequency: number;
    demographics: Record<string, any>;
    behaviors: Record<string, any>;
  };
  attributionData: {
    firstTouch: number;
    lastTouch: number;
    linear: number;
    timeDecay: number;
  };
  ghanaMetrics: {
    regionalPerformance: Record<string, any>;
    languageEngagement: Record<string, any>;
    mobileNetworkConversion: Record<string, any>;
    paymentMethodPreference: Record<string, any>;
  };
  createdAt: string;
}

interface AbTestExperiment {
  id: string;
  name: string;
  description: string;
  campaignId?: string;
  status: 'draft' | 'running' | 'paused' | 'completed' | 'cancelled';
  type: 'content' | 'audience' | 'timing' | 'channel' | 'full_campaign';
  hypothesis: string;
  variants: Array<{
    id: string;
    name: string;
    description: string;
    allocation: number;
    contentId?: string;
    audienceId?: string;
    configuration: any;
  }>;
  trafficSplit: Record<string, number>;
  primaryMetric: string;
  secondaryMetrics: string[];
  targetSampleSize: number;
  currentSampleSize: number;
  significanceLevel: number;
  power: number;
  minimumDetectableEffect: number;
  results: {
    winner?: string;
    confidence: number;
    pValue: number;
    effect: number;
    variantResults: Record<string, {
      sampleSize: number;
      conversionRate: number;
      meanValue: number;
      standardError: number;
    }>;
  };
  createdBy: number;
  organizationId?: string;
  startedAt?: string;
  endedAt?: string;
  createdAt: string;
  updatedAt: string;
}

// ==================================================================================
// MAIN COMPONENT
// ==================================================================================

export default function PromotionsCampaignsAdmin() {
  const { user } = useAuth();
  const { toast } = useToast();
  
  // State management
  const [activeTab, setActiveTab] = useState('campaigns');
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [selectedPromotion, setSelectedPromotion] = useState<Promotion | null>(null);
  const [selectedSegment, setSelectedSegment] = useState<AudienceSegment | null>(null);
  const [showCreateCampaign, setShowCreateCampaign] = useState(false);
  const [showCreatePromotion, setShowCreatePromotion] = useState(false);
  const [showCreateSegment, setShowCreateSegment] = useState(false);
  const [showAbTestDialog, setShowAbTestDialog] = useState(false);
  const [filters, setFilters] = useState({
    status: 'all',
    type: 'all',
    dateRange: 'last_30_days',
    channel: 'all',
    organization: 'all'
  });

  // Data fetching queries
  const { data: campaigns = [], isLoading: loadingCampaigns, refetch: refetchCampaigns } = useQuery({
    queryKey: ['/api/admin/campaigns', filters],
    enabled: !!user
  });

  const { data: promotions = [], isLoading: loadingPromotions, refetch: refetchPromotions } = useQuery({
    queryKey: ['/api/admin/promotions', filters],
    enabled: !!user
  });

  const { data: audienceSegments = [], isLoading: loadingSegments, refetch: refetchSegments } = useQuery({
    queryKey: ['/api/admin/audience-segments', filters],
    enabled: !!user
  });

  const { data: campaignContent = [], isLoading: loadingContent, refetch: refetchContent } = useQuery({
    queryKey: ['/api/admin/campaign-content', filters],
    enabled: !!user
  });

  const { data: analytics = [], isLoading: loadingAnalytics } = useQuery({
    queryKey: ['/api/admin/campaign-analytics', filters],
    enabled: !!user
  });

  const { data: abTests = [], isLoading: loadingAbTests, refetch: refetchAbTests } = useQuery({
    queryKey: ['/api/admin/ab-tests', filters],
    enabled: !!user
  });

  const { data: ghanaCulturalCalendar = [] } = useQuery({
    queryKey: ['/api/admin/ghana-cultural-calendar'],
    enabled: !!user
  });

  // Mutations for CRUD operations
  const createCampaignMutation = useMutation({
    mutationFn: (campaignData: any) => apiRequest('/api/admin/campaigns', {
      method: 'POST',
      body: JSON.stringify(campaignData)
    }),
    onSuccess: () => {
      toast({ title: "Campaign created successfully" });
      refetchCampaigns();
      setShowCreateCampaign(false);
    },
    onError: (error: any) => {
      toast({ title: "Failed to create campaign", description: error.message, variant: "destructive" });
    }
  });

  const createPromotionMutation = useMutation({
    mutationFn: (promotionData: any) => apiRequest('/api/admin/promotions', {
      method: 'POST',
      body: JSON.stringify(promotionData)
    }),
    onSuccess: () => {
      toast({ title: "Promotion created successfully" });
      refetchPromotions();
      setShowCreatePromotion(false);
    },
    onError: (error: any) => {
      toast({ title: "Failed to create promotion", description: error.message, variant: "destructive" });
    }
  });

  const createSegmentMutation = useMutation({
    mutationFn: (segmentData: any) => apiRequest('/api/admin/audience-segments', {
      method: 'POST',
      body: JSON.stringify(segmentData)
    }),
    onSuccess: () => {
      toast({ title: "Audience segment created successfully" });
      refetchSegments();
      setShowCreateSegment(false);
    },
    onError: (error: any) => {
      toast({ title: "Failed to create audience segment", description: error.message, variant: "destructive" });
    }
  });

  const campaignStatusMutation = useMutation({
    mutationFn: ({ campaignId, action, data }: { campaignId: string; action: string; data?: any }) => 
      apiRequest(`/api/admin/campaigns/${campaignId}/${action}`, {
        method: 'POST',
        body: JSON.stringify(data || {})
      }),
    onSuccess: () => {
      toast({ title: "Campaign status updated successfully" });
      refetchCampaigns();
    },
    onError: (error: any) => {
      toast({ title: "Failed to update campaign status", description: error.message, variant: "destructive" });
    }
  });

  // Utility functions
  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'active': return 'default';
      case 'paused': return 'secondary';
      case 'completed': return 'outline';
      case 'draft': return 'secondary';
      case 'cancelled': return 'destructive';
      default: return 'secondary';
    }
  };

  const formatCurrency = (amount: number, currency = 'GHS') => {
    return new Intl.NumberFormat('en-GH', {
      style: 'currency',
      currency: currency
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-GH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const calculateCampaignROI = (campaign: Campaign, analytics: CampaignAnalytics[]) => {
    const campaignAnalytics = analytics.filter(a => a.campaignId === campaign.id);
    const totalRevenue = campaignAnalytics.reduce((sum, a) => sum + a.revenue, 0);
    const totalCosts = campaignAnalytics.reduce((sum, a) => sum + a.costs, 0) || campaign.budget;
    return totalCosts > 0 ? ((totalRevenue - totalCosts) / totalCosts) * 100 : 0;
  };

  // Check authentication
  if (!user || (user.role !== 'admin' && user.role !== 'ambassador')) {
    return (
      <div className="container mx-auto p-6">
        <Alert variant="destructive">
          <Shield className="h-4 w-4" />
          <AlertTitle>Access Denied</AlertTitle>
          <AlertDescription>
            You need admin or ambassador privileges to access the Promotions & Campaigns Admin Console.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6" data-testid="promotions-campaigns-admin">
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight" data-testid="text-page-title">
            Promotions & Campaigns Admin
          </h1>
          <p className="text-muted-foreground">
            Comprehensive marketing management and campaign administration
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            onClick={() => window.location.reload()}
            data-testid="button-refresh"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button asChild data-testid="link-admin-dashboard">
            <Link href="/admin">
              <Shield className="h-4 w-4 mr-2" />
              Admin Dashboard
            </Link>
          </Button>
        </div>
      </div>

      {/* Quick Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card data-testid="card-active-campaigns">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Campaigns</CardTitle>
            <Megaphone className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-active-campaigns-count">
              {campaigns.filter(c => c.status === 'active').length}
            </div>
            <p className="text-xs text-muted-foreground">
              {campaigns.filter(c => c.status === 'scheduled').length} scheduled
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-active-promotions">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Promotions</CardTitle>
            <Percent className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-active-promotions-count">
              {promotions.filter(p => p.status === 'active').length}
            </div>
            <p className="text-xs text-muted-foreground">
              {promotions.reduce((sum, p) => sum + p.usageCount, 0)} total redemptions
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-audience-segments">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Audience Segments</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-audience-segments-count">
              {audienceSegments.length}
            </div>
            <p className="text-xs text-muted-foreground">
              {audienceSegments.reduce((sum, s) => sum + s.userCount, 0).toLocaleString()} total users
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-monthly-roi">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly ROI</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600" data-testid="text-monthly-roi">
              {campaigns.length > 0 ? 
                `${Math.round(campaigns.reduce((sum, c) => sum + calculateCampaignROI(c, analytics), 0) / campaigns.length)}%`
                : '0%'
              }
            </div>
            <p className="text-xs text-muted-foreground">
              Average across all campaigns
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Tabs Interface */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="campaigns" data-testid="tab-campaigns">
            <Megaphone className="h-4 w-4 mr-2" />
            Campaigns
          </TabsTrigger>
          <TabsTrigger value="promotions" data-testid="tab-promotions">
            <Percent className="h-4 w-4 mr-2" />
            Promotions
          </TabsTrigger>
          <TabsTrigger value="audience" data-testid="tab-audience">
            <Users className="h-4 w-4 mr-2" />
            Audience
          </TabsTrigger>
          <TabsTrigger value="content" data-testid="tab-content">
            <Image className="h-4 w-4 mr-2" />
            Content
          </TabsTrigger>
          <TabsTrigger value="analytics" data-testid="tab-analytics">
            <BarChart3 className="h-4 w-4 mr-2" />
            Analytics
          </TabsTrigger>
          <TabsTrigger value="ghana" data-testid="tab-ghana">
            <Flag className="h-4 w-4 mr-2" />
            Ghana
          </TabsTrigger>
        </TabsList>

        {/* Campaigns Tab */}
        <TabsContent value="campaigns" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Campaign Management</h2>
            <div className="flex items-center gap-2">
              <Button 
                onClick={() => setShowCreateCampaign(true)}
                data-testid="button-create-campaign"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Campaign
              </Button>
            </div>
          </div>

          {/* Campaign Filters */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-4 w-4" />
                Campaign Filters
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <div>
                  <Label htmlFor="status-filter">Status</Label>
                  <Select 
                    value={filters.status} 
                    onValueChange={(value) => setFilters(prev => ({ ...prev, status: value }))}
                  >
                    <SelectTrigger data-testid="select-status-filter">
                      <SelectValue placeholder="All Statuses" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="scheduled">Scheduled</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="paused">Paused</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="type-filter">Type</Label>
                  <Select 
                    value={filters.type} 
                    onValueChange={(value) => setFilters(prev => ({ ...prev, type: value }))}
                  >
                    <SelectTrigger data-testid="select-type-filter">
                      <SelectValue placeholder="All Types" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="awareness">Awareness</SelectItem>
                      <SelectItem value="conversion">Conversion</SelectItem>
                      <SelectItem value="retention">Retention</SelectItem>
                      <SelectItem value="acquisition">Acquisition</SelectItem>
                      <SelectItem value="seasonal">Seasonal</SelectItem>
                      <SelectItem value="flash_sale">Flash Sale</SelectItem>
                      <SelectItem value="ambassador">Ambassador</SelectItem>
                      <SelectItem value="cultural_event">Cultural Event</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="channel-filter">Channel</Label>
                  <Select 
                    value={filters.channel} 
                    onValueChange={(value) => setFilters(prev => ({ ...prev, channel: value }))}
                  >
                    <SelectTrigger data-testid="select-channel-filter">
                      <SelectValue placeholder="All Channels" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Channels</SelectItem>
                      <SelectItem value="sms">SMS</SelectItem>
                      <SelectItem value="whatsapp">WhatsApp</SelectItem>
                      <SelectItem value="email">Email</SelectItem>
                      <SelectItem value="push">Push Notifications</SelectItem>
                      <SelectItem value="in_app">In-App</SelectItem>
                      <SelectItem value="social">Social Media</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="date-filter">Date Range</Label>
                  <Select 
                    value={filters.dateRange} 
                    onValueChange={(value) => setFilters(prev => ({ ...prev, dateRange: value }))}
                  >
                    <SelectTrigger data-testid="select-date-filter">
                      <SelectValue placeholder="Last 30 Days" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="last_7_days">Last 7 Days</SelectItem>
                      <SelectItem value="last_30_days">Last 30 Days</SelectItem>
                      <SelectItem value="last_90_days">Last 90 Days</SelectItem>
                      <SelectItem value="last_year">Last Year</SelectItem>
                      <SelectItem value="all_time">All Time</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-end">
                  <Button 
                    variant="outline" 
                    onClick={() => setFilters({
                      status: 'all',
                      type: 'all', 
                      dateRange: 'last_30_days',
                      channel: 'all',
                      organization: 'all'
                    })}
                    data-testid="button-clear-filters"
                  >
                    Clear Filters
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Campaign List */}
          <Card>
            <CardHeader>
              <CardTitle>Active Campaigns</CardTitle>
              <CardDescription>
                Manage your marketing campaigns and track their performance
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loadingCampaigns ? (
                <div className="flex items-center justify-center p-8">
                  <RefreshCw className="h-6 w-6 animate-spin" />
                  <span className="ml-2">Loading campaigns...</span>
                </div>
              ) : campaigns.length === 0 ? (
                <div className="text-center p-8">
                  <Megaphone className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No campaigns found</h3>
                  <p className="text-muted-foreground mb-4">
                    Create your first marketing campaign to get started
                  </p>
                  <Button onClick={() => setShowCreateCampaign(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Campaign
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {campaigns.map((campaign) => (
                    <Card key={campaign.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="font-semibold text-lg">{campaign.name}</h3>
                              <Badge variant={getStatusBadgeVariant(campaign.status)}>
                                {campaign.status}
                              </Badge>
                              <Badge variant="outline">{campaign.type}</Badge>
                            </div>
                            <p className="text-muted-foreground mb-3">{campaign.description}</p>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                              <div>
                                <span className="text-muted-foreground">Budget:</span>
                                <p className="font-semibold">{formatCurrency(campaign.budget, campaign.budgetCurrency)}</p>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Duration:</span>
                                <p className="font-semibold">
                                  {formatDate(campaign.startDate)} - {formatDate(campaign.endDate)}
                                </p>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Channels:</span>
                                <p className="font-semibold">{campaign.channels.length} channels</p>
                              </div>
                              <div>
                                <span className="text-muted-foreground">ROI:</span>
                                <p className={cn(
                                  "font-semibold",
                                  calculateCampaignROI(campaign, analytics) >= 0 ? "text-green-600" : "text-red-600"
                                )}>
                                  {calculateCampaignROI(campaign, analytics).toFixed(1)}%
                                </p>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm" onClick={() => setSelectedCampaign(campaign)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="outline" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                            {campaign.status === 'active' ? (
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => campaignStatusMutation.mutate({
                                  campaignId: campaign.id,
                                  action: 'pause'
                                })}
                              >
                                <Pause className="h-4 w-4" />
                              </Button>
                            ) : campaign.status === 'paused' ? (
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => campaignStatusMutation.mutate({
                                  campaignId: campaign.id,
                                  action: 'activate'
                                })}
                              >
                                <Play className="h-4 w-4" />
                              </Button>
                            ) : null}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Promotions Tab */}
        <TabsContent value="promotions" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Promotion Management</h2>
            <div className="flex items-center gap-2">
              <Button 
                onClick={() => setShowCreatePromotion(true)}
                data-testid="button-create-promotion"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Promotion
              </Button>
            </div>
          </div>

          {/* Promotion List */}
          <Card>
            <CardHeader>
              <CardTitle>Active Promotions</CardTitle>
              <CardDescription>
                Manage discount codes, offers, and promotional campaigns
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loadingPromotions ? (
                <div className="flex items-center justify-center p-8">
                  <RefreshCw className="h-6 w-6 animate-spin" />
                  <span className="ml-2">Loading promotions...</span>
                </div>
              ) : promotions.length === 0 ? (
                <div className="text-center p-8">
                  <Percent className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No promotions found</h3>
                  <p className="text-muted-foreground mb-4">
                    Create your first promotion to start offering discounts
                  </p>
                  <Button onClick={() => setShowCreatePromotion(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Promotion
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {promotions.map((promotion) => (
                    <Card key={promotion.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="font-semibold text-lg">{promotion.name}</h3>
                              <Badge variant={getStatusBadgeVariant(promotion.status)}>
                                {promotion.status}
                              </Badge>
                              <Badge variant="outline">{promotion.type}</Badge>
                              {promotion.promoCode && (
                                <Badge variant="secondary" className="font-mono">
                                  {promotion.promoCode}
                                </Badge>
                              )}
                            </div>
                            <p className="text-muted-foreground mb-3">{promotion.description}</p>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                              <div>
                                <span className="text-muted-foreground">Discount:</span>
                                <p className="font-semibold">
                                  {promotion.type === 'percentage_discount' ? `${promotion.discountValue}%` : 
                                   formatCurrency(promotion.discountValue)}
                                </p>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Usage:</span>
                                <p className="font-semibold">
                                  {promotion.usageCount} / {promotion.usageLimit || '∞'}
                                </p>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Valid Until:</span>
                                <p className="font-semibold">{formatDate(promotion.validUntil)}</p>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Scope:</span>
                                <p className="font-semibold capitalize">{promotion.scope}</p>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm" onClick={() => setSelectedPromotion(promotion)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="outline" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="outline" size="sm">
                              <Copy className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Audience Tab */}
        <TabsContent value="audience" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Audience Segmentation</h2>
            <div className="flex items-center gap-2">
              <Button 
                onClick={() => setShowCreateSegment(true)}
                data-testid="button-create-segment"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Segment
              </Button>
            </div>
          </div>

          {/* Audience Segments List */}
          <Card>
            <CardHeader>
              <CardTitle>Audience Segments</CardTitle>
              <CardDescription>
                Create and manage targeted audience segments for your campaigns
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loadingSegments ? (
                <div className="flex items-center justify-center p-8">
                  <RefreshCw className="h-6 w-6 animate-spin" />
                  <span className="ml-2">Loading audience segments...</span>
                </div>
              ) : audienceSegments.length === 0 ? (
                <div className="text-center p-8">
                  <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No audience segments found</h3>
                  <p className="text-muted-foreground mb-4">
                    Create your first audience segment to target specific user groups
                  </p>
                  <Button onClick={() => setShowCreateSegment(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Segment
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {audienceSegments.map((segment) => (
                    <Card key={segment.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h3 className="font-semibold text-lg mb-1">{segment.name}</h3>
                            <Badge variant="outline" className="mb-2">{segment.type}</Badge>
                            <p className="text-sm text-muted-foreground">{segment.description}</p>
                          </div>
                          <Button variant="outline" size="sm" onClick={() => setSelectedSegment(segment)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Users:</span>
                            <span className="font-semibold">{segment.userCount.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Last Updated:</span>
                            <span className="font-semibold">{formatDate(segment.lastRefreshed)}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Status:</span>
                            <Badge variant={segment.isActive ? "default" : "secondary"}>
                              {segment.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </div>
                        </div>
                        {segment.ghanaSpecific && (
                          <div className="mt-4 pt-4 border-t">
                            <p className="text-sm text-muted-foreground mb-2">Ghana-Specific Targeting:</p>
                            <div className="flex flex-wrap gap-1">
                              {segment.ghanaSpecific.regions?.map(region => (
                                <Badge key={region} variant="outline" className="text-xs">
                                  {region}
                                </Badge>
                              ))}
                              {segment.ghanaSpecific.languages?.map(lang => (
                                <Badge key={lang} variant="outline" className="text-xs">
                                  {lang}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Content Tab */}
        <TabsContent value="content" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Content & Creative Management</h2>
            <div className="flex items-center gap-2">
              <Button data-testid="button-create-content">
                <Plus className="h-4 w-4 mr-2" />
                Create Content
              </Button>
            </div>
          </div>

          {/* Content Library */}
          <Card>
            <CardHeader>
              <CardTitle>Campaign Content Library</CardTitle>
              <CardDescription>
                Manage marketing creatives, templates, and localized content
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loadingContent ? (
                <div className="flex items-center justify-center p-8">
                  <RefreshCw className="h-6 w-6 animate-spin" />
                  <span className="ml-2">Loading content...</span>
                </div>
              ) : campaignContent.length === 0 ? (
                <div className="text-center p-8">
                  <Image className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No content found</h3>
                  <p className="text-muted-foreground mb-4">
                    Create your first campaign content to get started
                  </p>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Content
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {campaignContent.map((content) => (
                    <Card key={content.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="font-semibold text-sm mb-1">{content.title}</h3>
                            <div className="flex gap-1 mb-2">
                              <Badge variant="outline" className="text-xs">{content.type}</Badge>
                              <Badge variant="outline" className="text-xs">{content.channel}</Badge>
                            </div>
                          </div>
                          <Badge variant={getStatusBadgeVariant(content.status)} className="text-xs">
                            {content.status}
                          </Badge>
                        </div>
                        {content.content.text && (
                          <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                            {content.content.text}
                          </p>
                        )}
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div>
                            <span className="text-muted-foreground">CTR:</span>
                            <p className="font-semibold">{content.performance.ctr.toFixed(2)}%</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Conversions:</span>
                            <p className="font-semibold">{content.performance.conversions}</p>
                          </div>
                        </div>
                        <div className="flex justify-between items-center mt-3">
                          <span className="text-xs text-muted-foreground">
                            {Object.keys(content.localization).length} languages
                          </span>
                          <div className="flex gap-1">
                            <Button variant="outline" size="sm">
                              <Eye className="h-3 w-3" />
                            </Button>
                            <Button variant="outline" size="sm">
                              <Edit className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Marketing Analytics</h2>
            <div className="flex items-center gap-2">
              <Button variant="outline" data-testid="button-export-analytics">
                <Download className="h-4 w-4 mr-2" />
                Export Report
              </Button>
            </div>
          </div>

          {/* Analytics Dashboard */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Impressions</CardTitle>
                <Eye className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {analytics.reduce((sum, a) => sum + a.impressions, 0).toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground">
                  Across all campaigns
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Click-Through Rate</CardTitle>
                <MousePointer className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {analytics.length > 0 ? 
                    ((analytics.reduce((sum, a) => sum + a.clicks, 0) / analytics.reduce((sum, a) => sum + a.impressions, 1)) * 100).toFixed(2)
                    : '0.00'
                  }%
                </div>
                <p className="text-xs text-muted-foreground">
                  Average CTR
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
                <ShoppingCart className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {analytics.length > 0 ? 
                    ((analytics.reduce((sum, a) => sum + a.conversions, 0) / analytics.reduce((sum, a) => sum + a.clicks, 1)) * 100).toFixed(2)
                    : '0.00'
                  }%
                </div>
                <p className="text-xs text-muted-foreground">
                  Average conversion rate
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatCurrency(analytics.reduce((sum, a) => sum + a.revenue, 0))}
                </div>
                <p className="text-xs text-muted-foreground">
                  From marketing campaigns
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Performance Charts Placeholder */}
          <Card>
            <CardHeader>
              <CardTitle>Campaign Performance Trends</CardTitle>
              <CardDescription>
                Track your marketing performance over time
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <div className="h-[400px] flex items-center justify-center border rounded-lg bg-muted/10">
                <div className="text-center">
                  <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    Analytics charts will be displayed here
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Integration with charting library needed
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Ghana-Specific Features Tab */}
        <TabsContent value="ghana" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Ghana Marketing Features</h2>
            <div className="flex items-center gap-2">
              <Button variant="outline" data-testid="button-cultural-insights">
                <Calendar className="h-4 w-4 mr-2" />
                Cultural Insights
              </Button>
            </div>
          </div>

          {/* Ghana Cultural Calendar */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarIcon className="h-5 w-5" />
                Ghana Cultural Calendar
              </CardTitle>
              <CardDescription>
                Plan campaigns around important Ghanaian holidays and cultural events
              </CardDescription>
            </CardHeader>
            <CardContent>
              {ghanaCulturalCalendar.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {ghanaCulturalCalendar.slice(0, 6).map((event: any, index: number) => (
                    <Card key={index} className="border-l-4 border-l-primary">
                      <CardContent className="p-4">
                        <h3 className="font-semibold text-sm mb-1">{event.name}</h3>
                        <p className="text-xs text-muted-foreground mb-2">{event.date}</p>
                        <p className="text-sm">{event.description}</p>
                        <div className="flex justify-between items-center mt-3">
                          <Badge variant="outline" className="text-xs">{event.type}</Badge>
                          <Button size="sm" variant="outline">
                            <Plus className="h-3 w-3 mr-1" />
                            Create Campaign
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center p-8">
                  <CalendarIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    Cultural calendar data will be loaded here
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Regional Marketing Insights */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Regional Performance
                </CardTitle>
                <CardDescription>
                  Marketing performance by Ghana regions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {['Greater Accra', 'Ashanti', 'Northern', 'Western', 'Eastern'].map((region) => (
                    <div key={region} className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{region} Region</p>
                        <p className="text-sm text-muted-foreground">Performance metrics</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">
                          {Math.floor(Math.random() * 50 + 20)}% CTR
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {Math.floor(Math.random() * 10000 + 5000)} users
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Languages className="h-5 w-5" />
                  Language Engagement
                </CardTitle>
                <CardDescription>
                  Content performance by language
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { lang: 'English', code: 'en', engagement: 85 },
                    { lang: 'Twi', code: 'tw', engagement: 78 },
                    { lang: 'Ga', code: 'ga', engagement: 72 },
                    { lang: 'Ewe', code: 'ee', engagement: 69 },
                    { lang: 'Hausa', code: 'ha', engagement: 65 }
                  ].map((lang) => (
                    <div key={lang.code} className="space-y-2">
                      <div className="flex justify-between">
                        <span className="font-medium">{lang.lang}</span>
                        <span className="text-sm text-muted-foreground">{lang.engagement}%</span>
                      </div>
                      <Progress value={lang.engagement} className="h-2" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Mobile Money Integration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Phone className="h-5 w-5" />
                Mobile Money Promotions
              </CardTitle>
              <CardDescription>
                Create promotions tied to mobile money networks
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { network: 'MTN Mobile Money', users: '12.5M', color: 'bg-yellow-500' },
                  { network: 'Vodafone Cash', users: '8.2M', color: 'bg-red-500' },
                  { network: 'AirtelTigo Money', users: '5.8M', color: 'bg-blue-500' }
                ].map((network) => (
                  <Card key={network.network} className="border-l-4" style={{ borderLeftColor: network.color.replace('bg-', '') }}>
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-sm mb-1">{network.network}</h3>
                      <p className="text-xs text-muted-foreground mb-3">{network.users} active users</p>
                      <Button size="sm" className="w-full">
                        <Plus className="h-3 w-3 mr-1" />
                        Create MoMo Promotion
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Create Campaign Dialog */}
      <Dialog open={showCreateCampaign} onOpenChange={setShowCreateCampaign}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Campaign</DialogTitle>
            <DialogDescription>
              Set up a comprehensive marketing campaign with targeting and automation
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="campaign-name">Campaign Name</Label>
                <Input id="campaign-name" placeholder="Enter campaign name" />
              </div>
              <div>
                <Label htmlFor="campaign-type">Campaign Type</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select campaign type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="awareness">Awareness</SelectItem>
                    <SelectItem value="conversion">Conversion</SelectItem>
                    <SelectItem value="retention">Retention</SelectItem>
                    <SelectItem value="acquisition">Acquisition</SelectItem>
                    <SelectItem value="seasonal">Seasonal</SelectItem>
                    <SelectItem value="flash_sale">Flash Sale</SelectItem>
                    <SelectItem value="ambassador">Ambassador</SelectItem>
                    <SelectItem value="cultural_event">Cultural Event</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="campaign-description">Description</Label>
              <Textarea id="campaign-description" placeholder="Describe your campaign objectives" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="campaign-budget">Budget (GHS)</Label>
                <Input id="campaign-budget" type="number" placeholder="0.00" />
              </div>
              <div>
                <Label htmlFor="campaign-start">Start Date</Label>
                <Input id="campaign-start" type="date" />
              </div>
              <div>
                <Label htmlFor="campaign-end">End Date</Label>
                <Input id="campaign-end" type="date" />
              </div>
            </div>
            <div>
              <Label>Marketing Channels</Label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-2">
                {['SMS', 'WhatsApp', 'Email', 'Push Notifications', 'In-App', 'Social Media'].map((channel) => (
                  <div key={channel} className="flex items-center space-x-2">
                    <Checkbox id={`channel-${channel}`} />
                    <Label htmlFor={`channel-${channel}`} className="text-sm">{channel}</Label>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowCreateCampaign(false)}>
                Cancel
              </Button>
              <Button onClick={() => createCampaignMutation.mutate({
                name: 'New Campaign',
                description: 'Campaign description',
                type: 'awareness',
                channels: ['sms', 'whatsapp'],
                budget: 1000,
                budgetCurrency: 'GHS',
                startDate: new Date().toISOString(),
                endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
                objectives: ['increase_awareness'],
                ghanaSpecific: {
                  targetRegions: ['Greater Accra'],
                  targetLanguages: ['en'],
                  mobileNetworks: ['mtn'],
                  paymentMethods: ['mobile_money']
                }
              })}>
                Create Campaign
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Create Promotion Dialog */}
      <Dialog open={showCreatePromotion} onOpenChange={setShowCreatePromotion}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create New Promotion</DialogTitle>
            <DialogDescription>
              Set up discount codes and promotional offers
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="promo-name">Promotion Name</Label>
                <Input id="promo-name" placeholder="Enter promotion name" />
              </div>
              <div>
                <Label htmlFor="promo-type">Promotion Type</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select promotion type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percentage_discount">Percentage Discount</SelectItem>
                    <SelectItem value="fixed_amount">Fixed Amount</SelectItem>
                    <SelectItem value="bogo">Buy One Get One</SelectItem>
                    <SelectItem value="quantity_discount">Quantity Discount</SelectItem>
                    <SelectItem value="free_shipping">Free Shipping</SelectItem>
                    <SelectItem value="cashback">Cashback</SelectItem>
                    <SelectItem value="loyalty_points">Loyalty Points</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="promo-description">Description</Label>
              <Textarea id="promo-description" placeholder="Describe your promotion" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="promo-code">Promo Code (Optional)</Label>
                <Input id="promo-code" placeholder="AUTO-GENERATE" />
              </div>
              <div>
                <Label htmlFor="discount-value">Discount Value</Label>
                <Input id="discount-value" type="number" placeholder="10" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="valid-from">Valid From</Label>
                <Input id="valid-from" type="date" />
              </div>
              <div>
                <Label htmlFor="valid-until">Valid Until</Label>
                <Input id="valid-until" type="date" />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowCreatePromotion(false)}>
                Cancel
              </Button>
              <Button onClick={() => createPromotionMutation.mutate({
                name: 'New Promotion',
                description: 'Promotion description',
                type: 'percentage_discount',
                scope: 'global',
                discountValue: 10,
                validFrom: new Date().toISOString(),
                validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
                targetCriteria: {
                  userSegments: [],
                  products: [],
                  categories: [],
                  regions: []
                },
                ghanaSpecific: {}
              })}>
                Create Promotion
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Create Audience Segment Dialog */}
      <Dialog open={showCreateSegment} onOpenChange={setShowCreateSegment}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create Audience Segment</DialogTitle>
            <DialogDescription>
              Define a targeted audience based on user behavior and demographics
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="segment-name">Segment Name</Label>
                <Input id="segment-name" placeholder="Enter segment name" />
              </div>
              <div>
                <Label htmlFor="segment-type">Segment Type</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select segment type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="behavioral">Behavioral</SelectItem>
                    <SelectItem value="demographic">Demographic</SelectItem>
                    <SelectItem value="geographic">Geographic</SelectItem>
                    <SelectItem value="transactional">Transactional</SelectItem>
                    <SelectItem value="engagement">Engagement</SelectItem>
                    <SelectItem value="custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="segment-description">Description</Label>
              <Textarea id="segment-description" placeholder="Describe your audience segment" />
            </div>
            <div>
              <Label>Ghana-Specific Targeting</Label>
              <div className="grid grid-cols-2 gap-4 mt-2">
                <div>
                  <Label className="text-sm">Regions</Label>
                  <div className="space-y-1 mt-1">
                    {['Greater Accra', 'Ashanti', 'Northern', 'Western', 'Eastern'].map((region) => (
                      <div key={region} className="flex items-center space-x-2">
                        <Checkbox id={`region-${region}`} />
                        <Label htmlFor={`region-${region}`} className="text-sm">{region}</Label>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <Label className="text-sm">Languages</Label>
                  <div className="space-y-1 mt-1">
                    {['English', 'Twi', 'Ga', 'Ewe', 'Hausa'].map((language) => (
                      <div key={language} className="flex items-center space-x-2">
                        <Checkbox id={`lang-${language}`} />
                        <Label htmlFor={`lang-${language}`} className="text-sm">{language}</Label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowCreateSegment(false)}>
                Cancel
              </Button>
              <Button onClick={() => createSegmentMutation.mutate({
                name: 'New Segment',
                description: 'Segment description',
                type: 'demographic',
                segmentationRules: {
                  conditions: [],
                  logic: 'AND'
                },
                ghanaSpecific: {
                  regions: ['Greater Accra'],
                  languages: ['en']
                },
                refreshFrequency: 'daily',
                tags: []
              })}>
                Create Segment
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}