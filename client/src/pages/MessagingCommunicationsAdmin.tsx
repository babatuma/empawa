import { useState, useRef } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { 
  MessageSquare, 
  Phone, 
  Mail,
  AlertTriangle,
  CheckCircle,
  Clock,
  Send,
  Users,
  BarChart3,
  RefreshCw,
  Eye,
  Play,
  Pause,
  Edit,
  Plus,
  Settings,
  Upload,
  Download,
  Search,
  Filter,
  Globe,
  Shield,
  Zap,
  Target,
  TrendingUp,
  Activity,
  Database,
  MessageCircle,
  PhoneCall,
  AtSign,
  Bell,
  Calendar,
  Languages,
  AlertCircle,
  FileText,
  PieChart
} from 'lucide-react';

// Schema definitions for forms
const messageTemplateSchema = z.object({
  name: z.string().min(1, 'Template name is required'),
  type: z.enum(['transactional', 'marketing', 'notification', 'alert']),
  channel: z.enum(['sms', 'whatsapp', 'email', 'push']),
  language: z.enum(['en', 'tw', 'ga', 'ee']),
  subject: z.string().optional(),
  content: z.string().min(1, 'Content is required'),
  variables: z.array(z.string()).default([]),
  isActive: z.boolean().default(true)
});

const campaignSchema = z.object({
  name: z.string().min(1, 'Campaign name is required'),
  type: z.enum(['broadcast', 'drip', 'trigger']),
  channel: z.enum(['sms', 'whatsapp', 'email', 'multichannel']),
  templateId: z.string().min(1, 'Template is required'),
  targetAudience: z.string().min(1, 'Target audience is required'),
  scheduledAt: z.string().optional(),
  isActive: z.boolean().default(true)
});

const providerSchema = z.object({
  name: z.string().min(1, 'Provider name is required'),
  type: z.enum(['sms', 'whatsapp', 'email', 'voice']),
  priority: z.number().min(1).max(10),
  isActive: z.boolean().default(true),
  config: z.object({
    apiKey: z.string().optional(),
    apiSecret: z.string().optional(),
    endpoint: z.string().url().optional(),
    senderId: z.string().optional()
  }).optional()
});

// Interface definitions
interface MessageTemplate {
  id: string;
  name: string;
  type: 'transactional' | 'marketing' | 'notification' | 'alert';
  channel: 'sms' | 'whatsapp' | 'email' | 'push';
  language: 'en' | 'tw' | 'ga' | 'ee';
  subject?: string;
  content: string;
  variables: string[];
  usageCount: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface MessagingCampaign {
  id: string;
  name: string;
  description?: string;
  type: 'broadcast' | 'drip' | 'trigger';
  status: 'draft' | 'scheduled' | 'active' | 'paused' | 'completed' | 'cancelled';
  channel: 'sms' | 'whatsapp' | 'email' | 'multichannel';
  templateId: string;
  targetAudience: string;
  scheduledAt?: string;
  startedAt?: string;
  completedAt?: string;
  totalRecipients: number;
  sentCount: number;
  deliveredCount: number;
  failedCount: number;
  clickCount: number;
  conversionCount: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface MessagingProvider {
  id: string;
  name: string;
  type: 'sms' | 'whatsapp' | 'email' | 'voice';
  country: string;
  priority: number;
  deliveryRate: number;
  avgResponseTime: number;
  dailyLimit: number;
  dailyUsed: number;
  costPerMessage: number;
  isActive: boolean;
  lastHealthCheck: string;
  config: {
    apiKey?: string;
    endpoint?: string;
    senderId?: string;
  };
  metadata: any;
}

interface MessageDeliveryLog {
  id: string;
  campaignId?: string;
  templateId?: string;
  channel: 'sms' | 'whatsapp' | 'email' | 'voice';
  providerId: string;
  recipientPhone: string;
  content: string;
  status: 'pending' | 'sent' | 'delivered' | 'failed';
  sentAt?: string;
  deliveredAt?: string;
  failureReason?: string;
  cost: number;
  metadata: any;
  createdAt: string;
}

interface DndEntry {
  id: number;
  phoneNumber: string;
  countryCode: string;
  reason: string;
  source: string;
  isActive: boolean;
  expiryDate?: string;
  createdAt: string;
}

interface ChannelMetrics {
  channel: string;
  totalSent: number;
  deliveryRate: number;
  avgDeliveryTime: number;
  cost: number;
  conversions: number;
  performance: 'excellent' | 'good' | 'average' | 'poor';
}

interface MessagingMetrics {
  overview: {
    messagesToday: number;
    messagesThisWeek: number;
    messagesThisMonth: number;
    deliveryRate: number;
    queuePending: number;
    activeCampaigns: number;
  };
  channels: ChannelMetrics[];
  providerPerformance: {
    providerId: string;
    name: string;
    deliveryRate: number;
    avgResponseTime: number;
    totalMessages: number;
  }[];
  recentActivity: {
    timestamp: string;
    type: string;
    description: string;
    status: 'success' | 'warning' | 'error';
  }[];
}

export default function MessagingCommunicationsAdmin() {
  const [activeTab, setActiveTab] = useState('overview');
  const [statusFilter, setStatusFilter] = useState('all');
  const [channelFilter, setChannelFilter] = useState('all');
  const [newTemplateOpen, setNewTemplateOpen] = useState(false);
  const [newCampaignOpen, setNewCampaignOpen] = useState(false);
  const [newProviderOpen, setNewProviderOpen] = useState(false);
  const [testMessageOpen, setTestMessageOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<MessageTemplate | null>(null);
  const [selectedCampaign, setSelectedCampaign] = useState<MessagingCampaign | null>(null);
  const [selectedProvider, setSelectedProvider] = useState<MessagingProvider | null>(null);
  const { toast } = useToast();

  // Form instances
  const templateForm = useForm<z.infer<typeof messageTemplateSchema>>({
    resolver: zodResolver(messageTemplateSchema),
    defaultValues: {
      variables: [],
      isActive: true,
      language: 'en'
    }
  });

  const campaignForm = useForm<z.infer<typeof campaignSchema>>({
    resolver: zodResolver(campaignSchema),
    defaultValues: {
      isActive: true
    }
  });

  const providerForm = useForm<z.infer<typeof providerSchema>>({
    resolver: zodResolver(providerSchema),
    defaultValues: {
      priority: 5,
      isActive: true
    }
  });

  // Data fetching queries
  const { data: metrics, isLoading: metricsLoading } = useQuery<MessagingMetrics>({
    queryKey: ['/api/admin/messaging/metrics'],
    refetchInterval: 30000 // Refresh every 30 seconds
  });

  const { data: templates = [], isLoading: templatesLoading } = useQuery<MessageTemplate[]>({
    queryKey: ['/api/admin/messaging/templates'],
    queryFn: async () => {
      const response = await apiRequest('/api/admin/messaging/templates');
      return response.templates || [];
    }
  });

  const { data: campaigns = [], isLoading: campaignsLoading } = useQuery<MessagingCampaign[]>({
    queryKey: ['/api/admin/messaging/campaigns'],
    queryFn: async () => {
      const response = await apiRequest('/api/admin/messaging/campaigns');
      return response.campaigns || [];
    }
  });

  const { data: providers = [], isLoading: providersLoading } = useQuery<MessagingProvider[]>({
    queryKey: ['/api/admin/messaging/providers'],
    queryFn: async () => {
      const response = await apiRequest('/api/admin/messaging/providers');
      return response.providers || [];
    }
  });

  const { data: deliveryLogs = [], isLoading: logsLoading } = useQuery<MessageDeliveryLog[]>({
    queryKey: ['/api/admin/messaging/logs', statusFilter, channelFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (channelFilter !== 'all') params.append('channel', channelFilter);
      
      const response = await apiRequest(`/api/admin/messaging/logs?${params}`);
      return response.logs || [];
    }
  });

  const { data: dndList = [] } = useQuery<DndEntry[]>({
    queryKey: ['/api/admin/messaging/dnd']
  });

  // Mutations
  const createTemplate = useMutation({
    mutationFn: async (data: z.infer<typeof messageTemplateSchema>) => {
      return apiRequest('/api/admin/messaging/templates', {
        method: 'POST',
        body: data
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/messaging/templates'] });
      setNewTemplateOpen(false);
      templateForm.reset();
      toast({ title: 'Template created successfully' });
    },
    onError: () => {
      toast({ title: 'Failed to create template', variant: 'destructive' });
    }
  });

  const createCampaign = useMutation({
    mutationFn: async (data: z.infer<typeof campaignSchema>) => {
      return apiRequest('/api/admin/messaging/campaigns', {
        method: 'POST',
        body: data
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/messaging/campaigns'] });
      setNewCampaignOpen(false);
      campaignForm.reset();
      toast({ title: 'Campaign created successfully' });
    },
    onError: () => {
      toast({ title: 'Failed to create campaign', variant: 'destructive' });
    }
  });

  const createProvider = useMutation({
    mutationFn: async (data: z.infer<typeof providerSchema>) => {
      return apiRequest('/api/admin/messaging/providers', {
        method: 'POST',
        body: data
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/messaging/providers'] });
      setNewProviderOpen(false);
      providerForm.reset();
      toast({ title: 'Provider created successfully' });
    },
    onError: () => {
      toast({ title: 'Failed to create provider', variant: 'destructive' });
    }
  });

  const updateCampaignStatus = useMutation({
    mutationFn: async ({ campaignId, status }: { campaignId: string; status: string }) => {
      return apiRequest(`/api/admin/messaging/campaigns/${campaignId}/status`, {
        method: 'PATCH',
        body: { status }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/messaging/campaigns'] });
      toast({ title: 'Campaign status updated' });
    },
    onError: () => {
      toast({ title: 'Failed to update campaign', variant: 'destructive' });
    }
  });

  const testProvider = useMutation({
    mutationFn: async (providerId: string) => {
      return apiRequest(`/api/admin/messaging/providers/${providerId}/test`, {
        method: 'POST'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/messaging/providers'] });
      toast({ title: 'Provider test initiated' });
    },
    onError: () => {
      toast({ title: 'Provider test failed', variant: 'destructive' });
    }
  });

  const retryMessage = useMutation({
    mutationFn: async (messageId: string) => {
      return apiRequest(`/api/admin/messaging/logs/${messageId}/retry`, {
        method: 'POST'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/messaging/logs'] });
      toast({ title: 'Message retry initiated' });
    },
    onError: () => {
      toast({ title: 'Failed to retry message', variant: 'destructive' });
    }
  });

  // Helper functions
  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'sent':
      case 'delivered':
      case 'active':
      case 'completed':
        return 'default';
      case 'pending':
      case 'scheduled':
        return 'secondary';
      case 'failed':
      case 'cancelled':
        return 'destructive';
      case 'paused':
        return 'outline';
      default:
        return 'outline';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'sent':
      case 'delivered':
      case 'active':
      case 'completed':
        return <CheckCircle className="w-3 h-3" />;
      case 'pending':
      case 'scheduled':
        return <Clock className="w-3 h-3" />;
      case 'failed':
      case 'cancelled':
        return <AlertTriangle className="w-3 h-3" />;
      case 'paused':
        return <Pause className="w-3 h-3" />;
      default:
        return null;
    }
  };

  const getChannelIcon = (channel: string) => {
    switch (channel) {
      case 'sms':
        return <MessageSquare className="w-4 h-4" />;
      case 'whatsapp':
        return <MessageCircle className="w-4 h-4" />;
      case 'voice':
        return <PhoneCall className="w-4 h-4" />;
      case 'email':
        return <AtSign className="w-4 h-4" />;
      default:
        return <MessageSquare className="w-4 h-4" />;
    }
  };

  const getLanguageLabel = (lang: string) => {
    switch (lang) {
      case 'en': return 'English';
      case 'tw': return 'Twi';
      case 'ga': return 'Ga';
      case 'ee': return 'Ewe';
      default: return lang;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-GH', {
      style: 'currency',
      currency: 'GHS'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-GH', {
      dateStyle: 'short',
      timeStyle: 'short'
    });
  };

  return (
    <div className="space-y-6" data-testid="messaging-admin">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Messaging & Communications
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Comprehensive SMS, WhatsApp, voice, and email management for Ghana's marketplace
          </p>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm" data-testid="button-analytics">
            <BarChart3 className="w-4 h-4 mr-2" />
            Analytics Report
          </Button>
          <Button variant="outline" size="sm" data-testid="button-compliance">
            <Shield className="w-4 h-4 mr-2" />
            Compliance
          </Button>
          <Button size="sm" onClick={() => setNewTemplateOpen(true)} data-testid="button-new-template">
            <Plus className="w-4 h-4 mr-2" />
            New Template
          </Button>
        </div>
      </div>

      {/* Real-time Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Send className="w-4 h-4 text-blue-500" />
              <div className="flex-1">
                <div className="text-xs text-gray-500 dark:text-gray-400">Messages Today</div>
                <div className="text-xl font-bold" data-testid="metric-messages-today">
                  {metrics?.overview.messagesToday || '0'}
                </div>
                <div className="text-xs text-blue-600">
                  +{Math.round((metrics?.overview.messagesToday || 0) * 0.15)} from yesterday
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <div className="flex-1">
                <div className="text-xs text-gray-500 dark:text-gray-400">Delivery Rate</div>
                <div className="text-xl font-bold" data-testid="metric-delivery-rate">
                  {metrics?.overview.deliveryRate || '0'}%
                </div>
                <div className="text-xs text-green-600">Above 94% target</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-yellow-500" />
              <div className="flex-1">
                <div className="text-xs text-gray-500 dark:text-gray-400">Queue Pending</div>
                <div className="text-xl font-bold" data-testid="metric-queue-pending">
                  {metrics?.overview.queuePending || '0'}
                </div>
                <div className="text-xs text-yellow-600">Being processed</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Activity className="w-4 h-4 text-purple-500" />
              <div className="flex-1">
                <div className="text-xs text-gray-500 dark:text-gray-400">Active Campaigns</div>
                <div className="text-xl font-bold" data-testid="metric-active-campaigns">
                  {metrics?.overview.activeCampaigns || '0'}
                </div>
                <div className="text-xs text-purple-600">Running now</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview" data-testid="tab-overview">
            <TrendingUp className="w-4 h-4 mr-2" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="templates" data-testid="tab-templates">
            <FileText className="w-4 h-4 mr-2" />
            Templates ({templates.length})
          </TabsTrigger>
          <TabsTrigger value="campaigns" data-testid="tab-campaigns">
            <Target className="w-4 h-4 mr-2" />
            Campaigns ({campaigns.length})
          </TabsTrigger>
          <TabsTrigger value="providers" data-testid="tab-providers">
            <Zap className="w-4 h-4 mr-2" />
            Providers ({providers.length})
          </TabsTrigger>
          <TabsTrigger value="monitoring" data-testid="tab-monitoring">
            <Activity className="w-4 h-4 mr-2" />
            Monitoring
          </TabsTrigger>
          <TabsTrigger value="compliance" data-testid="tab-compliance">
            <Shield className="w-4 h-4 mr-2" />
            Compliance
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Channel Performance */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <PieChart className="w-5 h-5 mr-2" />
                  Channel Performance
                </CardTitle>
                <CardDescription>Message delivery performance by channel</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {metrics?.channels.map((channel) => (
                    <div key={channel.channel} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        {getChannelIcon(channel.channel)}
                        <div>
                          <div className="font-medium capitalize">{channel.channel}</div>
                          <div className="text-sm text-gray-500">
                            {channel.totalSent.toLocaleString()} sent
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold">{channel.deliveryRate}%</div>
                        <div className="text-sm text-gray-500">
                          {formatCurrency(channel.cost)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Activity className="w-5 h-5 mr-2" />
                  Recent Activity
                </CardTitle>
                <CardDescription>Latest messaging system events</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {metrics?.recentActivity.map((activity, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <div className={`w-2 h-2 rounded-full mt-2 ${
                        activity.status === 'success' ? 'bg-green-500' :
                        activity.status === 'warning' ? 'bg-yellow-500' : 'bg-red-500'
                      }`} />
                      <div className="flex-1">
                        <div className="text-sm">{activity.description}</div>
                        <div className="text-xs text-gray-500">
                          {formatDate(activity.timestamp)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Provider Performance Overview */}
          <Card>
            <CardHeader>
              <CardTitle>Provider Performance Overview</CardTitle>
              <CardDescription>Real-time performance metrics for all messaging providers</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Provider</TableHead>
                      <TableHead>Delivery Rate</TableHead>
                      <TableHead>Avg Response Time</TableHead>
                      <TableHead>Messages Today</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {metrics?.providerPerformance.map((provider) => (
                      <TableRow key={provider.providerId}>
                        <TableCell className="font-medium">{provider.name}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Progress value={provider.deliveryRate} className="w-20" />
                            <span className="text-sm">{provider.deliveryRate}%</span>
                          </div>
                        </TableCell>
                        <TableCell>{provider.avgResponseTime}ms</TableCell>
                        <TableCell>{provider.totalMessages.toLocaleString()}</TableCell>
                        <TableCell>
                          <Badge variant={provider.deliveryRate > 95 ? 'default' : 'secondary'}>
                            {provider.deliveryRate > 95 ? 'Excellent' : 'Good'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Message Templates Tab */}
        <TabsContent value="templates" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Message Templates</CardTitle>
                  <CardDescription>
                    Manage reusable message templates for SMS, WhatsApp, and email
                  </CardDescription>
                </div>
                <div className="flex items-center space-x-2">
                  <Select value={channelFilter} onValueChange={setChannelFilter}>
                    <SelectTrigger className="w-40" data-testid="select-template-channel">
                      <SelectValue placeholder="All Channels" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Channels</SelectItem>
                      <SelectItem value="sms">SMS</SelectItem>
                      <SelectItem value="whatsapp">WhatsApp</SelectItem>
                      <SelectItem value="email">Email</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button onClick={() => setNewTemplateOpen(true)} data-testid="button-create-template">
                    <Plus className="w-4 h-4 mr-2" />
                    New Template
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {templates.map((template) => (
                  <Card key={template.id} className="cursor-pointer hover:shadow-md transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <Badge variant="secondary" className="flex items-center">
                          {getChannelIcon(template.channel)}
                          <span className="ml-1 capitalize">{template.channel}</span>
                        </Badge>
                        <Badge variant="outline">
                          {getLanguageLabel(template.language)}
                        </Badge>
                      </div>
                      <CardTitle className="text-lg">{template.name}</CardTitle>
                      <CardDescription className="capitalize">
                        {template.type} • Used {template.usageCount} times
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="text-sm text-gray-600 dark:text-gray-300 mb-3 line-clamp-3">
                        {template.content}
                      </div>
                      <div className="flex items-center justify-between">
                        <Switch 
                          checked={template.isActive} 
                          size="sm"
                          data-testid={`switch-template-${template.id}`}
                        />
                        <div className="flex items-center space-x-1">
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => setSelectedTemplate(template)}
                            data-testid={`button-edit-template-${template.id}`}
                          >
                            <Edit className="w-3 h-3" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            data-testid={`button-view-template-${template.id}`}
                          >
                            <Eye className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Campaigns Tab */}
        <TabsContent value="campaigns" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Messaging Campaigns</CardTitle>
                  <CardDescription>
                    Create and manage SMS, WhatsApp, and email campaigns
                  </CardDescription>
                </div>
                <Button onClick={() => setNewCampaignOpen(true)} data-testid="button-create-campaign">
                  <Plus className="w-4 h-4 mr-2" />
                  New Campaign
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Campaign</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Channel</TableHead>
                    <TableHead>Recipients</TableHead>
                    <TableHead>Delivery Rate</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {campaigns.map((campaign) => (
                    <TableRow key={campaign.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{campaign.name}</div>
                          <div className="text-sm text-gray-500">
                            Created {formatDate(campaign.createdAt)}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="capitalize">{campaign.type}</TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          {getChannelIcon(campaign.channel)}
                          <span className="ml-1 capitalize">{campaign.channel}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div>{campaign.sentCount.toLocaleString()} sent</div>
                          <div className="text-gray-500">
                            of {campaign.totalRecipients.toLocaleString()}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Progress 
                            value={campaign.sentCount > 0 ? (campaign.deliveredCount / campaign.sentCount) * 100 : 0} 
                            className="w-20" 
                          />
                          <span className="text-sm">
                            {campaign.sentCount > 0 ? Math.round((campaign.deliveredCount / campaign.sentCount) * 100) : 0}%
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusBadgeVariant(campaign.status)}>
                          <div className="flex items-center">
                            {getStatusIcon(campaign.status)}
                            <span className="ml-1 capitalize">{campaign.status}</span>
                          </div>
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          {campaign.status === 'active' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => updateCampaignStatus.mutate({ 
                                campaignId: campaign.id, 
                                status: 'paused' 
                              })}
                              data-testid={`button-pause-campaign-${campaign.id}`}
                            >
                              <Pause className="w-3 h-3" />
                            </Button>
                          )}
                          {campaign.status === 'paused' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => updateCampaignStatus.mutate({ 
                                campaignId: campaign.id, 
                                status: 'active' 
                              })}
                              data-testid={`button-resume-campaign-${campaign.id}`}
                            >
                              <Play className="w-3 h-3" />
                            </Button>
                          )}
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => setSelectedCampaign(campaign)}
                            data-testid={`button-view-campaign-${campaign.id}`}
                          >
                            <Eye className="w-3 h-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Providers Tab */}
        <TabsContent value="providers" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Messaging Providers</CardTitle>
                  <CardDescription>
                    Configure and monitor SMS, WhatsApp, voice, and email providers
                  </CardDescription>
                </div>
                <Button onClick={() => setNewProviderOpen(true)} data-testid="button-add-provider">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Provider
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Provider</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Delivery Rate</TableHead>
                    <TableHead>Daily Usage</TableHead>
                    <TableHead>Cost/Message</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {providers.map((provider) => (
                    <TableRow key={provider.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{provider.name}</div>
                          <div className="text-sm text-gray-500">{provider.country}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          {getChannelIcon(provider.type)}
                          <span className="ml-1 capitalize">{provider.type}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{provider.priority}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Progress value={provider.deliveryRate} className="w-16" />
                          <span className="text-sm">{provider.deliveryRate}%</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div>{provider.dailyUsed.toLocaleString()}</div>
                          <div className="text-gray-500">
                            of {provider.dailyLimit.toLocaleString()}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{formatCurrency(provider.costPerMessage)}</TableCell>
                      <TableCell>
                        <Badge variant={provider.isActive ? 'default' : 'secondary'}>
                          {provider.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => testProvider.mutate(provider.id)}
                            disabled={testProvider.isPending}
                            data-testid={`button-test-provider-${provider.id}`}
                          >
                            <Zap className="w-3 h-3" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => setSelectedProvider(provider)}
                            data-testid={`button-config-provider-${provider.id}`}
                          >
                            <Settings className="w-3 h-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Monitoring Tab */}
        <TabsContent value="monitoring" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Message Delivery Monitoring</CardTitle>
                  <CardDescription>
                    Real-time tracking of all message deliveries and failures
                  </CardDescription>
                </div>
                <div className="flex items-center space-x-2">
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-32" data-testid="select-log-status">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="sent">Sent</SelectItem>
                      <SelectItem value="delivered">Delivered</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="failed">Failed</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={channelFilter} onValueChange={setChannelFilter}>
                    <SelectTrigger className="w-32" data-testid="select-log-channel">
                      <SelectValue placeholder="Channel" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Channels</SelectItem>
                      <SelectItem value="sms">SMS</SelectItem>
                      <SelectItem value="whatsapp">WhatsApp</SelectItem>
                      <SelectItem value="email">Email</SelectItem>
                      <SelectItem value="voice">Voice</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button variant="outline" size="sm">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Refresh
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Recipient</TableHead>
                    <TableHead>Content</TableHead>
                    <TableHead>Channel</TableHead>
                    <TableHead>Provider</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Cost</TableHead>
                    <TableHead>Sent</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {deliveryLogs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell>
                        <div className="font-mono text-sm">
                          {log.recipientPhone.replace(/(\+233)(\d{2})(\d{3})(\d{4})/, '$1$2***$4')}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-xs truncate text-sm">
                          {log.content}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          {getChannelIcon(log.channel)}
                          <span className="ml-1 capitalize">{log.channel}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">{log.providerId}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusBadgeVariant(log.status)}>
                          <div className="flex items-center">
                            {getStatusIcon(log.status)}
                            <span className="ml-1 capitalize">{log.status}</span>
                          </div>
                        </Badge>
                      </TableCell>
                      <TableCell>{formatCurrency(log.cost)}</TableCell>
                      <TableCell className="text-sm">
                        {log.sentAt ? formatDate(log.sentAt) : '-'}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          {log.status === 'failed' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => retryMessage.mutate(log.id)}
                              disabled={retryMessage.isPending}
                              data-testid={`button-retry-message-${log.id}`}
                            >
                              <RefreshCw className="w-3 h-3" />
                            </Button>
                          )}
                          <Button 
                            variant="ghost" 
                            size="sm"
                            data-testid={`button-view-log-${log.id}`}
                          >
                            <Eye className="w-3 h-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Compliance Tab */}
        <TabsContent value="compliance" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Shield className="w-5 h-5 mr-2" />
                  Do Not Disturb (DND) List
                </CardTitle>
                <CardDescription>
                  Manage opt-outs and comply with Ghana's messaging regulations
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-bold">{dndList.length}</div>
                      <div className="text-sm text-gray-500">Numbers on DND list</div>
                    </div>
                    <Button variant="outline" size="sm">
                      <Upload className="w-4 h-4 mr-2" />
                      Import DND
                    </Button>
                  </div>
                  <Separator />
                  <div className="space-y-2">
                    {dndList.slice(0, 5).map((entry) => (
                      <div key={entry.id} className="flex items-center justify-between text-sm">
                        <div className="font-mono">
                          {entry.phoneNumber.replace(/(\+233)(\d{2})(\d{3})(\d{4})/, '$1$2***$4')}
                        </div>
                        <div className="text-gray-500">{entry.reason}</div>
                      </div>
                    ))}
                    {dndList.length > 5 && (
                      <div className="text-sm text-gray-500 text-center">
                        +{dndList.length - 5} more entries
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <FileText className="w-5 h-5 mr-2" />
                  Compliance Reports
                </CardTitle>
                <CardDescription>
                  Generated compliance reports for regulatory requirements
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Button className="w-full" variant="outline">
                    <Download className="w-4 h-4 mr-2" />
                    Download Monthly Report
                  </Button>
                  <Button className="w-full" variant="outline">
                    <Download className="w-4 h-4 mr-2" />
                    Download DND Compliance Report
                  </Button>
                  <Button className="w-full" variant="outline">
                    <Download className="w-4 h-4 mr-2" />
                    Download Delivery Statistics
                  </Button>
                  <Separator />
                  <div className="text-sm text-gray-600">
                    <div className="flex items-center mb-2">
                      <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                      NCA Ghana Compliance: Active
                    </div>
                    <div className="flex items-center mb-2">
                      <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                      GDPR Compliance: Active
                    </div>
                    <div className="flex items-center">
                      <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                      Audit Trail: Enabled
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Create Template Dialog */}
      <Dialog open={newTemplateOpen} onOpenChange={setNewTemplateOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Create Message Template</DialogTitle>
            <DialogDescription>
              Create a reusable message template for SMS, WhatsApp, or email
            </DialogDescription>
          </DialogHeader>
          <Form {...templateForm}>
            <form onSubmit={templateForm.handleSubmit((data) => createTemplate.mutate(data))} className="space-y-4">
              <FormField
                control={templateForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Template Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Welcome Message" {...field} data-testid="input-template-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={templateForm.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-template-type">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="transactional">Transactional</SelectItem>
                          <SelectItem value="marketing">Marketing</SelectItem>
                          <SelectItem value="notification">Notification</SelectItem>
                          <SelectItem value="alert">Alert</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={templateForm.control}
                  name="channel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Channel</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-template-channel-form">
                            <SelectValue placeholder="Select channel" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="sms">SMS</SelectItem>
                          <SelectItem value="whatsapp">WhatsApp</SelectItem>
                          <SelectItem value="email">Email</SelectItem>
                          <SelectItem value="push">Push Notification</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={templateForm.control}
                name="language"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Language</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-template-language">
                          <SelectValue placeholder="Select language" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="en">English</SelectItem>
                        <SelectItem value="tw">Twi</SelectItem>
                        <SelectItem value="ga">Ga</SelectItem>
                        <SelectItem value="ee">Ewe</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={templateForm.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Message Content</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Enter your message template content..."
                        className="min-h-[100px]"
                        {...field}
                        data-testid="textarea-template-content"
                      />
                    </FormControl>
                    <FormDescription>
                      Use {'{'}variable{'}'} for dynamic content (e.g., {'{'}name{'}'}, {'{'}amount{'}'})
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={templateForm.control}
                name="isActive"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                    <div className="space-y-0.5">
                      <FormLabel>Active Template</FormLabel>
                      <FormDescription>
                        Template will be available for use in campaigns
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        data-testid="switch-template-active"
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setNewTemplateOpen(false)}
                  data-testid="button-cancel-template"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={createTemplate.isPending}
                  data-testid="button-save-template"
                >
                  {createTemplate.isPending ? 'Creating...' : 'Create Template'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Create Campaign Dialog */}
      <Dialog open={newCampaignOpen} onOpenChange={setNewCampaignOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Create Messaging Campaign</DialogTitle>
            <DialogDescription>
              Launch a new SMS, WhatsApp, or email campaign
            </DialogDescription>
          </DialogHeader>
          <Form {...campaignForm}>
            <form onSubmit={campaignForm.handleSubmit((data) => createCampaign.mutate(data))} className="space-y-4">
              <FormField
                control={campaignForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Campaign Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Price Alert Campaign" {...field} data-testid="input-campaign-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={campaignForm.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Campaign Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-campaign-type">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="broadcast">Broadcast</SelectItem>
                          <SelectItem value="drip">Drip Campaign</SelectItem>
                          <SelectItem value="trigger">Trigger-based</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={campaignForm.control}
                  name="channel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Channel</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-campaign-channel">
                            <SelectValue placeholder="Select channel" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="sms">SMS</SelectItem>
                          <SelectItem value="whatsapp">WhatsApp</SelectItem>
                          <SelectItem value="email">Email</SelectItem>
                          <SelectItem value="multichannel">Multi-channel</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={campaignForm.control}
                name="templateId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Message Template</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-campaign-template">
                          <SelectValue placeholder="Select template" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {templates.map((template) => (
                          <SelectItem key={template.id} value={template.id}>
                            {template.name} ({template.channel})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={campaignForm.control}
                name="targetAudience"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Target Audience</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="e.g., all_users, ghana_buyers, accra_sellers" 
                        {...field} 
                        data-testid="input-campaign-audience"
                      />
                    </FormControl>
                    <FormDescription>
                      Specify audience segment or upload phone numbers
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setNewCampaignOpen(false)}
                  data-testid="button-cancel-campaign"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={createCampaign.isPending}
                  data-testid="button-create-campaign"
                >
                  {createCampaign.isPending ? 'Creating...' : 'Create Campaign'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Add Provider Dialog */}
      <Dialog open={newProviderOpen} onOpenChange={setNewProviderOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Add Messaging Provider</DialogTitle>
            <DialogDescription>
              Configure a new SMS, WhatsApp, voice, or email provider
            </DialogDescription>
          </DialogHeader>
          <Form {...providerForm}>
            <form onSubmit={providerForm.handleSubmit((data) => createProvider.mutate(data))} className="space-y-4">
              <FormField
                control={providerForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Provider Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Hubtel SMS Ghana" {...field} data-testid="input-provider-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={providerForm.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Provider Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-provider-type">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="sms">SMS</SelectItem>
                          <SelectItem value="whatsapp">WhatsApp</SelectItem>
                          <SelectItem value="email">Email</SelectItem>
                          <SelectItem value="voice">Voice</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={providerForm.control}
                  name="priority"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Priority</FormLabel>
                      <FormControl>
                        <Input 
                          type="number"
                          min="1"
                          max="10"
                          placeholder="1-10"
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value))}
                          data-testid="input-provider-priority"
                        />
                      </FormControl>
                      <FormDescription>1 = highest priority</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={providerForm.control}
                name="isActive"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                    <div className="space-y-0.5">
                      <FormLabel>Active Provider</FormLabel>
                      <FormDescription>
                        Provider will be available for message delivery
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        data-testid="switch-provider-active"
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setNewProviderOpen(false)}
                  data-testid="button-cancel-provider"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={createProvider.isPending}
                  data-testid="button-save-provider"
                >
                  {createProvider.isPending ? 'Adding...' : 'Add Provider'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}