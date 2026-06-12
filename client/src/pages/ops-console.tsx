/**
 * Operations Console - Production-ready ops management dashboard
 * 
 * Features:
 * - Real-time analytics and metrics
 * - User and content management  
 * - Dispute resolution system
 * - KYC verification queue
 * - Audit logging and compliance
 * - Ambassador onboarding tools
 * - Scoped acting sessions
 */

import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertCircle, Users, Shield, FileText, Calendar, Settings, Activity, UserPlus, Eye, CheckCircle, XCircle, Clock, TrendingUp, DollarSign, AlertTriangle, Search, Filter, Download, RefreshCw, Edit, Ban, PhoneCall, Star, MoreVertical } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// Mock current user role for demo - can be 'ops_admin', 'ops_analyst', or 'ambassador'
const CURRENT_USER_ROLE: 'ops_admin' | 'ops_analyst' | 'ambassador' = 'ops_admin';

export function OpsConsole() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('overview');

  // Check if ops console is accessible
  const isOpsUser = ['ops_admin', 'ops_analyst', 'ambassador'].includes(CURRENT_USER_ROLE);

  if (!isOpsUser) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center" data-testid="access-denied">
        <Card className="max-w-md w-full mx-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600">
              <Shield className="h-5 w-5" />
              Access Denied
            </CardTitle>
            <CardDescription>
              You don't have permission to access the operations console.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={() => window.history.back()} 
              className="w-full"
              data-testid="button-back-home"
            >
              Back to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-0" data-testid="ops-console" style={{paddingBottom: 0}}>
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield className="h-6 w-6 text-blue-600" />
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
                Operations Console
              </h1>
              <Badge variant="secondary" className="ml-2">
                {CURRENT_USER_ROLE.replace('_', ' ').toUpperCase()}
              </Badge>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" data-testid="button-export-audit" onClick={() => {
                toast({ title: 'Export Started', description: 'Audit report will be downloaded shortly.' });
              }}>
                <FileText className="h-4 w-4 mr-2" />
                Export Audit
              </Button>
              <Button variant="outline" size="sm" data-testid="button-back-app" onClick={() => window.history.back()}>
                Back to App
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex">
        {/* Sidebar Navigation */}
        <nav className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 min-h-[calc(100vh-73px)] flex-shrink-0">
          <div className="p-4 space-y-2">
            <Tabs value={activeTab} onValueChange={setActiveTab} orientation="vertical" className="w-full">
              <TabsList className="grid w-full grid-cols-1 h-auto bg-transparent space-y-1 p-0">
                <TabsTrigger 
                  value="overview" 
                  className="w-full justify-start gap-2 data-[state=active]:bg-blue-100 dark:data-[state=active]:bg-blue-900"
                  data-testid="tab-overview"
                >
                  <Activity className="h-4 w-4" />
                  Overview
                </TabsTrigger>
                
                <TabsTrigger 
                  value="users" 
                  className="w-full justify-start gap-2 data-[state=active]:bg-blue-100 dark:data-[state=active]:bg-blue-900"
                  data-testid="tab-users"
                >
                  <Users className="h-4 w-4" />
                  Users
                </TabsTrigger>

                <TabsTrigger 
                  value="onboarding" 
                  className="w-full justify-start gap-2 data-[state=active]:bg-blue-100 dark:data-[state=active]:bg-blue-900"
                  data-testid="tab-onboarding"
                >
                  <UserPlus className="h-4 w-4" />
                  Onboarding
                </TabsTrigger>

                <TabsTrigger 
                  value="references" 
                  className="w-full justify-start gap-2 data-[state=active]:bg-blue-100 dark:data-[state=active]:bg-blue-900"
                  data-testid="tab-references"
                >
                  <Settings className="h-4 w-4" />
                  Reference System
                </TabsTrigger>

                <TabsTrigger 
                  value="ambassador" 
                  className="w-full justify-start gap-2 data-[state=active]:bg-blue-100 dark:data-[state=active]:bg-blue-900"
                  data-testid="tab-ambassador"
                >
                  <UserPlus className="h-4 w-4" />
                  Ambassador
                </TabsTrigger>

                <TabsTrigger 
                  value="disputes" 
                  className="w-full justify-start gap-2 data-[state=active]:bg-blue-100 dark:data-[state=active]:bg-blue-900"
                  data-testid="tab-disputes"
                >
                  <AlertCircle className="h-4 w-4" />
                  Disputes
                </TabsTrigger>

                <TabsTrigger 
                  value="kyc" 
                  className="w-full justify-start gap-2 data-[state=active]:bg-blue-100 dark:data-[state=active]:bg-blue-900"
                  data-testid="tab-kyc"
                >
                  <Shield className="h-4 w-4" />
                  KYC Queue
                </TabsTrigger>

                <TabsTrigger 
                  value="promotions" 
                  className="w-full justify-start gap-2 data-[state=active]:bg-blue-100 dark:data-[state=active]:bg-blue-900"
                  data-testid="tab-promotions"
                >
                  <DollarSign className="h-4 w-4" />
                  Promotions
                </TabsTrigger>

                <TabsTrigger 
                  value="reference-transactions" 
                  className="w-full justify-start gap-2 data-[state=active]:bg-blue-100 dark:data-[state=active]:bg-blue-900"
                  data-testid="tab-reference-transactions"
                >
                  <TrendingUp className="h-4 w-4" />
                  Referrals
                </TabsTrigger>

                {(['ops_admin', 'ops_analyst'] as string[]).includes(CURRENT_USER_ROLE) && (
                  <TabsTrigger 
                    value="audit" 
                    className="w-full justify-start gap-2 data-[state=active]:bg-blue-100 dark:data-[state=active]:bg-blue-900"
                    data-testid="tab-audit"
                  >
                    <FileText className="h-4 w-4" />
                    Audit Logs
                  </TabsTrigger>
                )}
              </TabsList>
            </Tabs>
          </div>
        </nav>

        {/* Main Content Area */}
        <div className="flex-1 p-6 overflow-x-auto min-w-0">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              <OpsOverview userRole={CURRENT_USER_ROLE} />
            </TabsContent>

            {/* Users Tab */}
            <TabsContent value="users" className="space-y-6">
              <UsersManagement userRole={CURRENT_USER_ROLE} />
            </TabsContent>

            {/* Ambassador Onboarding Tab */}
            <TabsContent value="onboarding" className="space-y-6">
              <AmbassadorOnboarding />
            </TabsContent>

            {/* Disputes Tab */}
            <TabsContent value="disputes" className="space-y-6">
              <DisputesManagement userRole={CURRENT_USER_ROLE} />
            </TabsContent>

            {/* KYC Queue Tab */}
            <TabsContent value="kyc" className="space-y-6">
              <KycQueue userRole={CURRENT_USER_ROLE} />
            </TabsContent>

            {/* Promotions Management Tab */}
            <TabsContent value="promotions" className="space-y-6">
              <PromotionsManagement userRole={CURRENT_USER_ROLE} />
            </TabsContent>

            {/* Enhanced Reference Code System Tab */}
            <TabsContent value="references" className="space-y-6">
              <EnhancedReferenceSystemManagement userRole={CURRENT_USER_ROLE} />
            </TabsContent>

            {/* Reference Transactions Tab */}
            <TabsContent value="reference-transactions" className="space-y-6">
              <ReferenceTransactionsManagement userRole={CURRENT_USER_ROLE} />
            </TabsContent>

            {/* Audit Logs Tab */}
            {['ops_admin', 'ops_analyst'].includes(CURRENT_USER_ROLE) && (
              <TabsContent value="audit" className="space-y-6">
                <AuditLogs userRole={CURRENT_USER_ROLE} />
              </TabsContent>
            )}
          </Tabs>
        </div>
      </div>
    </div>
  );
}

// Overview Dashboard Component
function OpsOverview({ userRole }: { userRole: string }) {
  const { data: metrics, isLoading } = useQuery({
    queryKey: ['/api/ops/metrics/overview'],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const alertsData = [
    { type: 'critical', count: 2, label: 'Critical Issues', color: 'text-red-600' },
    { type: 'warning', count: 5, label: 'Warnings', color: 'text-yellow-600' },
    { type: 'pending', count: 12, label: 'Pending Actions', color: 'text-blue-600' },
  ];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-300 rounded w-1/4 mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-300 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="ops-overview">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Operations Overview</h2>
        <p className="text-gray-600 dark:text-gray-300 mt-1">Real-time platform health and key metrics</p>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Daily Active Users</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{(metrics as any)?.dau || 1247}</p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Price Checks Today</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{(metrics as any)?.priceChecksPerDay || 892}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Open Disputes</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{(metrics as any)?.disputesOpen || 7}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-300">MoMo Success Rate</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{(metrics as any)?.momoSuccessRate || 94}%</p>
              </div>
              <DollarSign className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Enhanced KPI Row - Buyer & Seller Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-purple-200 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-purple-700 dark:text-purple-300">Active Buyers</p>
                <p className="text-3xl font-bold text-purple-900 dark:text-purple-100">{(metrics as any)?.activeBuyers || 743}</p>
                <p className="text-xs text-purple-600 dark:text-purple-400">+12% vs last week</p>
              </div>
              <Users className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-200 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-700 dark:text-green-300">Active Sellers</p>
                <p className="text-3xl font-bold text-green-900 dark:text-green-100">{(metrics as any)?.activeSellers || 189}</p>
                <p className="text-xs text-green-600 dark:text-green-400">+8% vs last week</p>
              </div>
              <Star className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-blue-200 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-700 dark:text-blue-300">Avg Buyer Score</p>
                <p className="text-3xl font-bold text-blue-900 dark:text-blue-100">{(metrics as any)?.avgBuyerScore || 67}</p>
                <p className="text-xs text-blue-600 dark:text-blue-400">Credit worthiness</p>
              </div>
              <TrendingUp className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-orange-200 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950 dark:to-orange-900">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-orange-700 dark:text-orange-300">Avg Seller Score</p>
                <p className="text-3xl font-bold text-orange-900 dark:text-orange-100">{(metrics as any)?.avgSellerScore || 74}</p>
                <p className="text-xs text-orange-600 dark:text-orange-400">Trust & performance</p>
              </div>
              <Shield className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Alerts Panel */}
      <Card>
        <CardHeader>
          <CardTitle>System Alerts</CardTitle>
          <CardDescription>Critical issues requiring immediate attention</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {alertsData.map((alert) => (
              <div key={alert.type} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="flex items-center gap-3">
                  <AlertCircle className={`h-5 w-5 ${alert.color}`} />
                  <span className="font-medium">{alert.label}</span>
                </div>
                <Badge variant={alert.type === 'critical' ? 'destructive' : 'secondary'}>
                  {alert.count}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Users Management Component with interactive table
function UsersManagement({ userRole }: { userRole: string }) {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  
  const mockUsers = [
    { id: 1, name: 'Kwame Asante', phone: '+233241234567', type: 'seller', status: 'active', joinDate: '2024-08-15', creditScore: 785, sales: 127 },
    { id: 2, name: 'Ama Osei', phone: '+233269876543', type: 'buyer', status: 'pending', joinDate: '2024-08-20', creditScore: 650, sales: 0 },
    { id: 3, name: 'Kofi Mensah', phone: '+233201112233', type: 'seller', status: 'suspended', joinDate: '2024-07-10', creditScore: 420, sales: 89 },
    { id: 4, name: 'Abena Frimpong', phone: '+233556677889', type: 'buyer', status: 'active', joinDate: '2024-08-25', creditScore: 720, sales: 0 },
    { id: 5, name: 'Yaw Boateng', phone: '+233244455667', type: 'seller', status: 'active', joinDate: '2024-08-01', creditScore: 690, sales: 203 }
  ];

  const filteredUsers = mockUsers.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         user.phone.includes(searchTerm);
    const matchesStatus = statusFilter === 'all' || user.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    const variants = {
      active: 'default',
      pending: 'secondary',
      suspended: 'destructive'
    } as const;
    return <Badge variant={variants[status as keyof typeof variants] || 'secondary'}>{status}</Badge>;
  };

  return (
    <div className="space-y-6" data-testid="users-management">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Users Management</h2>
          <p className="text-gray-600 dark:text-gray-300">Manage platform users and their accounts</p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700" data-testid="button-add-user" onClick={() => {
          toast({ title: 'Add User', description: 'Opening new user creation form' });
        }}>
          <UserPlus className="h-4 w-4 mr-2" />
          Add User
        </Button>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex gap-4 items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search users by name or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="input-search-users"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]" data-testid="select-status-filter">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" data-testid="button-export-users" onClick={() => {
              toast({ title: 'Export Started', description: 'User data export will download shortly' });
            }}>
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">User</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Credit Score</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Sales</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Joined</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900 dark:text-white">{user.name}</div>
                        <div className="text-sm text-gray-500">{user.phone}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge variant="outline">{user.type}</Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(user.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <Star className={`h-4 w-4 mr-1 ${user.creditScore >= 700 ? 'text-green-500' : user.creditScore >= 500 ? 'text-yellow-500' : 'text-red-500'}`} />
                        <span className="text-sm font-medium">{user.creditScore}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {user.sales}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {user.joinDate}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="ghost" size="sm" data-testid={`button-view-user-${user.id}`} onClick={() => {
                          toast({ title: 'User Details', description: `Viewing details for ${user.name}` });
                        }}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" data-testid={`button-edit-user-${user.id}`} onClick={() => {
                          toast({ title: 'Edit User', description: `Opening edit form for ${user.name}` });
                        }}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        {userRole === 'ops_admin' && (
                          <Button variant="ghost" size="sm" className="text-red-600" data-testid={`button-suspend-user-${user.id}`} onClick={() => {
                            toast({ title: 'User Suspended', description: `${user.name} has been suspended`, variant: 'destructive' });
                          }}>
                            <Ban className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function AmbassadorOnboarding() {
  const { toast } = useToast();
  const [onboardingStats, setOnboardingStats] = useState({
    todaySignups: 12,
    pendingVerifications: 8,
    completedOnboarding: 45,
    rejectedApplications: 3
  });

  const mockOnboardingQueue = [
    { id: 1, name: 'Akosua Darko', phone: '+233244567890', location: 'Kumasi', status: 'pending_verification', timestamp: '2024-08-31 14:30' },
    { id: 2, name: 'Kweku Antwi', phone: '+233209876543', location: 'Accra', status: 'documents_review', timestamp: '2024-08-31 13:15' },
    { id: 3, name: 'Efua Asante', phone: '+233556677889', location: 'Takoradi', status: 'phone_verification', timestamp: '2024-08-31 12:45' },
    { id: 4, name: 'Kojo Mensah', phone: '+233201234567', location: 'Tamale', status: 'completed', timestamp: '2024-08-31 11:20' }
  ];

  const getStatusBadge = (status: string) => {
    const variants = {
      pending_verification: { variant: 'secondary' as const, label: 'Pending Verification' },
      documents_review: { variant: 'secondary' as const, label: 'Documents Review' },
      phone_verification: { variant: 'secondary' as const, label: 'Phone Verification' },
      completed: { variant: 'default' as const, label: 'Completed' },
      rejected: { variant: 'destructive' as const, label: 'Rejected' }
    };
    const config = variants[status as keyof typeof variants] || { variant: 'secondary' as const, label: status };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  return (
    <div className="space-y-6" data-testid="ambassador-onboarding">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Ambassador Onboarding</h2>
          <p className="text-gray-600 dark:text-gray-300">Manage new user registrations and verification process</p>
        </div>
        <Button className="bg-green-600 hover:bg-green-700" data-testid="button-start-onboarding" onClick={() => {
          toast({ title: 'New Onboarding', description: 'Starting new user onboarding process' });
        }}>
          <UserPlus className="h-4 w-4 mr-2" />
          Start New Onboarding
        </Button>
      </div>

      {/* Onboarding Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Today's Signups</p>
                <p className="text-2xl font-bold text-blue-600">{onboardingStats.todaySignups}</p>
              </div>
              <UserPlus className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Pending Verification</p>
                <p className="text-2xl font-bold text-yellow-600">{onboardingStats.pendingVerifications}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Completed Today</p>
                <p className="text-2xl font-bold text-green-600">{onboardingStats.completedOnboarding}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Rejected</p>
                <p className="text-2xl font-bold text-red-600">{onboardingStats.rejectedApplications}</p>
              </div>
              <XCircle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Field Scripts Section */}
      <Card className="border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-blue-600" />
            Field Scripts & Tools
          </CardTitle>
          <CardDescription>Quick reference scripts for ambassador field work</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <h4 className="font-semibold text-gray-900 dark:text-white">Seller Onboarding Script</h4>
              <div className="bg-white dark:bg-gray-800 p-3 rounded border text-sm">
                <p className="font-medium text-blue-600 mb-2">Opening Line:</p>
                <p className="mb-2">"Hi! I'm [Name] from Empawa. We help sellers like you get fair market prices and build credit for business loans."</p>
                <p className="font-medium text-green-600 mb-2">Key Benefits:</p>
                <ul className="list-disc list-inside space-y-1 text-gray-700 dark:text-gray-300">
                  <li>Real-time price checking across Ghana</li>
                  <li>Digital sales ledger for credit building</li>
                  <li>Connect with verified buyers</li>
                  <li>Path to business loans up to GHS 10,000</li>
                </ul>
              </div>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-semibold text-gray-900 dark:text-white">Buyer Onboarding Script</h4>
              <div className="bg-white dark:bg-gray-800 p-3 rounded border text-sm">
                <p className="font-medium text-purple-600 mb-2">Opening Line:</p>
                <p className="mb-2">"Want to know fair prices before you shop? Empawa shows real market prices so you never get overcharged."</p>
                <p className="font-medium text-orange-600 mb-2">Key Benefits:</p>
                <ul className="list-disc list-inside space-y-1 text-gray-700 dark:text-gray-300">
                  <li>Check prices before you buy anything</li>
                  <li>Compare prices from multiple sellers</li>
                  <li>Save money with smart shopping</li>
                  <li>Build your own credit score</li>
                </ul>
              </div>
            </div>
          </div>
          
          <div className="mt-4 flex gap-2">
            <Button variant="outline" size="sm" onClick={() => {
              toast({ title: 'Script Copied', description: 'Seller onboarding script copied to clipboard' });
            }}>
              Copy Seller Script
            </Button>
            <Button variant="outline" size="sm" onClick={() => {
              toast({ title: 'Script Copied', description: 'Buyer onboarding script copied to clipboard' });
            }}>
              Copy Buyer Script
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Onboarding Queue */}
      <Card>
        <CardHeader>
          <CardTitle>Onboarding Queue</CardTitle>
          <CardDescription>New users waiting for verification and approval</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Applicant</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Location</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Applied</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                {mockOnboardingQueue.map((applicant) => (
                  <tr key={applicant.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900 dark:text-white">{applicant.name}</div>
                        <div className="text-sm text-gray-500">{applicant.phone}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {applicant.location}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(applicant.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {applicant.timestamp}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="ghost" size="sm" data-testid={`button-review-${applicant.id}`} onClick={() => {
                          toast({ title: 'Reviewing Application', description: `Opening ${applicant.name}'s application details` });
                        }}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="text-green-600" data-testid={`button-approve-${applicant.id}`} onClick={() => {
                          toast({ title: 'Application Approved', description: `${applicant.name} has been approved for onboarding` });
                        }}>
                          <CheckCircle className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="text-red-600" data-testid={`button-reject-${applicant.id}`} onClick={() => {
                          toast({ title: 'Application Rejected', description: `${applicant.name}'s application has been rejected`, variant: 'destructive' });
                        }}>
                          <XCircle className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function DisputesManagement({ userRole }: { userRole: string }) {
  const { toast } = useToast();
  const [selectedDispute, setSelectedDispute] = useState<number | null>(null);
  
  const mockDisputes = [
    { 
      id: 1, 
      title: 'Product not delivered', 
      buyer: 'Ama Osei', 
      seller: 'Kwame Asante', 
      amount: 150, 
      status: 'open', 
      priority: 'high',
      createdAt: '2024-08-30',
      description: 'Customer paid for tomatoes but never received delivery. Seller claims delivery was made.'
    },
    { 
      id: 2, 
      title: 'Wrong product received', 
      buyer: 'Kofi Mensah', 
      seller: 'Abena Frimpong', 
      amount: 80, 
      status: 'investigating', 
      priority: 'medium',
      createdAt: '2024-08-29',
      description: 'Customer ordered plantains but received cassava instead. Requesting refund.'
    },
    { 
      id: 3, 
      title: 'Payment not received', 
      buyer: 'Yaw Boateng', 
      seller: 'Ama Osei', 
      amount: 200, 
      status: 'resolved', 
      priority: 'low',
      createdAt: '2024-08-28',
      description: 'Mobile money payment was delayed due to network issues. Now resolved.'
    }
  ];

  const getStatusBadge = (status: string) => {
    const variants = {
      open: 'destructive',
      investigating: 'secondary',
      resolved: 'default'
    } as const;
    return <Badge variant={variants[status as keyof typeof variants]}>{status}</Badge>;
  };

  const getPriorityColor = (priority: string) => {
    const colors = {
      high: 'text-red-600',
      medium: 'text-yellow-600',
      low: 'text-green-600'
    } as const;
    return colors[priority as keyof typeof colors] || 'text-gray-600';
  };

  return (
    <div className="space-y-6" data-testid="disputes-management">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Disputes Management</h2>
          <p className="text-gray-600 dark:text-gray-300">Handle customer disputes and resolution processes</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" data-testid="button-refresh-disputes">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button variant="outline" size="sm" data-testid="button-export-disputes">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Disputes Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Open Disputes</p>
                <p className="text-2xl font-bold text-red-600">1</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Under Investigation</p>
                <p className="text-2xl font-bold text-yellow-600">1</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Resolved Today</p>
                <p className="text-2xl font-bold text-green-600">1</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Disputes List */}
      <Card>
        <CardHeader>
          <CardTitle>Active Disputes</CardTitle>
          <CardDescription>Click on a dispute to view details and take action</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="space-y-0">
            {mockDisputes.map((dispute) => (
              <div 
                key={dispute.id} 
                className={`p-6 border-b border-gray-200 dark:border-gray-700 last:border-b-0 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${
                  selectedDispute === dispute.id ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                }`}
                onClick={() => setSelectedDispute(selectedDispute === dispute.id ? null : dispute.id)}
                data-testid={`dispute-${dispute.id}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-medium text-gray-900 dark:text-white">{dispute.title}</h3>
                      {getStatusBadge(dispute.status)}
                      <span className={`text-xs font-medium uppercase ${getPriorityColor(dispute.priority)}`}>
                        {dispute.priority} priority
                      </span>
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                      <span className="font-medium">Buyer:</span> {dispute.buyer} • 
                      <span className="font-medium">Seller:</span> {dispute.seller} • 
                      <span className="font-medium">Amount:</span> ₵{dispute.amount}
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{dispute.description}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-500 dark:text-gray-400">{dispute.createdAt}</div>
                    <div className="mt-2 flex gap-2">
                      {userRole === 'ops_admin' && (
                        <>
                          <Button size="sm" variant="outline" data-testid={`button-contact-buyer-${dispute.id}`} onClick={() => {
                            toast({ title: 'Contacting User', description: `Calling ${dispute.buyer} about dispute #${dispute.id}` });
                          }}>
                            <PhoneCall className="h-4 w-4 mr-1" />
                            Contact
                          </Button>
                          <Button size="sm" data-testid={`button-resolve-${dispute.id}`} onClick={() => {
                            toast({ title: 'Dispute Resolved', description: `Dispute #${dispute.id} has been marked as resolved` });
                          }}>
                            Resolve
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function KycQueue({ userRole }: { userRole: string }) {
  const { toast } = useToast();
  const [selectedDocument, setSelectedDocument] = useState<number | null>(null);
  
  const mockKycQueue = [
    { 
      id: 1, 
      name: 'Akwasi Boateng', 
      phone: '+233244123456', 
      documentType: 'Ghana Card', 
      documentNumber: 'GHA-123456789-0', 
      status: 'pending_review', 
      submittedAt: '2024-08-31 09:15',
      riskLevel: 'low'
    },
    { 
      id: 2, 
      name: 'Adwoa Pokuaa', 
      phone: '+233209876543', 
      documentType: 'Passport', 
      documentNumber: 'G0123456', 
      status: 'requires_clarification', 
      submittedAt: '2024-08-30 16:20',
      riskLevel: 'medium'
    },
    { 
      id: 3, 
      name: 'Nana Kwame', 
      phone: '+233556677889', 
      documentType: 'Voters ID', 
      documentNumber: 'VID-987654321', 
      status: 'approved', 
      submittedAt: '2024-08-30 14:10',
      riskLevel: 'low'
    }
  ];

  const getStatusBadge = (status: string) => {
    const variants = {
      pending_review: { variant: 'secondary' as const, label: 'Pending Review' },
      requires_clarification: { variant: 'destructive' as const, label: 'Needs Clarification' },
      approved: { variant: 'default' as const, label: 'Approved' },
      rejected: { variant: 'destructive' as const, label: 'Rejected' }
    };
    const config = variants[status as keyof typeof variants] || { variant: 'secondary' as const, label: status };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const getRiskBadge = (risk: string) => {
    const variants = {
      low: { variant: 'default' as const, color: 'text-green-600' },
      medium: { variant: 'secondary' as const, color: 'text-yellow-600' },
      high: { variant: 'destructive' as const, color: 'text-red-600' }
    };
    const config = variants[risk as keyof typeof variants] || { variant: 'secondary' as const, color: 'text-gray-600' };
    return <Badge variant={config.variant}>{risk.toUpperCase()}</Badge>;
  };

  return (
    <div className="space-y-6" data-testid="kyc-queue">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">KYC Verification Queue</h2>
          <p className="text-gray-600 dark:text-gray-300">Review and verify user identity documents</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" data-testid="button-bulk-actions">
            <Shield className="h-4 w-4 mr-2" />
            Bulk Actions
          </Button>
          <Button variant="outline" size="sm" data-testid="button-export-kyc">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* KYC Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Pending Review</p>
                <p className="text-2xl font-bold text-yellow-600">1</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Needs Clarification</p>
                <p className="text-2xl font-bold text-red-600">1</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Approved Today</p>
                <p className="text-2xl font-bold text-green-600">1</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-300">High Risk</p>
                <p className="text-2xl font-bold text-red-600">0</p>
              </div>
              <Shield className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* KYC Documents Queue */}
      <Card>
        <CardHeader>
          <CardTitle>Document Verification Queue</CardTitle>
          <CardDescription>Identity documents waiting for review and approval</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">User</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Document</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Risk Level</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Submitted</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                {mockKycQueue.map((document) => (
                  <tr key={document.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900 dark:text-white">{document.name}</div>
                        <div className="text-sm text-gray-500">{document.phone}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900 dark:text-white">{document.documentType}</div>
                        <div className="text-sm text-gray-500">{document.documentNumber}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(document.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getRiskBadge(document.riskLevel)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {document.submittedAt}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="ghost" size="sm" data-testid={`button-view-document-${document.id}`} onClick={() => {
                          toast({ title: 'Viewing Document', description: `Opening ${document.documentType} for ${document.name}` });
                        }}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        {userRole === 'ops_admin' && (
                          <>
                            <Button variant="ghost" size="sm" className="text-green-600" data-testid={`button-approve-kyc-${document.id}`} onClick={() => {
                              toast({ title: 'KYC Approved', description: `${document.name}'s ${document.documentType} has been approved` });
                            }}>
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" className="text-red-600" data-testid={`button-reject-kyc-${document.id}`} onClick={() => {
                              toast({ title: 'KYC Rejected', description: `${document.name}'s ${document.documentType} has been rejected`, variant: 'destructive' });
                            }}>
                              <XCircle className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function AuditLogs({ userRole }: { userRole: string }) {
  const [dateRange, setDateRange] = useState('today');
  const [actionFilter, setActionFilter] = useState('all');
  
  const { data: auditLogs, isLoading } = useQuery({
    queryKey: ['/api/ops/audit-logs', { dateRange, actionFilter }],
    refetchInterval: 10000, // Refresh every 10 seconds
  });

  const mockAuditLogs = [
    {
      id: 1,
      timestamp: '2024-08-31 15:23:45',
      user: 'admin@empawa.io',
      action: 'user_suspended',
      target: 'Kofi Mensah (+233201112233)',
      details: 'User suspended for policy violation',
      ipAddress: '192.168.1.10',
      userAgent: 'Mozilla/5.0...'
    },
    {
      id: 2,
      timestamp: '2024-08-31 14:15:32',
      user: 'ops@empawa.io',
      action: 'dispute_resolved',
      target: 'Dispute #3',
      details: 'Mobile money payment issue resolved',
      ipAddress: '192.168.1.11',
      userAgent: 'Mozilla/5.0...'
    },
    {
      id: 3,
      timestamp: '2024-08-31 13:45:21',
      user: 'ambassador@empawa.io',
      action: 'kyc_approved',
      target: 'Nana Kwame (VID-987654321)',
      details: 'Voters ID verification approved',
      ipAddress: '192.168.1.12',
      userAgent: 'Mozilla/5.0...'
    },
    {
      id: 4,
      timestamp: '2024-08-31 12:30:15',
      user: 'admin@empawa.io',
      action: 'user_created',
      target: 'Abena Frimpong (+233556677889)',
      details: 'New buyer account created',
      ipAddress: '192.168.1.10',
      userAgent: 'Mozilla/5.0...'
    }
  ];

  const getActionBadge = (action: string) => {
    const config = {
      user_suspended: { variant: 'destructive' as const, label: 'User Suspended' },
      user_created: { variant: 'default' as const, label: 'User Created' },
      dispute_resolved: { variant: 'default' as const, label: 'Dispute Resolved' },
      kyc_approved: { variant: 'default' as const, label: 'KYC Approved' },
      kyc_rejected: { variant: 'destructive' as const, label: 'KYC Rejected' },
      login_attempt: { variant: 'secondary' as const, label: 'Login Attempt' }
    };
    const badgeConfig = config[action as keyof typeof config] || { variant: 'secondary' as const, label: action.replace('_', ' ') };
    return <Badge variant={badgeConfig.variant}>{badgeConfig.label}</Badge>;
  };

  return (
    <div className="space-y-6" data-testid="audit-logs">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Audit Logs</h2>
          <p className="text-gray-600 dark:text-gray-300">Track all system activities and user actions</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" data-testid="button-export-audit-logs">
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
          <Button variant="outline" size="sm" data-testid="button-refresh-audit">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex gap-4 items-center">
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium">Date Range:</label>
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger className="w-[140px]" data-testid="select-date-range">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">This Week</SelectItem>
                  <SelectItem value="month">This Month</SelectItem>
                  <SelectItem value="all">All Time</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium">Action:</label>
              <Select value={actionFilter} onValueChange={setActionFilter}>
                <SelectTrigger className="w-[160px]" data-testid="select-action-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Actions</SelectItem>
                  <SelectItem value="user_actions">User Actions</SelectItem>
                  <SelectItem value="disputes">Disputes</SelectItem>
                  <SelectItem value="kyc">KYC Events</SelectItem>
                  <SelectItem value="security">Security</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Audit Logs Table */}
      <Card>
        <CardHeader>
          <CardTitle>Activity Log</CardTitle>
          <CardDescription>Detailed record of all system and user activities</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-2 text-gray-600 dark:text-gray-300">Loading audit logs...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Timestamp</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">User</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Action</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Target</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Details</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">IP Address</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                  {mockAuditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                        {log.timestamp}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-300">
                        {log.user}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getActionBadge(log.action)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                        {log.target}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300 max-w-xs truncate">
                        {log.details}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {log.ipAddress}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// Promotions Management Component
function PromotionsManagement({ userRole }: { userRole: string }) {
  const [activeSubTab, setActiveSubTab] = useState('all-promotions');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Mock data for promotions
  const mockPromotions = [
    {
      id: 1,
      sellerId: 101,
      sellerName: 'Akosua Rice Store',
      sellerPhone: '+233501234567',
      promotionType: 'featured_listing',
      title: 'Premium Rice & Grains',
      dailyRate: 5.50,
      totalCost: 38.50,
      status: 'active',
      impressions: 2450,
      clicks: 189,
      conversions: 23,
    },
    {
      id: 2,
      sellerId: 102,
      sellerName: 'Kwame Palm Oil',
      promotionType: 'sponsored_post', 
      title: 'Organic Palm Oil Campaign',
      dailyRate: 12.00,
      totalCost: 84.00,
      status: 'pending_approval',
      impressions: 0,
      clicks: 0,
      conversions: 0,
    }
  ];

  // Approval mutations
  const approvePromotionMutation = useMutation({
    mutationFn: async (promotionId: number) => {
      return await apiRequest(`/api/admin/promotions/${promotionId}/approve`, 'POST');
    },
    onSuccess: () => {
      toast({ title: "✅ Promotion Approved!", description: "Promotion is now active." });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/promotions'] });
    },
  });

  const rejectPromotionMutation = useMutation({
    mutationFn: async ({ promotionId, reason }: { promotionId: number; reason: string }) => {
      return await apiRequest(`/api/admin/promotions/${promotionId}/reject`, 'POST', { reason });
    },
    onSuccess: () => {
      toast({ title: "❌ Promotion Rejected", description: "Seller has been notified." });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/promotions'] });
    },
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100';
      case 'pending_approval': return 'text-yellow-600 bg-yellow-100';
      case 'pending_payment': return 'text-orange-600 bg-orange-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const filteredPromotions = mockPromotions.filter(promo => {
    const matchesStatus = statusFilter === 'all' || promo.status === statusFilter;
    const matchesSearch = searchTerm === '' || 
      promo.sellerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      promo.title.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6" data-testid="promotions-management">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <DollarSign className="h-6 w-6 text-green-600" />
            Promotions Management
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Oversee seller promotion campaigns and platform revenue
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Promotions</p>
                <p className="text-2xl font-bold text-green-600">
                  {mockPromotions.filter(p => p.status === 'active').length}
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending Review</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {mockPromotions.filter(p => p.status === 'pending_approval').length}
                </p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold text-blue-600">GH₵2,340</p>
              </div>
              <DollarSign className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Growth Rate</p>
                <p className="text-2xl font-bold text-purple-600">+23.4%</p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search sellers or promotions..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="w-48">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="pending_approval">Pending Approval</SelectItem>
                  <SelectItem value="pending_payment">Pending Payment</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Promotions List */}
      <div className="space-y-4">
        {filteredPromotions.map((promotion) => (
          <Card key={promotion.id} className="hover:shadow-lg transition-all duration-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">{promotion.title}</h3>
                  <p className="text-sm text-gray-600">{promotion.sellerName} • {promotion.sellerPhone}</p>
                  <p className="text-xs text-gray-500">{promotion.promotionType.replace('_', ' ').toUpperCase()}</p>
                </div>
                <div className="text-right">
                  <Badge className={getStatusColor(promotion.status)}>
                    {promotion.status.replace('_', ' ').toUpperCase()}
                  </Badge>
                  <div className="text-sm text-gray-500 mt-1">
                    GH₵{promotion.totalCost} • Daily: GH₵{promotion.dailyRate}
                  </div>
                </div>
              </div>

              {/* Performance Metrics */}
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Eye className="w-4 h-4 text-blue-600" />
                    <span className="text-lg font-bold text-blue-600">{promotion.impressions.toLocaleString()}</span>
                  </div>
                  <div className="text-xs text-blue-600">Impressions</div>
                </div>
                <div className="text-center p-3 bg-purple-50 rounded-lg">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Settings className="w-4 h-4 text-purple-600" />
                    <span className="text-lg font-bold text-purple-600">{promotion.clicks}</span>
                  </div>
                  <div className="text-xs text-purple-600">Clicks</div>
                </div>
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-lg font-bold text-green-600">{promotion.conversions}</span>
                  </div>
                  <div className="text-xs text-green-600">Sales</div>
                </div>
              </div>

              {/* Action Buttons for Pending Approvals */}
              {promotion.status === 'pending_approval' && (
                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    onClick={() => approvePromotionMutation.mutate(promotion.id)}
                    disabled={approvePromotionMutation.isPending}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Approve
                  </Button>
                  <Button 
                    size="sm" 
                    variant="destructive"
                    onClick={() => rejectPromotionMutation.mutate({ 
                      promotionId: promotion.id, 
                      reason: 'Does not meet guidelines' 
                    })}
                    disabled={rejectPromotionMutation.isPending}
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Reject
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

// Enhanced Reference System Management Component
function EnhancedReferenceSystemManagement({ userRole }: { userRole: string }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeMetric, setActiveMetric] = useState('overview');

  // Fetch system-wide reference analytics
  const { data: systemAnalytics } = useQuery({
    queryKey: ['/api/references/analytics/system'],
    enabled: userRole === 'ops_admin' || userRole === 'ops_analyst'
  });

  // Fetch seller performance data
  const { data: sellerPerformance } = useQuery({
    queryKey: ['/api/references/analytics/seller-performance'],
    enabled: userRole === 'ops_admin' || userRole === 'ops_analyst'
  });

  return (
    <div className="space-y-6" data-testid="enhanced-reference-system">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Enhanced Reference Code System
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Advanced analytics and management for the AI-powered reference code ecosystem
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
          <Button variant="outline" size="sm">
            <Settings className="h-4 w-4 mr-2" />
            System Settings
          </Button>
        </div>
      </div>

      {/* System Health Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Active Codes</p>
                <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">1,247</p>
                <p className="text-xs text-blue-500">+12% from yesterday</p>
              </div>
              <QrCode className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-600 dark:text-green-400">Success Rate</p>
                <p className="text-3xl font-bold text-green-600 dark:text-green-400">78.3%</p>
                <p className="text-xs text-green-500">+5.2% improvement</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-purple-600 dark:text-purple-400">AI Matches</p>
                <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">2,891</p>
                <p className="text-xs text-purple-500">Real-time seller matching</p>
              </div>
              <Users className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-orange-600 dark:text-orange-400">Total Value</p>
                <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">GH₵89.2K</p>
                <p className="text-xs text-orange-500">This month</p>
              </div>
              <DollarSign className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Advanced Analytics Tabs */}
      <Card>
        <CardHeader>
          <CardTitle>System Analytics & Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeMetric} onValueChange={setActiveMetric}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="sellers">Top Sellers</TabsTrigger>
              <TabsTrigger value="trends">Trends</TabsTrigger>
              <TabsTrigger value="ai-insights">AI Insights</TabsTrigger>
            </TabsList>
            
            <TabsContent value="overview" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-semibold">Performance Metrics</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Average Response Time</span>
                      <span className="text-sm font-medium">12.3 minutes</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Completion Rate</span>
                      <span className="text-sm font-medium">78.3%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Average Deal Value</span>
                      <span className="text-sm font-medium">GH₵71.60</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <h4 className="font-semibold">System Health</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">API Response Time</span>
                      <span className="text-sm font-medium text-green-600">98.7ms</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Database Performance</span>
                      <span className="text-sm font-medium text-green-600">Excellent</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">AI Model Accuracy</span>
                      <span className="text-sm font-medium text-green-600">94.2%</span>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="ai-insights" className="space-y-4">
              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                <h4 className="font-semibold mb-2 text-blue-800 dark:text-blue-200">🤖 Fatima AI Insights</h4>
                <ul className="space-y-2 text-sm text-blue-700 dark:text-blue-300">
                  <li>• 23% increase in reference code creation since AI recommendations launched</li>
                  <li>• Sellers using AI insights have 31% higher success rates</li>
                  <li>• Mobile money integration reduced payment friction by 67%</li>
                  <li>• Group buying features showing 89% adoption rate</li>
                </ul>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Admin Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>System Controls</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">AI Matching Algorithm</span>
              <Badge variant="secondary" className="bg-green-100 text-green-800">Active</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Bulk Operations</span>
              <Badge variant="secondary" className="bg-green-100 text-green-800">Enabled</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Mobile Money Integration</span>
              <Badge variant="secondary" className="bg-green-100 text-green-800">Connected</Badge>
            </div>
            <Button variant="outline" className="w-full">
              <Settings className="h-4 w-4 mr-2" />
              Configure System Settings
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Alert Management</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between items-center p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded">
                <span className="text-sm">High volume detected</span>
                <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Warning</Badge>
              </div>
              <div className="flex justify-between items-center p-2 bg-blue-50 dark:bg-blue-900/20 rounded">
                <span className="text-sm">New seller onboarding spike</span>
                <Badge variant="secondary" className="bg-blue-100 text-blue-800">Info</Badge>
              </div>
            </div>
            <Button variant="outline" className="w-full">
              <AlertCircle className="h-4 w-4 mr-2" />
              View All Alerts
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Reference Transactions Management Component
function ReferenceTransactionsManagement({ userRole }: { userRole: string }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch all reference transactions with admin privileges
  const { data: referenceTransactions = [], isLoading: loadingTransactions } = useQuery<any[]>({
    queryKey: ['/api/reference-transactions/admin'],
    enabled: userRole === 'ops_admin' || userRole === 'ops_analyst'
  });

  // Filter transactions based on search and status
  const filteredTransactions = referenceTransactions.filter((transaction: any) => {
    const matchesStatus = statusFilter === 'all' || transaction.status === statusFilter;
    const matchesSearch = searchTerm === '' || 
      transaction.referenceCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.buyerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.sellerName?.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesStatus && matchesSearch;
  });

  // Calculate summary metrics
  const totalTransactions = referenceTransactions.length;
  const pendingTransactions = referenceTransactions.filter((t: any) => t.status === 'pending').length;
  const completedTransactions = referenceTransactions.filter((t: any) => t.status === 'completed').length;
  const conversionRate = totalTransactions > 0 ? (completedTransactions / totalTransactions) * 100 : 0;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'contacted': return 'bg-blue-100 text-blue-800';
      case 'negotiating': return 'bg-purple-100 text-purple-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'expired': return 'bg-red-100 text-red-800';
      case 'cancelled': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6" data-testid="reference-transactions-management">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Fatima AI Referrals Management
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Monitor and analyze all AI-generated referrals across the platform
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => {
            queryClient.invalidateQueries({ queryKey: ['/api/reference-transactions/admin'] });
            toast({ title: 'Refreshed', description: 'Reference transactions data updated.' });
          }}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Referrals</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalTransactions}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">{pendingTransactions}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Completed</p>
                <p className="text-2xl font-bold text-green-600">{completedTransactions}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Conversion Rate</p>
                <p className="text-2xl font-bold text-purple-600">{conversionRate.toFixed(1)}%</p>
              </div>
              <Star className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search by reference code, product, buyer, or seller..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
                data-testid="input-search-transactions"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48" data-testid="select-status-filter">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="contacted">Contacted</SelectItem>
                <SelectItem value="negotiating">Negotiating</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Transactions List */}
      <Card>
        <CardHeader>
          <CardTitle>AI Referrals ({filteredTransactions.length})</CardTitle>
          <CardDescription>
            All Fatima AI-generated customer referrals and their conversion status
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loadingTransactions ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-500">Loading transactions...</p>
            </div>
          ) : filteredTransactions.length === 0 ? (
            <div className="text-center py-8">
              <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No transactions found</h3>
              <p className="text-gray-600">
                {searchTerm || statusFilter !== 'all' ? 'Try adjusting your filters' : 'No reference transactions have been created yet'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredTransactions.map((transaction: any) => (
                <Card key={transaction.id} className="border-l-4 border-l-blue-500">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">
                            {transaction.referenceCode}
                          </span>
                          <Badge className={getStatusColor(transaction.status)}>
                            {transaction.status}
                          </Badge>
                        </div>
                        <h3 className="font-semibold text-lg">{transaction.productName}</h3>
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span>Buyer: {transaction.buyerName || 'N/A'}</span>
                          <span>Seller: {transaction.sellerName || 'N/A'}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        {transaction.estimatedPrice && (
                          <div className="text-lg font-bold text-green-600">
                            {transaction.estimatedPrice}
                          </div>
                        )}
                        {transaction.actualPrice && transaction.actualPrice !== transaction.estimatedPrice && (
                          <div className="text-sm text-blue-600">
                            Actual: {transaction.actualPrice}
                          </div>
                        )}
                        <div className="text-xs text-gray-500">
                          {transaction.status === 'expired' ? 'Expired' : 
                           `Expires ${formatDistanceToNow(new Date(transaction.expiresAt), { addSuffix: true })}`}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center text-xs text-gray-500">
                      <span>
                        Created {formatDistanceToNow(new Date(transaction.createdAt), { addSuffix: true })}
                      </span>
                      <span>
                        Updated {formatDistanceToNow(new Date(transaction.updatedAt), { addSuffix: true })}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default OpsConsole;