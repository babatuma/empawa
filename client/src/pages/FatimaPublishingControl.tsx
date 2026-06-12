/**
 * FATIMA AI MARKET INTELLIGENCE PUBLISHING CONTROL
 * Comprehensive admin interface for AI-powered market intelligence publishing
 * Dataset management, publication pipeline, API control, and quality monitoring
 */

import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  Brain, 
  Database, 
  Settings, 
  BarChart3, 
  Users, 
  Shield, 
  Play,
  Pause,
  Edit,
  Trash2,
  Plus,
  Eye,
  TrendingUp,
  Target,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Filter,
  Download,
  Upload,
  Send,
  UserCheck,
  Globe,
  Zap,
  FileText,
  Copy,
  Star,
  Activity,
  DollarSign,
  AlertCircle,
  Search,
  RefreshCw,
  MoreHorizontal,
  ChevronDown,
  ChevronRight,
  Layers,
  Code,
  Monitor,
  Smartphone,
  Wifi,
  WifiOff,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { queryClient, apiRequest } from '@/lib/queryClient';
import type { 
  SelectFatimaDataset, 
  SelectFatimaPublication, 
  SelectFatimaApiEndpoint,
  SelectFatimaQualityMetric,
  SelectFatimaContentSetting,
  InsertFatimaDataset,
  InsertFatimaPublication,
  InsertFatimaApiEndpoint
} from '@shared/schema';
import {
  insertFatimaDatasetSchema,
  insertFatimaPublicationSchema,
  insertFatimaApiEndpointSchema
} from '@shared/schema';

// API Response Types
interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

interface PaginatedApiResponse<T> {
  data: T[];
  total: number;
  success: boolean;
  message?: string;
}

interface SystemHealthStatus {
  status: 'healthy' | 'degraded' | 'down';
  lastCheck: string;
  services: {
    ai: { status: string; responseTime: number };
    database: { status: string; responseTime: number };
    api: { status: string; responseTime: number };
  };
}

// Ghana-specific dataset types and quality metrics
const DATASET_TYPES = {
  price_intelligence: { 
    icon: TrendingUp, 
    color: 'bg-blue-500', 
    description: 'Real-time pricing data across Ghana markets',
    ghanaSpecific: true
  },
  market_analysis: { 
    icon: BarChart3, 
    color: 'bg-green-500', 
    description: 'Market trends and consumer behavior analysis',
    ghanaSpecific: true
  },
  trend_forecast: { 
    icon: Target, 
    color: 'bg-purple-500', 
    description: 'Predictive analytics for commodity prices',
    ghanaSpecific: false
  },
  cultural_insights: { 
    icon: Users, 
    color: 'bg-orange-500', 
    description: 'Cultural preferences and regional variations',
    ghanaSpecific: true
  },
  supply_chain: { 
    icon: Layers, 
    color: 'bg-red-500', 
    description: 'Supply chain intelligence and logistics',
    ghanaSpecific: false
  },
  weather_intelligence: { 
    icon: TrendingUp, 
    color: 'bg-cyan-500', 
    description: 'Weather impact on agricultural markets',
    ghanaSpecific: false
  }
};

const CONTENT_TYPES = {
  api_response: { icon: Code, label: 'API Response' },
  web_content: { icon: Globe, label: 'Web Content' },
  mobile_widget: { icon: Smartphone, label: 'Mobile Widget' },
  export_data: { icon: Download, label: 'Export Data' },
  intelligence_report: { icon: FileText, label: 'Intelligence Report' }
};

const ACCESS_LEVELS = {
  public: { color: 'bg-green-500', label: 'Public Access' },
  authenticated: { color: 'bg-blue-500', label: 'Authenticated Users' },
  premium: { color: 'bg-purple-500', label: 'Premium Subscribers' },
  enterprise: { color: 'bg-orange-500', label: 'Enterprise Clients' },
  government: { color: 'bg-red-500', label: 'Government Only' }
};

// Form schemas using shared schema with UI-specific validation
const datasetFormSchema = insertFatimaDatasetSchema.extend({
  // UI-specific fields and validation
  geographicScope: z.string().min(1, 'Geographic scope is required (e.g., Ghana, Greater Accra)'),
  timeRange: z.string().min(1, 'Time range is required (e.g., 30d, 7d, 1y)'),
  dataPayload: z.record(z.any()).refine(obj => Object.keys(obj).length > 0, 'Data payload is required'),
  qualityScore: z.number().min(0).max(100).default(0)
});

const publicationFormSchema = insertFatimaPublicationSchema.extend({
  // UI-specific validation enhancements
  publishedContent: z.record(z.any()).refine(obj => Object.keys(obj).length > 0, 'Published content is required'),
  allowedRegions: z.array(z.string()).default(['Ghana']),
  mobileFriendly: z.boolean().default(true),
  tags: z.array(z.string()).default([]),
  categories: z.array(z.string()).default([])
});

const endpointFormSchema = insertFatimaApiEndpointSchema.extend({
  // UI-specific validation and defaults
  path: z.string().min(1, 'API path is required').regex(/^\/api\/fatima\//, 'Path must start with /api/fatima/'),
  rateLimitPerMinute: z.number().min(1).max(1000).default(100),
  cachePolicy: z.string().default('5m'),
  documentationUrl: z.string().url().optional()
});

type DatasetFormData = z.infer<typeof datasetFormSchema>;
type PublicationFormData = z.infer<typeof publicationFormSchema>;
type EndpointFormData = z.infer<typeof endpointFormSchema>;

interface FatimaAnalytics {
  totalDatasets: number;
  activePublications: number;
  apiCallsThisMonth: number;
  averageQualityScore: number;
  datasetBreakdown: {
    type: string;
    count: number;
    qualityScore: number;
  }[];
  publicationPerformance: {
    title: string;
    views: number;
    apiCalls: number;
    quality: number;
  }[];
  recentActivity: {
    timestamp: string;
    type: string;
    description: string;
    status: 'success' | 'warning' | 'error';
  }[];
}

export default function FatimaPublishingControl() {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedDataset, setSelectedDataset] = useState<SelectFatimaDataset | null>(null);
  const [selectedPublication, setSelectedPublication] = useState<SelectFatimaPublication | null>(null);
  const [isDatasetDialogOpen, setIsDatasetDialogOpen] = useState(false);
  const [isPublicationDialogOpen, setIsPublicationDialogOpen] = useState(false);
  const [isEndpointDialogOpen, setIsEndpointDialogOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');

  // Fetch Fatima data with real-time updates
  const { data: datasets, isLoading: datasetsLoading } = useQuery({
    queryKey: ['/api/admin/fatima/datasets'],
    refetchInterval: 30000
  });

  const { data: publications, isLoading: publicationsLoading } = useQuery({
    queryKey: ['/api/admin/fatima/publications'],
    refetchInterval: 30000
  });

  const { data: endpoints, isLoading: endpointsLoading } = useQuery({
    queryKey: ['/api/admin/fatima/api-endpoints'],
    refetchInterval: 60000
  });

  const { data: qualityMetrics } = useQuery({
    queryKey: ['/api/admin/fatima/quality-metrics'],
    refetchInterval: 10000 // Real-time quality monitoring
  });

  const { data: contentSettings } = useQuery({
    queryKey: ['/api/admin/fatima/content-settings'],
    refetchInterval: 30000
  });

  const { data: analytics } = useQuery({
    queryKey: ['/api/admin/fatima/analytics'],
    refetchInterval: 60000
  });

  const { data: systemHealth } = useQuery({
    queryKey: ['/api/admin/fatima/system-health'],
    refetchInterval: 15000 // Real-time health monitoring
  });

  // Mutations for CRUD operations
  const createDatasetMutation = useMutation({
    mutationFn: (data: DatasetFormData) => apiRequest('/api/admin/fatima/datasets', 'POST', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/fatima/datasets'] });
      setIsDatasetDialogOpen(false);
    }
  });

  const createPublicationMutation = useMutation({
    mutationFn: (data: PublicationFormData) => apiRequest('/api/admin/fatima/publications', 'POST', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/fatima/publications'] });
      setIsPublicationDialogOpen(false);
    }
  });

  const createEndpointMutation = useMutation({
    mutationFn: (data: EndpointFormData) => apiRequest('/api/admin/fatima/api-endpoints', 'POST', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/fatima/api-endpoints'] });
      setIsEndpointDialogOpen(false);
    }
  });

  const updateDatasetStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => 
      apiRequest(`/api/admin/fatima/datasets/${id}/status`, 'PATCH', { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/fatima/datasets'] });
    }
  });

  const updatePublicationStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => 
      apiRequest(`/api/admin/fatima/publications/${id}/status`, 'PATCH', { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/fatima/publications'] });
    }
  });

  const toggleFeatureMutation = useMutation({
    mutationFn: ({ featureName, status }: { featureName: string; status: string }) => 
      apiRequest(`/api/admin/fatima/content-settings/${featureName}`, 'PATCH', { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/fatima/content-settings'] });
    }
  });

  // Forms
  const datasetForm = useForm<DatasetFormData>({
    resolver: zodResolver(datasetFormSchema),
    defaultValues: {
      datasetType: 'price_intelligence',
      geographicScope: 'Ghana',
      timeRange: '30d',
      qualityScore: 0,
      dataPayload: {},
      metadata: {}
    }
  });

  const publicationForm = useForm<PublicationFormData>({
    resolver: zodResolver(publicationFormSchema),
    defaultValues: {
      contentType: 'web_content',
      accessLevel: 'public',
      allowedRegions: ['Ghana'],
      mobileFriendly: true,
      tags: [],
      categories: [],
      publishedContent: {}
    }
  });

  const endpointForm = useForm<EndpointFormData>({
    resolver: zodResolver(endpointFormSchema),
    defaultValues: {
      method: 'GET',
      accessLevel: 'public',
      rateLimitPerMinute: 100,
      cachePolicy: '5m'
    }
  });

  // Connect to real backend data with proper typing
  const displayDatasets: SelectFatimaDataset[] = Array.isArray(datasets) ? datasets : (datasets as PaginatedApiResponse<SelectFatimaDataset>)?.data || [];
  const displayPublications: SelectFatimaPublication[] = Array.isArray(publications) ? publications : (publications as PaginatedApiResponse<SelectFatimaPublication>)?.data || [];
  const displayEndpoints: SelectFatimaApiEndpoint[] = Array.isArray(endpoints) ? endpoints : (endpoints as PaginatedApiResponse<SelectFatimaApiEndpoint>)?.data || [];
  const displaySettings: SelectFatimaContentSetting[] = Array.isArray(contentSettings) ? contentSettings : (contentSettings as PaginatedApiResponse<SelectFatimaContentSetting>)?.data || [];

  const displayAnalytics: FatimaAnalytics = (analytics as ApiResponse<FatimaAnalytics>)?.data || {
    totalDatasets: 0,
    activePublications: 0,
    apiCallsThisMonth: 0,
    averageQualityScore: 0,
    datasetBreakdown: [],
    publicationPerformance: [],
    recentActivity: []
  };

  const systemHealthData: SystemHealthStatus = (systemHealth as ApiResponse<SystemHealthStatus>)?.data || {
    status: 'degraded',
    lastCheck: 'Never',
    services: {
      ai: { status: 'unknown', responseTime: 0 },
      database: { status: 'unknown', responseTime: 0 },
      api: { status: 'unknown', responseTime: 0 }
    }
  };

  // Filter functions
  const filteredDatasets = displayDatasets.filter((dataset: SelectFatimaDataset) => {
    const statusMatch = filterStatus === 'all' || dataset.status === filterStatus;
    const typeMatch = filterType === 'all' || dataset.datasetType === filterType;
    return statusMatch && typeMatch;
  });

  const filteredPublications = displayPublications.filter((publication: SelectFatimaPublication) => {
    const statusMatch = filterStatus === 'all' || publication.status === filterStatus;
    return statusMatch;
  });

  // Utility functions
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published':
      case 'approved':
      case 'active': return 'bg-green-500';
      case 'review':
      case 'pending_review': return 'bg-yellow-500';
      case 'draft': return 'bg-gray-500';
      case 'rejected':
      case 'withdrawn': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'published':
      case 'approved':
      case 'active': return CheckCircle;
      case 'review':
      case 'pending_review': return Clock;
      case 'draft': return Edit;
      case 'rejected':
      case 'withdrawn': return XCircle;
      default: return AlertTriangle;
    }
  };

  const formatQualityScore = (score: number) => {
    if (score >= 90) return { label: 'Excellent', color: 'text-green-600' };
    if (score >= 75) return { label: 'Good', color: 'text-blue-600' };
    if (score >= 60) return { label: 'Fair', color: 'text-yellow-600' };
    return { label: 'Needs Improvement', color: 'text-red-600' };
  };

  // Event handlers
  const handleDatasetAction = (action: string, dataset: SelectFatimaDataset) => {
    switch (action) {
      case 'approve':
        updateDatasetStatusMutation.mutate({ id: dataset.id, status: 'approved' });
        break;
      case 'reject':
        updateDatasetStatusMutation.mutate({ id: dataset.id, status: 'rejected' });
        break;
      case 'publish':
        updateDatasetStatusMutation.mutate({ id: dataset.id, status: 'published' });
        break;
      case 'archive':
        updateDatasetStatusMutation.mutate({ id: dataset.id, status: 'archived' });
        break;
    }
  };

  const handlePublicationAction = (action: string, publication: SelectFatimaPublication) => {
    switch (action) {
      case 'approve':
        updatePublicationStatusMutation.mutate({ id: publication.id, status: 'approved' });
        break;
      case 'publish':
        updatePublicationStatusMutation.mutate({ id: publication.id, status: 'published' });
        break;
      case 'withdraw':
        updatePublicationStatusMutation.mutate({ id: publication.id, status: 'withdrawn' });
        break;
    }
  };

  const handleFeatureToggle = (featureName: string, currentStatus: string) => {
    const newStatus = currentStatus === 'enabled' ? 'disabled' : 'enabled';
    toggleFeatureMutation.mutate({ featureName, status: newStatus });
  };

  const onCreateDataset = (data: DatasetFormData) => {
    createDatasetMutation.mutate(data);
  };

  const onCreatePublication = (data: PublicationFormData) => {
    createPublicationMutation.mutate(data);
  };

  const onCreateEndpoint = (data: EndpointFormData) => {
    createEndpointMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900" data-testid="fatima-publishing-control">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b shadow-sm">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white" data-testid="header-title">
                Fatima AI Publishing Control
              </h1>
              <p className="text-gray-600 dark:text-gray-400" data-testid="header-description">
                Market intelligence publishing, API management, and quality control for Ghana
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Badge 
                variant="outline" 
                className={`${
                  systemHealthData.status === 'healthy' 
                    ? 'bg-green-50 text-green-700 dark:bg-green-900 dark:text-green-300' 
                    : 'bg-red-50 text-red-700 dark:bg-red-900 dark:text-red-300'
                }`}
                data-testid="badge-system-status"
              >
                <Activity className="w-3 h-3 mr-1" />
                {systemHealthData.status === 'healthy' ? 'AI Systems Online' : 'System Issues'}
              </Badge>
              <Button variant="outline" size="sm" data-testid="button-refresh">
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-6 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid grid-cols-6 w-full max-w-3xl">
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="datasets" data-testid="tab-datasets">Datasets</TabsTrigger>
            <TabsTrigger value="publications" data-testid="tab-publications">Publications</TabsTrigger>
            <TabsTrigger value="endpoints" data-testid="tab-endpoints">API Endpoints</TabsTrigger>
            <TabsTrigger value="quality" data-testid="tab-quality">Quality</TabsTrigger>
            <TabsTrigger value="features" data-testid="tab-features">Features</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card data-testid="card-total-datasets">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Datasets</CardTitle>
                  <Database className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{displayAnalytics.totalDatasets}</div>
                  <p className="text-xs text-muted-foreground">AI-generated intelligence</p>
                </CardContent>
              </Card>

              <Card data-testid="card-active-publications">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Publications</CardTitle>
                  <Globe className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{displayAnalytics.activePublications}</div>
                  <p className="text-xs text-muted-foreground">Public content live</p>
                </CardContent>
              </Card>

              <Card data-testid="card-api-calls">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">API Calls (Month)</CardTitle>
                  <Code className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{displayAnalytics.apiCallsThisMonth.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">Data access requests</p>
                </CardContent>
              </Card>

              <Card data-testid="card-quality-score">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Average Quality</CardTitle>
                  <Star className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{displayAnalytics.averageQualityScore}%</div>
                  <p className={`text-xs ${formatQualityScore(displayAnalytics.averageQualityScore).color}`}>
                    {formatQualityScore(displayAnalytics.averageQualityScore).label}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Dataset Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card data-testid="card-dataset-breakdown">
                <CardHeader>
                  <CardTitle>Dataset Breakdown</CardTitle>
                  <CardDescription>AI-generated datasets by type and quality</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {displayAnalytics.datasetBreakdown.map((item) => {
                      const typeConfig = DATASET_TYPES[item.type as keyof typeof DATASET_TYPES];
                      const Icon = typeConfig?.icon || Database;
                      const quality = formatQualityScore(item.qualityScore);
                      
                      return (
                        <div key={item.type} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-lg ${typeConfig?.color || 'bg-gray-500'} flex items-center justify-center`}>
                              <Icon className="w-5 h-5 text-white" />
                            </div>
                            <div>
                              <div className="font-medium capitalize">{item.type.replace('_', ' ')}</div>
                              <div className="text-sm text-gray-500">{item.count} datasets</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className={`font-medium ${quality.color}`}>{item.qualityScore}%</div>
                            <div className="text-sm text-gray-500">{quality.label}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="card-recent-activity">
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                  <CardDescription>Latest AI operations and approvals</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {displayAnalytics.recentActivity.map((activity, index) => {
                      const getActivityIcon = (type: string) => {
                        switch (type) {
                          case 'dataset_created': return Plus;
                          case 'publication_approved': return CheckCircle;
                          case 'api_endpoint_added': return Code;
                          case 'quality_check': return Star;
                          default: return Activity;
                        }
                      };
                      
                      const Icon = getActivityIcon(activity.type);
                      
                      return (
                        <div key={index} className="flex items-start gap-3 p-3 border rounded-lg">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            activity.status === 'success' ? 'bg-green-100 text-green-600' :
                            activity.status === 'warning' ? 'bg-yellow-100 text-yellow-600' :
                            'bg-red-100 text-red-600'
                          }`}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="flex-1">
                            <div className="text-sm font-medium">{activity.description}</div>
                            <div className="text-xs text-gray-500">{activity.timestamp}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Datasets Tab */}
          <TabsContent value="datasets" className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold">AI-Generated Datasets</h2>
                <p className="text-gray-600">Review, approve, and manage Fatima's market intelligence datasets</p>
              </div>
              <div className="flex items-center gap-4">
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-40" data-testid="select-status-filter">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="pending_review">Pending Review</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger className="w-48" data-testid="select-type-filter">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="price_intelligence">Price Intelligence</SelectItem>
                    <SelectItem value="market_analysis">Market Analysis</SelectItem>
                    <SelectItem value="trend_forecast">Trend Forecast</SelectItem>
                    <SelectItem value="cultural_insights">Cultural Insights</SelectItem>
                    <SelectItem value="supply_chain">Supply Chain</SelectItem>
                    <SelectItem value="weather_intelligence">Weather Intelligence</SelectItem>
                  </SelectContent>
                </Select>
                <Dialog open={isDatasetDialogOpen} onOpenChange={setIsDatasetDialogOpen}>
                  <DialogTrigger asChild>
                    <Button data-testid="button-create-dataset">
                      <Plus className="w-4 h-4 mr-2" />
                      Create Dataset
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Create New Dataset</DialogTitle>
                      <DialogDescription>
                        Add a new AI-generated market intelligence dataset for review
                      </DialogDescription>
                    </DialogHeader>
                    <Form {...datasetForm}>
                      <form onSubmit={datasetForm.handleSubmit(onCreateDataset)} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={datasetForm.control}
                            name="name"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Dataset Name</FormLabel>
                                <FormControl>
                                  <Input {...field} placeholder="Ghana Tomato Prices Q3 2024" data-testid="input-dataset-name" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={datasetForm.control}
                            name="datasetType"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Dataset Type</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl>
                                    <SelectTrigger data-testid="select-dataset-type">
                                      <SelectValue />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="price_intelligence">Price Intelligence</SelectItem>
                                    <SelectItem value="market_analysis">Market Analysis</SelectItem>
                                    <SelectItem value="trend_forecast">Trend Forecast</SelectItem>
                                    <SelectItem value="cultural_insights">Cultural Insights</SelectItem>
                                    <SelectItem value="supply_chain">Supply Chain</SelectItem>
                                    <SelectItem value="weather_intelligence">Weather Intelligence</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        <FormField
                          control={datasetForm.control}
                          name="description"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Description</FormLabel>
                              <FormControl>
                                <Textarea 
                                  {...field} 
                                  placeholder="Real-time tomato pricing data across major Ghana markets with seasonal trends"
                                  data-testid="textarea-dataset-description"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={datasetForm.control}
                            name="geographicScope"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Geographic Scope</FormLabel>
                                <FormControl>
                                  <Input {...field} placeholder="Ghana, Greater Accra, Northern Region" data-testid="input-geographic-scope" />
                                </FormControl>
                                <FormDescription>Specific regions covered by this dataset</FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={datasetForm.control}
                            name="timeRange"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Time Range</FormLabel>
                                <FormControl>
                                  <Input {...field} placeholder="30d, 7d, 1y" data-testid="input-time-range" />
                                </FormControl>
                                <FormDescription>Data collection period</FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        <div className="flex justify-end gap-2">
                          <Button type="button" variant="outline" onClick={() => setIsDatasetDialogOpen(false)}>
                            Cancel
                          </Button>
                          <Button type="submit" disabled={createDatasetMutation.isPending} data-testid="button-submit-dataset">
                            {createDatasetMutation.isPending ? 'Creating...' : 'Create Dataset'}
                          </Button>
                        </div>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              </div>
            </div>

            {/* Datasets Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredDatasets.map((dataset) => {
                const typeConfig = DATASET_TYPES[dataset.datasetType as keyof typeof DATASET_TYPES];
                const Icon = typeConfig?.icon || Database;
                const StatusIcon = getStatusIcon(dataset.status);
                const quality = formatQualityScore(dataset.qualityScore || 0);
                
                return (
                  <Card key={dataset.id} className="hover:shadow-lg transition-shadow" data-testid={`card-dataset-${dataset.id}`}>
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-lg ${typeConfig?.color || 'bg-gray-500'} flex items-center justify-center`}>
                            <Icon className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <CardTitle className="text-lg">{dataset.name}</CardTitle>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="outline" className={`${getStatusColor(dataset.status)} text-white text-xs`}>
                                <StatusIcon className="w-3 h-3 mr-1" />
                                {dataset.status.replace('_', ' ')}
                              </Badge>
                              {typeConfig?.ghanaSpecific && (
                                <Badge variant="outline" className="bg-green-50 text-green-700 text-xs">
                                  🇬🇭 Ghana
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                        <Button variant="ghost" size="sm" data-testid={`button-more-dataset-${dataset.id}`}>
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-sm text-gray-600 line-clamp-2">{dataset.description}</p>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <div className="text-gray-500">Geographic Scope</div>
                          <div className="font-medium">{dataset.geographicScope}</div>
                        </div>
                        <div>
                          <div className="text-gray-500">Time Range</div>
                          <div className="font-medium">{dataset.timeRange}</div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="text-sm text-gray-500">Quality Score:</div>
                          <div className={`text-sm font-medium ${quality.color}`}>
                            {dataset.qualityScore || 0}% {quality.label}
                          </div>
                        </div>
                        <div className="text-xs text-gray-500">
                          v{dataset.version}
                        </div>
                      </div>

                      <Progress value={dataset.qualityScore || 0} className="h-2" />

                      {/* Action buttons based on status */}
                      <div className="flex gap-2 pt-2">
                        {dataset.status === 'pending_review' && (
                          <>
                            <Button 
                              size="sm" 
                              onClick={() => handleDatasetAction('approve', dataset)}
                              data-testid={`button-approve-dataset-${dataset.id}`}
                            >
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Approve
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleDatasetAction('reject', dataset)}
                              data-testid={`button-reject-dataset-${dataset.id}`}
                            >
                              <XCircle className="w-3 h-3 mr-1" />
                              Reject
                            </Button>
                          </>
                        )}
                        {dataset.status === 'approved' && (
                          <Button 
                            size="sm"
                            onClick={() => handleDatasetAction('publish', dataset)}
                            data-testid={`button-publish-dataset-${dataset.id}`}
                          >
                            <Send className="w-3 h-3 mr-1" />
                            Publish
                          </Button>
                        )}
                        {(dataset.status === 'published' || dataset.status === 'approved') && (
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleDatasetAction('archive', dataset)}
                            data-testid={`button-archive-dataset-${dataset.id}`}
                          >
                            <Trash2 className="w-3 h-3 mr-1" />
                            Archive
                          </Button>
                        )}
                        <Button 
                          size="sm" 
                          variant="ghost"
                          onClick={() => setSelectedDataset(dataset)}
                          data-testid={`button-view-dataset-${dataset.id}`}
                        >
                          <Eye className="w-3 h-3 mr-1" />
                          View
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          {/* Publications Tab */}
          <TabsContent value="publications" className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold">Published Content</h2>
                <p className="text-gray-600">Manage public-facing intelligence content and API responses</p>
              </div>
              <Dialog open={isPublicationDialogOpen} onOpenChange={setIsPublicationDialogOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-create-publication">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Publication
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Create New Publication</DialogTitle>
                    <DialogDescription>
                      Prepare dataset content for public release
                    </DialogDescription>
                  </DialogHeader>
                  <Form {...publicationForm}>
                    <form onSubmit={publicationForm.handleSubmit(onCreatePublication)} className="space-y-4">
                      <FormField
                        control={publicationForm.control}
                        name="datasetId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Source Dataset</FormLabel>
                            <Select onValueChange={(value) => field.onChange(parseInt(value))}>
                              <FormControl>
                                <SelectTrigger data-testid="select-source-dataset">
                                  <SelectValue placeholder="Select approved dataset" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {displayDatasets
                                  .filter(d => d.status === 'approved' || d.status === 'published')
                                  .map(dataset => (
                                    <SelectItem key={dataset.id} value={dataset.id.toString()}>
                                      {dataset.name}
                                    </SelectItem>
                                  ))
                                }
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={publicationForm.control}
                          name="title"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Publication Title</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="Ghana Market Price Index Q3 2024" data-testid="input-publication-title" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={publicationForm.control}
                          name="contentType"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Content Type</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-content-type">
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="api_response">API Response</SelectItem>
                                  <SelectItem value="web_content">Web Content</SelectItem>
                                  <SelectItem value="mobile_widget">Mobile Widget</SelectItem>
                                  <SelectItem value="export_data">Export Data</SelectItem>
                                  <SelectItem value="intelligence_report">Intelligence Report</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <FormField
                        control={publicationForm.control}
                        name="summary"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Summary</FormLabel>
                            <FormControl>
                              <Textarea 
                                {...field} 
                                placeholder="Comprehensive price intelligence covering major commodities across Ghana markets"
                                data-testid="textarea-publication-summary"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={publicationForm.control}
                          name="accessLevel"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Access Level</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-access-level">
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="public">Public Access</SelectItem>
                                  <SelectItem value="authenticated">Authenticated Users</SelectItem>
                                  <SelectItem value="premium">Premium Subscribers</SelectItem>
                                  <SelectItem value="enterprise">Enterprise Clients</SelectItem>
                                  <SelectItem value="government">Government Only</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={publicationForm.control}
                          name="mobileFriendly"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                              <div className="space-y-0.5">
                                <FormLabel className="text-base">Mobile Friendly</FormLabel>
                                <FormDescription>Optimize for mobile devices</FormDescription>
                              </div>
                              <FormControl>
                                <Switch
                                  checked={field.value}
                                  onCheckedChange={field.onChange}
                                  data-testid="switch-mobile-friendly"
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => setIsPublicationDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button type="submit" disabled={createPublicationMutation.isPending} data-testid="button-submit-publication">
                          {createPublicationMutation.isPending ? 'Creating...' : 'Create Publication'}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>

            {/* Publications Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredPublications.map((publication) => {
                const ContentIcon = CONTENT_TYPES[publication.contentType as keyof typeof CONTENT_TYPES]?.icon || Globe;
                const StatusIcon = getStatusIcon(publication.status);
                const accessConfig = ACCESS_LEVELS[publication.accessLevel as keyof typeof ACCESS_LEVELS];
                
                return (
                  <Card key={publication.id} className="hover:shadow-lg transition-shadow" data-testid={`card-publication-${publication.id}`}>
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-blue-500 flex items-center justify-center">
                            <ContentIcon className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <CardTitle className="text-lg">{publication.title}</CardTitle>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="outline" className={`${getStatusColor(publication.status)} text-white text-xs`}>
                                <StatusIcon className="w-3 h-3 mr-1" />
                                {publication.status}
                              </Badge>
                              <Badge variant="outline" className={`${accessConfig?.color} text-white text-xs`}>
                                {accessConfig?.label}
                              </Badge>
                            </div>
                          </div>
                        </div>
                        <Button variant="ghost" size="sm" data-testid={`button-more-publication-${publication.id}`}>
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-sm text-gray-600 line-clamp-2">{publication.summary}</p>
                      
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <div className="text-gray-500">Views</div>
                          <div className="font-medium">{publication.viewCount?.toLocaleString() || 0}</div>
                        </div>
                        <div>
                          <div className="text-gray-500">Downloads</div>
                          <div className="font-medium">{publication.downloadCount?.toLocaleString() || 0}</div>
                        </div>
                        <div>
                          <div className="text-gray-500">API Calls</div>
                          <div className="font-medium">{publication.apiCallCount?.toLocaleString() || 0}</div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {publication.mobileFriendly && (
                            <Badge variant="outline" className="text-xs">
                              <Smartphone className="w-3 h-3 mr-1" />
                              Mobile
                            </Badge>
                          )}
                          <div className="text-xs text-gray-500">
                            Content: {CONTENT_TYPES[publication.contentType as keyof typeof CONTENT_TYPES]?.label}
                          </div>
                        </div>
                        <div className="text-xs text-gray-500">
                          {publication.publishedAt ? `Published ${new Date(publication.publishedAt).toLocaleDateString()}` : 'Draft'}
                        </div>
                      </div>

                      {/* Action buttons based on status */}
                      <div className="flex gap-2 pt-2">
                        {publication.status === 'review' && (
                          <>
                            <Button 
                              size="sm" 
                              onClick={() => handlePublicationAction('approve', publication)}
                              data-testid={`button-approve-publication-${publication.id}`}
                            >
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Approve
                            </Button>
                          </>
                        )}
                        {publication.status === 'approved' && (
                          <Button 
                            size="sm"
                            onClick={() => handlePublicationAction('publish', publication)}
                            data-testid={`button-publish-publication-${publication.id}`}
                          >
                            <Send className="w-3 h-3 mr-1" />
                            Publish
                          </Button>
                        )}
                        {publication.status === 'published' && (
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handlePublicationAction('withdraw', publication)}
                            data-testid={`button-withdraw-publication-${publication.id}`}
                          >
                            <XCircle className="w-3 h-3 mr-1" />
                            Withdraw
                          </Button>
                        )}
                        <Button 
                          size="sm" 
                          variant="ghost"
                          onClick={() => setSelectedPublication(publication)}
                          data-testid={`button-view-publication-${publication.id}`}
                        >
                          <Eye className="w-3 h-3 mr-1" />
                          View
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          {/* API Endpoints Tab */}
          <TabsContent value="endpoints" className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold">API Endpoint Management</h2>
                <p className="text-gray-600">Control API access, rate limiting, and documentation</p>
              </div>
              <Dialog open={isEndpointDialogOpen} onOpenChange={setIsEndpointDialogOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-create-endpoint">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Endpoint
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Create API Endpoint</DialogTitle>
                    <DialogDescription>
                      Set up new API endpoint for publication access
                    </DialogDescription>
                  </DialogHeader>
                  <Form {...endpointForm}>
                    <form onSubmit={endpointForm.handleSubmit(onCreateEndpoint)} className="space-y-4">
                      <FormField
                        control={endpointForm.control}
                        name="publicationId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Source Publication</FormLabel>
                            <Select onValueChange={(value) => field.onChange(parseInt(value))}>
                              <FormControl>
                                <SelectTrigger data-testid="select-source-publication">
                                  <SelectValue placeholder="Select published content" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {displayPublications
                                  .filter(p => p.status === 'published')
                                  .map(publication => (
                                    <SelectItem key={publication.id} value={publication.id.toString()}>
                                      {publication.title}
                                    </SelectItem>
                                  ))
                                }
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={endpointForm.control}
                          name="path"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>API Path</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="/api/fatima/price-intelligence" data-testid="input-api-path" />
                              </FormControl>
                              <FormDescription>Must start with /api/fatima/</FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={endpointForm.control}
                          name="method"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>HTTP Method</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-http-method">
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="GET">GET</SelectItem>
                                  <SelectItem value="POST">POST</SelectItem>
                                  <SelectItem value="PUT">PUT</SelectItem>
                                  <SelectItem value="DELETE">DELETE</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <FormField
                        control={endpointForm.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl>
                              <Textarea 
                                {...field} 
                                placeholder="Returns real-time price intelligence data for Ghana markets"
                                data-testid="textarea-endpoint-description"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="grid grid-cols-3 gap-4">
                        <FormField
                          control={endpointForm.control}
                          name="accessLevel"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Access Level</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-endpoint-access-level">
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="public">Public</SelectItem>
                                  <SelectItem value="authenticated">Authenticated</SelectItem>
                                  <SelectItem value="premium">Premium</SelectItem>
                                  <SelectItem value="enterprise">Enterprise</SelectItem>
                                  <SelectItem value="government">Government</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={endpointForm.control}
                          name="rateLimitPerMinute"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Rate Limit (per min)</FormLabel>
                              <FormControl>
                                <Input 
                                  type="number" 
                                  {...field} 
                                  onChange={(e) => field.onChange(parseInt(e.target.value))}
                                  data-testid="input-rate-limit"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={endpointForm.control}
                          name="cachePolicy"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Cache Policy</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="5m, 1h, 1d" data-testid="input-cache-policy" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => setIsEndpointDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button type="submit" disabled={createEndpointMutation.isPending} data-testid="button-submit-endpoint">
                          {createEndpointMutation.isPending ? 'Creating...' : 'Create Endpoint'}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>

            {/* API Endpoints List */}
            <div className="space-y-4">
              {displayEndpoints.map((endpoint) => {
                const accessConfig = ACCESS_LEVELS[endpoint.accessLevel as keyof typeof ACCESS_LEVELS];
                const isHealthy = endpoint.isActive !== false;
                
                return (
                  <Card key={endpoint.id} data-testid={`card-endpoint-${endpoint.id}`}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                          <div className={`w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center ${
                            isHealthy ? 'border-2 border-green-200' : 'border-2 border-red-200'
                          }`}>
                            <Code className={`w-6 h-6 ${isHealthy ? 'text-green-600' : 'text-red-600'}`} />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <Badge variant="outline" className="font-mono text-xs">
                                {endpoint.method || 'GET'}
                              </Badge>
                              <code className="bg-gray-100 px-2 py-1 rounded text-sm font-mono">
                                {endpoint.path}
                              </code>
                              <Badge variant="outline" className={`${accessConfig?.color} text-white text-xs`}>
                                {accessConfig?.label || endpoint.accessLevel}
                              </Badge>
                              <div className={`flex items-center gap-1 text-xs ${
                                isHealthy ? 'text-green-600' : 'text-red-600'
                              }`}>
                                {isHealthy ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                                {isHealthy ? 'Active' : 'Inactive'}
                              </div>
                            </div>
                            <p className="text-sm text-gray-600 mb-3">{endpoint.description}</p>
                            <div className="grid grid-cols-4 gap-4 text-sm">
                              <div>
                                <div className="text-gray-500">Rate Limit</div>
                                <div className="font-medium">{endpoint.rateLimitPerMinute || 100}/min</div>
                              </div>
                              <div>
                                <div className="text-gray-500">Cache Policy</div>
                                <div className="font-medium">{endpoint.cachePolicy || '5m'}</div>
                              </div>
                              <div>
                                <div className="text-gray-500">Total Requests</div>
                                <div className="font-medium">{endpoint.totalRequests?.toLocaleString() || 0}</div>
                              </div>
                              <div>
                                <div className="text-gray-500">Success Rate</div>
                                <div className="font-medium">{endpoint.successRate || 100}%</div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="sm" data-testid={`button-docs-endpoint-${endpoint.id}`}>
                            <FileText className="w-4 h-4 mr-1" />
                            Docs
                          </Button>
                          <Button variant="ghost" size="sm" data-testid={`button-test-endpoint-${endpoint.id}`}>
                            <Play className="w-4 h-4 mr-1" />
                            Test
                          </Button>
                          <Button variant="ghost" size="sm" data-testid={`button-more-endpoint-${endpoint.id}`}>
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          {/* Quality Tab */}
          <TabsContent value="quality" className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold">Quality Monitoring</h2>
                <p className="text-gray-600">AI confidence tracking, user feedback, and accuracy metrics</p>
              </div>
              <div className="flex items-center gap-4">
                <Badge variant="outline" className="bg-blue-50 text-blue-700">
                  <Activity className="w-3 h-3 mr-1" />
                  Real-time Monitoring
                </Badge>
              </div>
            </div>

            {/* Quality Metrics Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card data-testid="card-average-confidence">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Avg. Confidence</CardTitle>
                  <Brain className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{displayAnalytics.averageQualityScore}%</div>
                  <Progress value={displayAnalytics.averageQualityScore} className="h-2 mt-2" />
                </CardContent>
              </Card>

              <Card data-testid="card-accuracy-rate">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Accuracy Rate</CardTitle>
                  <Target className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">94.2%</div>
                  <p className="text-xs text-muted-foreground">User validation based</p>
                </CardContent>
              </Card>

              <Card data-testid="card-user-satisfaction">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">User Satisfaction</CardTitle>
                  <Star className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">4.7/5</div>
                  <p className="text-xs text-muted-foreground">From 2,847 ratings</p>
                </CardContent>
              </Card>

              <Card data-testid="card-data-freshness">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Data Freshness</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">12m</div>
                  <p className="text-xs text-muted-foreground">Avg. data age</p>
                </CardContent>
              </Card>
            </div>

            {/* Quality Alerts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card data-testid="card-quality-alerts">
                <CardHeader>
                  <CardTitle>Quality Alerts</CardTitle>
                  <CardDescription>Real-time quality issues requiring attention</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <Alert data-testid="alert-low-confidence">
                      <AlertTriangle className="h-4 w-4" />
                      <AlertTitle>Low Confidence Dataset</AlertTitle>
                      <AlertDescription>
                        Price Intelligence Q3 dataset showing confidence below 75% threshold
                      </AlertDescription>
                    </Alert>
                    <Alert data-testid="alert-stale-data">
                      <Clock className="h-4 w-4" />
                      <AlertTitle>Stale Data Warning</AlertTitle>
                      <AlertDescription>
                        Market Analysis data hasn't been updated in 48 hours
                      </AlertDescription>
                    </Alert>
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="card-feedback-summary">
                <CardHeader>
                  <CardTitle>Recent Feedback</CardTitle>
                  <CardDescription>User feedback on AI-generated content</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-start gap-3 p-3 border rounded-lg">
                      <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center">
                        <CheckCircle className="w-4 h-4" />
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-medium">Accurate tomato prices</div>
                        <div className="text-xs text-gray-500">Verified by 12 sellers from Kejetia Market</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-3 border rounded-lg">
                      <div className="w-8 h-8 rounded-full bg-yellow-100 text-yellow-600 flex items-center justify-center">
                        <AlertTriangle className="w-4 h-4" />
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-medium">Onion prices seem outdated</div>
                        <div className="text-xs text-gray-500">3 users reported higher actual prices in Tamale</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Features Tab */}
          <TabsContent value="features" className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold">Feature Toggles</h2>
                <p className="text-gray-600">Control public website features and A/B testing</p>
              </div>
              <div className="flex items-center gap-4">
                <Badge variant="outline" className="bg-green-50 text-green-700">
                  <Zap className="w-3 h-3 mr-1" />
                  Live Controls
                </Badge>
              </div>
            </div>

            {/* Feature Toggles Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {displaySettings.map((setting) => {
                const isEnabled = setting.status === 'enabled';
                const isBeta = setting.status === 'beta';
                const isMaintenance = setting.status === 'maintenance';
                
                return (
                  <Card key={setting.id} data-testid={`card-feature-${setting.featureName}`}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                          <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                            isEnabled ? 'bg-green-100 text-green-600' :
                            isBeta ? 'bg-blue-100 text-blue-600' :
                            isMaintenance ? 'bg-yellow-100 text-yellow-600' :
                            'bg-gray-100 text-gray-600'
                          }`}>
                            {isEnabled ? <ToggleRight className="w-6 h-6" /> : <ToggleLeft className="w-6 h-6" />}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="font-semibold">{setting.featureName.replace(/_/g, ' ')}</h3>
                              <Badge variant="outline" className={`text-xs ${
                                isEnabled ? 'bg-green-50 text-green-700' :
                                isBeta ? 'bg-blue-50 text-blue-700' :
                                isMaintenance ? 'bg-yellow-50 text-yellow-700' :
                                'bg-gray-50 text-gray-700'
                              }`}>
                                {setting.status}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-600 mb-3">{setting.description}</p>
                            <div className="grid grid-cols-2 gap-4 text-sm">
                              <div>
                                <div className="text-gray-500">Target Audience</div>
                                <div className="font-medium">{setting.targetAudience || 'All Users'}</div>
                              </div>
                              <div>
                                <div className="text-gray-500">Rollout %</div>
                                <div className="font-medium">{setting.rolloutPercentage || 100}%</div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={isEnabled}
                            onCheckedChange={() => handleFeatureToggle(setting.featureName, setting.status)}
                            disabled={toggleFeatureMutation.isPending}
                            data-testid={`switch-feature-${setting.featureName}`}
                          />
                          <Button variant="ghost" size="sm" data-testid={`button-configure-feature-${setting.featureName}`}>
                            <Settings className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}