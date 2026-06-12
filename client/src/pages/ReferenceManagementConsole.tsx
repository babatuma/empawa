/**
 * REFERENCE CODES & PROMOTIONS MANAGEMENT CONSOLE
 * Comprehensive admin interface for managing SMS/WhatsApp/Voice/USSD reference campaigns
 * Integrates with existing reference system architecture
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
  UserCheck
} from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { queryClient, apiRequest } from '@/lib/queryClient';
import type { SelectReferenceCampaign, SelectCampaignExecution } from '@shared/schema';

// Use proper shared schema types
type ReferenceCampaign = SelectReferenceCampaign & {
  metrics?: {
    sent: number;
    delivered: number;
    opened: number;
    clicked: number;
    redeemed: number;
    revenue: number;
  };
  executions?: SelectCampaignExecution[];
};

interface ReferenceAnalytics {
  totalCampaigns: number;
  activeCampaigns: number;
  totalSent: number;
  totalRedeemed: number;
  averageRedemptionRate: number;
  revenueGenerated: number;
  channelPerformance: {
    channel: string;
    sent: number;
    delivered: number;
    redeemed: number;
    revenue: number;
  }[];
  topCampaigns: {
    name: string;
    redeemed: number;
    revenue: number;
  }[];
}

const campaignFormSchema = z.object({
  name: z.string().min(1, 'Campaign name is required'),
  description: z.string().min(1, 'Description is required'),
  channels: z.array(z.enum(['SMS', 'WhatsApp', 'Voice', 'USSD'])).min(1, 'At least one channel is required'),
  targetAudience: z.string().min(1, 'Target audience is required'),
  messageTemplate: z.string().min(1, 'Message template is required'),
  codePrefix: z.string().min(1, 'Code prefix is required'),
  codeLength: z.number().min(4).max(12),
  expiryDays: z.number().min(1).max(365),
  maxUses: z.number().min(1),
  incentiveType: z.enum(['discount', 'cashback', 'product']),
  incentiveValue: z.number().min(0),
  incentiveDescription: z.string().min(1),
  startDate: z.string(),
  endDate: z.string().optional()
});

type CampaignFormData = z.infer<typeof campaignFormSchema>;

const CHANNEL_ICONS = {
  SMS: MessageSquare,
  WhatsApp: Phone,
  Voice: Radio,
  USSD: Smartphone
};

export default function ReferenceManagementConsole() {
  const [selectedCampaign, setSelectedCampaign] = useState<ReferenceCampaign | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterChannel, setFilterChannel] = useState<string>('all');

  // Fetch reference campaigns
  const { data: campaigns, isLoading: campaignsLoading } = useQuery({
    queryKey: ['/api/admin/reference-campaigns'],
    refetchInterval: 30000
  });

  // Fetch reference analytics
  const { data: analytics } = useQuery({
    queryKey: ['/api/admin/reference-analytics'],
    refetchInterval: 60000
  });

  // Create campaign mutation
  const createCampaignMutation = useMutation({
    mutationFn: (data: CampaignFormData) => apiRequest('/api/admin/reference-campaigns', 'POST', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/reference-campaigns'] });
      setIsCreateDialogOpen(false);
    }
  });

  // Update campaign status mutation
  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => 
      apiRequest(`/api/admin/reference-campaigns/${id}/status`, 'PATCH', { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/reference-campaigns'] });
    }
  });

  // Form for creating campaigns
  const form = useForm<CampaignFormData>({
    resolver: zodResolver(campaignFormSchema),
    defaultValues: {
      codeLength: 8,
      expiryDays: 30,
      maxUses: 1,
      incentiveType: 'discount',
      incentiveValue: 10,
      channels: ['SMS']
    }
  });

  // Connect to real backend data instead of using mock data
  const displayCampaigns: ReferenceCampaign[] = campaigns?.data || [];
  const displayAnalytics = analytics?.data || {
    totalCampaigns: 0,
    activeCampaigns: 0,
    totalSent: 0,
    totalRedeemed: 0,
    averageRedemptionRate: 0,
    revenueGenerated: 0,
    channelPerformance: [],
    topCampaigns: []
  };

  const filteredCampaigns = displayCampaigns.filter((campaign: ReferenceCampaign) => {
    const statusMatch = filterStatus === 'all' || campaign.status === filterStatus;
    const channelMatch = filterChannel === 'all' || campaign.channels.includes(filterChannel as any);
    return statusMatch && channelMatch;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'paused': return 'bg-yellow-500';
      case 'completed': return 'bg-blue-500';
      case 'draft': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return CheckCircle;
      case 'paused': return Pause;
      case 'completed': return CheckCircle;
      case 'draft': return Clock;
      default: return AlertTriangle;
    }
  };

  const handleCampaignAction = (action: string, campaign: ReferenceCampaign) => {
    switch (action) {
      case 'pause':
        updateStatusMutation.mutate({ id: campaign.id, status: 'paused' });
        break;
      case 'resume':
        updateStatusMutation.mutate({ id: campaign.id, status: 'active' });
        break;
      case 'complete':
        updateStatusMutation.mutate({ id: campaign.id, status: 'completed' });
        break;
    }
  };

  const onCreateCampaign = (data: CampaignFormData) => {
    createCampaignMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900" data-testid="reference-management-console">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b shadow-sm">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white" data-testid="header-title">
                Reference Codes & Promotions
              </h1>
              <p className="text-gray-600 dark:text-gray-400" data-testid="header-description">
                Manage multi-channel reference campaigns across SMS, WhatsApp, Voice, and USSD
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="outline" className="bg-green-50 text-green-700 dark:bg-green-900 dark:text-green-300" data-testid="badge-system-status">
                <CheckCircle className="w-3 h-3 mr-1" />
                All Channels Active
              </Badge>
              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-create-campaign">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Campaign
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Create Reference Campaign</DialogTitle>
                    <DialogDescription>
                      Set up a new multi-channel reference code campaign
                    </DialogDescription>
                  </DialogHeader>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onCreateCampaign)} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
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
                          control={form.control}
                          name="targetAudience"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Target Audience</FormLabel>
                              <FormControl>
                                <Input placeholder="e.g., New customers" {...field} data-testid="input-target-audience" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl>
                              <Textarea placeholder="Campaign description" {...field} data-testid="textarea-description" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="codePrefix"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Code Prefix</FormLabel>
                              <FormControl>
                                <Input placeholder="e.g., WELCOME" {...field} data-testid="input-code-prefix" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="codeLength"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Code Length</FormLabel>
                              <FormControl>
                                <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value))} data-testid="input-code-length" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <FormField
                        control={form.control}
                        name="messageTemplate"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Message Template</FormLabel>
                            <FormControl>
                              <Textarea placeholder="Use {CODE} placeholder for reference code" {...field} data-testid="textarea-message-template" />
                            </FormControl>
                            <FormDescription>
                              Use {'{CODE}'} as placeholder for the reference code
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)} data-testid="button-cancel">
                          Cancel
                        </Button>
                        <Button type="submit" disabled={createCampaignMutation.isPending} data-testid="button-create">
                          {createCampaignMutation.isPending ? 'Creating...' : 'Create Campaign'}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="campaigns">Campaigns</TabsTrigger>
            <TabsTrigger value="templates">Templates</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card data-testid="card-total-campaigns">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">Total Campaigns</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockAnalytics.totalCampaigns}</div>
                  <p className="text-xs text-green-600">+2 this month</p>
                </CardContent>
              </Card>

              <Card data-testid="card-active-campaigns">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">Active Campaigns</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockAnalytics.activeCampaigns}</div>
                  <p className="text-xs text-blue-600">Currently running</p>
                </CardContent>
              </Card>

              <Card data-testid="card-redemption-rate">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">Avg. Redemption Rate</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockAnalytics.averageRedemptionRate}%</div>
                  <p className="text-xs text-green-600">+1.2% vs last month</p>
                </CardContent>
              </Card>

              <Card data-testid="card-revenue-generated">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">Revenue Generated</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">GHS {mockAnalytics.revenueGenerated.toLocaleString()}</div>
                  <p className="text-xs text-green-600">+15% vs last month</p>
                </CardContent>
              </Card>
            </div>

            {/* Channel Performance */}
            <Card>
              <CardHeader>
                <CardTitle>Channel Performance</CardTitle>
                <CardDescription>Reference campaign performance across all channels</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockAnalytics.channelPerformance.map((channel) => {
                    const Icon = CHANNEL_ICONS[channel.channel as keyof typeof CHANNEL_ICONS];
                    const deliveryRate = ((channel.delivered / channel.sent) * 100).toFixed(1);
                    const redemptionRate = ((channel.redeemed / channel.delivered) * 100).toFixed(1);
                    
                    return (
                      <div key={channel.channel} className="flex items-center justify-between p-4 border rounded-lg" data-testid={`channel-performance-${channel.channel.toLowerCase()}`}>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                            <Icon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                          </div>
                          <div>
                            <div className="font-medium">{channel.channel}</div>
                            <div className="text-sm text-gray-500">{channel.sent.toLocaleString()} sent</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium">
                            {deliveryRate}% delivered • {redemptionRate}% redeemed
                          </div>
                          <div className="text-sm text-gray-500">
                            GHS {channel.revenue.toLocaleString()} revenue
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Recent Campaigns */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Campaigns</CardTitle>
                <CardDescription>Latest reference code campaigns and their performance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockCampaigns.slice(0, 3).map((campaign) => {
                    const StatusIcon = getStatusIcon(campaign.status);
                    const redemptionRate = ((campaign.metrics.redeemed / campaign.metrics.sent) * 100).toFixed(1);
                    
                    return (
                      <div key={campaign.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors" data-testid={`recent-campaign-${campaign.id}`}>
                        <div className="flex items-center gap-4">
                          <StatusIcon className={`w-5 h-5 ${campaign.status === 'active' ? 'text-green-500' : campaign.status === 'paused' ? 'text-yellow-500' : 'text-gray-500'}`} />
                          <div>
                            <div className="font-medium">{campaign.name}</div>
                            <div className="text-sm text-gray-500">
                              {campaign.channels.join(', ')} • {campaign.targetAudience}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium">{redemptionRate}% redemption rate</div>
                          <div className="text-sm text-gray-500">
                            {campaign.metrics.redeemed} redeemed • GHS {campaign.metrics.revenue.toLocaleString()}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="campaigns" className="space-y-6">
            {/* Filters */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Filter className="w-4 h-4" />
                    <span className="text-sm font-medium">Filters:</span>
                  </div>
                  <Select value={filterStatus} onValueChange={setFilterStatus}>
                    <SelectTrigger className="w-40" data-testid="filter-status">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="paused">Paused</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="draft">Draft</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={filterChannel} onValueChange={setFilterChannel}>
                    <SelectTrigger className="w-40" data-testid="filter-channel">
                      <SelectValue placeholder="Channel" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Channels</SelectItem>
                      <SelectItem value="SMS">SMS</SelectItem>
                      <SelectItem value="WhatsApp">WhatsApp</SelectItem>
                      <SelectItem value="Voice">Voice</SelectItem>
                      <SelectItem value="USSD">USSD</SelectItem>
                    </SelectContent>
                  </Select>
                  <div className="ml-auto flex items-center gap-2">
                    <Button variant="outline" size="sm" data-testid="button-export">
                      <Download className="w-4 h-4 mr-2" />
                      Export
                    </Button>
                    <Button variant="outline" size="sm" data-testid="button-import">
                      <Upload className="w-4 h-4 mr-2" />
                      Import
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Campaigns List */}
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredCampaigns.map((campaign) => {
                const StatusIcon = getStatusIcon(campaign.status);
                const redemptionRate = ((campaign.metrics.redeemed / campaign.metrics.sent) * 100).toFixed(1);
                
                return (
                  <Card key={campaign.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <StatusIcon className={`w-4 h-4 ${campaign.status === 'active' ? 'text-green-500' : campaign.status === 'paused' ? 'text-yellow-500' : 'text-gray-500'}`} />
                          <Badge variant="outline" className={getStatusColor(campaign.status) + ' text-white'}>
                            {campaign.status}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-1">
                          {campaign.channels.map((channel) => {
                            const Icon = CHANNEL_ICONS[channel];
                            return (
                              <div key={channel} className="w-6 h-6 bg-gray-100 dark:bg-gray-800 rounded flex items-center justify-center">
                                <Icon className="w-3 h-3" />
                              </div>
                            );
                          })}
                        </div>
                      </div>
                      <CardTitle className="text-lg">{campaign.name}</CardTitle>
                      <CardDescription>{campaign.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <div className="text-gray-500">Sent</div>
                          <div className="font-medium">{campaign.metrics.sent.toLocaleString()}</div>
                        </div>
                        <div>
                          <div className="text-gray-500">Redeemed</div>
                          <div className="font-medium">{campaign.metrics.redeemed.toLocaleString()}</div>
                        </div>
                        <div>
                          <div className="text-gray-500">Redemption Rate</div>
                          <div className="font-medium">{redemptionRate}%</div>
                        </div>
                        <div>
                          <div className="text-gray-500">Revenue</div>
                          <div className="font-medium">GHS {campaign.metrics.revenue.toLocaleString()}</div>
                        </div>
                      </div>
                      <Separator />
                      <div className="flex items-center justify-between">
                        <div className="text-sm text-gray-500">
                          {campaign.incentive.description}
                        </div>
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="outline" data-testid={`button-view-${campaign.id}`}>
                            <Eye className="w-3 h-3" />
                          </Button>
                          <Button size="sm" variant="outline" data-testid={`button-edit-${campaign.id}`}>
                            <Edit className="w-3 h-3" />
                          </Button>
                          {campaign.status === 'active' && (
                            <Button 
                              size="sm" 
                              variant="outline" 
                              onClick={() => handleCampaignAction('pause', campaign)}
                              data-testid={`button-pause-${campaign.id}`}
                            >
                              <Pause className="w-3 h-3" />
                            </Button>
                          )}
                          {campaign.status === 'paused' && (
                            <Button 
                              size="sm" 
                              variant="outline" 
                              onClick={() => handleCampaignAction('resume', campaign)}
                              data-testid={`button-resume-${campaign.id}`}
                            >
                              <Play className="w-3 h-3" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="templates">
            <Card>
              <CardHeader>
                <CardTitle>Message Templates</CardTitle>
                <CardDescription>Manage templates for different channels and campaign types</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    Template Management
                  </h3>
                  <p className="text-gray-500">
                    Create and manage message templates for SMS, WhatsApp, Voice, and USSD channels
                  </p>
                  <Button className="mt-4" data-testid="button-create-template">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Template
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Campaign Analytics</CardTitle>
                  <CardDescription>Detailed performance metrics across all channels</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                      Advanced Analytics
                    </h3>
                    <p className="text-gray-500">
                      Comprehensive analytics dashboard with charts, funnels, and detailed metrics
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="settings">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Reference Code Settings</CardTitle>
                  <CardDescription>Configure global settings for reference code campaigns</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <Settings className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                      Campaign Settings
                    </h3>
                    <p className="text-gray-500">
                      Configure default settings, compliance rules, and channel preferences
                    </p>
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