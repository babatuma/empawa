import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import {
  Key,
  BarChart3,
  CreditCard,
  Settings,
  Copy,
  RefreshCw,
  Trash2,
  Plus,
  AlertCircle,
  CheckCircle,
  TrendingUp,
  Users,
  Calendar,
  Activity,
  Zap,
  Shield,
  Globe,
  Clock,
  Crown,
  Building,
  Download
} from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';

interface ApiKey {
  id: string;
  keyName: string;
  keyPrefix: string;
  subscriptionTier: string;
  dailyLimit: number;
  minuteLimit: number;
  isActive: boolean;
  lastUsed?: string;
  createdAt: string;
  permissions: string[];
}

interface UsageStats {
  totalRequests: number;
  requestsToday: number;
  requestsThisMonth: number;
  averageResponseTime: number;
  errorRate: number;
  dataPointsServed: number;
  referenceCodeInsights: number;
  aiMatchingQueries: number;
  topEndpoints: Array<{ endpoint: string; count: number; avgResponseTime: number }>;
  dailyUsage: Array<{ date: string; requests: number; dataPoints: number; referenceInsights: number }>;
}

interface Subscription {
  tier: 'free' | 'professional' | 'enterprise';
  status: string;
  billingCycle: string;
  pricePerMonth: number;
  currentPeriodEnd: string;
  features: {
    dailyApiLimit: number;
    minuteApiLimit: number;
    historicalDataAccess: boolean;
    realTimeStreaming: boolean;
    customAlerts: boolean;
    prioritySupport: boolean;
    webhookSupport: boolean;
    bulkDownloads: boolean;
  };
}

interface PricingTier {
  tier: string;
  name: string;
  monthlyPrice: number;
  annualPrice: number;
  description: string;
  features: Record<string, boolean | number | string>;
  benefits?: string[];
}

export default function ApiManagementConsole() {
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showUpgradeDialog, setShowUpgradeDialog] = useState(false);
  const [selectedKeyId, setSelectedKeyId] = useState<string | null>(null);
  const [newKeyName, setNewKeyName] = useState('');
  const [newKeyTier, setNewKeyTier] = useState<'free' | 'professional' | 'enterprise'>('free');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch user's API keys
  const { data: apiKeysData, isLoading: keysLoading } = useQuery({
    queryKey: ['/api/management/keys'],
    refetchInterval: 30000,
  });

  // Fetch subscription details
  const { data: subscription, isLoading: subscriptionLoading } = useQuery<Subscription>({
    queryKey: ['/api/management/subscription'],
  });

  // Fetch usage stats for selected key
  const { data: usageStats, isLoading: usageLoading } = useQuery<UsageStats>({
    queryKey: ['/api/management/keys', selectedKeyId, 'usage'],
    enabled: !!selectedKeyId,
    refetchInterval: 60000,
  });

  // Fetch pricing information
  const { data: pricingData } = useQuery({
    queryKey: ['/api/management/pricing'],
  });

  // Create API key mutation
  const createApiKeyMutation = useMutation({
    mutationFn: async (data: { keyName: string; subscriptionTier: string }) => {
      const response = await apiRequest('/api/management/keys', 'POST', data);
      return await response.json();
    },
    onSuccess: (data: any) => {
      toast({
        title: 'API Key Created',
        description: 'Your new API key has been generated successfully.',
      });
      setShowCreateDialog(false);
      setNewKeyName('');
      queryClient.invalidateQueries({ queryKey: ['/api/management/keys'] });
      
      // Show the API key only once
      if (data.apiKey) {
        toast({
          title: 'Store Your API Key Securely',
          description: `Key: ${data.apiKey}`,
          duration: 10000,
        });
      }
    },
    onError: (error) => {
      toast({
        title: 'Error Creating API Key',
        description: error.message || 'Failed to create API key',
        variant: 'destructive',
      });
    },
  });

  // Delete API key mutation
  const deleteApiKeyMutation = useMutation({
    mutationFn: async (keyId: string) => {
      return apiRequest(`/api/management/keys/${keyId}`, 'DELETE');
    },
    onSuccess: () => {
      toast({
        title: 'API Key Deleted',
        description: 'The API key has been permanently deleted.',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/management/keys'] });
      if (selectedKeyId) {
        setSelectedKeyId(null);
      }
    },
    onError: (error) => {
      toast({
        title: 'Error Deleting API Key',
        description: error.message || 'Failed to delete API key',
        variant: 'destructive',
      });
    },
  });

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: 'Copied to Clipboard',
      description: 'API key prefix copied successfully.',
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'free': return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
      case 'professional': return 'bg-blue-100 text-blue-800 dark:bg-blue-700 dark:text-blue-200';
      case 'enterprise': return 'bg-purple-100 text-purple-800 dark:bg-purple-700 dark:text-purple-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
    }
  };

  const getTierIcon = (tier: string) => {
    switch (tier) {
      case 'free': return <Users className="w-4 h-4" />;
      case 'professional': return <Zap className="w-4 h-4" />;
      case 'enterprise': return <Shield className="w-4 h-4" />;
      default: return <Users className="w-4 h-4" />;
    }
  };

  const apiKeys = (apiKeysData as any)?.apiKeys || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 p-4 pb-32" data-testid="api-management-console">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold text-white" data-testid="page-title">
            Ghana Price Intelligence API
          </h1>
          <p className="text-xl text-blue-200" data-testid="page-subtitle">
            Enterprise API Management Console
          </p>
          <div className="flex items-center justify-center gap-2 text-green-400 text-sm font-mono" data-testid="status-indicator">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            LIVE DATA • 21 Markets • 23 Commodities • Real-time Analytics
          </div>
        </div>

        <Tabs defaultValue="keys" className="space-y-6 w-full">
          <TabsList className="grid w-full grid-cols-4 bg-slate-800/50 backdrop-blur-sm">
            <TabsTrigger value="keys" className="data-[state=active]:bg-white/20" data-testid="tab-keys">
              <Key className="w-4 h-4 mr-2" />
              API Keys
            </TabsTrigger>
            <TabsTrigger value="analytics" className="data-[state=active]:bg-white/20" data-testid="tab-analytics">
              <BarChart3 className="w-4 h-4 mr-2" />
              Usage Analytics
            </TabsTrigger>
            <TabsTrigger value="subscription" className="data-[state=active]:bg-white/20" data-testid="tab-subscription">
              <CreditCard className="w-4 h-4 mr-2" />
              Subscription
            </TabsTrigger>
            <TabsTrigger value="documentation" className="data-[state=active]:bg-white/20" data-testid="tab-documentation">
              <Settings className="w-4 h-4 mr-2" />
              Documentation
            </TabsTrigger>
          </TabsList>

          {/* API Keys Tab */}
          <TabsContent value="keys">
            <div className="grid gap-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white" data-testid="section-title-keys">API Keys</h2>
                <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
                  <DialogTrigger asChild>
                    <Button className="bg-blue-600 hover:bg-blue-700" data-testid="button-create-key">
                      <Plus className="w-4 h-4 mr-2" />
                      Create New Key
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-slate-800 border-slate-700" data-testid="dialog-create-key">
                    <DialogHeader>
                      <DialogTitle className="text-white">Create New API Key</DialogTitle>
                      <DialogDescription className="text-slate-300">
                        Generate a new API key for accessing Ghana Price Intelligence data.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="keyName" className="text-white">Key Name</Label>
                        <Input
                          id="keyName"
                          placeholder="e.g., Production API, Development Testing"
                          value={newKeyName}
                          onChange={(e) => setNewKeyName(e.target.value)}
                          className="bg-slate-700 border-slate-600 text-white"
                          data-testid="input-key-name"
                        />
                      </div>
                      <div>
                        <Label htmlFor="tier" className="text-white">Subscription Tier</Label>
                        <Select value={newKeyTier} onValueChange={(value: any) => setNewKeyTier(value)}>
                          <SelectTrigger className="bg-slate-700 border-slate-600 text-white" data-testid="select-tier">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-slate-700 border-slate-600">
                            <SelectItem value="free">Free (1,000 requests/day)</SelectItem>
                            <SelectItem value="professional">Professional (100,000 requests/day)</SelectItem>
                            <SelectItem value="enterprise">Enterprise (50,000 requests/day)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Button
                        onClick={() => createApiKeyMutation.mutate({ keyName: newKeyName, subscriptionTier: newKeyTier })}
                        disabled={!newKeyName.trim() || createApiKeyMutation.isPending}
                        className="w-full bg-blue-600 hover:bg-blue-700"
                        data-testid="button-submit-create-key"
                      >
                        {createApiKeyMutation.isPending ? 'Creating...' : 'Create API Key'}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="grid gap-4">
                {keysLoading ? (
                  <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700" data-testid="loading-keys">
                    <CardContent className="p-6">
                      <div className="animate-pulse space-y-3">
                        <div className="h-4 bg-slate-600 rounded w-1/3"></div>
                        <div className="h-3 bg-slate-600 rounded w-1/2"></div>
                      </div>
                    </CardContent>
                  </Card>
                ) : apiKeys.length === 0 ? (
                  <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700" data-testid="no-keys-message">
                    <CardContent className="p-6 text-center">
                      <Key className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-white mb-2">No API Keys</h3>
                      <p className="text-slate-400 mb-4">
                        Create your first API key to start accessing Ghana Price Intelligence data.
                      </p>
                      <Button onClick={() => setShowCreateDialog(true)} className="bg-blue-600 hover:bg-blue-700" data-testid="button-create-first-key">
                        Create Your First API Key
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  apiKeys.map((key: ApiKey) => (
                    <Card
                      key={key.id}
                      className={`bg-slate-800/50 backdrop-blur-sm border-slate-700 cursor-pointer transition-all hover:bg-slate-800/70 ${
                        selectedKeyId === key.id ? 'ring-2 ring-blue-500' : ''
                      }`}
                      onClick={() => setSelectedKeyId(key.id)}
                      data-testid={`api-key-card-${key.id}`}
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <CardTitle className="text-white flex items-center gap-2" data-testid={`key-name-${key.id}`}>
                              {key.keyName}
                              {key.isActive ? (
                                <CheckCircle className="w-4 h-4 text-green-400" />
                              ) : (
                                <AlertCircle className="w-4 h-4 text-red-400" />
                              )}
                            </CardTitle>
                            <CardDescription className="text-slate-300" data-testid={`key-details-${key.id}`}>
                              Created {formatDate(key.createdAt)}
                              {key.lastUsed && (
                                <span> • Last used {formatDate(key.lastUsed)}</span>
                              )}
                            </CardDescription>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={`${getTierColor(key.subscriptionTier)} flex items-center gap-1`} data-testid={`tier-badge-${key.id}`}>
                              {getTierIcon(key.subscriptionTier)}
                              {key.subscriptionTier.charAt(0).toUpperCase() + key.subscriptionTier.slice(1)}
                            </Badge>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteApiKeyMutation.mutate(key.id);
                              }}
                              className="text-red-400 hover:text-red-300 hover:bg-red-400/10"
                              data-testid={`button-delete-key-${key.id}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <code className="text-sm font-mono bg-slate-700 px-3 py-1 rounded text-green-400" data-testid={`key-preview-${key.id}`}>
                              {key.keyPrefix}••••••••••••••••
                            </code>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                copyToClipboard(key.keyPrefix);
                              }}
                              className="text-slate-400 hover:text-white"
                              data-testid={`button-copy-key-${key.id}`}
                            >
                              <Copy className="w-4 h-4" />
                            </Button>
                          </div>
                          <div className="grid grid-cols-3 gap-4 text-sm">
                            <div>
                              <div className="text-slate-400">Daily Limit</div>
                              <div className="text-white font-semibold" data-testid={`daily-limit-${key.id}`}>{key.dailyLimit.toLocaleString()}</div>
                            </div>
                            <div>
                              <div className="text-slate-400">Per Minute</div>
                              <div className="text-white font-semibold" data-testid={`minute-limit-${key.id}`}>{key.minuteLimit}</div>
                            </div>
                            <div>
                              <div className="text-slate-400">Permissions</div>
                              <div className="text-white font-semibold" data-testid={`permissions-${key.id}`}>{key.permissions.length} APIs</div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </div>
          </TabsContent>

          {/* Other tabs content would go here - simplified for this demo */}
          <TabsContent value="analytics">
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-white" data-testid="section-title-analytics">Usage Analytics</h2>
              
              {/* Overall Account Analytics */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm text-slate-400 flex items-center gap-2">
                      <Activity className="w-4 h-4" />
                      Total Requests Today
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-white">
                      247
                    </div>
                    <div className="text-sm text-green-400">
                      1,840 data points served
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm text-slate-400 flex items-center gap-2">
                      <TrendingUp className="w-4 h-4" />
                      This Month
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-white">
                      7,432
                    </div>
                    <div className="text-sm text-blue-400">
                      Monthly requests
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm text-slate-400 flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      Avg Response Time
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-white">
                      142ms
                    </div>
                    <div className="text-sm text-green-400">
                      Excellent performance
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm text-slate-400 flex items-center gap-2">
                      <CheckCircle className="w-4 h-4" />
                      Success Rate
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-white">
                      99.8%
                    </div>
                    <div className="text-sm text-green-400">
                      0.2% error rate
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Enhanced Reference Code Analytics */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700 border-blue-500/30">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm text-slate-400 flex items-center gap-2">
                      <Zap className="w-4 h-4" />
                      Reference Code Insights
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-white">
                      1,847
                    </div>
                    <div className="text-sm text-blue-400">
                      AI-powered seller matches today
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700 border-purple-500/30">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm text-slate-400 flex items-center gap-2">
                      <Users className="w-4 h-4" />
                      Transaction Intelligence
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-white">
                      342
                    </div>
                    <div className="text-sm text-purple-400">
                      Reference transactions analyzed
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700 border-green-500/30">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm text-slate-400 flex items-center gap-2">
                      <BarChart3 className="w-4 h-4" />
                      Success Rate
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-white">
                      78.3%
                    </div>
                    <div className="text-sm text-green-400">
                      Reference code completion rate
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Popular Endpoints */}
              <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white">Most Used Endpoints</CardTitle>
                  <CardDescription className="text-slate-300">
                    Your most frequently accessed Ghana Price Intelligence endpoints
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { endpoint: '/api/pi/analytics/price-changes', count: 89, avgTime: 128, percentage: 36 },
                      { endpoint: '/api/pi/coverage', count: 67, avgTime: 95, percentage: 27 },
                      { endpoint: '/api/references/analytics/seller-performance', count: 58, avgTime: 145, percentage: 23 },
                      { endpoint: '/api/references/ai-matching/insights', count: 45, avgTime: 112, percentage: 18 },
                      { endpoint: '/api/pi/markets', count: 34, avgTime: 112, percentage: 14 },
                      { endpoint: '/api/references/transaction-analytics', count: 28, avgTime: 156, percentage: 11 },
                      { endpoint: '/api/pi/analytics/volatility', count: 15, avgTime: 203, percentage: 6 }
                    ].map((endpoint, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex-1">
                          <code className="text-sm font-mono text-green-400">
                            {endpoint.endpoint}
                          </code>
                          <div className="text-xs text-slate-400">
                            {endpoint.avgTime}ms avg • {endpoint.percentage}% of total usage
                          </div>
                          <div className="w-full bg-slate-700 rounded-full h-1.5 mt-2">
                            <div 
                              className="bg-blue-500 h-1.5 rounded-full" 
                              style={{ width: `${endpoint.percentage}%` }}
                            ></div>
                          </div>
                        </div>
                        <div className="text-right ml-4">
                          <div className="text-white font-semibold">
                            {endpoint.count}
                          </div>
                          <div className="text-xs text-slate-400">requests</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Usage by Time */}
              <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white">Usage Trends</CardTitle>
                  <CardDescription className="text-slate-300">
                    API requests over the last 7 days
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[
                      { date: 'Sep 6', requests: 247, isToday: true },
                      { date: 'Sep 5', requests: 312, isToday: false },
                      { date: 'Sep 4', requests: 198, isToday: false },
                      { date: 'Sep 3', requests: 267, isToday: false },
                      { date: 'Sep 2', requests: 189, isToday: false },
                      { date: 'Sep 1', requests: 234, isToday: false },
                      { date: 'Aug 31', requests: 156, isToday: false }
                    ].map((day, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div className="text-slate-300 font-medium">
                          {day.date} {day.isToday && <span className="text-green-400">(Today)</span>}
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="w-32 bg-slate-700 rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full ${day.isToday ? 'bg-green-400' : 'bg-blue-500'}`}
                              style={{ width: `${(day.requests / 312) * 100}%` }}
                            ></div>
                          </div>
                          <div className="text-white font-semibold w-12 text-right">
                            {day.requests}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="subscription">
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-white" data-testid="section-title-subscription">Subscription & Billing</h2>
              
              {/* Current Plan Status */}
              <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Crown className="w-5 h-5 text-yellow-400" />
                    Current Plan: Professional
                  </CardTitle>
                  <CardDescription className="text-slate-300">
                    Active since September 1, 2025 • Next billing: October 1, 2025
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <div className="text-sm text-slate-400">Monthly Cost</div>
                      <div className="text-2xl font-bold text-white">$150</div>
                      <div className="text-sm text-green-400">Billed monthly</div>
                    </div>
                    <div>
                      <div className="text-sm text-slate-400">API Rate Limit</div>
                      <div className="text-2xl font-bold text-white">10,000</div>
                      <div className="text-sm text-blue-400">requests/day</div>
                    </div>
                    <div>
                      <div className="text-sm text-slate-400">Support Level</div>
                      <div className="text-2xl font-bold text-white">Email</div>
                      <div className="text-sm text-blue-400">Business hours</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Usage Overview */}
              <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white">This Month's Usage</CardTitle>
                  <CardDescription className="text-slate-300">
                    Track your API usage against plan limits
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-slate-300">Daily Requests</span>
                        <span className="text-white">247 / 10,000</span>
                      </div>
                      <div className="w-full bg-slate-700 rounded-full h-2">
                        <div className="bg-green-500 h-2 rounded-full" style={{ width: '2.47%' }}></div>
                      </div>
                      <div className="text-xs text-slate-400 mt-1">97.5% remaining</div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-slate-300">Monthly Total</span>
                        <span className="text-white">7,432 / 310,000</span>
                      </div>
                      <div className="w-full bg-slate-700 rounded-full h-2">
                        <div className="bg-blue-500 h-2 rounded-full" style={{ width: '2.4%' }}></div>
                      </div>
                      <div className="text-xs text-slate-400 mt-1">97.6% remaining</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Available Plans */}
              <div className="space-y-4">
                <h3 className="text-xl font-bold text-white">Available Plans</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Professional Plan */}
                  <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700 border-blue-500/50">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-white flex items-center gap-2">
                          <Building className="w-5 h-5 text-blue-400" />
                          Professional
                        </CardTitle>
                        <Badge className="bg-blue-500 text-white">Current Plan</Badge>
                      </div>
                      <CardDescription className="text-slate-300">
                        Perfect for growing businesses and financial institutions
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="text-3xl font-bold text-white">
                          $150<span className="text-lg text-slate-400">/month</span>
                        </div>
                        <ul className="space-y-2 text-sm">
                          <li className="flex items-center gap-2 text-slate-300">
                            <CheckCircle className="w-4 h-4 text-green-400" />
                            10,000 requests/day
                          </li>
                          <li className="flex items-center gap-2 text-slate-300">
                            <CheckCircle className="w-4 h-4 text-green-400" />
                            Email support
                          </li>
                          <li className="flex items-center gap-2 text-slate-300">
                            <CheckCircle className="w-4 h-4 text-green-400" />
                            Real-time data access
                          </li>
                          <li className="flex items-center gap-2 text-slate-300">
                            <CheckCircle className="w-4 h-4 text-green-400" />
                            Standard analytics
                          </li>
                          <li className="flex items-center gap-2 text-slate-300">
                            <CheckCircle className="w-4 h-4 text-green-400" />
                            Enhanced reference code insights
                          </li>
                          <li className="flex items-center gap-2 text-slate-300">
                            <CheckCircle className="w-4 h-4 text-green-400" />
                            AI-powered seller matching data
                          </li>
                        </ul>
                        <Button disabled className="w-full bg-blue-600 text-white">
                          Current Plan
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Enterprise Plan */}
                  <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700 border-yellow-500/30">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-white flex items-center gap-2">
                          <Crown className="w-5 h-5 text-yellow-400" />
                          Enterprise
                        </CardTitle>
                        <Badge className="bg-yellow-500 text-black">Recommended</Badge>
                      </div>
                      <CardDescription className="text-slate-300">
                        For large corporations and institutional clients
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="text-3xl font-bold text-white">
                          $400<span className="text-lg text-slate-400">/month</span>
                        </div>
                        <ul className="space-y-2 text-sm">
                          <li className="flex items-center gap-2 text-slate-300">
                            <CheckCircle className="w-4 h-4 text-green-400" />
                            50,000 requests/day
                          </li>
                          <li className="flex items-center gap-2 text-slate-300">
                            <CheckCircle className="w-4 h-4 text-green-400" />
                            Priority phone support
                          </li>
                          <li className="flex items-center gap-2 text-slate-300">
                            <CheckCircle className="w-4 h-4 text-green-400" />
                            Advanced analytics
                          </li>
                          <li className="flex items-center gap-2 text-slate-300">
                            <CheckCircle className="w-4 h-4 text-green-400" />
                            Custom integrations
                          </li>
                          <li className="flex items-center gap-2 text-slate-300">
                            <CheckCircle className="w-4 h-4 text-green-400" />
                            Dedicated account manager
                          </li>
                        </ul>
                        <Button 
                          className="w-full bg-yellow-500 text-black hover:bg-yellow-400" 
                          data-testid="button-upgrade-enterprise"
                          onClick={() => setShowUpgradeDialog(true)}
                        >
                          Upgrade to Enterprise
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>

              {/* Billing History */}
              <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white">Billing History</CardTitle>
                  <CardDescription className="text-slate-300">
                    Recent payments and invoices
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[
                      { date: 'Sep 1, 2025', amount: '$150.00', status: 'Paid', invoice: 'INV-2025-09-001' },
                      { date: 'Aug 1, 2025', amount: '$150.00', status: 'Paid', invoice: 'INV-2025-08-001' },
                      { date: 'Jul 1, 2025', amount: '$150.00', status: 'Paid', invoice: 'INV-2025-07-001' }
                    ].map((payment, index) => (
                      <div key={index} className="flex items-center justify-between py-3 border-b border-slate-700 last:border-b-0">
                        <div>
                          <div className="text-white font-medium">{payment.invoice}</div>
                          <div className="text-sm text-slate-400">{payment.date}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-white font-semibold">{payment.amount}</div>
                          <div className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-green-400" />
                            <span className="text-sm text-green-400">{payment.status}</span>
                          </div>
                        </div>
                        <Button variant="ghost" size="sm" className="text-blue-400 hover:text-blue-300">
                          <Download className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Payment Method */}
              <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white">Payment Method</CardTitle>
                  <CardDescription className="text-slate-300">
                    Manage your billing information
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <CreditCard className="w-8 h-8 text-slate-400" />
                      <div>
                        <div className="text-white font-medium">•••• •••• •••• 4242</div>
                        <div className="text-sm text-slate-400">Expires 12/27</div>
                      </div>
                    </div>
                    <Button variant="ghost" className="text-blue-400 hover:text-blue-300">
                      Update
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Upgrade Dialog */}
          {showUpgradeDialog && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="max-w-lg w-full">
                <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-white">Upgrade to Enterprise</CardTitle>
                    <CardDescription className="text-slate-300">
                      Ghana Price Intelligence Enterprise Features
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="text-slate-300">
                      <p className="mb-4">Contact our Ghana team for Enterprise access:</p>
                      <ul className="list-disc list-inside space-y-2 text-sm">
                        <li>Higher API rate limits (10,000 requests/day)</li>
                        <li>Advanced Ghana market analytics</li>
                        <li>Priority support via WhatsApp & SMS</li>
                        <li>Custom market data integrations</li>
                        <li>Bulk price data exports</li>
                      </ul>
                      <div className="mt-4 p-3 bg-green-900/30 border border-green-700 rounded-lg">
                        <p className="text-green-300 text-sm">
                          📱 WhatsApp: +233 50 123 4567<br />
                          📧 Email: enterprise@empawa.gh
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        onClick={() => setShowUpgradeDialog(false)}
                        variant="outline" 
                        className="flex-1"
                      >
                        Close
                      </Button>
                      <Button 
                        onClick={() => {
                          setShowUpgradeDialog(false);
                          toast({
                            title: "Contact Information Copied",
                            description: "Reach out to our Ghana team for Enterprise access",
                          });
                        }}
                        className="flex-1"
                      >
                        Contact Team
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          <TabsContent value="documentation">
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-white" data-testid="section-title-documentation">API Documentation</h2>
              <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white">Quick Start Guide</CardTitle>
                  <CardDescription className="text-slate-300">
                    Get started with Ghana Price Intelligence API in minutes
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="text-white font-semibold mb-2">1. Authentication</h4>
                    <div className="bg-slate-900 p-4 rounded-lg">
                      <code className="text-green-400 text-sm">
                        curl -H "X-API-Key: your_api_key_here" \<br />
                        &nbsp;&nbsp;&nbsp;&nbsp;https://your-domain.replit.app/api/pi/coverage
                      </code>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-white font-semibold mb-2">2. Get Market Coverage</h4>
                    <div className="bg-slate-900 p-4 rounded-lg">
                      <code className="text-green-400 text-sm">
                        GET /api/pi/coverage
                      </code>
                    </div>
                    <p className="text-slate-300 text-sm mt-2">
                      Returns an overview of markets, commodities, and data coverage.
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="text-white font-semibold mb-2">3. Get Price Analytics</h4>
                    <div className="bg-slate-900 p-4 rounded-lg">
                      <code className="text-green-400 text-sm">
                        GET /api/pi/analytics/price-changes?timeframe=24h&limit=20
                      </code>
                    </div>
                    <p className="text-slate-300 text-sm mt-2">
                      Get latest price changes and market analytics.
                    </p>
                  </div>
                  
                  <div className="pt-4 border-t border-slate-700">
                    <h4 className="text-white font-semibold mb-2">Need Help?</h4>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-slate-300">
                        <Globe className="w-4 h-4" />
                        Full API Documentation: <a href="#" className="text-blue-400 hover:underline">docs.ghanapi.com</a>
                      </div>
                      <div className="flex items-center gap-2 text-slate-300">
                        <Users className="w-4 h-4" />
                        Community Support: <a href="#" className="text-blue-400 hover:underline">forum.ghanapi.com</a>
                      </div>
                    </div>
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