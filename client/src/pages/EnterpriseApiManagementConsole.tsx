/**
 * Enterprise API Management Admin Console
 * 
 * Comprehensive administrative control over enterprise infrastructure including:
 * - API key management and analytics
 * - Usage metering and billing integration
 * - Webhook administration and monitoring
 * - Rate limiting configuration
 * - Enterprise client management
 * - Audit logs and compliance
 */

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { 
  Building2, 
  Key, 
  CreditCard, 
  Webhook, 
  Shield, 
  Users, 
  FileText,
  BarChart3,
  Settings,
  Search,
  Plus,
  MoreVertical,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  DollarSign,
  Activity,
  Globe,
  Eye,
  RefreshCw,
  Download,
  Upload,
  Edit,
  Trash2,
  Play,
  Pause
} from 'lucide-react';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';

// ==================================================================================
// TYPES & INTERFACES
// ==================================================================================

interface EnterpriseOrganization {
  id: string;
  name: string;
  type: string;
  subscriptionTier: string;
  isActive: boolean;
  contractStartDate: string;
  contractEndDate: string;
  rateLimit: number;
  apiKeyHash?: string;
  primaryContactName: string;
  primaryContactEmail: string;
  createdAt: string;
}

interface EnterpriseApiKey {
  id: string;
  organizationId: string;
  keyName: string;
  keyPrefix: string;
  status: 'active' | 'suspended' | 'revoked';
  permissions: string[];
  requestsPerDay: number;
  totalRequests: number;
  lastUsedAt?: string;
  expiresAt?: string;
  createdAt: string;
}

interface WebhookConfig {
  id: string;
  organizationId: string;
  webhookUrl: string;
  eventTypes: string[];
  status: 'active' | 'paused' | 'failed' | 'disabled';
  totalDeliveries: number;
  successfulDeliveries: number;
  failedDeliveries: number;
  lastDeliveryAt?: string;
  createdAt: string;
}

interface RateLimitConfig {
  id: string;
  organizationId: string;
  policy: 'strict' | 'flexible' | 'burst_allowed' | 'custom';
  requestsPerSecond: number;
  requestsPerMinute: number;
  requestsPerHour: number;
  allowBursts: boolean;
  isActive: boolean;
}

interface BillingInfo {
  id: string;
  organizationId: string;
  billingStatus: 'active' | 'past_due' | 'suspended' | 'cancelled' | 'trial';
  subscriptionPlan: string;
  monthlyApiLimit: number;
  currentMonthUsage: number;
  billingEmail: string;
  // Ghana payment provider integration removed
}

interface AuditLog {
  id: string;
  adminUserEmail: string;
  actionType: string;
  resourceType: string;
  resourceId?: string;
  actionDescription: string;
  targetOrganizationId?: string;
  success: boolean;
  timestamp: string;
}

interface DashboardAnalytics {
  totalOrganizations: number;
  activeApiKeys: number;
  totalRequests24h: number;
  successRate: number;
  topOrganizations: Array<{
    name: string;
    requests: number;
    revenue: number;
  }>;
  requestTrends: Array<{
    date: string;
    requests: number;
    errors: number;
  }>;
  subscriptionDistribution: Array<{
    tier: string;
    count: number;
    revenue: number;
  }>;
}

// ==================================================================================
// MAIN COMPONENT
// ==================================================================================

export default function EnterpriseApiManagementConsole() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrganization, setSelectedOrganization] = useState<string>('');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // ================================================================================
  // DATA FETCHING HOOKS
  // ================================================================================

  // Dashboard Analytics
  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ['/api/admin/analytics/dashboard'],
    queryFn: () => fetch('/api/admin/analytics/dashboard').then(res => res.json())
  });

  // Organizations
  const { data: organizations, isLoading: orgsLoading } = useQuery({
    queryKey: ['/api/admin/organizations'],
    queryFn: () => fetch('/api/admin/organizations').then(res => res.json())
  });

  // API Keys for selected organization
  const { data: apiKeys, isLoading: keysLoading } = useQuery({
    queryKey: ['/api/admin/organizations', selectedOrganization, 'api-keys'],
    queryFn: () => fetch(`/api/admin/organizations/${selectedOrganization}/api-keys`).then(res => res.json()),
    enabled: !!selectedOrganization
  });

  // Webhooks for selected organization
  const { data: webhooks, isLoading: webhooksLoading } = useQuery({
    queryKey: ['/api/admin/organizations', selectedOrganization, 'webhooks'],
    queryFn: () => fetch(`/api/admin/organizations/${selectedOrganization}/webhooks`).then(res => res.json()),
    enabled: !!selectedOrganization
  });

  // Billing info for selected organization
  const { data: billing, isLoading: billingLoading } = useQuery({
    queryKey: ['/api/admin/organizations', selectedOrganization, 'billing'],
    queryFn: () => fetch(`/api/admin/organizations/${selectedOrganization}/billing`).then(res => res.json()),
    enabled: !!selectedOrganization
  });

  // Rate limiting for selected organization
  const { data: rateLimit, isLoading: rateLimitLoading } = useQuery({
    queryKey: ['/api/admin/organizations', selectedOrganization, 'rate-limits'],
    queryFn: () => fetch(`/api/admin/organizations/${selectedOrganization}/rate-limits`).then(res => res.json()),
    enabled: !!selectedOrganization
  });

  // Audit logs
  const { data: auditLogs, isLoading: auditLoading } = useQuery({
    queryKey: ['/api/admin/audit-logs'],
    queryFn: () => fetch('/api/admin/audit-logs').then(res => res.json())
  });

  // System health
  const { data: systemHealth } = useQuery({
    queryKey: ['/api/admin/system/health'],
    queryFn: () => fetch('/api/admin/system/health').then(res => res.json()),
    refetchInterval: 30000 // Refresh every 30 seconds
  });

  // ================================================================================
  // MUTATIONS
  // ================================================================================

  const createApiKeyMutation = useMutation({
    mutationFn: (data: any) => 
      fetch(`/api/admin/organizations/${selectedOrganization}/api-keys`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      }).then(res => res.json()),
    onSuccess: () => {
      toast({ title: 'API Key created successfully' });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/organizations', selectedOrganization, 'api-keys'] });
    }
  });

  const updateApiKeyStatusMutation = useMutation({
    mutationFn: ({ keyId, status }: { keyId: string; status: string }) =>
      fetch(`/api/admin/api-keys/${keyId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      }).then(res => res.json()),
    onSuccess: () => {
      toast({ title: 'API Key status updated' });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/organizations', selectedOrganization, 'api-keys'] });
    }
  });

  const createWebhookMutation = useMutation({
    mutationFn: (data: any) =>
      fetch(`/api/admin/organizations/${selectedOrganization}/webhooks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      }).then(res => res.json()),
    onSuccess: () => {
      toast({ title: 'Webhook created successfully' });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/organizations', selectedOrganization, 'webhooks'] });
    }
  });

  const testWebhookMutation = useMutation({
    mutationFn: ({ webhookId, eventType, payload }: { webhookId: string; eventType: string; payload: any }) =>
      fetch(`/api/admin/webhooks/${webhookId}/test`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventType, payload })
      }).then(res => res.json()),
    onSuccess: (data) => {
      toast({ 
        title: data.success ? 'Webhook test successful' : 'Webhook test failed',
        description: data.message 
      });
    }
  });

  const updateRateLimitMutation = useMutation({
    mutationFn: (data: any) =>
      fetch(`/api/admin/organizations/${selectedOrganization}/rate-limits`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      }).then(res => res.json()),
    onSuccess: () => {
      toast({ title: 'Rate limiting configuration updated' });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/organizations', selectedOrganization, 'rate-limits'] });
    }
  });

  // ================================================================================
  // UTILITY FUNCTIONS
  // ================================================================================

  const getStatusBadge = (status: string) => {
    const statusColors = {
      active: 'bg-green-100 text-green-800',
      suspended: 'bg-yellow-100 text-yellow-800',
      revoked: 'bg-red-100 text-red-800',
      paused: 'bg-gray-100 text-gray-800',
      failed: 'bg-red-100 text-red-800',
      disabled: 'bg-gray-100 text-gray-800'
    };
    return (
      <Badge className={statusColors[status as keyof typeof statusColors] || 'bg-gray-100 text-gray-800'}>
        {status}
      </Badge>
    );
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

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat().format(num);
  };

  // ================================================================================
  // COMPONENT RENDERS
  // ================================================================================

  const renderDashboard = () => (
    <div className="space-y-6" data-testid="dashboard-section">
      {/* System Health */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            System Health
          </CardTitle>
        </CardHeader>
        <CardContent>
          {systemHealth ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {systemHealth.uptime}%
                </div>
                <div className="text-sm text-muted-foreground">Uptime</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">
                  {systemHealth.responseTime}ms
                </div>
                <div className="text-sm text-muted-foreground">Avg Response</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {systemHealth.activeConnections}
                </div>
                <div className="text-sm text-muted-foreground">Active Connections</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">
                  {systemHealth.errorRate}%
                </div>
                <div className="text-sm text-muted-foreground">Error Rate</div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Organizations</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {analyticsLoading ? <Skeleton className="h-8 w-16" /> : formatNumber(analytics?.totalOrganizations || 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              Active enterprise clients
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">API Keys</CardTitle>
            <Key className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {analyticsLoading ? <Skeleton className="h-8 w-16" /> : formatNumber(analytics?.activeApiKeys || 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              Active API keys
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">24h Requests</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {analyticsLoading ? <Skeleton className="h-8 w-16" /> : formatNumber(analytics?.totalRequests24h || 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              API requests today
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {analyticsLoading ? <Skeleton className="h-8 w-16" /> : `${analytics?.successRate || 0}%`}
            </div>
            <p className="text-xs text-muted-foreground">
              API success rate
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      {analytics && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Request Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={analytics.requestTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="requests" stroke="#8884d8" strokeWidth={2} />
                  <Line type="monotone" dataKey="errors" stroke="#ff7300" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Subscription Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={analytics.subscriptionDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ tier, count }) => `${tier}: ${count}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {analytics.subscriptionDistribution.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={['#8884d8', '#82ca9d', '#ffc658', '#ff7300'][index % 4]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );

  const renderOrganizations = () => (
    <div className="space-y-6" data-testid="organizations-section">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-medium">Enterprise Organizations</h3>
          <p className="text-sm text-muted-foreground">
            Manage enterprise clients and their configurations
          </p>
        </div>
        <Button data-testid="button-create-organization">
          <Plus className="h-4 w-4 mr-2" />
          Add Organization
        </Button>
      </div>

      <div className="flex gap-4">
        <div className="flex-1">
          <Input
            placeholder="Search organizations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            data-testid="input-search-organizations"
          />
        </div>
        <Select value={selectedOrganization} onValueChange={setSelectedOrganization}>
          <SelectTrigger className="w-[300px]" data-testid="select-organization">
            <SelectValue placeholder="Select organization for details" />
          </SelectTrigger>
          <SelectContent>
            {organizations?.organizations?.map((org: EnterpriseOrganization) => (
              <SelectItem key={org.id} value={org.id}>
                {org.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Organization</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Subscription</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Rate Limit</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orgsLoading ? (
                [...Array(5)].map((_, i) => (
                  <TableRow key={i}>
                    {[...Array(7)].map((_, j) => (
                      <TableCell key={j}>
                        <Skeleton className="h-4 w-full" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                organizations?.organizations
                  ?.filter((org: EnterpriseOrganization) => 
                    org.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    org.primaryContactEmail.toLowerCase().includes(searchTerm.toLowerCase())
                  )
                  ?.map((org: EnterpriseOrganization) => (
                    <TableRow key={org.id} data-testid={`row-organization-${org.id}`}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{org.name}</div>
                          <div className="text-sm text-muted-foreground">{org.primaryContactEmail}</div>
                        </div>
                      </TableCell>
                      <TableCell>{org.type}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{org.subscriptionTier}</Badge>
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(org.isActive ? 'active' : 'suspended')}
                      </TableCell>
                      <TableCell>{formatNumber(org.rateLimit)}/hr</TableCell>
                      <TableCell>{formatDate(org.createdAt)}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0" data-testid={`button-actions-${org.id}`}>
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => setSelectedOrganization(org.id)}>
                              <Eye className="mr-2 h-4 w-4" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-red-600">
                              <Trash2 className="mr-2 h-4 w-4" />
                              Suspend
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );

  const renderApiKeys = () => (
    <div className="space-y-6" data-testid="api-keys-section">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-medium">API Key Management</h3>
          <p className="text-sm text-muted-foreground">
            {selectedOrganization ? 
              `Managing API keys for selected organization` : 
              'Select an organization to manage API keys'
            }
          </p>
        </div>
        {selectedOrganization && (
          <Dialog>
            <DialogTrigger asChild>
              <Button data-testid="button-create-api-key">
                <Plus className="h-4 w-4 mr-2" />
                Create API Key
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New API Key</DialogTitle>
                <DialogDescription>
                  Create a new API key for the selected organization
                </DialogDescription>
              </DialogHeader>
              <CreateApiKeyForm onSubmit={(data) => createApiKeyMutation.mutate(data)} />
            </DialogContent>
          </Dialog>
        )}
      </div>

      {!selectedOrganization ? (
        <Card>
          <CardContent className="flex items-center justify-center h-32">
            <p className="text-muted-foreground">Please select an organization to view API keys</p>
          </CardContent>
        </Card>
      ) : keysLoading ? (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  {['Key Name', 'Status', 'Permissions', 'Usage', 'Last Used', 'Actions'].map((header) => (
                    <TableHead key={header}>{header}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {[...Array(3)].map((_, i) => (
                  <TableRow key={i}>
                    {[...Array(6)].map((_, j) => (
                      <TableCell key={j}>
                        <Skeleton className="h-4 w-full" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Key Name</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Permissions</TableHead>
                  <TableHead>Usage</TableHead>
                  <TableHead>Last Used</TableHead>
                  <TableHead className="w-[100px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {apiKeys?.map((key: EnterpriseApiKey) => (
                  <TableRow key={key.id} data-testid={`row-api-key-${key.id}`}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{key.keyName}</div>
                        <div className="text-sm text-muted-foreground font-mono">{key.keyPrefix}...</div>
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(key.status)}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {key.permissions.slice(0, 2).map((perm) => (
                          <Badge key={perm} variant="secondary" className="text-xs">
                            {perm}
                          </Badge>
                        ))}
                        {key.permissions.length > 2 && (
                          <Badge variant="secondary" className="text-xs">
                            +{key.permissions.length - 2}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="text-sm">{formatNumber(key.totalRequests)} requests</div>
                        <Progress 
                          value={(key.totalRequests / key.requestsPerDay) * 100} 
                          className="w-20 h-2 mt-1" 
                        />
                      </div>
                    </TableCell>
                    <TableCell>
                      {key.lastUsedAt ? formatDate(key.lastUsedAt) : 'Never'}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0" data-testid={`button-api-key-actions-${key.id}`}>
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem>
                            <BarChart3 className="mr-2 h-4 w-4" />
                            View Analytics
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit Permissions
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          {key.status === 'active' ? (
                            <DropdownMenuItem 
                              onClick={() => updateApiKeyStatusMutation.mutate({ keyId: key.id, status: 'suspended' })}
                            >
                              <Pause className="mr-2 h-4 w-4" />
                              Suspend
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem 
                              onClick={() => updateApiKeyStatusMutation.mutate({ keyId: key.id, status: 'active' })}
                            >
                              <Play className="mr-2 h-4 w-4" />
                              Activate
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem 
                            className="text-red-600"
                            onClick={() => updateApiKeyStatusMutation.mutate({ keyId: key.id, status: 'revoked' })}
                          >
                            <XCircle className="mr-2 h-4 w-4" />
                            Revoke
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );

  const renderBilling = () => (
    <div className="space-y-6" data-testid="billing-section">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-medium">Billing & Usage</h3>
          <p className="text-sm text-muted-foreground">
            Monitor usage and billing for enterprise organizations
          </p>
        </div>
        <Button variant="outline" data-testid="button-export-billing">
          <Download className="h-4 w-4 mr-2" />
          Export Report
        </Button>
      </div>

      {!selectedOrganization ? (
        <Card>
          <CardContent className="flex items-center justify-center h-32">
            <p className="text-muted-foreground">Please select an organization to view billing information</p>
          </CardContent>
        </Card>
      ) : billingLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-4 w-24" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16 mb-2" />
                <Skeleton className="h-3 w-32" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : billing && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Billing Status</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {getStatusBadge(billing.billingStatus)}
                </div>
                <p className="text-xs text-muted-foreground">
                  Plan: {billing.subscriptionPlan}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Monthly Usage</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatNumber(billing.currentMonthUsage)}
                </div>
                <Progress 
                  value={(billing.currentMonthUsage / billing.monthlyApiLimit) * 100} 
                  className="mt-2"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  of {formatNumber(billing.monthlyApiLimit)} limit
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Billing Contact</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-sm font-medium">{billing.billingEmail}</div>
                {/* Ghana Mobile Money integration info could be shown here */}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Billing Configuration</CardTitle>
            </CardHeader>
            <CardContent>
              <BillingConfigForm 
                billing={billing}
                onSubmit={(data) => {
                  // Update billing configuration
                  fetch(`/api/admin/organizations/${selectedOrganization}/billing`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                  }).then(() => {
                    toast({ title: 'Billing configuration updated' });
                    queryClient.invalidateQueries({ queryKey: ['/api/admin/organizations', selectedOrganization, 'billing'] });
                  });
                }}
              />
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );

  const renderWebhooks = () => (
    <div className="space-y-6" data-testid="webhooks-section">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-medium">Webhook Management</h3>
          <p className="text-sm text-muted-foreground">
            Configure and monitor webhook deliveries
          </p>
        </div>
        {selectedOrganization && (
          <Dialog>
            <DialogTrigger asChild>
              <Button data-testid="button-create-webhook">
                <Plus className="h-4 w-4 mr-2" />
                Add Webhook
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Webhook</DialogTitle>
                <DialogDescription>
                  Add a new webhook endpoint for event notifications
                </DialogDescription>
              </DialogHeader>
              <WebhookForm onSubmit={(data) => createWebhookMutation.mutate(data)} />
            </DialogContent>
          </Dialog>
        )}
      </div>

      {!selectedOrganization ? (
        <Card>
          <CardContent className="flex items-center justify-center h-32">
            <p className="text-muted-foreground">Please select an organization to manage webhooks</p>
          </CardContent>
        </Card>
      ) : webhooksLoading ? (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  {['URL', 'Events', 'Status', 'Deliveries', 'Success Rate', 'Actions'].map((header) => (
                    <TableHead key={header}>{header}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {[...Array(3)].map((_, i) => (
                  <TableRow key={i}>
                    {[...Array(6)].map((_, j) => (
                      <TableCell key={j}>
                        <Skeleton className="h-4 w-full" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>URL</TableHead>
                  <TableHead>Events</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Deliveries</TableHead>
                  <TableHead>Success Rate</TableHead>
                  <TableHead className="w-[100px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {webhooks?.map((webhook: WebhookConfig) => (
                  <TableRow key={webhook.id} data-testid={`row-webhook-${webhook.id}`}>
                    <TableCell>
                      <div className="font-mono text-sm truncate max-w-[200px]">
                        {webhook.webhookUrl}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {webhook.eventTypes.slice(0, 2).map((event) => (
                          <Badge key={event} variant="outline" className="text-xs">
                            {event}
                          </Badge>
                        ))}
                        {webhook.eventTypes.length > 2 && (
                          <Badge variant="outline" className="text-xs">
                            +{webhook.eventTypes.length - 2}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(webhook.status)}</TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {formatNumber(webhook.totalDeliveries)} total
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Last: {webhook.lastDeliveryAt ? formatDate(webhook.lastDeliveryAt) : 'Never'}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {webhook.totalDeliveries > 0 ? 
                          `${Math.round((webhook.successfulDeliveries / webhook.totalDeliveries) * 100)}%` : 
                          'N/A'
                        }
                      </div>
                      <Progress 
                        value={webhook.totalDeliveries > 0 ? (webhook.successfulDeliveries / webhook.totalDeliveries) * 100 : 0}
                        className="w-16 h-2 mt-1"
                      />
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0" data-testid={`button-webhook-actions-${webhook.id}`}>
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem 
                            onClick={() => testWebhookMutation.mutate({ 
                              webhookId: webhook.id, 
                              eventType: 'test_event', 
                              payload: { test: true } 
                            })}
                          >
                            <Play className="mr-2 h-4 w-4" />
                            Test Webhook
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <BarChart3 className="mr-2 h-4 w-4" />
                            View Logs
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-red-600">
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );

  const renderRateLimiting = () => (
    <div className="space-y-6" data-testid="rate-limiting-section">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-medium">Rate Limiting</h3>
          <p className="text-sm text-muted-foreground">
            Configure API rate limits and throttling policies
          </p>
        </div>
      </div>

      {!selectedOrganization ? (
        <Card>
          <CardContent className="flex items-center justify-center h-32">
            <p className="text-muted-foreground">Please select an organization to configure rate limiting</p>
          </CardContent>
        </Card>
      ) : rateLimitLoading ? (
        <Card>
          <CardContent>
            <div className="space-y-4">
              <Skeleton className="h-8 w-48" />
              <Skeleton className="h-32 w-full" />
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Rate Limiting Configuration</CardTitle>
          </CardHeader>
          <CardContent>
            <RateLimitForm 
              rateLimit={rateLimit}
              onSubmit={(data) => updateRateLimitMutation.mutate(data)}
            />
          </CardContent>
        </Card>
      )}
    </div>
  );

  const renderAuditLogs = () => (
    <div className="space-y-6" data-testid="audit-logs-section">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-medium">Audit Logs</h3>
          <p className="text-sm text-muted-foreground">
            Monitor admin activities and system changes
          </p>
        </div>
        <Button variant="outline" data-testid="button-export-audit-logs">
          <Download className="h-4 w-4 mr-2" />
          Export Logs
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>Admin User</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Resource</TableHead>
                <TableHead>Organization</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {auditLoading ? (
                [...Array(10)].map((_, i) => (
                  <TableRow key={i}>
                    {[...Array(6)].map((_, j) => (
                      <TableCell key={j}>
                        <Skeleton className="h-4 w-full" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                auditLogs?.auditLogs?.map((log: AuditLog) => (
                  <TableRow key={log.id} data-testid={`row-audit-log-${log.id}`}>
                    <TableCell className="font-mono text-sm">
                      {formatDate(log.timestamp)}
                    </TableCell>
                    <TableCell>{log.adminUserEmail}</TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{log.actionType}</div>
                        <div className="text-sm text-muted-foreground">{log.actionDescription}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {log.resourceType}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {log.targetOrganizationId ? (
                        <div className="text-sm truncate max-w-[150px]">
                          {organizations?.organizations?.find((org: EnterpriseOrganization) => org.id === log.targetOrganizationId)?.name || log.targetOrganizationId}
                        </div>
                      ) : (
                        <span className="text-muted-foreground">System</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {log.success ? (
                        <Badge className="bg-green-100 text-green-800">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Success
                        </Badge>
                      ) : (
                        <Badge className="bg-red-100 text-red-800">
                          <XCircle className="h-3 w-3 mr-1" />
                          Failed
                        </Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );

  // ================================================================================
  // FORM COMPONENTS
  // ================================================================================

  const CreateApiKeyForm = ({ onSubmit }: { onSubmit: (data: any) => void }) => {
    const [formData, setFormData] = useState({
      keyName: '',
      description: '',
      permissions: [] as string[],
      requestsPerDay: 1000,
      expiresAt: ''
    });

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      onSubmit(formData);
    };

    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="keyName">Key Name</Label>
          <Input
            id="keyName"
            value={formData.keyName}
            onChange={(e) => setFormData({ ...formData, keyName: e.target.value })}
            placeholder="e.g., Production API Key"
            required
            data-testid="input-api-key-name"
          />
        </div>
        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Describe the purpose of this API key"
            data-testid="textarea-api-key-description"
          />
        </div>
        <div>
          <Label htmlFor="requestsPerDay">Requests Per Day</Label>
          <Input
            id="requestsPerDay"
            type="number"
            value={formData.requestsPerDay}
            onChange={(e) => setFormData({ ...formData, requestsPerDay: parseInt(e.target.value) })}
            data-testid="input-api-key-rate-limit"
          />
        </div>
        <div>
          <Label htmlFor="expiresAt">Expiration Date (Optional)</Label>
          <Input
            id="expiresAt"
            type="date"
            value={formData.expiresAt}
            onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })}
            data-testid="input-api-key-expiration"
          />
        </div>
        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => {}}>
            Cancel
          </Button>
          <Button type="submit" disabled={createApiKeyMutation.isPending} data-testid="button-submit-api-key">
            {createApiKeyMutation.isPending ? 'Creating...' : 'Create API Key'}
          </Button>
        </div>
      </form>
    );
  };

  const WebhookForm = ({ onSubmit }: { onSubmit: (data: any) => void }) => {
    const [formData, setFormData] = useState({
      webhookUrl: '',
      eventTypes: [] as string[],
      webhookSecret: ''
    });

    const eventTypeOptions = [
      'api_limit_reached',
      'payment_processed',
      'data_export_ready',
      'rate_limit_exceeded',
      'api_key_created',
      'billing_issue'
    ];

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      onSubmit(formData);
    };

    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="webhookUrl">Webhook URL</Label>
          <Input
            id="webhookUrl"
            value={formData.webhookUrl}
            onChange={(e) => setFormData({ ...formData, webhookUrl: e.target.value })}
            placeholder="https://your-domain.com/webhook"
            required
            data-testid="input-webhook-url"
          />
        </div>
        <div>
          <Label>Event Types</Label>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {eventTypeOptions.map((event) => (
              <div key={event} className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id={event}
                  checked={formData.eventTypes.includes(event)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setFormData({ ...formData, eventTypes: [...formData.eventTypes, event] });
                    } else {
                      setFormData({ ...formData, eventTypes: formData.eventTypes.filter(t => t !== event) });
                    }
                  }}
                  data-testid={`checkbox-event-${event}`}
                />
                <Label htmlFor={event} className="text-sm">{event}</Label>
              </div>
            ))}
          </div>
        </div>
        <div>
          <Label htmlFor="webhookSecret">Webhook Secret (Optional)</Label>
          <Input
            id="webhookSecret"
            value={formData.webhookSecret}
            onChange={(e) => setFormData({ ...formData, webhookSecret: e.target.value })}
            placeholder="Secret for webhook signature verification"
            data-testid="input-webhook-secret"
          />
        </div>
        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => {}}>
            Cancel
          </Button>
          <Button type="submit" disabled={createWebhookMutation.isPending} data-testid="button-submit-webhook">
            {createWebhookMutation.isPending ? 'Creating...' : 'Create Webhook'}
          </Button>
        </div>
      </form>
    );
  };

  const BillingConfigForm = ({ billing, onSubmit }: { billing: BillingInfo; onSubmit: (data: any) => void }) => {
    const [formData, setFormData] = useState({
      monthlyApiLimit: billing.monthlyApiLimit,
      billingEmail: billing.billingEmail,
      allowOverage: false
    });

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      onSubmit(formData);
    };

    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="monthlyApiLimit">Monthly API Limit</Label>
            <Input
              id="monthlyApiLimit"
              type="number"
              value={formData.monthlyApiLimit}
              onChange={(e) => setFormData({ ...formData, monthlyApiLimit: parseInt(e.target.value) })}
              data-testid="input-monthly-api-limit"
            />
          </div>
          <div>
            <Label htmlFor="billingEmail">Billing Email</Label>
            <Input
              id="billingEmail"
              type="email"
              value={formData.billingEmail}
              onChange={(e) => setFormData({ ...formData, billingEmail: e.target.value })}
              data-testid="input-billing-email"
            />
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Switch
            id="allowOverage"
            checked={formData.allowOverage}
            onCheckedChange={(checked) => setFormData({ ...formData, allowOverage: checked })}
            data-testid="switch-allow-overage"
          />
          <Label htmlFor="allowOverage">Allow overage charges</Label>
        </div>
        <div className="flex justify-end">
          <Button type="submit" data-testid="button-submit-billing-config">
            Update Configuration
          </Button>
        </div>
      </form>
    );
  };

  const RateLimitForm = ({ rateLimit, onSubmit }: { rateLimit: RateLimitConfig; onSubmit: (data: any) => void }) => {
    const [formData, setFormData] = useState({
      policy: rateLimit?.policy || 'flexible',
      requestsPerSecond: rateLimit?.requestsPerSecond || 10,
      requestsPerMinute: rateLimit?.requestsPerMinute || 60,
      requestsPerHour: rateLimit?.requestsPerHour || 1000,
      allowBursts: rateLimit?.allowBursts === true
    });

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      onSubmit(formData);
    };

    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="policy">Rate Limiting Policy</Label>
          <Select value={formData.policy} onValueChange={(value: "strict" | "flexible" | "burst_allowed" | "custom") => setFormData({ ...formData, policy: value })}>
            <SelectTrigger data-testid="select-rate-limit-policy">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="strict">Strict</SelectItem>
              <SelectItem value="flexible">Flexible</SelectItem>
              <SelectItem value="burst_allowed">Burst Allowed</SelectItem>
              <SelectItem value="custom">Custom</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <Label htmlFor="requestsPerSecond">Requests/Second</Label>
            <Input
              id="requestsPerSecond"
              type="number"
              value={formData.requestsPerSecond}
              onChange={(e) => setFormData({ ...formData, requestsPerSecond: parseInt(e.target.value) })}
              data-testid="input-requests-per-second"
            />
          </div>
          <div>
            <Label htmlFor="requestsPerMinute">Requests/Minute</Label>
            <Input
              id="requestsPerMinute"
              type="number"
              value={formData.requestsPerMinute}
              onChange={(e) => setFormData({ ...formData, requestsPerMinute: parseInt(e.target.value) })}
              data-testid="input-requests-per-minute"
            />
          </div>
          <div>
            <Label htmlFor="requestsPerHour">Requests/Hour</Label>
            <Input
              id="requestsPerHour"
              type="number"
              value={formData.requestsPerHour}
              onChange={(e) => setFormData({ ...formData, requestsPerHour: parseInt(e.target.value) })}
              data-testid="input-requests-per-hour"
            />
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Switch
            id="allowBursts"
            checked={formData.allowBursts}
            onCheckedChange={(checked) => setFormData({ ...formData, allowBursts: checked })}
            data-testid="switch-allow-bursts"
          />
          <Label htmlFor="allowBursts">Allow burst traffic</Label>
        </div>
        <div className="flex justify-end">
          <Button type="submit" disabled={updateRateLimitMutation.isPending} data-testid="button-submit-rate-limit">
            {updateRateLimitMutation.isPending ? 'Updating...' : 'Update Rate Limits'}
          </Button>
        </div>
      </form>
    );
  };

  // ================================================================================
  // MAIN RENDER
  // ================================================================================

  return (
    <div className="min-h-screen bg-background p-6" data-testid="enterprise-api-management-console">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="border-b pb-6">
          <h1 className="text-3xl font-bold tracking-tight">Enterprise API Management Console</h1>
          <p className="text-muted-foreground mt-2">
            Comprehensive administrative control over enterprise infrastructure, API keys, billing, and monitoring.
          </p>
        </div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-6" data-testid="main-tabs">
            <TabsTrigger value="dashboard" className="flex items-center gap-2" data-testid="tab-dashboard">
              <BarChart3 className="h-4 w-4" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="organizations" className="flex items-center gap-2" data-testid="tab-organizations">
              <Building2 className="h-4 w-4" />
              Organizations
            </TabsTrigger>
            <TabsTrigger value="api-keys" className="flex items-center gap-2" data-testid="tab-api-keys">
              <Key className="h-4 w-4" />
              API Keys
            </TabsTrigger>
            <TabsTrigger value="billing" className="flex items-center gap-2" data-testid="tab-billing">
              <CreditCard className="h-4 w-4" />
              Billing
            </TabsTrigger>
            <TabsTrigger value="webhooks" className="flex items-center gap-2" data-testid="tab-webhooks">
              <Webhook className="h-4 w-4" />
              Webhooks
            </TabsTrigger>
            <TabsTrigger value="audit" className="flex items-center gap-2" data-testid="tab-audit">
              <FileText className="h-4 w-4" />
              Audit
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard">
            {renderDashboard()}
          </TabsContent>

          <TabsContent value="organizations">
            {renderOrganizations()}
          </TabsContent>

          <TabsContent value="api-keys">
            {renderApiKeys()}
          </TabsContent>

          <TabsContent value="billing">
            {renderBilling()}
          </TabsContent>

          <TabsContent value="webhooks">
            {renderWebhooks()}
          </TabsContent>

          <TabsContent value="audit">
            {renderAuditLogs()}
          </TabsContent>

          {/* Rate Limiting moved to a sub-section since space is limited */}
          <TabsContent value="rate-limiting">
            {renderRateLimiting()}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}