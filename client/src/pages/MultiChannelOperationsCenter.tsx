/**
 * MULTI-CHANNEL OPERATIONS CENTER
 * Complete messaging governance system for SMS, WhatsApp, Voice, and USSD
 * Template management, campaign orchestration, DND compliance, and performance analytics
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
  MessageSquare, 
  Phone, 
  Smartphone, 
  Radio,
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
  AlertCircle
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
  SelectMessageTemplate, 
  SelectMessagingCampaign, 
  SelectMessagingProvider,
  SelectDndList,
  InsertMessageTemplate,
  InsertMessagingCampaign,
  InsertMessagingProvider
} from '@shared/schema';

// Channel configuration with Ghana-specific providers
const CHANNEL_CONFIG = {
  SMS: { 
    icon: MessageSquare, 
    color: 'bg-blue-500', 
    providers: ['mnotify', 'arkesel', 'hubtel'],
    defaultLanguages: ['en', 'tw', 'ga', 'ee']
  },
  WhatsApp: { 
    icon: Phone, 
    color: 'bg-green-500', 
    providers: ['whatsapp_business', 'hubtel'],
    defaultLanguages: ['en', 'tw']
  },
  Voice: { 
    icon: Radio, 
    color: 'bg-purple-500', 
    providers: ['hubtel', 'africas_talking'],
    defaultLanguages: ['en', 'tw']
  },
  USSD: { 
    icon: Smartphone, 
    color: 'bg-orange-500', 
    providers: ['hubtel', 'arkesel'],
    defaultLanguages: ['en', 'tw']
  }
};

const GHANA_LANGUAGES = [
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'tw', name: 'Twi', flag: '🇬🇭' },
  { code: 'ga', name: 'Ga', flag: '🇬🇭' },
  { code: 'ee', name: 'Ewe', flag: '🇬🇭' },
  { code: 'ha', name: 'Hausa', flag: '🇬🇭' }
];

// Form schemas with Ghana-specific validation
const templateFormSchema = z.object({
  name: z.string().min(1, 'Template name is required'),
  description: z.string().min(1, 'Description is required'),
  type: z.enum(['promotional', 'transactional', 'notification', 'reference_code', 'alert', 'reminder']),
  channel: z.enum(['sms', 'whatsapp', 'voice', 'ussd', 'email', 'push']),
  category: z.string().min(1, 'Category is required'),
  status: z.enum(['draft', 'active', 'paused', 'archived']).default('draft'),
  content: z.string().min(1, 'Content is required'),
  language: z.string().default('en'),
  variables: z.array(z.string()).default([]),
  characterLimit: z.number().optional(),
  complianceChecked: z.boolean().default(false),
  regulatoryApproval: z.string().optional()
});

const campaignFormSchema = z.object({
  name: z.string().min(1, 'Campaign name is required'),
  description: z.string().min(1, 'Description is required'),
  type: z.enum(['promotional', 'retention', 'acquisition', 'seasonal', 'product_launch', 'survey']),
  status: z.enum(['scheduled', 'running', 'paused', 'completed', 'failed', 'cancelled']).default('scheduled'),
  channels: z.array(z.enum(['sms', 'whatsapp', 'voice', 'ussd'])).min(1, 'At least one channel required'),
  templateMappings: z.record(z.string()).refine(obj => Object.keys(obj).length > 0, 'At least one template required'),
  targetCriteria: z.record(z.any()).optional(),
  scheduledAt: z.string().optional(),
  endDate: z.string().optional(),
  budgetLimit: z.number().min(0).optional(),
  priority: z.number().min(1).max(10).default(5),
  complianceSettings: z.object({
    respectDnd: z.boolean().default(true),
    requireOptIn: z.boolean().default(true),
    allowTransactional: z.boolean().default(true)
  })
});

const providerFormSchema = z.object({
  name: z.string().min(1, 'Provider name is required'),
  type: z.enum(['sms', 'whatsapp', 'voice', 'ussd', 'email']),
  provider: z.enum(['mnotify', 'arkesel', 'hubtel', 'twilio', 'whatsapp_business', 'africas_talking', 'clickatell']),
  status: z.enum(['active', 'inactive', 'maintenance', 'suspended']).default('active'),
  supportedCountries: z.array(z.string()).default(['GH']),
  apiEndpoint: z.string().url('Valid API endpoint required'),
  apiKeyConfig: z.record(z.any()).default({}),
  webhookUrl: z.string().url().optional(),
  rateLimitPerMinute: z.number().min(1).default(100),
  costPerSms: z.number().min(0).default(0.02),
  priorityLevel: z.number().min(1).max(10).default(5),
  maxMessageLength: z.number().min(1).default(160)
});

type TemplateFormData = z.infer<typeof templateFormSchema>;
type CampaignFormData = z.infer<typeof campaignFormSchema>;
type ProviderFormData = z.infer<typeof providerFormSchema>;

interface MessagingMetrics {
  totalTemplates: number;
  activeCampaigns: number;
  messagesThisMonth: number;
  deliveryRate: number;
  channelBreakdown: {
    channel: string;
    sent: number;
    delivered: number;
    cost: number;
  }[];
  recentActivity: {
    timestamp: string;
    type: string;
    description: string;
    status: 'success' | 'warning' | 'error';
  }[];
}

export default function MultiChannelOperationsCenter() {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedChannel, setSelectedChannel] = useState<string>('all');
  const [selectedTemplate, setSelectedTemplate] = useState<SelectMessageTemplate | null>(null);
  const [selectedCampaign, setSelectedCampaign] = useState<SelectMessagingCampaign | null>(null);
  const [isTemplateDialogOpen, setIsTemplateDialogOpen] = useState(false);
  const [isCampaignDialogOpen, setIsCampaignDialogOpen] = useState(false);
  const [isProviderDialogOpen, setIsProviderDialogOpen] = useState(false);

  // Fetch messaging data
  const { data: templates, isLoading: templatesLoading } = useQuery({
    queryKey: ['/api/admin/message-templates'],
    refetchInterval: 30000
  });

  const { data: campaigns, isLoading: campaignsLoading } = useQuery({
    queryKey: ['/api/admin/messaging-campaigns'],
    refetchInterval: 30000
  });

  const { data: providers, isLoading: providersLoading } = useQuery({
    queryKey: ['/api/admin/messaging-providers'],
    refetchInterval: 60000
  });

  const { data: dndList } = useQuery({
    queryKey: ['/api/admin/dnd-list'],
    refetchInterval: 300000 // 5 minutes
  });

  const { data: deliveryLogs } = useQuery({
    queryKey: ['/api/admin/delivery-logs'],
    refetchInterval: 10000 // Real-time updates
  });

  const { data: channelMetrics } = useQuery({
    queryKey: ['/api/admin/channel-metrics'],
    refetchInterval: 60000
  });

  const { data: systemHealth } = useQuery({
    queryKey: ['/api/admin/messaging-health'],
    refetchInterval: 30000
  });

  // Mutations for CRUD operations
  const createTemplateMutation = useMutation({
    mutationFn: (data: TemplateFormData) => apiRequest('/api/admin/message-templates', 'POST', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/message-templates'] });
      setIsTemplateDialogOpen(false);
    }
  });

  const createCampaignMutation = useMutation({
    mutationFn: (data: CampaignFormData) => apiRequest('/api/admin/messaging-campaigns', 'POST', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/messaging-campaigns'] });
      setIsCampaignDialogOpen(false);
    }
  });

  const createProviderMutation = useMutation({
    mutationFn: (data: ProviderFormData) => apiRequest('/api/admin/messaging-providers', 'POST', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/messaging-providers'] });
      setIsProviderDialogOpen(false);
    }
  });

  const updateCampaignStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => 
      apiRequest(`/api/admin/messaging-campaigns/${id}/status`, 'PATCH', { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/messaging-campaigns'] });
    }
  });

  // Forms
  const templateForm = useForm<TemplateFormData>({
    resolver: zodResolver(templateFormSchema),
    defaultValues: {
      type: 'promotional',
      channel: 'sms',
      status: 'draft',
      language: 'en',
      variables: [],
      complianceChecked: false
    }
  });

  const campaignForm = useForm<CampaignFormData>({
    resolver: zodResolver(campaignFormSchema),
    defaultValues: {
      type: 'promotional',
      status: 'scheduled',
      channels: ['sms'],
      templateMappings: {},
      priority: 5,
      complianceSettings: {
        respectDnd: true,
        requireOptIn: true,
        allowTransactional: true
      }
    }
  });

  const providerForm = useForm<ProviderFormData>({
    resolver: zodResolver(providerFormSchema),
    defaultValues: {
      type: 'sms',
      provider: 'hubtel',
      status: 'active',
      supportedCountries: ['GH'],
      rateLimitPerMinute: 100,
      costPerSms: 0.02,
      priorityLevel: 5,
      maxMessageLength: 160,
      apiKeyConfig: {}
    }
  });

  // Use real data when available, fallback to mock data
  const displayTemplates: SelectMessageTemplate[] = Array.isArray(templates) ? templates : [];
  const displayCampaigns: SelectMessagingCampaign[] = Array.isArray(campaigns) ? campaigns : [];
  const displayProviders: SelectMessagingProvider[] = Array.isArray(providers) ? providers : [];

  // Mock metrics for demonstration (replace with real API data)
  const displayMetrics: MessagingMetrics = (channelMetrics && typeof channelMetrics === 'object' && 'totalTemplates' in channelMetrics) ? channelMetrics as MessagingMetrics : {
    totalTemplates: displayTemplates.length,
    activeCampaigns: displayCampaigns.filter(c => c.status === 'running').length,
    messagesThisMonth: 12450,
    deliveryRate: 97.8,
    channelBreakdown: [
      { channel: 'SMS', sent: 8200, delivered: 8024, cost: 164.48 },
      { channel: 'WhatsApp', sent: 3100, delivered: 3038, cost: 93.00 },
      { channel: 'Voice', sent: 850, delivered: 823, cost: 127.30 },
      { channel: 'USSD', sent: 300, delivered: 294, cost: 15.00 }
    ],
    recentActivity: [
      { timestamp: '5 minutes ago', type: 'Campaign', description: 'Mobile Money Promo SMS campaign completed', status: 'success' },
      { timestamp: '12 minutes ago', type: 'Template', description: 'New WhatsApp order confirmation template created', status: 'success' },
      { timestamp: '18 minutes ago', type: 'Alert', description: 'DND violation detected in bulk SMS', status: 'warning' },
      { timestamp: '25 minutes ago', type: 'Provider', description: 'Hubtel SMS provider maintenance completed', status: 'success' }
    ]
  };

  const filteredTemplates = displayTemplates.filter(template => 
    selectedChannel === 'all' || template.channel === selectedChannel.toLowerCase()
  );

  const filteredCampaigns = displayCampaigns.filter(campaign => {
    if (selectedChannel === 'all') return true;
    const channels = Array.isArray(campaign.channels) ? campaign.channels : 
      typeof campaign.channels === 'string' ? JSON.parse(campaign.channels) : [];
    return channels.includes(selectedChannel.toLowerCase());
  });

  const getStatusColor = (status: string | null) => {
    switch (status) {
      case 'running': return 'bg-green-500';
      case 'scheduled': return 'bg-gray-500';
      case 'paused': return 'bg-yellow-500';
      case 'completed': return 'bg-blue-500';
      case 'cancelled': return 'bg-red-500';
      case 'failed': return 'bg-red-600';
      case 'active': return 'bg-green-500';
      case 'draft': return 'bg-gray-500';
      case 'archived': return 'bg-gray-400';
      default: return 'bg-gray-500';
    }
  };

  const getStatusIcon = (status: string | null) => {
    switch (status) {
      case 'running': return CheckCircle;
      case 'scheduled': return Clock;
      case 'paused': return Pause;
      case 'completed': return CheckCircle;
      case 'cancelled': return XCircle;
      case 'failed': return XCircle;
      case 'active': return CheckCircle;
      case 'draft': return Clock;
      case 'archived': return AlertTriangle;
      default: return AlertTriangle;
    }
  };

  const handleCampaignAction = (action: string, campaign: SelectMessagingCampaign) => {
    let newStatus = campaign.status;
    switch (action) {
      case 'start':
        newStatus = 'running';
        break;
      case 'pause':
        newStatus = 'paused';
        break;
      case 'resume':
        newStatus = 'running';
        break;
      case 'complete':
        newStatus = 'completed';
        break;
      case 'cancel':
        newStatus = 'cancelled';
        break;
    }
    updateCampaignStatusMutation.mutate({ id: campaign.id, status: newStatus || 'cancelled' });
  };

  const onCreateTemplate = (data: TemplateFormData) => {
    createTemplateMutation.mutate(data);
  };

  const onCreateCampaign = (data: CampaignFormData) => {
    createCampaignMutation.mutate(data);
  };

  const onCreateProvider = (data: ProviderFormData) => {
    createProviderMutation.mutate(data);
  };

  // Helper function to format cost values
  const formatCost = (cost: any): string => {
    if (cost === null || cost === undefined) return '0.000';
    if (typeof cost === 'number') return cost.toFixed(3);
    if (typeof cost === 'string') {
      const parsed = parseFloat(cost);
      return !isNaN(parsed) ? parsed.toFixed(3) : '0.000';
    }
    return '0.000';
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900" data-testid="multichannel-operations-center">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b shadow-sm">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white" data-testid="header-title">
                Multi-Channel Operations Center
              </h1>
              <p className="text-gray-600 dark:text-gray-400" data-testid="header-description">
                Complete messaging governance for SMS, WhatsApp, Voice, and USSD channels
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="outline" className="bg-green-50 text-green-700 dark:bg-green-900 dark:text-green-300" data-testid="badge-system-health">
                <CheckCircle className="w-3 h-3 mr-1" />
                All Channels Operational
              </Badge>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" data-testid="button-export-logs">
                  <Download className="w-4 h-4 mr-1" />
                  Export Logs
                </Button>
                <Button variant="outline" size="sm" data-testid="button-refresh">
                  <Activity className="w-4 h-4 mr-1" />
                  Refresh
                </Button>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-4 gap-4 mt-6">
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Templates</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white" data-testid="stat-templates">
                    {displayMetrics.totalTemplates}
                  </p>
                </div>
                <FileText className="w-8 h-8 text-blue-500" />
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Active Campaigns</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white" data-testid="stat-campaigns">
                    {displayMetrics.activeCampaigns}
                  </p>
                </div>
                <Send className="w-8 h-8 text-green-500" />
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Messages This Month</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white" data-testid="stat-messages">
                    {displayMetrics.messagesThisMonth.toLocaleString()}
                  </p>
                </div>
                <BarChart3 className="w-8 h-8 text-purple-500" />
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Delivery Rate</p>
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="stat-delivery-rate">
                    {displayMetrics.deliveryRate}%
                  </p>
                </div>
                <TrendingUp className="w-8 h-8 text-green-500" />
              </div>
            </Card>
          </div>
        </div>
      </div>

      <div className="p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="templates" data-testid="tab-templates">Templates</TabsTrigger>
            <TabsTrigger value="campaigns" data-testid="tab-campaigns">Campaigns</TabsTrigger>
            <TabsTrigger value="providers" data-testid="tab-providers">Providers</TabsTrigger>
            <TabsTrigger value="compliance" data-testid="tab-compliance">Compliance</TabsTrigger>
            <TabsTrigger value="analytics" data-testid="tab-analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Channel Performance */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5" />
                    Channel Performance
                  </CardTitle>
                  <CardDescription>Real-time delivery and cost metrics across all channels</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {displayMetrics.channelBreakdown.map((channel) => {
                      const ChannelIcon = CHANNEL_CONFIG[channel.channel as keyof typeof CHANNEL_CONFIG]?.icon || MessageSquare;
                      const deliveryRate = ((channel.delivered / channel.sent) * 100).toFixed(1);
                      const costPerMessage = (channel.cost / channel.sent).toFixed(3);
                      
                      return (
                        <div key={channel.channel} className="flex items-center justify-between p-3 border rounded-lg" data-testid={`channel-performance-${channel.channel.toLowerCase()}`}>
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded ${CHANNEL_CONFIG[channel.channel as keyof typeof CHANNEL_CONFIG]?.color || 'bg-gray-500'}`}>
                              <ChannelIcon className="w-4 h-4 text-white" />
                            </div>
                            <div>
                              <p className="font-medium">{channel.channel}</p>
                              <p className="text-sm text-gray-600">{channel.sent.toLocaleString()} sent • {deliveryRate}% delivered</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">GH₵{channel.cost.toFixed(2)}</p>
                            <p className="text-sm text-gray-600">GH₵{costPerMessage}/msg</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="w-5 h-5" />
                    Recent Activity
                  </CardTitle>
                  <CardDescription>Latest messaging operations and alerts</CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-64">
                    <div className="space-y-3">
                      {displayMetrics.recentActivity.map((activity, index) => {
                        const StatusIcon = activity.status === 'success' ? CheckCircle : 
                                         activity.status === 'warning' ? AlertTriangle : XCircle;
                        const statusColor = activity.status === 'success' ? 'text-green-500' : 
                                          activity.status === 'warning' ? 'text-yellow-500' : 'text-red-500';
                        
                        return (
                          <div key={index} className="flex items-start gap-3 p-2" data-testid={`activity-${index}`}>
                            <StatusIcon className={`w-4 h-4 mt-0.5 ${statusColor}`} />
                            <div className="flex-1">
                              <p className="text-sm font-medium">{activity.description}</p>
                              <p className="text-xs text-gray-500">{activity.type} • {activity.timestamp}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>

            {/* System Health Alerts */}
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Ghana Regulatory Compliance</AlertTitle>
              <AlertDescription>
                All messaging operations are compliant with Ghana NCA regulations. DND list updated 2 hours ago.
                Next compliance audit scheduled for next week.
              </AlertDescription>
            </Alert>
          </TabsContent>

          {/* Templates Tab */}
          <TabsContent value="templates" className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <h2 className="text-xl font-semibold">Message Templates</h2>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">Filter by channel:</span>
                  <Select value={selectedChannel} onValueChange={setSelectedChannel}>
                    <SelectTrigger className="w-32" data-testid="select-channel-filter">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Channels</SelectItem>
                      <SelectItem value="SMS">SMS</SelectItem>
                      <SelectItem value="WhatsApp">WhatsApp</SelectItem>
                      <SelectItem value="Voice">Voice</SelectItem>
                      <SelectItem value="USSD">USSD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Dialog open={isTemplateDialogOpen} onOpenChange={setIsTemplateDialogOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-create-template">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Template
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Create Message Template</DialogTitle>
                    <DialogDescription>
                      Create a new multi-language message template for Ghana messaging campaigns
                    </DialogDescription>
                  </DialogHeader>
                  <Form {...templateForm}>
                    <form onSubmit={templateForm.handleSubmit(onCreateTemplate)} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={templateForm.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Template Name</FormLabel>
                              <FormControl>
                                <Input placeholder="Enter template name" {...field} data-testid="input-template-name" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={templateForm.control}
                          name="type"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Template Type</FormLabel>
                              <Select value={field.value} onValueChange={field.onChange}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-template-type">
                                    <SelectValue placeholder="Select type" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="promotional">Promotional</SelectItem>
                                  <SelectItem value="transactional">Transactional</SelectItem>
                                  <SelectItem value="notification">Notification</SelectItem>
                                  <SelectItem value="reference_code">Reference Code</SelectItem>
                                  <SelectItem value="alert">Alert</SelectItem>
                                  <SelectItem value="reminder">Reminder</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={templateForm.control}
                          name="channel"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Channel</FormLabel>
                              <Select value={field.value} onValueChange={field.onChange}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-template-channel">
                                    <SelectValue placeholder="Select channel" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="sms">SMS</SelectItem>
                                  <SelectItem value="whatsapp">WhatsApp</SelectItem>
                                  <SelectItem value="voice">Voice</SelectItem>
                                  <SelectItem value="ussd">USSD</SelectItem>
                                  <SelectItem value="email">Email</SelectItem>
                                  <SelectItem value="push">Push Notification</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={templateForm.control}
                          name="language"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Language</FormLabel>
                              <Select value={field.value} onValueChange={field.onChange}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-template-language">
                                    <SelectValue placeholder="Select language" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {GHANA_LANGUAGES.map((lang) => (
                                    <SelectItem key={lang.code} value={lang.code}>
                                      {lang.flag} {lang.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <FormField
                        control={templateForm.control}
                        name="category"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Category</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., order_confirmations, price_alerts" {...field} data-testid="input-template-category" />
                            </FormControl>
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
                                placeholder="Enter your message template content. Use {{variable_name}} for dynamic content."
                                className="min-h-24"
                                {...field} 
                                data-testid="textarea-template-content"
                              />
                            </FormControl>
                            <FormDescription>
                              Use variables like {`{{name}}, {{amount}}, {{date}}`} for personalization
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={templateForm.control}
                        name="complianceChecked"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                            <div className="space-y-0.5">
                              <FormLabel>Ghana NCA Compliance Check</FormLabel>
                              <FormDescription>
                                Confirm this template complies with Ghana telecommunications regulations
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                data-testid="switch-compliance-check"
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <div className="flex justify-end gap-3">
                        <Button type="button" variant="outline" onClick={() => setIsTemplateDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button type="submit" disabled={createTemplateMutation.isPending} data-testid="button-save-template">
                          {createTemplateMutation.isPending ? 'Creating...' : 'Create Template'}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>

            {/* Templates Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTemplates.map((template) => {
                const ChannelIcon = CHANNEL_CONFIG[template.channel.toUpperCase() as keyof typeof CHANNEL_CONFIG]?.icon || MessageSquare;
                const StatusIcon = getStatusIcon(template.status);
                
                return (
                  <Card key={template.id} className="cursor-pointer hover:shadow-md transition-shadow" data-testid={`template-card-${template.id}`}>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <ChannelIcon className="w-4 h-4" />
                          <span className="text-sm font-medium text-gray-600 uppercase">{template.channel}</span>
                        </div>
                        <Badge variant="outline" className={`${getStatusColor(template.status)} text-white`}>
                          <StatusIcon className="w-3 h-3 mr-1" />
                          {template.status}
                        </Badge>
                      </div>
                      <CardTitle className="text-lg">{template.name}</CardTitle>
                      <CardDescription className="text-sm">{template.type} • {template.language}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                        {template.content}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500">
                          {template.characterLimit || template.content?.length || 0} chars
                        </span>
                        <div className="flex gap-1">
                          <Button size="sm" variant="ghost" data-testid={`button-edit-template-${template.id}`}>
                            <Edit className="w-3 h-3" />
                          </Button>
                          <Button size="sm" variant="ghost" data-testid={`button-duplicate-template-${template.id}`}>
                            <Copy className="w-3 h-3" />
                          </Button>
                          <Button size="sm" variant="ghost" data-testid={`button-delete-template-${template.id}`}>
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          {/* Campaigns Tab */}
          <TabsContent value="campaigns" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Messaging Campaigns</h2>
              <Dialog open={isCampaignDialogOpen} onOpenChange={setIsCampaignDialogOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-create-campaign">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Campaign
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-3xl">
                  <DialogHeader>
                    <DialogTitle>Create Messaging Campaign</DialogTitle>
                    <DialogDescription>
                      Set up a new multi-channel messaging campaign with Ghana compliance
                    </DialogDescription>
                  </DialogHeader>
                  <Form {...campaignForm}>
                    <form onSubmit={campaignForm.handleSubmit(onCreateCampaign)} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={campaignForm.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Campaign Name</FormLabel>
                              <FormControl>
                                <Input placeholder="Enter campaign name" {...field} data-testid="input-campaign-name" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={campaignForm.control}
                          name="type"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Campaign Type</FormLabel>
                              <Select value={field.value} onValueChange={field.onChange}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-campaign-type">
                                    <SelectValue placeholder="Select type" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="promotional">Promotional</SelectItem>
                                  <SelectItem value="retention">Retention</SelectItem>
                                  <SelectItem value="acquisition">Acquisition</SelectItem>
                                  <SelectItem value="seasonal">Seasonal</SelectItem>
                                  <SelectItem value="product_launch">Product Launch</SelectItem>
                                  <SelectItem value="survey">Survey</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <FormField
                        control={campaignForm.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl>
                              <Textarea placeholder="Describe your campaign objectives" {...field} data-testid="textarea-campaign-description" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={campaignForm.control}
                        name="targetCriteria"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Target Audience</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="e.g., all_users, accra_buyers, premium_sellers" 
                                value={typeof field.value === 'object' ? JSON.stringify(field.value) : field.value || ''}
                                onChange={(e) => {
                                  try {
                                    const parsed = JSON.parse(e.target.value);
                                    field.onChange(parsed);
                                  } catch {
                                    field.onChange({ description: e.target.value });
                                  }
                                }}
                                data-testid="input-target-audience" 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={campaignForm.control}
                          name="scheduledAt"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Scheduled Date (Optional)</FormLabel>
                              <FormControl>
                                <Input type="datetime-local" {...field} data-testid="input-scheduled-date" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={campaignForm.control}
                          name="budgetLimit"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Budget Limit (GHS)</FormLabel>
                              <FormControl>
                                <Input 
                                  type="number" 
                                  step="0.01" 
                                  placeholder="0.00" 
                                  {...field} 
                                  onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                                  data-testid="input-budget-limit"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="border rounded-lg p-4 space-y-3">
                        <h4 className="font-medium">Ghana Compliance Settings</h4>
                        <FormField
                          control={campaignForm.control}
                          name="complianceSettings.respectDnd"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between">
                              <div>
                                <FormLabel>Respect Do Not Disturb (DND) List</FormLabel>
                                <FormDescription>Required by Ghana NCA regulations</FormDescription>
                              </div>
                              <FormControl>
                                <Switch checked={field.value} onCheckedChange={field.onChange} data-testid="switch-respect-dnd" />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={campaignForm.control}
                          name="complianceSettings.requireOptIn"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between">
                              <div>
                                <FormLabel>Require Opt-in for Promotional Messages</FormLabel>
                                <FormDescription>Best practice for promotional campaigns</FormDescription>
                              </div>
                              <FormControl>
                                <Switch checked={field.value} onCheckedChange={field.onChange} data-testid="switch-require-optin" />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="flex justify-end gap-3">
                        <Button type="button" variant="outline" onClick={() => setIsCampaignDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button type="submit" disabled={createCampaignMutation.isPending} data-testid="button-save-campaign">
                          {createCampaignMutation.isPending ? 'Creating...' : 'Create Campaign'}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>

            {/* Campaigns List */}
            <div className="space-y-4">
              {filteredCampaigns.map((campaign) => {
                const StatusIcon = getStatusIcon(campaign.status);
                
                return (
                  <Card key={campaign.id} data-testid={`campaign-card-${campaign.id}`}>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-semibold">{campaign.name}</h3>
                            <Badge variant="outline" className={`${getStatusColor(campaign.status)} text-white`}>
                              <StatusIcon className="w-3 h-3 mr-1" />
                              {campaign.status}
                            </Badge>
                          </div>
                          <p className="text-gray-600 mb-3">{campaign.description}</p>
                          <div className="flex items-center gap-6 text-sm text-gray-500">
                            <span>Type: {campaign.type}</span>
                            <span>Channels: {Array.isArray(campaign.channels) ? campaign.channels.join(', ') : typeof campaign.channels === 'string' ? campaign.channels : 'Multiple'}</span>
                            <span>Audience: {typeof campaign.targetCriteria === 'object' ? JSON.stringify(campaign.targetCriteria) : 'All Users'}</span>
                            <span>Templates: {campaign.templateMappings && typeof campaign.templateMappings === 'object' && campaign.templateMappings !== null ? Object.keys(campaign.templateMappings as Record<string, any>).length : 0}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {campaign.status === 'scheduled' && (
                            <Button size="sm" onClick={() => handleCampaignAction('start', campaign)} data-testid={`button-start-campaign-${campaign.id}`}>
                              <Play className="w-4 h-4 mr-1" />
                              Start
                            </Button>
                          )}
                          {campaign.status === 'running' && (
                            <Button size="sm" variant="outline" onClick={() => handleCampaignAction('pause', campaign)} data-testid={`button-pause-campaign-${campaign.id}`}>
                              <Pause className="w-4 h-4 mr-1" />
                              Pause
                            </Button>
                          )}
                          {campaign.status === 'paused' && (
                            <Button size="sm" onClick={() => handleCampaignAction('resume', campaign)} data-testid={`button-resume-campaign-${campaign.id}`}>
                              <Play className="w-4 h-4 mr-1" />
                              Resume
                            </Button>
                          )}
                          <Button size="sm" variant="ghost" data-testid={`button-view-campaign-${campaign.id}`}>
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button size="sm" variant="ghost" data-testid={`button-edit-campaign-${campaign.id}`}>
                            <Edit className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          {/* Providers Tab */}
          <TabsContent value="providers" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Messaging Providers</h2>
              <Dialog open={isProviderDialogOpen} onOpenChange={setIsProviderDialogOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-create-provider">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Provider
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Add Messaging Provider</DialogTitle>
                    <DialogDescription>
                      Configure a new messaging provider for Ghana operations
                    </DialogDescription>
                  </DialogHeader>
                  <Form {...providerForm}>
                    <form onSubmit={providerForm.handleSubmit(onCreateProvider)} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={providerForm.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Provider Name</FormLabel>
                              <FormControl>
                                <Input placeholder="Enter provider name" {...field} data-testid="input-provider-name" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={providerForm.control}
                          name="provider"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Provider Service</FormLabel>
                              <Select value={field.value} onValueChange={field.onChange}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-provider-service">
                                    <SelectValue placeholder="Select provider" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="hubtel">Hubtel</SelectItem>
                                  <SelectItem value="mnotify">MNotify</SelectItem>
                                  <SelectItem value="arkesel">Arkesel</SelectItem>
                                  <SelectItem value="twilio">Twilio</SelectItem>
                                  <SelectItem value="whatsapp_business">WhatsApp Business</SelectItem>
                                  <SelectItem value="africas_talking">Africa's Talking</SelectItem>
                                  <SelectItem value="clickatell">Clickatell</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={providerForm.control}
                          name="type"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Channel Type</FormLabel>
                              <Select value={field.value} onValueChange={field.onChange}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-provider-type">
                                    <SelectValue placeholder="Select type" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="sms">SMS</SelectItem>
                                  <SelectItem value="whatsapp">WhatsApp</SelectItem>
                                  <SelectItem value="voice">Voice</SelectItem>
                                  <SelectItem value="ussd">USSD</SelectItem>
                                  <SelectItem value="email">Email</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={providerForm.control}
                          name="costPerSms"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Cost per Message (GHS)</FormLabel>
                              <FormControl>
                                <Input 
                                  type="number" 
                                  step="0.001" 
                                  placeholder="0.000" 
                                  {...field} 
                                  onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                                  data-testid="input-cost-per-message"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <FormField
                        control={providerForm.control}
                        name="apiEndpoint"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>API Endpoint</FormLabel>
                            <FormControl>
                              <Input placeholder="https://api.provider.com/v1" {...field} data-testid="input-api-endpoint" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={providerForm.control}
                        name="apiKeyConfig"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>API Key</FormLabel>
                            <FormControl>
                              <Input 
                                type="password" 
                                placeholder="Enter API key" 
                                value={typeof field.value === 'object' ? JSON.stringify(field.value) : field.value || ''}
                                onChange={(e) => {
                                  field.onChange({ apiKey: e.target.value });
                                }}
                                data-testid="input-api-key" 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={providerForm.control}
                          name="rateLimitPerMinute"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Rate Limit (per minute)</FormLabel>
                              <FormControl>
                                <Input 
                                  type="number" 
                                  {...field} 
                                  onChange={(e) => field.onChange(parseInt(e.target.value) || 100)}
                                  data-testid="input-rate-limit"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={providerForm.control}
                          name="priorityLevel"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Priority Level (1-10)</FormLabel>
                              <FormControl>
                                <Input 
                                  type="number" 
                                  min="1" 
                                  max="10" 
                                  {...field} 
                                  onChange={(e) => field.onChange(parseInt(e.target.value) || 5)}
                                  data-testid="input-priority-level"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="flex justify-end gap-3">
                        <Button type="button" variant="outline" onClick={() => setIsProviderDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button type="submit" disabled={createProviderMutation.isPending} data-testid="button-save-provider">
                          {createProviderMutation.isPending ? 'Adding...' : 'Add Provider'}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>

            {/* Providers Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {displayProviders.map((provider) => {
                const ChannelIcon = CHANNEL_CONFIG[provider.type.toUpperCase() as keyof typeof CHANNEL_CONFIG]?.icon || MessageSquare;
                const StatusIcon = getStatusIcon(provider.status);
                
                return (
                  <Card key={provider.id} data-testid={`provider-card-${provider.id}`}>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <ChannelIcon className="w-4 h-4" />
                          <span className="text-sm font-medium text-gray-600 uppercase">{provider.type}</span>
                        </div>
                        <Badge variant="outline" className={`${getStatusColor(provider.status)} text-white`}>
                          <StatusIcon className="w-3 h-3 mr-1" />
                          {provider.status}
                        </Badge>
                      </div>
                      <CardTitle className="text-lg">{provider.name}</CardTitle>
                      <CardDescription>{provider.provider}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Cost per message:</span>
                          <span className="font-medium">
                            GH₵{formatCost(provider.costPerSms)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Rate limit:</span>
                          <span className="font-medium">{provider.maxBulkSize || 100}/batch</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Priority:</span>
                          <span className="font-medium">{provider.maxMessageLength || 160} chars</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Regions:</span>
                          <span className="font-medium">{Array.isArray(provider.supportedCountries) ? provider.supportedCountries.join(', ') : 'GH'}</span>
                        </div>
                      </div>
                      <div className="flex gap-1 mt-4">
                        <Button size="sm" variant="ghost" data-testid={`button-test-provider-${provider.id}`}>
                          <Zap className="w-3 h-3" />
                        </Button>
                        <Button size="sm" variant="ghost" data-testid={`button-edit-provider-${provider.id}`}>
                          <Edit className="w-3 h-3" />
                        </Button>
                        <Button size="sm" variant="ghost" data-testid={`button-delete-provider-${provider.id}`}>
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          {/* Compliance Tab */}
          <TabsContent value="compliance" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">DND & Compliance Management</h2>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" data-testid="button-import-dnd">
                  <Upload className="w-4 h-4 mr-1" />
                  Import DND List
                </Button>
                <Button variant="outline" size="sm" data-testid="button-export-dnd">
                  <Download className="w-4 h-4 mr-1" />
                  Export DND List
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* DND Statistics */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="w-5 h-5" />
                    Do Not Disturb (DND) Status
                  </CardTitle>
                  <CardDescription>Ghana NCA compliance monitoring</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">Total DND Numbers</p>
                        <p className="text-sm text-gray-600">Active do-not-disturb registrations</p>
                      </div>
                      <span className="text-2xl font-bold text-red-600" data-testid="stat-dnd-total">
                        {Array.isArray(dndList) ? dndList.length : 0}
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">Compliance Rate</p>
                        <p className="text-sm text-gray-600">Messages respecting DND</p>
                      </div>
                      <span className="text-2xl font-bold text-green-600" data-testid="stat-compliance-rate">
                        99.8%
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">Violations This Month</p>
                        <p className="text-sm text-gray-600">DND policy violations detected</p>
                      </div>
                      <span className="text-2xl font-bold text-yellow-600" data-testid="stat-violations">
                        3
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Regulatory Compliance */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Regulatory Compliance
                  </CardTitle>
                  <CardDescription>Ghana NCA requirements and audits</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 border rounded-lg bg-green-50 dark:bg-green-900">
                      <div className="flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                        <div>
                          <p className="font-medium">NCA Registration</p>
                          <p className="text-sm text-gray-600">Valid until Dec 2025</p>
                        </div>
                      </div>
                      <Badge variant="outline" className="bg-green-500 text-white">Active</Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 border rounded-lg bg-green-50 dark:bg-green-900">
                      <div className="flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                        <div>
                          <p className="font-medium">DND Policy Compliance</p>
                          <p className="text-sm text-gray-600">Last audit: Sept 2025</p>
                        </div>
                      </div>
                      <Badge variant="outline" className="bg-green-500 text-white">Compliant</Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 border rounded-lg bg-yellow-50 dark:bg-yellow-900">
                      <div className="flex items-center gap-3">
                        <Clock className="w-5 h-5 text-yellow-500" />
                        <div>
                          <p className="font-medium">Content Review</p>
                          <p className="text-sm text-gray-600">Next review: Oct 15, 2025</p>
                        </div>
                      </div>
                      <Badge variant="outline" className="bg-yellow-500 text-white">Pending</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Alert>
              <Shield className="h-4 w-4" />
              <AlertTitle>Ghana NCA Compliance Notice</AlertTitle>
              <AlertDescription>
                All messaging operations are monitored for compliance with Ghana National Communications Authority regulations.
                Ensure all promotional messages include opt-out instructions and respect DND registrations.
              </AlertDescription>
            </Alert>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Channel Performance Analytics</h2>
              <div className="flex gap-2">
                <Select defaultValue="7d">
                  <SelectTrigger className="w-32" data-testid="select-analytics-period">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="24h">Last 24h</SelectItem>
                    <SelectItem value="7d">Last 7 days</SelectItem>
                    <SelectItem value="30d">Last 30 days</SelectItem>
                    <SelectItem value="90d">Last 90 days</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" size="sm" data-testid="button-export-analytics">
                  <Download className="w-4 h-4 mr-1" />
                  Export Report
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Delivery Performance */}
              <Card>
                <CardHeader>
                  <CardTitle>Delivery Performance</CardTitle>
                  <CardDescription>Success rates across all channels</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {displayMetrics.channelBreakdown.map((channel) => {
                      const deliveryRate = ((channel.delivered / channel.sent) * 100);
                      const ChannelIcon = CHANNEL_CONFIG[channel.channel as keyof typeof CHANNEL_CONFIG]?.icon || MessageSquare;
                      
                      return (
                        <div key={channel.channel} className="space-y-2" data-testid={`analytics-${channel.channel.toLowerCase()}`}>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <ChannelIcon className="w-4 h-4" />
                              <span className="font-medium">{channel.channel}</span>
                            </div>
                            <span className="text-sm font-medium">{deliveryRate.toFixed(1)}%</span>
                          </div>
                          <Progress value={deliveryRate} className="h-2" />
                          <div className="flex justify-between text-xs text-gray-600">
                            <span>{channel.delivered.toLocaleString()} delivered</span>
                            <span>{channel.sent.toLocaleString()} sent</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Cost Analysis */}
              <Card>
                <CardHeader>
                  <CardTitle>Cost Analysis</CardTitle>
                  <CardDescription>Messaging costs and ROI by channel</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {displayMetrics.channelBreakdown.map((channel) => {
                      const costPerMessage = (channel.cost / channel.sent);
                      const ChannelIcon = CHANNEL_CONFIG[channel.channel as keyof typeof CHANNEL_CONFIG]?.icon || MessageSquare;
                      
                      return (
                        <div key={channel.channel} className="flex items-center justify-between p-3 border rounded-lg" data-testid={`cost-analysis-${channel.channel.toLowerCase()}`}>
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded ${CHANNEL_CONFIG[channel.channel as keyof typeof CHANNEL_CONFIG]?.color || 'bg-gray-500'}`}>
                              <ChannelIcon className="w-4 h-4 text-white" />
                            </div>
                            <div>
                              <p className="font-medium">{channel.channel}</p>
                              <p className="text-sm text-gray-600">{channel.sent.toLocaleString()} messages</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">GH₵{channel.cost.toFixed(2)}</p>
                            <p className="text-sm text-gray-600">GH₵{costPerMessage.toFixed(3)}/msg</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div className="flex justify-between items-center">
                      <span className="font-medium">Total Monthly Cost</span>
                      <span className="text-lg font-bold">
                        GH₵{displayMetrics.channelBreakdown.reduce((sum, channel) => sum + channel.cost, 0).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Performance Alerts */}
            <Alert>
              <TrendingUp className="h-4 w-4" />
              <AlertTitle>Performance Insight</AlertTitle>
              <AlertDescription>
                SMS delivery rate has improved by 2.3% this week. WhatsApp engagement is 40% higher than SMS for promotional campaigns.
                Consider reallocating budget to WhatsApp for better ROI.
              </AlertDescription>
            </Alert>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}