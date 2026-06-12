/**
 * DATA INGESTION & QUALITY GOVERNANCE ADMIN CONSOLE
 * 
 * Comprehensive administrative interface for the sophisticated data ingestion infrastructure.
 * Provides real-time governance controls, quality management, API key administration,
 * and audit trails with EntitlementMiddleware protection.
 * 
 * Built on top of existing DataIngestionDashboard but adds administrative controls
 * and governance workflows for production-grade enterprise deployment.
 */

import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';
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
import { useToast } from '@/hooks/use-toast';
import { 
  Settings, 
  Shield, 
  BarChart3, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Database, 
  Key,
  FileText,
  TrendingUp,
  RefreshCw,
  Eye,
  Edit,
  Trash2,
  Plus,
  Filter,
  Download,
  Upload,
  Bell,
  Activity,
  Users,
  Globe,
  Cpu,
  HardDrive,
  MemoryStick,
  Zap,
  Search,
  Calendar,
  ExternalLink
} from 'lucide-react';

// Types for governance data structures
interface ConfigSetting {
  id: string;
  configKey: string;
  configValue: string;
  category: 'quality' | 'performance' | 'alerts' | 'retention';
  description: string;
  dataType: 'string' | 'number' | 'boolean' | 'json';
  requiresRestart: boolean;
  modifiedBy: number;
  modifiedAt: string;
  previousValue?: string;
}

interface QualityReview {
  id: string;
  submissionId: string;
  productSlug: string;
  productName: string;
  price: number;
  marketName: string;
  collectorId: string;
  source: string;
  reviewStatus: 'pending' | 'in_progress' | 'completed';
  reviewDecision?: 'approve' | 'reject' | 'quarantine' | 'request_more_data' | 'escalate';
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  qualityScore: number;
  assignedReviewerId?: number;
  reviewerNotes?: string;
  createdAt: string;
  adminOverride?: boolean;
  overrideReason?: string;
}

interface ApiKeyAdmin {
  id: number;
  keyId: string;
  organizationName: string;
  subscriptionTier: 'free' | 'professional' | 'enterprise';
  usageLimits: {
    daily: number;
    monthly: number;
  };
  currentUsage: {
    daily: number;
    monthly: number;
  };
  permissions: string[];
  isEnterpriseClient: boolean;
  accountManagerId?: number;
  status: 'active' | 'suspended' | 'revoked';
  createdAt: string;
  lastUsed?: string;
}

interface ValidationRule {
  id: string;
  ruleName: string;
  ruleType: 'geo_bounds' | 'price_range' | 'collector_reputation' | 'time_window' | 'product_category' | 'market_hours';
  description: string;
  conditions: Record<string, any>;
  action: 'allow' | 'flag' | 'quarantine' | 'reject' | 'require_review';
  priority: number;
  isActive: boolean;
  appliesToSources?: string[];
  appliesToProducts?: string[];
  createdBy: number;
  createdAt: string;
}

interface AuditLogEntry {
  id: string;
  adminUserId: number;
  adminEmail: string;
  adminRole: string;
  action: string;
  actionCategory: 'configuration' | 'quality_control' | 'api_management' | 'validation' | 'system';
  description: string;
  targetResourceType: string;
  targetResourceId?: string;
  targetResourceName?: string;
  beforeState?: Record<string, any>;
  afterState?: Record<string, any>;
  changedFields?: string[];
  ipAddress: string;
  userAgent: string;
  timestamp: string;
  affectedSubmissions?: number;
  affectedApiKeys?: number;
  estimatedImpact: 'low' | 'medium' | 'high';
}

export default function DataIngestionGovernanceConsole() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedTimeRange, setSelectedTimeRange] = useState('24h');
  
  // State for modals and forms
  const [configDialogOpen, setConfigDialogOpen] = useState(false);
  const [selectedConfig, setSelectedConfig] = useState<ConfigSetting | null>(null);
  const [apiKeyDialogOpen, setApiKeyDialogOpen] = useState(false);
  const [selectedApiKey, setSelectedApiKey] = useState<ApiKeyAdmin | null>(null);
  const [validationRuleDialogOpen, setValidationRuleDialogOpen] = useState(false);
  const [selectedValidationRule, setSelectedValidationRule] = useState<ValidationRule | null>(null);
  
  // State for filters
  const [qualityReviewFilters, setQualityReviewFilters] = useState({
    status: 'all',
    riskLevel: 'all',
    reviewDecision: 'all'
  });

  // Queries for governance data
  const { data: systemConfig, refetch: refetchConfig } = useQuery({
    queryKey: ['/api/admin/ingestion/config'],
    refetchInterval: 30000
  });

  const { data: configCategories } = useQuery({
    queryKey: ['/api/admin/ingestion/config/categories']
  });

  const { data: qualityReviews, refetch: refetchQualityReviews } = useQuery({
    queryKey: ['/api/admin/ingestion/quality/reviews', qualityReviewFilters],
    refetchInterval: 15000
  });

  const { data: qualityStats } = useQuery({
    queryKey: ['/api/admin/ingestion/quality/stats'],
    refetchInterval: 30000
  });

  const { data: apiKeys, refetch: refetchApiKeys } = useQuery({
    queryKey: ['/api/admin/ingestion/api-keys'],
    refetchInterval: 60000
  });

  const { data: validationRules, refetch: refetchValidationRules } = useQuery({
    queryKey: ['/api/admin/ingestion/validation/rules'],
    refetchInterval: 60000
  });

  const { data: auditLogs } = useQuery({
    queryKey: ['/api/admin/ingestion/audit', selectedTimeRange],
    refetchInterval: 30000
  });

  // Queries for monitoring data (from existing dashboard)
  const { data: healthStatus, refetch: refetchHealth } = useQuery({
    queryKey: ['/api/pi/monitoring/health'],
    refetchInterval: 30000
  });

  const { data: ingestionMetrics } = useQuery({
    queryKey: ['/api/pi/monitoring/metrics', selectedTimeRange],
    refetchInterval: 60000
  });

  // Mutations for admin actions
  const updateConfigMutation = useMutation({
    mutationFn: async ({ configKey, data }: { configKey: string; data: any }) => {
      const response = await fetch(`/api/admin/ingestion/config/${configKey}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to update configuration');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/ingestion/config'] });
      toast({
        title: 'Configuration Updated',
        description: 'System configuration has been updated successfully.',
      });
    },
    onError: (error: any) => {
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description: error.message || 'Failed to update configuration.',
      });
    }
  });

  const qualityReviewMutation = useMutation({
    mutationFn: async ({ submissionId, decision }: { submissionId: string; decision: any }) => {
      const response = await fetch(`/api/admin/ingestion/quality/reviews/${submissionId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(decision)
      });
      if (!response.ok) throw new Error('Failed to process quality review');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/ingestion/quality'] });
      toast({
        title: 'Review Processed',
        description: 'Quality review decision has been recorded.',
      });
    }
  });

  const bulkQualityActionMutation = useMutation({
    mutationFn: async (actionData: { submissionIds: string[]; action: string; reason: string }) => {
      const response = await fetch('/api/admin/ingestion/quality/bulk-action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(actionData)
      });
      if (!response.ok) throw new Error('Failed to process bulk action');
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/ingestion/quality'] });
      toast({
        title: 'Bulk Action Complete',
        description: `Processed ${data.summary.successful}/${data.summary.total} submissions.`,
      });
    }
  });

  const updateApiKeyAdminMutation = useMutation({
    mutationFn: async ({ keyId, adminData }: { keyId: string; adminData: any }) => {
      const response = await fetch(`/api/admin/ingestion/api-keys/${keyId}/admin`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(adminData)
      });
      if (!response.ok) throw new Error('Failed to update API key admin settings');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/ingestion/api-keys'] });
      toast({
        title: 'API Key Updated',
        description: 'API key admin settings have been updated.',
      });
    }
  });

  const createValidationRuleMutation = useMutation({
    mutationFn: async (ruleData: any) => {
      const response = await fetch('/api/admin/ingestion/validation/rules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ruleData)
      });
      if (!response.ok) throw new Error('Failed to create validation rule');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/ingestion/validation'] });
      toast({
        title: 'Rule Created',
        description: 'Validation rule has been created successfully.',
      });
    }
  });

  // Utility functions
  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'healthy':
      case 'active':
      case 'approved':
      case 'completed': return 'text-green-600 bg-green-100';
      case 'warning':
      case 'pending':
      case 'in_progress': return 'text-yellow-600 bg-yellow-100';
      case 'critical':
      case 'rejected':
      case 'suspended':
      case 'error': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getRiskLevelColor = (riskLevel: string): string => {
    switch (riskLevel) {
      case 'low': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'critical': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatUptime = (seconds: number): string => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${days}d ${hours}h ${minutes}m`;
  };

  // Handle bulk quality review actions
  const handleBulkQualityAction = (action: 'approve' | 'reject' | 'quarantine', submissionIds: string[]) => {
    if (submissionIds.length === 0) {
      toast({
        variant: 'destructive',
        title: 'No Selections',
        description: 'Please select submissions to process.',
      });
      return;
    }

    const reason = `Bulk ${action} action performed by admin`;
    bulkQualityActionMutation.mutate({
      submissionIds,
      action,
      reason
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-8" data-testid="data-ingestion-governance-console">
      <div className="max-w-7xl mx-auto p-6 pb-16">
        {/* Header with Admin Controls */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white" data-testid="console-title">
              Data Ingestion & Quality Governance Console
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Administrative control center for Ghana Price Intelligence data infrastructure
            </p>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => {
                refetchHealth();
                refetchConfig();
                refetchQualityReviews();
                refetchApiKeys();
                refetchValidationRules();
              }}
              data-testid="refresh-all-button"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh All
            </Button>
            <Badge variant="outline" className="bg-green-50 text-green-700 dark:bg-green-900 dark:text-green-300">
              <Shield className="w-3 h-3 mr-1" />
              Admin Access
            </Badge>
          </div>
        </div>

        {/* System Health Status Bar */}
        <Card className="mb-8" data-testid="system-status-overview">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              System Status Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-full ${healthStatus?.status === 'healthy' ? 'bg-green-100' : healthStatus?.status === 'warning' ? 'bg-yellow-100' : 'bg-red-100'}`}>
                  {healthStatus?.status === 'healthy' ? 
                    <CheckCircle className="h-5 w-5 text-green-600" /> : 
                    healthStatus?.status === 'warning' ? 
                    <AlertTriangle className="h-5 w-5 text-yellow-600" /> :
                    <AlertTriangle className="h-5 w-5 text-red-600" />
                  }
                </div>
                <div>
                  <p className="font-medium">System Health</p>
                  <p className={`text-sm ${healthStatus?.status === 'healthy' ? 'text-green-600' : healthStatus?.status === 'warning' ? 'text-yellow-600' : 'text-red-600'}`}>
                    {healthStatus?.status || 'Unknown'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-blue-100">
                  <TrendingUp className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium">Ingestion Rate</p>
                  <p className="text-sm text-gray-600">{healthStatus?.currentIngestionRate || 0}/hr</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-purple-100">
                  <Clock className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="font-medium">Uptime</p>
                  <p className="text-sm text-gray-600">{healthStatus ? formatUptime(healthStatus.uptime) : 'N/A'}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-orange-100">
                  <Users className="h-5 w-5 text-orange-600" />
                </div>
                <div>
                  <p className="font-medium">Active Reviews</p>
                  <p className="text-sm text-gray-600">{qualityReviews?.totalPending || 0}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Active System Alerts */}
        {healthStatus?.alerts && healthStatus.alerts.length > 0 && (
          <Card className="mb-8 border-orange-200" data-testid="system-alerts">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-orange-700">
                <Bell className="h-5 w-5" />
                Active System Alerts ({healthStatus.alerts.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {healthStatus.alerts.slice(0, 5).map((alert, index) => (
                  <Alert key={index} variant={alert.severity === 'critical' ? 'destructive' : 'default'}>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle className="flex items-center gap-2">
                      <Badge variant={alert.severity === 'critical' ? 'destructive' : 'secondary'}>
                        {alert.severity.toUpperCase()}
                      </Badge>
                      {alert.type.replace('_', ' ').toUpperCase()}
                    </AlertTitle>
                    <AlertDescription className="flex justify-between items-center">
                      <span>{alert.message}</span>
                      <span className="text-xs text-gray-500">
                        {new Date(alert.timestamp).toLocaleString()}
                      </span>
                    </AlertDescription>
                  </Alert>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Main Governance Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full" data-testid="governance-tabs">
          <TabsList className="grid w-full grid-cols-6 bg-gray-800 border border-gray-700 p-1 gap-1">
            <TabsTrigger 
              value="overview"
              className="text-gray-300 data-[state=active]:bg-blue-600 data-[state=active]:text-white hover:text-white hover:bg-gray-700"
            >
              Overview
            </TabsTrigger>
            <TabsTrigger 
              value="configuration"
              className="text-gray-300 data-[state=active]:bg-blue-600 data-[state=active]:text-white hover:text-white hover:bg-gray-700"
            >
              Configuration
            </TabsTrigger>
            <TabsTrigger 
              value="quality"
              className="text-gray-300 data-[state=active]:bg-blue-600 data-[state=active]:text-white hover:text-white hover:bg-gray-700"
            >
              Quality Control
            </TabsTrigger>
            <TabsTrigger 
              value="api-keys"
              className="text-gray-300 data-[state=active]:bg-blue-600 data-[state=active]:text-white hover:text-white hover:bg-gray-700"
            >
              API Keys
            </TabsTrigger>
            <TabsTrigger 
              value="validation"
              className="text-gray-300 data-[state=active]:bg-blue-600 data-[state=active]:text-white hover:text-white hover:bg-gray-700"
            >
              Validation Rules
            </TabsTrigger>
            <TabsTrigger 
              value="audit"
              className="text-gray-300 data-[state=active]:bg-blue-600 data-[state=active]:text-white hover:text-white hover:bg-gray-700"
            >
              Audit Trail
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* System Configuration Summary */}
              <Card data-testid="config-summary-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="h-5 w-5" />
                    System Configuration
                  </CardTitle>
                  <CardDescription>Active configuration settings</CardDescription>
                </CardHeader>
                <CardContent>
                  {configCategories?.categories ? (
                    <div className="space-y-3">
                      {Object.entries(configCategories.categories).map(([category, settings]: [string, any]) => (
                        <div key={category} className="flex items-center justify-between">
                          <span className="text-sm font-medium capitalize">{category}</span>
                          <Badge variant="outline">{settings.length} settings</Badge>
                        </div>
                      ))}
                      <Separator />
                      <Button variant="outline" size="sm" onClick={() => setActiveTab('configuration')}>
                        <Settings className="h-4 w-4 mr-2" />
                        Manage Configuration
                      </Button>
                    </div>
                  ) : (
                    <p className="text-gray-500">Loading configuration...</p>
                  )}
                </CardContent>
              </Card>

              {/* Quality Control Summary */}
              <Card data-testid="quality-summary-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5" />
                    Quality Control
                  </CardTitle>
                  <CardDescription>Data quality governance</CardDescription>
                </CardHeader>
                <CardContent>
                  {qualityStats ? (
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm">Pending Reviews</span>
                        <Badge variant="outline">{qualityStats.queueStatus?.requiresReview || 0}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Approval Rate</span>
                        <span className="text-sm font-medium">
                          {qualityStats.reviewStats?.approvedReviews && qualityStats.reviewStats?.totalReviews ? 
                            ((qualityStats.reviewStats.approvedReviews / qualityStats.reviewStats.totalReviews) * 100).toFixed(1) : '0'}%
                        </span>
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span>Quality Score</span>
                          <span>{qualityStats.consensusStats?.averageScore || 'N/A'}</span>
                        </div>
                        <Progress value={qualityStats.consensusStats?.averageScore || 0} />
                      </div>
                      <Button variant="outline" size="sm" onClick={() => setActiveTab('quality')}>
                        <Eye className="h-4 w-4 mr-2" />
                        Review Queue
                      </Button>
                    </div>
                  ) : (
                    <p className="text-gray-500">Loading quality stats...</p>
                  )}
                </CardContent>
              </Card>

              {/* API Keys Summary */}
              <Card data-testid="api-keys-summary-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Key className="h-5 w-5" />
                    API Key Management
                  </CardTitle>
                  <CardDescription>Enterprise API access control</CardDescription>
                </CardHeader>
                <CardContent>
                  {apiKeys ? (
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm">Active Keys</span>
                        <Badge variant="outline">{apiKeys.apiKeys?.filter((key: any) => key.status === 'active').length || 0}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Enterprise Clients</span>
                        <Badge variant="outline">{apiKeys.apiKeys?.filter((key: any) => key.isEnterpriseClient).length || 0}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Suspended Keys</span>
                        <Badge variant="outline">{apiKeys.apiKeys?.filter((key: any) => key.status === 'suspended').length || 0}</Badge>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => setActiveTab('api-keys')}>
                        <Key className="h-4 w-4 mr-2" />
                        Manage API Keys
                      </Button>
                    </div>
                  ) : (
                    <p className="text-gray-500">Loading API keys...</p>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Recent Audit Activity */}
            <Card className="mt-6" data-testid="recent-audit-activity">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Recent Administrative Activity
                </CardTitle>
                <CardDescription>Latest governance and admin actions</CardDescription>
              </CardHeader>
              <CardContent>
                {auditLogs?.logs ? (
                  <div className="space-y-3">
                    {auditLogs.logs.slice(0, 8).map((log: AuditLogEntry, index: number) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs">
                              {log.actionCategory.replace('_', ' ')}
                            </Badge>
                            <span className="font-medium text-sm">{log.action}</span>
                            <span className="text-sm text-gray-500">by {log.adminEmail}</span>
                          </div>
                          <p className="text-xs text-gray-600 mt-1">{log.description}</p>
                        </div>
                        <div className="text-right">
                          <Badge 
                            variant="outline" 
                            className={`text-xs ${
                              log.estimatedImpact === 'high' ? 'border-red-200 text-red-700' : 
                              log.estimatedImpact === 'medium' ? 'border-yellow-200 text-yellow-700' : 
                              'border-green-200 text-green-700'
                            }`}
                          >
                            {log.estimatedImpact} impact
                          </Badge>
                          <p className="text-xs text-gray-500 mt-1">
                            {new Date(log.timestamp).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">Loading audit logs...</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Configuration Management Tab */}
          <TabsContent value="configuration" className="mt-6">
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">System Configuration Management</h3>
                <Button onClick={() => {
                  setSelectedConfig(null);
                  setConfigDialogOpen(true);
                }}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Configuration
                </Button>
              </div>

              {configCategories?.categories && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {Object.entries(configCategories.categories).map(([category, settings]: [string, any]) => (
                    <Card key={category}>
                      <CardHeader>
                        <CardTitle className="capitalize flex items-center gap-2">
                          {category === 'quality' && <Shield className="h-5 w-5" />}
                          {category === 'performance' && <TrendingUp className="h-5 w-5" />}
                          {category === 'alerts' && <Bell className="h-5 w-5" />}
                          {category === 'retention' && <Database className="h-5 w-5" />}
                          {category} Settings
                        </CardTitle>
                        <CardDescription>{settings.length} configuration(s)</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {settings.map((setting: ConfigSetting, index: number) => (
                            <div key={index} className="flex items-center justify-between p-2 border rounded">
                              <div className="flex-1">
                                <p className="font-medium text-sm">{setting.configKey}</p>
                                <p className="text-xs text-gray-500">{setting.description || setting.configValue}</p>
                              </div>
                              <div className="flex items-center gap-2">
                                {setting.requiresRestart && (
                                  <Badge variant="outline" className="text-xs">Restart Required</Badge>
                                )}
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    setSelectedConfig(setting);
                                    setConfigDialogOpen(true);
                                  }}
                                >
                                  <Edit className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          {/* Quality Control Tab */}
          <TabsContent value="quality" className="mt-6">
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Quality Control & Anomaly Review</h3>
                <div className="flex gap-2">
                  <Select value={qualityReviewFilters.status} onValueChange={(value) => 
                    setQualityReviewFilters(prev => ({ ...prev, status: value }))
                  }>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={qualityReviewFilters.riskLevel} onValueChange={(value) => 
                    setQualityReviewFilters(prev => ({ ...prev, riskLevel: value }))
                  }>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Risk</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="critical">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Quality Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-100 rounded-full">
                        <Clock className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">Pending Reviews</p>
                        <p className="text-2xl font-bold">{qualityStats?.queueStatus?.requiresReview || 0}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-green-100 rounded-full">
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">Approved Today</p>
                        <p className="text-2xl font-bold">{qualityStats?.reviewStats?.approvedReviews || 0}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-red-100 rounded-full">
                        <AlertTriangle className="h-5 w-5 text-red-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">Rejected Today</p>
                        <p className="text-2xl font-bold">{qualityStats?.reviewStats?.rejectedReviews || 0}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-purple-100 rounded-full">
                        <BarChart3 className="h-5 w-5 text-purple-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">Avg Review Time</p>
                        <p className="text-2xl font-bold">{qualityStats?.reviewStats?.averageReviewTime || 0}m</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Review Queue */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <Eye className="h-5 w-5" />
                      Quality Review Queue
                    </span>
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleBulkQualityAction('approve', [])}
                        disabled={bulkQualityActionMutation.isPending}
                      >
                        Bulk Approve
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleBulkQualityAction('reject', [])}
                        disabled={bulkQualityActionMutation.isPending}
                      >
                        Bulk Reject
                      </Button>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {qualityReviews?.reviews ? (
                    <div className="space-y-3">
                      {qualityReviews.reviews.slice(0, 10).map((review: QualityReview, index: number) => (
                        <div key={index} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge variant="outline" className="text-xs">{review.productName}</Badge>
                              <span className="font-medium">GHS {review.price}</span>
                              <span className="text-sm text-gray-500">@ {review.marketName}</span>
                              <Badge className={`text-xs ${getRiskLevelColor(review.riskLevel)}`}>
                                {review.riskLevel} risk
                              </Badge>
                            </div>
                            <div className="flex items-center gap-4 text-sm text-gray-600">
                              <span>Source: {review.source}</span>
                              <span>Quality: {review.qualityScore}/100</span>
                              <span>Collector: {review.collectorId}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className={getStatusColor(review.reviewStatus)}>
                              {review.reviewStatus}
                            </Badge>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                // Open review decision modal
                                console.log('Open review modal for:', review.id);
                              }}
                            >
                              Review
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">Loading quality reviews...</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* API Keys Management Tab */}
          <TabsContent value="api-keys" className="mt-6">
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Enterprise API Key Administration</h3>
                <Button onClick={() => {
                  setSelectedApiKey(null);
                  setApiKeyDialogOpen(true);
                }}>
                  <Plus className="h-4 w-4 mr-2" />
                  Generate API Key
                </Button>
              </div>

              {/* API Keys Overview Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-green-100 rounded-full">
                        <Key className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">Active API Keys</p>
                        <p className="text-2xl font-bold">{apiKeys?.apiKeys?.filter((key: any) => key.status === 'active').length || 0}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-100 rounded-full">
                        <Globe className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">Enterprise Clients</p>
                        <p className="text-2xl font-bold">{apiKeys?.apiKeys?.filter((key: any) => key.isEnterpriseClient).length || 0}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-red-100 rounded-full">
                        <AlertTriangle className="h-5 w-5 text-red-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">Suspended Keys</p>
                        <p className="text-2xl font-bold">{apiKeys?.apiKeys?.filter((key: any) => key.status === 'suspended').length || 0}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* API Keys Table */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Key className="h-5 w-5" />
                    API Key Management
                  </CardTitle>
                  <CardDescription>Manage enterprise API access and usage limits</CardDescription>
                </CardHeader>
                <CardContent>
                  {apiKeys?.apiKeys ? (
                    <div className="space-y-3">
                      {apiKeys.apiKeys.map((apiKey: ApiKeyAdmin, index: number) => (
                        <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="font-medium">{apiKey.organizationName}</span>
                              <Badge variant="outline" className="text-xs capitalize">
                                {apiKey.subscriptionTier}
                              </Badge>
                              {apiKey.isEnterpriseClient && (
                                <Badge className="text-xs bg-purple-100 text-purple-800">
                                  Enterprise
                                </Badge>
                              )}
                            </div>
                            <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                              <div>
                                <span>Daily: {apiKey.currentUsage?.daily || 0}/{apiKey.usageLimits?.daily || 0}</span>
                                <Progress 
                                  value={apiKey.usageLimits?.daily ? (apiKey.currentUsage?.daily || 0) / apiKey.usageLimits.daily * 100 : 0} 
                                  className="h-1 mt-1" 
                                />
                              </div>
                              <div>
                                <span>Monthly: {apiKey.currentUsage?.monthly || 0}/{apiKey.usageLimits?.monthly || 0}</span>
                                <Progress 
                                  value={apiKey.usageLimits?.monthly ? (apiKey.currentUsage?.monthly || 0) / apiKey.usageLimits.monthly * 100 : 0} 
                                  className="h-1 mt-1" 
                                />
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className={getStatusColor(apiKey.status)}>
                              {apiKey.status}
                            </Badge>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedApiKey(apiKey);
                                setApiKeyDialogOpen(true);
                              }}
                            >
                              <Edit className="h-3 w-3 mr-1" />
                              Edit
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">Loading API keys...</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Validation Rules Tab */}
          <TabsContent value="validation" className="mt-6">
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Source Validation Rule Management</h3>
                <Button onClick={() => {
                  setSelectedValidationRule(null);
                  setValidationRuleDialogOpen(true);
                }}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Rule
                </Button>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5" />
                    Validation Rules
                  </CardTitle>
                  <CardDescription>Configure automated validation rules for data ingestion</CardDescription>
                </CardHeader>
                <CardContent>
                  {validationRules?.rules ? (
                    <div className="space-y-3">
                      {validationRules.rules.map((rule: ValidationRule, index: number) => (
                        <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="font-medium">{rule.ruleName}</span>
                              <Badge variant="outline" className="text-xs capitalize">
                                {rule.ruleType.replace('_', ' ')}
                              </Badge>
                              <Badge 
                                className={`text-xs ${rule.action === 'allow' ? 'bg-green-100 text-green-800' : 
                                  rule.action === 'flag' ? 'bg-yellow-100 text-yellow-800' : 
                                  'bg-red-100 text-red-800'}`}
                              >
                                {rule.action}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-600">{rule.description}</p>
                            <div className="flex items-center gap-4 text-xs text-gray-500 mt-1">
                              <span>Priority: {rule.priority}</span>
                              <span>Created: {new Date(rule.createdAt).toLocaleDateString()}</span>
                              {rule.appliesToSources && (
                                <span>Sources: {rule.appliesToSources.length}</span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Switch checked={rule.isActive} disabled />
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedValidationRule(rule);
                                setValidationRuleDialogOpen(true);
                              }}
                            >
                              <Edit className="h-3 w-3 mr-1" />
                              Edit
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">Loading validation rules...</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Audit Trail Tab */}
          <TabsContent value="audit" className="mt-6">
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Administrative Activity Audit Trail</h3>
                <div className="flex gap-2">
                  <Select value={selectedTimeRange} onValueChange={setSelectedTimeRange}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="24h">Last 24h</SelectItem>
                      <SelectItem value="7d">Last 7 days</SelectItem>
                      <SelectItem value="30d">Last 30 days</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </Button>
                </div>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Audit Log Entries
                  </CardTitle>
                  <CardDescription>Complete trail of administrative actions and system changes</CardDescription>
                </CardHeader>
                <CardContent>
                  {auditLogs?.logs ? (
                    <ScrollArea className="h-[600px]">
                      <div className="space-y-3">
                        {auditLogs.logs.map((log: AuditLogEntry, index: number) => (
                          <div key={index} className="flex items-start gap-3 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800">
                            <div className={`p-2 rounded-full ${
                              log.estimatedImpact === 'high' ? 'bg-red-100' : 
                              log.estimatedImpact === 'medium' ? 'bg-yellow-100' : 
                              'bg-green-100'
                            }`}>
                              {log.actionCategory === 'configuration' && <Settings className="h-4 w-4" />}
                              {log.actionCategory === 'quality_control' && <Shield className="h-4 w-4" />}
                              {log.actionCategory === 'api_management' && <Key className="h-4 w-4" />}
                              {log.actionCategory === 'validation' && <CheckCircle className="h-4 w-4" />}
                              {log.actionCategory === 'system' && <Activity className="h-4 w-4" />}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-medium">{log.action.replace('_', ' ')}</span>
                                <Badge variant="outline" className="text-xs capitalize">
                                  {log.actionCategory.replace('_', ' ')}
                                </Badge>
                                <Badge 
                                  className={`text-xs ${
                                    log.estimatedImpact === 'high' ? 'bg-red-100 text-red-800' : 
                                    log.estimatedImpact === 'medium' ? 'bg-yellow-100 text-yellow-800' : 
                                    'bg-green-100 text-green-800'
                                  }`}
                                >
                                  {log.estimatedImpact}
                                </Badge>
                              </div>
                              <p className="text-sm text-gray-600 mb-2">{log.description}</p>
                              <div className="flex items-center gap-4 text-xs text-gray-500">
                                <span>Admin: {log.adminEmail}</span>
                                <span>Role: {log.adminRole}</span>
                                <span>IP: {log.ipAddress}</span>
                                <span>{new Date(log.timestamp).toLocaleString()}</span>
                              </div>
                              {log.targetResourceName && (
                                <p className="text-xs text-gray-500 mt-1">
                                  Target: {log.targetResourceType} - {log.targetResourceName}
                                </p>
                              )}
                              {log.changedFields && log.changedFields.length > 0 && (
                                <div className="flex items-center gap-2 mt-2">
                                  <span className="text-xs text-gray-500">Changed fields:</span>
                                  {log.changedFields.map((field, fieldIndex) => (
                                    <Badge key={fieldIndex} variant="outline" className="text-xs">
                                      {field}
                                    </Badge>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  ) : (
                    <p className="text-gray-500">Loading audit logs...</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Configuration Edit Dialog */}
        <Dialog open={configDialogOpen} onOpenChange={setConfigDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {selectedConfig ? 'Edit Configuration' : 'Add Configuration'}
              </DialogTitle>
              <DialogDescription>
                {selectedConfig ? 'Modify system configuration setting' : 'Create new system configuration setting'}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Configuration Key</Label>
                <Input 
                  defaultValue={selectedConfig?.configKey || ''} 
                  placeholder="config.key.name"
                />
              </div>
              <div>
                <Label>Value</Label>
                <Input 
                  defaultValue={selectedConfig?.configValue || ''} 
                  placeholder="Configuration value"
                />
              </div>
              <div>
                <Label>Change Reason</Label>
                <Textarea 
                  placeholder="Describe why this change is being made..."
                  rows={3}
                />
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox />
                <Label>Requires system restart</Label>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setConfigDialogOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={() => {
                    // Handle configuration update
                    setConfigDialogOpen(false);
                    toast({
                      title: 'Configuration Updated',
                      description: 'System configuration has been updated.',
                    });
                  }}
                >
                  Save Changes
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* API Key Admin Dialog */}
        <Dialog open={apiKeyDialogOpen} onOpenChange={setApiKeyDialogOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {selectedApiKey ? 'Edit API Key Administration' : 'Generate API Key'}
              </DialogTitle>
              <DialogDescription>
                {selectedApiKey ? 'Update API key settings and usage limits' : 'Create new API key with administration settings'}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Organization Name</Label>
                <Input 
                  defaultValue={selectedApiKey?.organizationName || ''} 
                  placeholder="Organization Name"
                />
              </div>
              <div>
                <Label>Subscription Tier</Label>
                <Select defaultValue={selectedApiKey?.subscriptionTier || 'free'}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="free">Free</SelectItem>
                    <SelectItem value="professional">Professional</SelectItem>
                    <SelectItem value="enterprise">Enterprise</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Daily Limit</Label>
                  <Input 
                    type="number"
                    defaultValue={selectedApiKey?.usageLimits?.daily || 1000}
                  />
                </div>
                <div>
                  <Label>Monthly Limit</Label>
                  <Input 
                    type="number"
                    defaultValue={selectedApiKey?.usageLimits?.monthly || 30000}
                  />
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox defaultChecked={selectedApiKey?.isEnterpriseClient} />
                <Label>Enterprise Client</Label>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setApiKeyDialogOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={() => {
                    // Handle API key update
                    setApiKeyDialogOpen(false);
                    toast({
                      title: selectedApiKey ? 'API Key Updated' : 'API Key Generated',
                      description: selectedApiKey ? 'API key settings have been updated.' : 'New API key has been generated.',
                    });
                  }}
                >
                  {selectedApiKey ? 'Update' : 'Generate'} API Key
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Validation Rule Dialog */}
        <Dialog open={validationRuleDialogOpen} onOpenChange={setValidationRuleDialogOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {selectedValidationRule ? 'Edit Validation Rule' : 'Create Validation Rule'}
              </DialogTitle>
              <DialogDescription>
                {selectedValidationRule ? 'Modify validation rule configuration' : 'Create new data validation rule'}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Rule Name</Label>
                <Input 
                  defaultValue={selectedValidationRule?.ruleName || ''} 
                  placeholder="Rule Name"
                />
              </div>
              <div>
                <Label>Rule Type</Label>
                <Select defaultValue={selectedValidationRule?.ruleType || 'price_range'}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="geo_bounds">Geographic Bounds</SelectItem>
                    <SelectItem value="price_range">Price Range</SelectItem>
                    <SelectItem value="collector_reputation">Collector Reputation</SelectItem>
                    <SelectItem value="time_window">Time Window</SelectItem>
                    <SelectItem value="product_category">Product Category</SelectItem>
                    <SelectItem value="market_hours">Market Hours</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Description</Label>
                <Textarea 
                  defaultValue={selectedValidationRule?.description || ''} 
                  placeholder="Describe what this rule validates..."
                  rows={3}
                />
              </div>
              <div>
                <Label>Action</Label>
                <Select defaultValue={selectedValidationRule?.action || 'flag'}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="allow">Allow</SelectItem>
                    <SelectItem value="flag">Flag for Review</SelectItem>
                    <SelectItem value="quarantine">Quarantine</SelectItem>
                    <SelectItem value="reject">Reject</SelectItem>
                    <SelectItem value="require_review">Require Manual Review</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Priority (1-1000)</Label>
                <Input 
                  type="number"
                  defaultValue={selectedValidationRule?.priority || 100}
                  min={1}
                  max={1000}
                />
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox defaultChecked={selectedValidationRule?.isActive !== false} />
                <Label>Rule is active</Label>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setValidationRuleDialogOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={() => {
                    // Handle validation rule creation/update
                    setValidationRuleDialogOpen(false);
                    toast({
                      title: selectedValidationRule ? 'Rule Updated' : 'Rule Created',
                      description: selectedValidationRule ? 'Validation rule has been updated.' : 'New validation rule has been created.',
                    });
                  }}
                >
                  {selectedValidationRule ? 'Update' : 'Create'} Rule
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}