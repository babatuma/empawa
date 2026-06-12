// Seller Registry & KYC Management Console - Admin Interface
import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Users, FileCheck, Shield, Clock, CheckCircle, XCircle, AlertTriangle,
  Eye, UserCheck, Building2, CreditCard, MessageSquare, BarChart3,
  Filter, Search, Plus, Download, Upload, RefreshCw, Settings
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { AdminProtectedRoute, useAdminCapabilities } from '@/hooks/useAdminGuard';

interface KYCReview {
  id: number;
  sellerId: number;
  kycRecordId: number;
  assignedReviewerId?: number;
  reviewStatus: 'pending' | 'in_review' | 'approved' | 'rejected' | 'requires_clarification';
  verificationLevel: 'basic' | 'verified' | 'premium';
  verificationChecks: {
    identity_document: boolean;
    ghana_card: boolean;
    business_registration?: boolean;
    address_verification: boolean;
    phone_verification: boolean;
  };
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
  seller?: any;
  kycRecord?: any;
}

interface UpgradeReview {
  id: number;
  sellerId: number;
  upgradeId: number;
  adminReviewStatus: 'pending' | 'approved' | 'rejected';
  currentTier: 'basic' | 'verified' | 'premium';
  requestedTier: 'basic' | 'verified' | 'premium';
  upgradeReason?: string;
  adminFeedback?: string;
  createdAt: string;
  updatedAt: string;
  seller?: any;
  upgrade?: any;
}

interface AmbassadorAssignment {
  id: number;
  sellerId: number;
  ambassadorId: number;
  assignmentStatus: 'active' | 'completed' | 'cancelled';
  assistanceType: 'kyc_support' | 'registry_upgrade' | 'technical_assistance' | 'general_support';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assignmentOutcome?: 'successful' | 'unsuccessful' | 'escalated';
  responseTimeHours?: number;
  completionTimeHours?: number;
  createdAt: string;
  updatedAt: string;
}

interface AdminAnalytics {
  totalRegistrations: number;
  registrationsByLevel: Record<string, number>;
  pendingKYCReviews: number;
  pendingUpgrades: number;
  activeAmbassadorAssignments: number;
  recentActivity: Array<{
    date: string;
    registrations: number;
    upgrades: number;
    kyc_approvals: number;
  }>;
}

const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  in_review: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  approved: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  rejected: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  requires_clarification: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
  active: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  completed: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  cancelled: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
};

const TIER_COLORS = {
  basic: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200',
  verified: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  premium: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
};

export default function AdminSellerRegistryConsole() {
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [tierFilter, setTierFilter] = useState<string>('all');
  const [selectedReview, setSelectedReview] = useState<KYCReview | null>(null);
  const [showReviewDialog, setShowReviewDialog] = useState(false);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { canManageKYC, canManageRegistry, canViewSensitive, canAccessAuditLogs } = useAdminCapabilities();

  // Fetch analytics
  const { data: analytics, isLoading: analyticsLoading } = useQuery<AdminAnalytics>({
    queryKey: ['/api/admin/seller-registry/analytics'],
    refetchInterval: 30000
  });

  // Fetch pending KYC reviews
  const { data: pendingKYCReviews = [], isLoading: kycLoading } = useQuery<KYCReview[]>({
    queryKey: ['/api/admin/seller-registry/kyc-reviews/pending'],
    refetchInterval: 30000
  });

  // Fetch pending upgrade requests
  const { data: pendingUpgrades = [], isLoading: upgradesLoading } = useQuery<UpgradeReview[]>({
    queryKey: ['/api/admin/seller-registry/upgrade-requests/pending'],
    refetchInterval: 30000
  });

  // Fetch ambassador assignments
  const { data: ambassadorAssignments = [], isLoading: assignmentsLoading } = useQuery<AmbassadorAssignment[]>({
    queryKey: ['/api/admin/seller-registry/ambassador-assignments'],
    refetchInterval: 30000
  });

  // Fetch ambassador performance metrics
  const { data: ambassadorMetrics = [] } = useQuery<any[]>({
    queryKey: ['/api/admin/seller-registry/ambassador-metrics'],
    refetchInterval: 60000
  });

  // KYC Review approval mutation
  const approveKYCMutation = useMutation({
    mutationFn: (data: { reviewId: number; status: string; notes?: string }) =>
      apiRequest(`/api/admin/seller-registry/kyc-reviews/${data.reviewId}`, 'PATCH', {
        reviewStatus: data.status,
        adminNotes: data.notes
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/seller-registry/kyc-reviews/pending'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/seller-registry/analytics'] });
      setShowReviewDialog(false);
      toast({ description: 'KYC review updated successfully' });
    },
    onError: (error: any) => {
      toast({
        description: error.message || 'Failed to update KYC review',
        variant: 'destructive'
      });
    }
  });

  // Upgrade approval mutation
  const approveUpgradeMutation = useMutation({
    mutationFn: (data: { reviewId: number; status: string; feedback?: string }) =>
      apiRequest(`/api/admin/seller-registry/upgrade-reviews/${data.reviewId}`, 'PATCH', {
        adminReviewStatus: data.status,
        adminFeedback: data.feedback
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/seller-registry/upgrade-requests/pending'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/seller-registry/analytics'] });
      toast({ description: 'Upgrade request updated successfully' });
    }
  });

  // Auto-assign ambassador mutation
  const autoAssignAmbassadorMutation = useMutation({
    mutationFn: (data: { sellerId: number; assistanceType: string; priority: string }) =>
      apiRequest('/api/admin/seller-registry/assign-ambassador-auto', 'POST', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/seller-registry/ambassador-assignments'] });
      toast({ description: 'Ambassador assigned successfully' });
    }
  });

  // Bulk KYC approval mutation
  const bulkApproveKYCMutation = useMutation({
    mutationFn: (reviewIds: number[]) =>
      apiRequest('/api/admin/seller-registry/bulk-approve-kyc', 'POST', { reviewIds }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/seller-registry/kyc-reviews/pending'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/seller-registry/analytics'] });
      toast({ description: 'Bulk KYC approval completed' });
    }
  });

  const filteredKYCReviews = pendingKYCReviews.filter((review: KYCReview) => {
    const matchesSearch = review.seller?.displayName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         review.seller?.phone?.includes(searchQuery);
    const matchesStatus = statusFilter === 'all' || review.reviewStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredUpgrades = pendingUpgrades.filter((upgrade: UpgradeReview) => {
    const matchesSearch = upgrade.seller?.displayName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         upgrade.seller?.phone?.includes(searchQuery);
    const matchesTier = tierFilter === 'all' || upgrade.requestedTier === tierFilter;
    return matchesSearch && matchesTier;
  });

  if (analyticsLoading || kycLoading || upgradesLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center py-12">
            <RefreshCw className="h-8 w-8 animate-spin text-blue-600" />
            <span className="ml-2 text-lg text-gray-600 dark:text-gray-300">Loading admin console...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AdminProtectedRoute requiredCapability="admin_registry_management">
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4" data-testid="admin-seller-registry-console">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Seller Registry & KYC Management
              </h1>
              <p className="text-gray-600 dark:text-gray-300 mt-1">
                Comprehensive admin console for Ghana's seller verification and registry management
              </p>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                onClick={() => queryClient.invalidateQueries()}
                data-testid="button-refresh"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
              <Button data-testid="button-export">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </div>

        {/* Analytics Overview */}
        {analytics && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <Users className="h-8 w-8 text-blue-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Total Registrations</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{analytics.totalRegistrations}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <FileCheck className="h-8 w-8 text-yellow-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Pending KYC</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{analytics.pendingKYCReviews}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <Shield className="h-8 w-8 text-green-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Pending Upgrades</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{analytics.pendingUpgrades}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <UserCheck className="h-8 w-8 text-purple-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Active Assignments</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{analytics.activeAmbassadorAssignments}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <BarChart3 className="h-8 w-8 text-indigo-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Registry Levels</p>
                    <div className="text-xs space-y-1 mt-1">
                      <div>Basic: {analytics.registrationsByLevel.basic || 0}</div>
                      <div>Verified: {analytics.registrationsByLevel.verified || 0}</div>
                      <div>Premium: {analytics.registrationsByLevel.premium || 0}</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex-1 min-w-[300px]">
            <Input
              placeholder="Search by seller name or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full"
              data-testid="input-search"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]" data-testid="select-status-filter">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="in_review">In Review</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
          <Select value={tierFilter} onValueChange={setTierFilter}>
            <SelectTrigger className="w-[180px]" data-testid="select-tier-filter">
              <SelectValue placeholder="Filter by tier" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Tiers</SelectItem>
              <SelectItem value="basic">Basic</SelectItem>
              <SelectItem value="verified">Verified</SelectItem>
              <SelectItem value="premium">Premium</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Main Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="kyc-reviews" data-testid="tab-kyc-reviews">
              KYC Reviews ({pendingKYCReviews.length})
            </TabsTrigger>
            <TabsTrigger value="upgrades" data-testid="tab-upgrades">
              Upgrades ({pendingUpgrades.length})
            </TabsTrigger>
            <TabsTrigger value="ambassadors" data-testid="tab-ambassadors">
              Ambassadors ({ambassadorAssignments.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Recent Activity Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity (7 Days)</CardTitle>
              </CardHeader>
              <CardContent>
                {analytics?.recentActivity && (
                  <div className="space-y-4">
                    {analytics.recentActivity.map((day, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <span className="text-sm font-medium">{day.date}</span>
                        <div className="flex gap-4 text-sm">
                          <span className="text-blue-600">Registrations: {day.registrations}</span>
                          <span className="text-green-600">Upgrades: {day.upgrades}</span>
                          <span className="text-purple-600">KYC Approvals: {day.kyc_approvals}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Ambassador Performance Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Ambassador Performance Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {ambassadorMetrics.slice(0, 5).map((ambassador: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div>
                        <p className="font-medium">{ambassador.ambassadorName}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                          {ambassador.activeAssignments} active • {ambassador.completedAssignments} completed
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-green-600">{ambassador.successRate.toFixed(1)}%</p>
                        <p className="text-xs text-gray-500">Success Rate</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="kyc-reviews" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Pending KYC Reviews</h2>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    const selectedIds = filteredKYCReviews
                      .filter(r => r.reviewStatus === 'pending')
                      .map(r => r.id);
                    if (selectedIds.length > 0) {
                      bulkApproveKYCMutation.mutate(selectedIds);
                    }
                  }}
                  disabled={bulkApproveKYCMutation.isPending}
                  data-testid="button-bulk-approve"
                >
                  Bulk Approve Pending
                </Button>
              </div>
            </div>

            <div className="grid gap-4">
              {filteredKYCReviews.map((review) => (
                <Card key={review.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-lg">
                            {review.seller?.displayName || `Seller ${review.sellerId}`}
                          </h3>
                          <Badge className={STATUS_COLORS[review.reviewStatus]}>
                            {review.reviewStatus.replace('_', ' ')}
                          </Badge>
                          <Badge className={TIER_COLORS[review.verificationLevel]}>
                            {review.verificationLevel}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <p className="text-gray-600 dark:text-gray-300">Phone</p>
                            <p className="font-medium">{review.seller?.phone || 'N/A'}</p>
                          </div>
                          <div>
                            <p className="text-gray-600 dark:text-gray-300">Verification Checks</p>
                            <div className="flex gap-1 mt-1">
                              {Object.entries(review.verificationChecks).map(([check, passed]) => (
                                <div key={check} className={`w-3 h-3 rounded-full ${passed ? 'bg-green-500' : 'bg-red-500'}`} />
                              ))}
                            </div>
                          </div>
                          <div>
                            <p className="text-gray-600 dark:text-gray-300">Submitted</p>
                            <p className="font-medium">{new Date(review.createdAt).toLocaleDateString()}</p>
                          </div>
                          <div>
                            <p className="text-gray-600 dark:text-gray-300">Last Updated</p>
                            <p className="font-medium">{new Date(review.updatedAt).toLocaleDateString()}</p>
                          </div>
                        </div>

                        {review.adminNotes && (
                          <div className="mt-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                            <p className="text-sm"><strong>Admin Notes:</strong> {review.adminNotes}</p>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex flex-col gap-2 ml-4">
                        <Button
                          size="sm"
                          onClick={() => {
                            setSelectedReview(review);
                            setShowReviewDialog(true);
                          }}
                          data-testid={`button-review-${review.id}`}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          Review
                        </Button>
                        
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => approveKYCMutation.mutate({ 
                            reviewId: review.id, 
                            status: 'approved' 
                          })}
                          disabled={approveKYCMutation.isPending}
                          data-testid={`button-quick-approve-${review.id}`}
                        >
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Quick Approve
                        </Button>

                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => autoAssignAmbassadorMutation.mutate({
                            sellerId: review.sellerId,
                            assistanceType: 'kyc_support',
                            priority: 'medium'
                          })}
                          disabled={autoAssignAmbassadorMutation.isPending}
                          data-testid={`button-assign-ambassador-${review.id}`}
                        >
                          <UserCheck className="h-4 w-4 mr-1" />
                          Assign Ambassador
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredKYCReviews.length === 0 && (
              <div className="text-center py-8">
                <FileCheck className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-lg font-medium text-gray-600 dark:text-gray-300">No KYC reviews pending</p>
                <p className="text-sm text-gray-500">All reviews are up to date</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="upgrades" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Pending Registry Upgrades</h2>
            </div>

            <div className="grid gap-4">
              {filteredUpgrades.map((upgrade) => (
                <Card key={upgrade.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-lg">
                            {upgrade.seller?.displayName || `Seller ${upgrade.sellerId}`}
                          </h3>
                          <Badge className={STATUS_COLORS[upgrade.adminReviewStatus]}>
                            {upgrade.adminReviewStatus}
                          </Badge>
                          <div className="flex items-center gap-2">
                            <Badge className={TIER_COLORS[upgrade.currentTier]}>
                              {upgrade.currentTier}
                            </Badge>
                            <span className="text-gray-400">→</span>
                            <Badge className={TIER_COLORS[upgrade.requestedTier]}>
                              {upgrade.requestedTier}
                            </Badge>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                          <div>
                            <p className="text-gray-600 dark:text-gray-300">Phone</p>
                            <p className="font-medium">{upgrade.seller?.phone || 'N/A'}</p>
                          </div>
                          <div>
                            <p className="text-gray-600 dark:text-gray-300">Upgrade Reason</p>
                            <p className="font-medium">{upgrade.upgradeReason || 'Not specified'}</p>
                          </div>
                          <div>
                            <p className="text-gray-600 dark:text-gray-300">Requested</p>
                            <p className="font-medium">{new Date(upgrade.createdAt).toLocaleDateString()}</p>
                          </div>
                        </div>

                        {upgrade.adminFeedback && (
                          <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                            <p className="text-sm"><strong>Admin Feedback:</strong> {upgrade.adminFeedback}</p>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex flex-col gap-2 ml-4">
                        <Button
                          size="sm"
                          onClick={() => approveUpgradeMutation.mutate({ 
                            reviewId: upgrade.id, 
                            status: 'approved' 
                          })}
                          disabled={approveUpgradeMutation.isPending}
                          data-testid={`button-approve-upgrade-${upgrade.id}`}
                        >
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Approve
                        </Button>
                        
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => approveUpgradeMutation.mutate({ 
                            reviewId: upgrade.id, 
                            status: 'rejected',
                            feedback: 'Requirements not met'
                          })}
                          disabled={approveUpgradeMutation.isPending}
                          data-testid={`button-reject-upgrade-${upgrade.id}`}
                        >
                          <XCircle className="h-4 w-4 mr-1" />
                          Reject
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredUpgrades.length === 0 && (
              <div className="text-center py-8">
                <Shield className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-lg font-medium text-gray-600 dark:text-gray-300">No upgrade requests pending</p>
                <p className="text-sm text-gray-500">All upgrade requests are up to date</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="ambassadors" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Ambassador Assignments</h2>
              <Button data-testid="button-create-assignment">
                <Plus className="h-4 w-4 mr-2" />
                Create Assignment
              </Button>
            </div>

            <div className="grid gap-4">
              {ambassadorAssignments.map((assignment) => (
                <Card key={assignment.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-lg">
                            Assignment #{assignment.id}
                          </h3>
                          <Badge className={STATUS_COLORS[assignment.assignmentStatus]}>
                            {assignment.assignmentStatus}
                          </Badge>
                          <Badge variant="outline">
                            {assignment.assistanceType.replace('_', ' ')}
                          </Badge>
                          <Badge variant="outline" className={`${
                            assignment.priority === 'urgent' ? 'bg-red-100 text-red-800' :
                            assignment.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                            assignment.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {assignment.priority}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <p className="text-gray-600 dark:text-gray-300">Seller ID</p>
                            <p className="font-medium">{assignment.sellerId}</p>
                          </div>
                          <div>
                            <p className="text-gray-600 dark:text-gray-300">Ambassador ID</p>
                            <p className="font-medium">{assignment.ambassadorId}</p>
                          </div>
                          <div>
                            <p className="text-gray-600 dark:text-gray-300">Created</p>
                            <p className="font-medium">{new Date(assignment.createdAt).toLocaleDateString()}</p>
                          </div>
                          <div>
                            <p className="text-gray-600 dark:text-gray-300">Response Time</p>
                            <p className="font-medium">{assignment.responseTimeHours ? `${assignment.responseTimeHours}h` : 'Pending'}</p>
                          </div>
                        </div>

                        {assignment.assignmentOutcome && (
                          <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                            <p className="text-sm"><strong>Outcome:</strong> {assignment.assignmentOutcome}</p>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex flex-col gap-2 ml-4">
                        <Button size="sm" variant="outline" data-testid={`button-view-assignment-${assignment.id}`}>
                          <Eye className="h-4 w-4 mr-1" />
                          View Details
                        </Button>
                        
                        <Button size="sm" variant="outline" data-testid={`button-message-assignment-${assignment.id}`}>
                          <MessageSquare className="h-4 w-4 mr-1" />
                          Message
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {ambassadorAssignments.length === 0 && (
              <div className="text-center py-8">
                <UserCheck className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-lg font-medium text-gray-600 dark:text-gray-300">No active assignments</p>
                <p className="text-sm text-gray-500">Create assignments to coordinate ambassador support</p>
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* KYC Review Dialog */}
        <Dialog open={showReviewDialog} onOpenChange={setShowReviewDialog}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>KYC Review Details</DialogTitle>
            </DialogHeader>
            {selectedReview && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-semibold mb-3">Seller Information</h3>
                    <div className="space-y-2 text-sm">
                      <div><strong>Name:</strong> {selectedReview.seller?.displayName || 'N/A'}</div>
                      <div><strong>Phone:</strong> {selectedReview.seller?.phone || 'N/A'}</div>
                      <div><strong>Seller ID:</strong> {selectedReview.sellerId}</div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="font-semibold mb-3">Verification Status</h3>
                    <div className="space-y-2">
                      {Object.entries(selectedReview.verificationChecks).map(([check, passed]) => (
                        <div key={check} className="flex items-center justify-between">
                          <span className="text-sm capitalize">{check.replace('_', ' ')}</span>
                          {passed ? (
                            <CheckCircle className="h-4 w-4 text-green-500" />
                          ) : (
                            <XCircle className="h-4 w-4 text-red-500" />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="border-t pt-6">
                  <h3 className="font-semibold mb-3">Review Actions</h3>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => approveKYCMutation.mutate({ 
                        reviewId: selectedReview.id, 
                        status: 'approved',
                        notes: 'Approved after admin review'
                      })}
                      disabled={approveKYCMutation.isPending}
                      data-testid="button-approve-kyc-dialog"
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Approve
                    </Button>
                    
                    <Button
                      variant="destructive"
                      onClick={() => approveKYCMutation.mutate({ 
                        reviewId: selectedReview.id, 
                        status: 'rejected',
                        notes: 'Rejected - requirements not met'
                      })}
                      disabled={approveKYCMutation.isPending}
                      data-testid="button-reject-kyc-dialog"
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Reject
                    </Button>
                    
                    <Button
                      variant="outline"
                      onClick={() => approveKYCMutation.mutate({ 
                        reviewId: selectedReview.id, 
                        status: 'requires_clarification',
                        notes: 'Requires additional documentation'
                      })}
                      disabled={approveKYCMutation.isPending}
                      data-testid="button-clarification-kyc-dialog"
                    >
                      <AlertTriangle className="h-4 w-4 mr-2" />
                      Request Clarification
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
    </AdminProtectedRoute>
  );
}