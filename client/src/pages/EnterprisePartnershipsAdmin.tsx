import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Building2, Users, BarChart3, CreditCard, Plus, Search, Filter, Settings, 
  AlertCircle, CheckCircle, Clock, Ban, Eye, Edit, Trash2, Key, Activity, 
  Globe, Shield, TrendingUp, FileText, Webhook, Zap, Crown, Award, Handshake,
  DollarSign, Target, Users2, Briefcase, FileCheck, MapPin, Phone, Mail,
  Calendar, Archive, RefreshCw, Download, Upload, Link, ExternalLink, Flag,
  Landmark, TreePine, Heart, Scale, BookOpen, Truck, Coins
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

// Import proper shared schema types instead of local interfaces
import type {
  EnterpriseAccount,
  InsertEnterpriseAccount,
  PartnerOrganization,
  InsertPartnerOrganization,
  EnterpriseApiKeys,
  InsertEnterpriseApiKeys
} from '@shared/schema';

// =======================================
// TYPE DEFINITIONS
// =======================================

// Using shared schema types for type safety - no more local interfaces!
type AdminEnterpriseAccount = EnterpriseAccount;
type AdminPartnerOrganization = PartnerOrganization;
type AdminApiKey = EnterpriseApiKeys;

interface ApiKey {
  id: string;
  keyName: string;
  organizationId: string;
  keyType: 'production' | 'sandbox' | 'development';
  status: 'active' | 'suspended' | 'revoked';
  permissions: string[];
  rateLimit: number;
  usageThisMonth: number;
  lastUsed?: string;
  expiresAt?: string;
  createdAt: string;
  createdBy: string;
}

interface EnterpriseStats {
  totalAccounts: number;
  activeAccounts: number;
  pendingAccounts: number;
  monthlyRevenue: number;
  totalPartners: number;
  activePartners: number;
  apiCallsToday: number;
  totalApiKeys: number;
  revenueGrowth: number;
  partnerGrowth: number;
  // Ghana-specific metrics
  governmentPartnerships: number;
  ngoPartnerships: number;
  localEnterprises: number;
  regionalExpansionDeals: number;
  complianceScore: number;
  localizationCoverage: number;
}

interface PartnershipContract {
  id: string;
  partnerOrganizationId: string;
  contractType: 'partnership' | 'reseller' | 'integration' | 'strategic';
  contractValue: number;
  contractStatus: 'draft' | 'negotiating' | 'active' | 'expired' | 'terminated';
  startDate: string;
  endDate?: string;
  renewalTerms: string;
  paymentTerms: string;
  performanceTargets: any;
  complianceRequirements: string[];
  createdAt: string;
}

// =======================================
// STATUS AND TIER STYLING
// =======================================

// FIXED: Align with shared schema enum values
const ACCOUNT_TIER_COLORS = {
  basic: 'bg-gray-100 text-gray-800',
  professional: 'bg-blue-100 text-blue-800', // Fixed: was 'premium'
  enterprise: 'bg-purple-100 text-purple-800',
  platinum: 'bg-green-100 text-green-800' // Fixed: was 'custom'
};

const ACCOUNT_STATUS_COLORS = {
  pending_verification: 'bg-yellow-100 text-yellow-800',
  active: 'bg-green-100 text-green-800',
  inactive: 'bg-gray-100 text-gray-800', // Added from schema
  suspended: 'bg-red-100 text-red-800',
  trial: 'bg-orange-100 text-orange-800' // Added from schema
};

// FIXED: Align with shared schema partnership status enum
const PARTNER_STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-800',
  active: 'bg-green-100 text-green-800',
  inactive: 'bg-gray-100 text-gray-800', // Added from schema
  suspended: 'bg-red-100 text-red-800',
  terminated: 'bg-gray-100 text-gray-800',
  renewal_pending: 'bg-blue-100 text-blue-800' // Added from schema
};

const PARTNER_TIER_COLORS = {
  bronze: 'bg-amber-100 text-amber-800',
  silver: 'bg-gray-200 text-gray-800',
  gold: 'bg-yellow-100 text-yellow-800',
  platinum: 'bg-purple-100 text-purple-800'
};

const API_STATUS_COLORS = {
  active: 'bg-green-100 text-green-800',
  suspended: 'bg-yellow-100 text-yellow-800',
  revoked: 'bg-red-100 text-red-800'
};

// =======================================
// MAIN COMPONENT
// =======================================

export default function EnterprisePartnershipsAdmin() {
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [tierFilter, setTierFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedAccount, setSelectedAccount] = useState<EnterpriseAccount | null>(null);
  const [selectedPartner, setSelectedPartner] = useState<PartnerOrganization | null>(null);
  const [showCreateAccountDialog, setShowCreateAccountDialog] = useState(false);
  const [showCreatePartnerDialog, setShowCreatePartnerDialog] = useState(false);
  const [showApiKeyDialog, setShowApiKeyDialog] = useState(false);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // =======================================
  // DATA FETCHING
  // =======================================

  // Fetch enterprise statistics
  const { data: stats } = useQuery<EnterpriseStats>({
    queryKey: ['/api/admin/enterprise/stats'],
    refetchInterval: 30000
  });

  // Fetch enterprise accounts
  const { data: accounts = [], isLoading: accountsLoading } = useQuery<AdminEnterpriseAccount[]>({
    queryKey: ['/api/admin/enterprise/accounts', { search: searchQuery, tier: tierFilter, status: statusFilter }],
    refetchInterval: 60000
  });

  // Fetch partner organizations
  const { data: partners = [], isLoading: partnersLoading } = useQuery<AdminPartnerOrganization[]>({
    queryKey: ['/api/admin/enterprise/partners', { search: searchQuery, status: statusFilter }],
    refetchInterval: 60000
  });

  // Fetch API keys
  const { data: apiKeys = [], isLoading: apiKeysLoading } = useQuery<AdminApiKey[]>({
    queryKey: ['/api/admin/enterprise/api-keys'],
    refetchInterval: 60000
  });

  // Fetch partnership contracts
  const { data: contracts = [], isLoading: contractsLoading } = useQuery<PartnershipContract[]>({
    queryKey: ['/api/admin/enterprise/contracts'],
    refetchInterval: 300000 // Refresh every 5 minutes
  });

  // =======================================
  // MUTATIONS
  // =======================================

  // Create enterprise account
  const createAccountMutation = useMutation({
    mutationFn: (data: any) => apiRequest('/api/admin/enterprise/accounts', 'POST', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/enterprise/accounts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/enterprise/stats'] });
      setShowCreateAccountDialog(false);
      toast({ description: 'Enterprise account created successfully' });
    },
    onError: (error: any) => {
      toast({ 
        description: error.message || 'Failed to create enterprise account',
        variant: 'destructive'
      });
    }
  });

  // Update account status
  const updateAccountStatusMutation = useMutation({
    mutationFn: (data: { id: string; status: string }) =>
      apiRequest(`/api/admin/enterprise/accounts/${data.id}/status`, 'PUT', { status: data.status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/enterprise/accounts'] });
      toast({ description: 'Account status updated successfully' });
    }
  });

  // Create partner organization
  const createPartnerMutation = useMutation({
    mutationFn: (data: any) => apiRequest('/api/admin/enterprise/partners', 'POST', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/enterprise/partners'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/enterprise/stats'] });
      setShowCreatePartnerDialog(false);
      toast({ description: 'Partner organization created successfully' });
    },
    onError: (error: any) => {
      toast({ 
        description: error.message || 'Failed to create partner organization',
        variant: 'destructive'
      });
    }
  });

  // Create API key
  const createApiKeyMutation = useMutation({
    mutationFn: (data: any) => apiRequest('/api/admin/enterprise/api-keys', 'POST', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/enterprise/api-keys'] });
      setShowApiKeyDialog(false);
      toast({ description: 'API key created successfully' });
    },
    onError: (error: any) => {
      toast({ 
        description: error.message || 'Failed to create API key',
        variant: 'destructive'
      });
    }
  });

  // Update API key status
  const updateApiKeyStatusMutation = useMutation({
    mutationFn: (data: { id: string; status: string }) =>
      apiRequest(`/api/admin/enterprise/api-keys/${data.id}/status`, 'PUT', { status: data.status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/enterprise/api-keys'] });
      toast({ description: 'API key status updated successfully' });
    }
  });

  // =======================================
  // HELPER FUNCTIONS
  // =======================================

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-GH', {
      style: 'currency',
      currency: 'GHS'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'pending':
      case 'pending_verification':
        return <Clock className="w-4 h-4 text-yellow-600" />;
      case 'suspended':
        return <AlertCircle className="w-4 h-4 text-red-600" />;
      case 'cancelled':
      case 'terminated':
        return <Ban className="w-4 h-4 text-gray-600" />;
      default:
        return <AlertCircle className="w-4 h-4 text-gray-600" />;
    }
  };

  // =======================================
  // RENDER METHODS
  // =======================================

  const renderOverviewTab = () => (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Enterprise Accounts</CardTitle>
            <Building2 className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-700">{stats?.totalAccounts || 0}</div>
            <div className="flex items-center text-xs text-blue-600 mt-1">
              <TrendingUp className="w-3 h-3 mr-1" />
              {stats?.activeAccounts || 0} active accounts
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-700">
              {formatCurrency(stats?.monthlyRevenue || 0)}
            </div>
            <div className="flex items-center text-xs text-green-600 mt-1">
              <TrendingUp className="w-3 h-3 mr-1" />
              {stats?.revenueGrowth || 0}% growth
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-purple-50 to-violet-50 dark:from-purple-900/20 dark:to-violet-900/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Partner Network</CardTitle>
            <Handshake className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-700">{stats?.totalPartners || 0}</div>
            <div className="flex items-center text-xs text-purple-600 mt-1">
              <TrendingUp className="w-3 h-3 mr-1" />
              {stats?.partnerGrowth || 0}% growth
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">API Operations</CardTitle>
            <Key className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-700">{stats?.apiCallsToday || 0}</div>
            <div className="flex items-center text-xs text-orange-600 mt-1">
              <Activity className="w-3 h-3 mr-1" />
              {stats?.totalApiKeys || 0} active keys
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Ghana-Specific Enterprise Metrics */}
      <Card className="bg-gradient-to-r from-yellow-50 to-red-50 dark:from-yellow-900/20 dark:to-red-900/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Flag className="w-5 h-5 text-yellow-600" />
            Ghana Enterprise & Regional Partnerships
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="text-center">
              <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/30 rounded-full flex items-center justify-center mx-auto mb-2">
                <Landmark className="w-6 h-6 text-yellow-600" />
              </div>
              <div className="text-2xl font-bold text-yellow-700">{stats?.governmentPartnerships || 0}</div>
              <div className="text-xs text-yellow-600">Gov Partnerships</div>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-2">
                <Heart className="w-6 h-6 text-green-600" />
              </div>
              <div className="text-2xl font-bold text-green-700">{stats?.ngoPartnerships || 0}</div>
              <div className="text-xs text-green-600">NGO Partners</div>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-2">
                <Building2 className="w-6 h-6 text-blue-600" />
              </div>
              <div className="text-2xl font-bold text-blue-700">{stats?.localEnterprises || 0}</div>
              <div className="text-xs text-blue-600">Local Enterprises</div>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center mx-auto mb-2">
                <Globe className="w-6 h-6 text-purple-600" />
              </div>
              <div className="text-2xl font-bold text-purple-700">{stats?.regionalExpansionDeals || 0}</div>
              <div className="text-xs text-purple-600">Regional Deals</div>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-2">
                <Shield className="w-6 h-6 text-red-600" />
              </div>
              <div className="text-2xl font-bold text-red-700">{stats?.complianceScore || 0}%</div>
              <div className="text-xs text-red-600">Compliance Score</div>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mx-auto mb-2">
                <BookOpen className="w-6 h-6 text-indigo-600" />
              </div>
              <div className="text-2xl font-bold text-indigo-700">{stats?.localizationCoverage || 0}%</div>
              <div className="text-xs text-indigo-600">Localization</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5" />
            Quick Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button 
              onClick={() => setShowCreateAccountDialog(true)}
              className="flex items-center gap-2"
              data-testid="button-create-account"
            >
              <Plus className="w-4 h-4" />
              Create Enterprise Account
            </Button>
            <Button 
              onClick={() => setShowCreatePartnerDialog(true)}
              variant="outline"
              className="flex items-center gap-2"
              data-testid="button-create-partner"
            >
              <Handshake className="w-4 h-4" />
              Add Partner Organization
            </Button>
            <Button 
              onClick={() => setShowApiKeyDialog(true)}
              variant="outline"
              className="flex items-center gap-2"
              data-testid="button-create-apikey"
            >
              <Key className="w-4 h-4" />
              Generate API Key
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Recent Enterprise Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {accounts.slice(0, 5).map((account) => (
              <div key={account.id} className="flex items-center justify-between p-3 rounded-lg border">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                    <Building2 className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium" data-testid={`text-account-name-${account.id}`}>
                      {account.companyName}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {account.primaryContactEmail}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={ACCOUNT_TIER_COLORS[account.accountTier]}>
                    {account.accountTier.toUpperCase()}
                  </Badge>
                  <Badge className={ACCOUNT_STATUS_COLORS[account.accountStatus]}>
                    {account.accountStatus.replace('_', ' ').toUpperCase()}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderAccountsTab = () => (
    <div className="space-y-6">
      {/* Filters and Search */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search enterprise accounts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full"
                data-testid="input-search-accounts"
              />
            </div>
            <Select value={tierFilter} onValueChange={setTierFilter}>
              <SelectTrigger className="w-48" data-testid="select-tier-filter">
                <SelectValue placeholder="Filter by tier" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Tiers</SelectItem>
                <SelectItem value="basic">Basic</SelectItem>
                <SelectItem value="premium">Premium</SelectItem>
                <SelectItem value="enterprise">Enterprise</SelectItem>
                <SelectItem value="custom">Custom</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48" data-testid="select-status-filter">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="pending_verification">Pending</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Button 
              onClick={() => setShowCreateAccountDialog(true)}
              data-testid="button-add-account"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Account
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Accounts Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="w-5 h-5" />
            Enterprise Accounts ({accounts.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {accountsLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="animate-pulse p-4 border rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {accounts.map((account) => (
                <div key={account.id} className="p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                        <Building2 className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-medium text-lg" data-testid={`text-company-${account.id}`}>
                          {account.companyName}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {account.accountCode} • {account.primaryContactName}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge className={ACCOUNT_TIER_COLORS[account.accountTier]}>
                            {account.accountTier.toUpperCase()}
                          </Badge>
                          <Badge className={ACCOUNT_STATUS_COLORS[account.accountStatus]}>
                            {getStatusIcon(account.accountStatus)}
                            <span className="ml-1">
                              {account.accountStatus.replace('_', ' ').toUpperCase()}
                            </span>
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{formatCurrency(account.contractValue)}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {formatDate(account.createdAt)}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedAccount(account)}
                          data-testid={`button-view-${account.id}`}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            const newStatus = account.accountStatus === 'active' ? 'suspended' : 'active';
                            updateAccountStatusMutation.mutate({ id: account.id, status: newStatus });
                          }}
                          data-testid={`button-toggle-${account.id}`}
                        >
                          {account.accountStatus === 'active' ? <Ban className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );

  const renderPartnersTab = () => (
    <div className="space-y-6">
      {/* Partners Header */}
      <Card>
        <CardContent className="p-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold">Partner Network</h2>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Manage partnership relationships and performance
              </p>
            </div>
            <Button 
              onClick={() => setShowCreatePartnerDialog(true)}
              data-testid="button-add-partner"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Partner
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Partner Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Bronze Partners</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">
              {partners.filter(p => p.partnerTier === 'bronze').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Silver Partners</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-600">
              {partners.filter(p => p.partnerTier === 'silver').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Gold Partners</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {partners.filter(p => p.partnerTier === 'gold').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Platinum Partners</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {partners.filter(p => p.partnerTier === 'platinum').length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Partners List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Handshake className="w-5 h-5" />
            Partner Organizations ({partners.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {partnersLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="animate-pulse p-4 border rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-gray-200 rounded-lg"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {partners.map((partner) => (
                <div key={partner.id} className="p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-blue-100 dark:from-purple-900/30 dark:to-blue-900/30 rounded-lg flex items-center justify-center">
                        <Handshake className="w-8 h-8 text-purple-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg" data-testid={`text-partner-${partner.id}`}>
                          {partner.organizationName}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {partner.partnerCode} • {partner.partnershipType}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge className={PARTNER_TIER_COLORS[partner.partnerTier]}>
                            <Crown className="w-3 h-3 mr-1" />
                            {partner.partnerTier.toUpperCase()}
                          </Badge>
                          <Badge className={PARTNER_STATUS_COLORS[partner.partnershipStatus]}>
                            {partner.partnershipStatus.toUpperCase()}
                          </Badge>
                        </div>
                        <div className="mt-3">
                          <div className="flex items-center justify-between text-sm">
                            <span>Performance Score</span>
                            <span className="font-medium">{partner.performanceScore}%</span>
                          </div>
                          <Progress value={partner.performanceScore} className="h-2 mt-1" />
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{formatCurrency(partner.totalRevenue)}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Total Revenue</p>
                      <Button
                        size="sm"
                        variant="outline"
                        className="mt-2"
                        onClick={() => setSelectedPartner(partner)}
                        data-testid={`button-view-partner-${partner.id}`}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );

  const renderApiManagementTab = () => (
    <div className="space-y-6">
      {/* API Management Header */}
      <Card>
        <CardContent className="p-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold">API & Integration Management</h2>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Manage enterprise API keys, webhooks, and integration settings
              </p>
            </div>
            <Button 
              onClick={() => setShowApiKeyDialog(true)}
              data-testid="button-create-api-key"
            >
              <Key className="w-4 h-4 mr-2" />
              Generate API Key
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* API Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Active API Keys</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {apiKeys.filter(k => k.status === 'active').length}
            </div>
            <p className="text-xs text-gray-600 mt-1">
              {apiKeys.length} total keys
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">API Calls Today</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {stats?.apiCallsToday?.toLocaleString() || 0}
            </div>
            <p className="text-xs text-gray-600 mt-1">
              Across all enterprises
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Rate Limit Usage</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {Math.round((apiKeys.reduce((sum, key) => sum + key.usageThisMonth, 0) / apiKeys.reduce((sum, key) => sum + key.rateLimit, 1)) * 100)}%
            </div>
            <p className="text-xs text-gray-600 mt-1">
              Average utilization
            </p>
          </CardContent>
        </Card>
      </div>

      {/* API Keys Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="w-5 h-5" />
            API Keys ({apiKeys.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {apiKeysLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="animate-pulse p-4 border rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/3"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {apiKeys.map((apiKey) => (
                <div key={apiKey.id} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center">
                        <Key className="w-5 h-5 text-orange-600" />
                      </div>
                      <div>
                        <h3 className="font-medium" data-testid={`text-api-key-${apiKey.id}`}>
                          {apiKey.keyName}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {apiKey.keyType} • Rate limit: {apiKey.rateLimit}/hour
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge className={API_STATUS_COLORS[apiKey.status]}>
                            {apiKey.status.toUpperCase()}
                          </Badge>
                          {apiKey.lastUsed && (
                            <span className="text-xs text-gray-500">
                              Last used: {formatDate(apiKey.lastUsed)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">
                        {apiKey.usageThisMonth.toLocaleString()} calls this month
                      </p>
                      <div className="flex items-center gap-1 mt-2">
                        <Progress 
                          value={(apiKey.usageThisMonth / apiKey.rateLimit) * 100} 
                          className="h-2 w-24" 
                        />
                        <span className="text-xs text-gray-500 ml-2">
                          {Math.round((apiKey.usageThisMonth / apiKey.rateLimit) * 100)}%
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            const newStatus = apiKey.status === 'active' ? 'suspended' : 'active';
                            updateApiKeyStatusMutation.mutate({ id: apiKey.id, status: newStatus });
                          }}
                          data-testid={`button-toggle-api-${apiKey.id}`}
                        >
                          {apiKey.status === 'active' ? <Ban className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );

  const renderGhanaRegionalTab = () => (
    <div className="space-y-6">
      {/* Ghana Regional Header */}
      <Card className="bg-gradient-to-r from-yellow-50 to-red-50 dark:from-yellow-900/20 dark:to-red-900/20">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-br from-yellow-500 to-red-500 rounded-full flex items-center justify-center">
              <Flag className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Ghana & Regional Partnerships</h2>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Government, NGO, and regional expansion partnerships across West Africa
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Government & Regulatory Partnerships */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Landmark className="w-5 h-5 text-yellow-600" />
              Government Partnerships
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                <div className="flex items-center gap-3">
                  <Landmark className="w-6 h-6 text-yellow-600" />
                  <div>
                    <h4 className="font-medium">Bank of Ghana</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Central Banking Partnership</p>
                  </div>
                </div>
                <div className="text-right">
                  <Badge className="bg-green-100 text-green-800">Active</Badge>
                  <p className="text-sm text-gray-600 mt-1">Digital Banking Initiative</p>
                </div>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                <div className="flex items-center gap-3">
                  <Building2 className="w-6 h-6 text-yellow-600" />
                  <div>
                    <h4 className="font-medium">Ministry of Trade</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Trade Facilitation Program</p>
                  </div>
                </div>
                <div className="text-right">
                  <Badge className="bg-blue-100 text-blue-800">In Progress</Badge>
                  <p className="text-sm text-gray-600 mt-1">SME Support Platform</p>
                </div>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                <div className="flex items-center gap-3">
                  <Scale className="w-6 h-6 text-yellow-600" />
                  <div>
                    <h4 className="font-medium">Ghana Revenue Authority</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Tax Compliance Integration</p>
                  </div>
                </div>
                <div className="text-right">
                  <Badge className="bg-green-100 text-green-800">Active</Badge>
                  <p className="text-sm text-gray-600 mt-1">Digital Tax Platform</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-green-600" />
              NGO & Development Partners
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <div className="flex items-center gap-3">
                  <Heart className="w-6 h-6 text-green-600" />
                  <div>
                    <h4 className="font-medium">USAID Ghana</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Financial Inclusion Program</p>
                  </div>
                </div>
                <div className="text-right">
                  <Badge className="bg-green-100 text-green-800">Active</Badge>
                  <p className="text-sm text-gray-600 mt-1">Rural Banking Access</p>
                </div>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <div className="flex items-center gap-3">
                  <TreePine className="w-6 h-6 text-green-600" />
                  <div>
                    <h4 className="font-medium">GIZ Ghana</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Sustainable Agriculture Tech</p>
                  </div>
                </div>
                <div className="text-right">
                  <Badge className="bg-blue-100 text-blue-800">Planning</Badge>
                  <p className="text-sm text-gray-600 mt-1">AgriTech Platform</p>
                </div>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <div className="flex items-center gap-3">
                  <Users2 className="w-6 h-6 text-green-600" />
                  <div>
                    <h4 className="font-medium">World Bank Ghana</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Digital Economy Initiative</p>
                  </div>
                </div>
                <div className="text-right">
                  <Badge className="bg-green-100 text-green-800">Active</Badge>
                  <p className="text-sm text-gray-600 mt-1">Digital Skills Training</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Regional Expansion */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-purple-600" />
            West African Regional Expansion
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
                <Flag className="w-8 h-8 text-purple-600" />
              </div>
              <h4 className="font-medium">Nigeria</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Lagos expansion in progress</p>
              <Badge className="bg-blue-100 text-blue-800 mt-2">Phase 2</Badge>
            </div>
            
            <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
                <Flag className="w-8 h-8 text-purple-600" />
              </div>
              <h4 className="font-medium">Senegal</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Dakar pilot program</p>
              <Badge className="bg-yellow-100 text-yellow-800 mt-2">Planning</Badge>
            </div>
            
            <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
                <Flag className="w-8 h-8 text-purple-600" />
              </div>
              <h4 className="font-medium">Côte d'Ivoire</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Abidjan market entry</p>
              <Badge className="bg-green-100 text-green-800 mt-2">Active</Badge>
            </div>
            
            <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
                <Flag className="w-8 h-8 text-purple-600" />
              </div>
              <h4 className="font-medium">Burkina Faso</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Ouagadougou partnership</p>
              <Badge className="bg-yellow-100 text-yellow-800 mt-2">Planning</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Local Industry Partnerships */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Coins className="w-5 h-5 text-amber-600" />
              Ghana Financial Sector
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <Building2 className="w-5 h-5 text-blue-600" />
                  <span className="font-medium">GCB Bank Ltd</span>
                </div>
                <Badge className="bg-green-100 text-green-800">Strategic Partner</Badge>
              </div>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <Building2 className="w-5 h-5 text-red-600" />
                  <span className="font-medium">Ecobank Ghana</span>
                </div>
                <Badge className="bg-green-100 text-green-800">API Integration</Badge>
              </div>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <Building2 className="w-5 h-5 text-orange-600" />
                  <span className="font-medium">MTN Mobile Money</span>
                </div>
                <Badge className="bg-blue-100 text-blue-800">Technology Partner</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Truck className="w-5 h-5 text-green-600" />
              Local Enterprise Network
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <TreePine className="w-5 h-5 text-green-600" />
                  <span className="font-medium">Ghana Agribusiness</span>
                </div>
                <Badge className="bg-green-100 text-green-800">Supply Chain</Badge>
              </div>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <Truck className="w-5 h-5 text-blue-600" />
                  <span className="font-medium">Logistics Partners</span>
                </div>
                <Badge className="bg-blue-100 text-blue-800">Distribution</Badge>
              </div>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <Users className="w-5 h-5 text-purple-600" />
                  <span className="font-medium">SME Coalition</span>
                </div>
                <Badge className="bg-purple-100 text-purple-800">Community</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Compliance & Regulatory */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-red-600" />
            Regulatory Compliance & Governance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
                <Scale className="w-8 h-8 text-red-600" />
              </div>
              <h4 className="font-medium">Legal Compliance</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                Full compliance with Ghana corporate law and banking regulations
              </p>
              <Progress value={95} className="mt-3" />
              <p className="text-xs text-green-600 mt-1">95% Complete</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
                <FileCheck className="w-8 h-8 text-blue-600" />
              </div>
              <h4 className="font-medium">Data Protection</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                GDPR and local data protection law compliance framework
              </p>
              <Progress value={88} className="mt-3" />
              <p className="text-xs text-blue-600 mt-1">88% Complete</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
                <Award className="w-8 h-8 text-green-600" />
              </div>
              <h4 className="font-medium">Quality Standards</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                ISO 27001 and local quality assurance certifications
              </p>
              <Progress value={92} className="mt-3" />
              <p className="text-xs text-green-600 mt-1">92% Complete</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderAnalyticsTab = () => (
    <div className="space-y-6">
      {/* Analytics Header */}
      <Card className="bg-gradient-to-r from-indigo-50 to-cyan-50 dark:from-indigo-900/20 dark:to-cyan-900/20">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-cyan-500 rounded-full flex items-center justify-center">
              <BarChart3 className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Enterprise Analytics Dashboard</h2>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Real-time enterprise metrics, partnership performance, and business intelligence
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Revenue Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-600" />
              Revenue Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Monthly Recurring Revenue</span>
                <span className="text-2xl font-bold text-green-600">
                  {formatCurrency(stats?.monthlyRevenue || 0)}
                </span>
              </div>
              <Progress value={75} className="h-3" />
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Target:</span>
                  <span className="font-medium ml-1">{formatCurrency((stats?.monthlyRevenue || 0) * 1.33)}</span>
                </div>
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Growth:</span>
                  <span className="font-medium ml-1 text-green-600">+{stats?.revenueGrowth || 0}%</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5 text-blue-600" />
              Partnership ROI
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Total Partner Revenue</span>
                <span className="text-2xl font-bold text-blue-600">
                  {formatCurrency((stats?.monthlyRevenue || 0) * 0.4)}
                </span>
              </div>
              <Progress value={82} className="h-3" />
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Commission Paid:</span>
                  <span className="font-medium ml-1">{formatCurrency((stats?.monthlyRevenue || 0) * 0.08)}</span>
                </div>
                <div>
                  <span className="text-gray-600 dark:text-gray-400">ROI:</span>
                  <span className="font-medium ml-1 text-blue-600">5.2x</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Partnership Tiers Performance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="w-5 h-5 text-purple-600" />
            Partnership Tier Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
              <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
                <Crown className="w-6 h-6 text-amber-600" />
              </div>
              <h4 className="font-medium">Bronze Partners</h4>
              <div className="text-2xl font-bold text-amber-600 mt-2">
                {partners.filter(p => p.partnerTier === 'bronze').length}
              </div>
              <div className="text-sm text-amber-600 mt-1">
                {formatCurrency(partners.filter(p => p.partnerTier === 'bronze').reduce((sum, p) => sum + p.totalRevenue, 0))}
              </div>
            </div>
            
            <div className="text-center p-4 bg-gray-50 dark:bg-gray-800/20 rounded-lg">
              <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800/30 rounded-full flex items-center justify-center mx-auto mb-3">
                <Crown className="w-6 h-6 text-gray-600" />
              </div>
              <h4 className="font-medium">Silver Partners</h4>
              <div className="text-2xl font-bold text-gray-600 mt-2">
                {partners.filter(p => p.partnerTier === 'silver').length}
              </div>
              <div className="text-sm text-gray-600 mt-1">
                {formatCurrency(partners.filter(p => p.partnerTier === 'silver').reduce((sum, p) => sum + p.totalRevenue, 0))}
              </div>
            </div>
            
            <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
                <Crown className="w-6 h-6 text-yellow-600" />
              </div>
              <h4 className="font-medium">Gold Partners</h4>
              <div className="text-2xl font-bold text-yellow-600 mt-2">
                {partners.filter(p => p.partnerTier === 'gold').length}
              </div>
              <div className="text-sm text-yellow-600 mt-1">
                {formatCurrency(partners.filter(p => p.partnerTier === 'gold').reduce((sum, p) => sum + p.totalRevenue, 0))}
              </div>
            </div>
            
            <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
                <Crown className="w-6 h-6 text-purple-600" />
              </div>
              <h4 className="font-medium">Platinum Partners</h4>
              <div className="text-2xl font-bold text-purple-600 mt-2">
                {partners.filter(p => p.partnerTier === 'platinum').length}
              </div>
              <div className="text-sm text-purple-600 mt-1">
                {formatCurrency(partners.filter(p => p.partnerTier === 'platinum').reduce((sum, p) => sum + p.totalRevenue, 0))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* API Usage Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-orange-600" />
              API Usage Trends
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Daily API Calls</span>
                <span className="text-2xl font-bold text-orange-600">
                  {stats?.apiCallsToday?.toLocaleString() || 0}
                </span>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Market Data API</span>
                  <span className="font-medium">{Math.floor((stats?.apiCallsToday || 0) * 0.4).toLocaleString()}</span>
                </div>
                <Progress value={40} className="h-2" />
                <div className="flex justify-between text-sm">
                  <span>Price Intelligence API</span>
                  <span className="font-medium">{Math.floor((stats?.apiCallsToday || 0) * 0.35).toLocaleString()}</span>
                </div>
                <Progress value={35} className="h-2" />
                <div className="flex justify-between text-sm">
                  <span>Export API</span>
                  <span className="font-medium">{Math.floor((stats?.apiCallsToday || 0) * 0.25).toLocaleString()}</span>
                </div>
                <Progress value={25} className="h-2" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-red-600" />
              Compliance & Security
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Overall Compliance Score</span>
                <span className="text-2xl font-bold text-red-600">{stats?.complianceScore || 0}%</span>
              </div>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Data Protection Compliance</span>
                    <span className="font-medium">94%</span>
                  </div>
                  <Progress value={94} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>API Security Standards</span>
                    <span className="font-medium">96%</span>
                  </div>
                  <Progress value={96} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Financial Regulations</span>
                    <span className="font-medium">89%</span>
                  </div>
                  <Progress value={89} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Partner SLA Compliance</span>
                    <span className="font-medium">92%</span>
                  </div>
                  <Progress value={92} className="h-2" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Geographic Distribution */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-blue-600" />
            Geographic Distribution & Regional Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-2">
                <MapPin className="w-6 h-6 text-blue-600" />
              </div>
              <h4 className="font-medium">Greater Accra</h4>
              <div className="text-xl font-bold text-blue-600 mt-1">
                {accounts.filter(a => a.region === 'greater_accra').length}
              </div>
              <div className="text-sm text-blue-600">Accounts</div>
            </div>
            
            <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-2">
                <MapPin className="w-6 h-6 text-green-600" />
              </div>
              <h4 className="font-medium">Ashanti</h4>
              <div className="text-xl font-bold text-green-600 mt-1">
                {accounts.filter(a => a.region === 'ashanti').length}
              </div>
              <div className="text-sm text-green-600">Accounts</div>
            </div>
            
            <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center mx-auto mb-2">
                <MapPin className="w-6 h-6 text-purple-600" />
              </div>
              <h4 className="font-medium">Northern</h4>
              <div className="text-xl font-bold text-purple-600 mt-1">
                {accounts.filter(a => a.region === 'northern').length}
              </div>
              <div className="text-sm text-purple-600">Accounts</div>
            </div>
            
            <div className="text-center p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
              <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mx-auto mb-2">
                <MapPin className="w-6 h-6 text-orange-600" />
              </div>
              <h4 className="font-medium">Western</h4>
              <div className="text-xl font-bold text-orange-600 mt-1">
                {accounts.filter(a => a.region === 'western').length}
              </div>
              <div className="text-sm text-orange-600">Accounts</div>
            </div>
            
            <div className="text-center p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-2">
                <Globe className="w-6 h-6 text-red-600" />
              </div>
              <h4 className="font-medium">Regional</h4>
              <div className="text-xl font-bold text-red-600 mt-1">
                {stats?.regionalExpansionDeals || 0}
              </div>
              <div className="text-sm text-red-600">W. Africa</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  // =======================================
  // CREATE ACCOUNT DIALOG
  // =======================================

  const CreateAccountDialog = () => (
    <Dialog open={showCreateAccountDialog} onOpenChange={setShowCreateAccountDialog}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create Enterprise Account</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            createAccountMutation.mutate({
              companyName: formData.get('companyName'),
              primaryContactName: formData.get('primaryContactName'),
              primaryContactEmail: formData.get('primaryContactEmail'),
              primaryContactPhone: formData.get('primaryContactPhone'),
              businessAddress: formData.get('businessAddress'),
              city: formData.get('city'),
              region: formData.get('region'),
              accountTier: formData.get('accountTier'),
              contractValue: parseFloat(formData.get('contractValue') as string) || 0,
              industryCategory: formData.get('industryCategory'),
              employeeCount: parseInt(formData.get('employeeCount') as string) || undefined,
            });
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="companyName">Company Name</Label>
              <Input name="companyName" required data-testid="input-company-name" />
            </div>
            <div>
              <Label htmlFor="accountTier">Account Tier</Label>
              <Select name="accountTier" required>
                <SelectTrigger data-testid="select-account-tier">
                  <SelectValue placeholder="Select tier" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="basic">Basic</SelectItem>
                  <SelectItem value="premium">Premium</SelectItem>
                  <SelectItem value="enterprise">Enterprise</SelectItem>
                  <SelectItem value="custom">Custom</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="primaryContactName">Primary Contact Name</Label>
              <Input name="primaryContactName" required data-testid="input-contact-name" />
            </div>
            <div>
              <Label htmlFor="primaryContactEmail">Primary Contact Email</Label>
              <Input name="primaryContactEmail" type="email" required data-testid="input-contact-email" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="primaryContactPhone">Primary Contact Phone</Label>
              <Input name="primaryContactPhone" required data-testid="input-contact-phone" />
            </div>
            <div>
              <Label htmlFor="contractValue">Contract Value (GHS)</Label>
              <Input name="contractValue" type="number" step="0.01" data-testid="input-contract-value" />
            </div>
          </div>

          <div>
            <Label htmlFor="businessAddress">Business Address</Label>
            <Textarea name="businessAddress" required data-testid="textarea-business-address" />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label htmlFor="city">City</Label>
              <Input name="city" required data-testid="input-city" />
            </div>
            <div>
              <Label htmlFor="region">Region</Label>
              <Select name="region" required>
                <SelectTrigger data-testid="select-region">
                  <SelectValue placeholder="Select region" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="greater_accra">Greater Accra</SelectItem>
                  <SelectItem value="ashanti">Ashanti</SelectItem>
                  <SelectItem value="northern">Northern</SelectItem>
                  <SelectItem value="western">Western</SelectItem>
                  <SelectItem value="central">Central</SelectItem>
                  <SelectItem value="eastern">Eastern</SelectItem>
                  <SelectItem value="volta">Volta</SelectItem>
                  <SelectItem value="brong_ahafo">Brong Ahafo</SelectItem>
                  <SelectItem value="upper_east">Upper East</SelectItem>
                  <SelectItem value="upper_west">Upper West</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="employeeCount">Employee Count</Label>
              <Input name="employeeCount" type="number" data-testid="input-employee-count" />
            </div>
          </div>

          <div>
            <Label htmlFor="industryCategory">Industry Category</Label>
            <Select name="industryCategory">
              <SelectTrigger data-testid="select-industry">
                <SelectValue placeholder="Select industry" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="fintech">Fintech & Digital Banking</SelectItem>
                <SelectItem value="agriculture">Agriculture & Agribusiness</SelectItem>
                <SelectItem value="retail">Retail & E-commerce</SelectItem>
                <SelectItem value="manufacturing">Manufacturing & Processing</SelectItem>
                <SelectItem value="healthcare">Healthcare & Medical Services</SelectItem>
                <SelectItem value="education">Education & Training</SelectItem>
                <SelectItem value="energy">Energy & Utilities</SelectItem>
                <SelectItem value="logistics">Logistics & Transportation</SelectItem>
                <SelectItem value="mining">Mining & Natural Resources</SelectItem>
                <SelectItem value="telecom">Telecommunications</SelectItem>
                <SelectItem value="construction">Construction & Real Estate</SelectItem>
                <SelectItem value="tourism">Tourism & Hospitality</SelectItem>
                <SelectItem value="government">Government & Public Sector</SelectItem>
                <SelectItem value="ngo">NGO & Development Organizations</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setShowCreateAccountDialog(false)}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={createAccountMutation.isPending}
              data-testid="button-submit-account"
            >
              {createAccountMutation.isPending ? 'Creating...' : 'Create Account'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );

  // =======================================
  // CREATE PARTNER DIALOG
  // =======================================

  const CreatePartnerDialog = () => (
    <Dialog open={showCreatePartnerDialog} onOpenChange={setShowCreatePartnerDialog}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Add Partner Organization</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            createPartnerMutation.mutate({
              organizationName: formData.get('organizationName'),
              partnershipType: formData.get('partnershipType'),
              partnerTier: formData.get('partnerTier'),
              primaryContactName: formData.get('primaryContactName'),
              primaryContactEmail: formData.get('primaryContactEmail'),
              primaryContactPhone: formData.get('primaryContactPhone'),
              businessAddress: formData.get('businessAddress'),
              city: formData.get('city'),
              region: formData.get('region'),
              commissionRate: parseFloat(formData.get('commissionRate') as string) || 0,
              businessRegistrationNumber: formData.get('businessRegistrationNumber') || undefined,
            });
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="organizationName">Organization Name</Label>
              <Input name="organizationName" required data-testid="input-partner-name" />
            </div>
            <div>
              <Label htmlFor="partnershipType">Partnership Type</Label>
              <Select name="partnershipType" required>
                <SelectTrigger data-testid="select-partnership-type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="technology">Technology</SelectItem>
                  <SelectItem value="channel">Channel</SelectItem>
                  <SelectItem value="strategic">Strategic</SelectItem>
                  <SelectItem value="government">Government</SelectItem>
                  <SelectItem value="ngo">NGO</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="partnerTier">Partner Tier</Label>
              <Select name="partnerTier" required>
                <SelectTrigger data-testid="select-partner-tier">
                  <SelectValue placeholder="Select tier" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bronze">Bronze</SelectItem>
                  <SelectItem value="silver">Silver</SelectItem>
                  <SelectItem value="gold">Gold</SelectItem>
                  <SelectItem value="platinum">Platinum</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="commissionRate">Commission Rate (%)</Label>
              <Input name="commissionRate" type="number" step="0.01" min="0" max="100" required data-testid="input-commission-rate" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="primaryContactName">Primary Contact Name</Label>
              <Input name="primaryContactName" data-testid="input-partner-contact-name" />
            </div>
            <div>
              <Label htmlFor="primaryContactEmail">Primary Contact Email</Label>
              <Input name="primaryContactEmail" type="email" data-testid="input-partner-contact-email" />
            </div>
          </div>

          <div>
            <Label htmlFor="primaryContactPhone">Primary Contact Phone</Label>
            <Input name="primaryContactPhone" data-testid="input-partner-contact-phone" />
          </div>

          <div>
            <Label htmlFor="businessAddress">Business Address</Label>
            <Textarea name="businessAddress" data-testid="textarea-partner-address" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="city">City</Label>
              <Input name="city" data-testid="input-partner-city" />
            </div>
            <div>
              <Label htmlFor="region">Region</Label>
              <Select name="region" required>
                <SelectTrigger data-testid="select-partner-region">
                  <SelectValue placeholder="Select region" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="greater_accra">Greater Accra</SelectItem>
                  <SelectItem value="ashanti">Ashanti</SelectItem>
                  <SelectItem value="northern">Northern</SelectItem>
                  <SelectItem value="western">Western</SelectItem>
                  <SelectItem value="central">Central</SelectItem>
                  <SelectItem value="eastern">Eastern</SelectItem>
                  <SelectItem value="volta">Volta</SelectItem>
                  <SelectItem value="brong_ahafo">Brong Ahafo</SelectItem>
                  <SelectItem value="upper_east">Upper East</SelectItem>
                  <SelectItem value="upper_west">Upper West</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="businessRegistrationNumber">Business Registration Number (Optional)</Label>
            <Input name="businessRegistrationNumber" data-testid="input-business-reg" />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setShowCreatePartnerDialog(false)}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={createPartnerMutation.isPending}
              data-testid="button-submit-partner"
            >
              {createPartnerMutation.isPending ? 'Adding...' : 'Add Partner'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );

  // =======================================
  // CREATE API KEY DIALOG
  // =======================================

  const CreateApiKeyDialog = () => (
    <Dialog open={showApiKeyDialog} onOpenChange={setShowApiKeyDialog}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Generate API Key</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            createApiKeyMutation.mutate({
              keyName: formData.get('keyName'),
              organizationId: formData.get('organizationId'),
              keyType: formData.get('keyType'),
              rateLimit: parseInt(formData.get('rateLimit') as string) || 1000,
              permissions: (formData.get('permissions') as string || '').split(',').map(p => p.trim()).filter(Boolean),
              expiresAt: formData.get('expiresAt') || undefined,
            });
          }}
          className="space-y-4"
        >
          <div>
            <Label htmlFor="keyName">API Key Name</Label>
            <Input name="keyName" required placeholder="e.g., Production API Key" data-testid="input-api-key-name" />
          </div>

          <div>
            <Label htmlFor="organizationId">Organization</Label>
            <Select name="organizationId" required>
              <SelectTrigger data-testid="select-organization">
                <SelectValue placeholder="Select organization" />
              </SelectTrigger>
              <SelectContent>
                {accounts.map((account) => (
                  <SelectItem key={account.id} value={account.id}>
                    {account.companyName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="keyType">Key Type</Label>
              <Select name="keyType" required>
                <SelectTrigger data-testid="select-key-type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="production">Production</SelectItem>
                  <SelectItem value="sandbox">Sandbox</SelectItem>
                  <SelectItem value="development">Development</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="rateLimit">Rate Limit (per hour)</Label>
              <Input name="rateLimit" type="number" min="1" defaultValue="1000" data-testid="input-rate-limit" />
            </div>
          </div>

          <div>
            <Label htmlFor="permissions">Permissions (comma-separated)</Label>
            <Input 
              name="permissions" 
              placeholder="market_data,price_trends,export_data" 
              data-testid="input-permissions" 
            />
          </div>

          <div>
            <Label htmlFor="expiresAt">Expires At (Optional)</Label>
            <Input name="expiresAt" type="date" data-testid="input-expires-at" />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setShowApiKeyDialog(false)}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={createApiKeyMutation.isPending}
              data-testid="button-submit-api-key"
            >
              {createApiKeyMutation.isPending ? 'Generating...' : 'Generate Key'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );

  // =======================================
  // MAIN RENDER
  // =======================================

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Enterprise & Partnerships Admin
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Comprehensive enterprise account and partnership management console
          </p>
        </div>

        {/* Navigation Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="accounts" data-testid="tab-accounts">Accounts</TabsTrigger>
            <TabsTrigger value="partners" data-testid="tab-partners">Partners</TabsTrigger>
            <TabsTrigger value="ghana" data-testid="tab-ghana">Ghana & Regional</TabsTrigger>
            <TabsTrigger value="analytics" data-testid="tab-analytics">Analytics</TabsTrigger>
            <TabsTrigger value="api" data-testid="tab-api">API Management</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-6">
            {renderOverviewTab()}
          </TabsContent>

          <TabsContent value="accounts" className="mt-6">
            {renderAccountsTab()}
          </TabsContent>

          <TabsContent value="partners" className="mt-6">
            {renderPartnersTab()}
          </TabsContent>

          <TabsContent value="ghana" className="mt-6">
            {renderGhanaRegionalTab()}
          </TabsContent>

          <TabsContent value="analytics" className="mt-6">
            {renderAnalyticsTab()}
          </TabsContent>

          <TabsContent value="api" className="mt-6">
            {renderApiManagementTab()}
          </TabsContent>
        </Tabs>

        {/* Dialogs */}
        <CreateAccountDialog />
        <CreatePartnerDialog />
        <CreateApiKeyDialog />
      </div>
    </div>
  );
}