import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { 
  CreditCard, 
  DollarSign, 
  TrendingUp, 
  AlertTriangle,
  CheckCircle,
  Clock,
  Banknote,
  PieChart,
  Shield,
  RefreshCw,
  Eye,
  Download,
  FileText,
  Users,
  Activity,
  Settings,
  Filter,
  Search,
  Plus,
  Zap,
  XCircle,
  Archive,
  BarChart3,
  Target
} from 'lucide-react';

// Comprehensive interface definitions
interface FinancialTransaction {
  id: number;
  reference: string;
  amount: string;
  currency: string;
  status: 'pending' | 'completed' | 'failed' | 'processing' | 'cancelled' | 'flagged';
  transactionType: 'payment' | 'payout' | 'refund' | 'settlement' | 'fee' | 'commission';
  provider: 'mtn_momo' | 'vodafone_cash' | 'airteltigo_money' | 'bank_transfer';
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  userId: number;
  userName: string;
  createdAt: string;
  processedAt?: string;
  metadata?: any;
  fraudScore?: number;
  amlStatus?: 'clear' | 'pending' | 'flagged' | 'blocked';
}

interface CreditApplication {
  id: number;
  userId: number;
  userName: string;
  requestedAmount: string;
  requestedTerm: number;
  currentScore: number;
  riskAssessment: string;
  status: 'pending' | 'approved' | 'rejected' | 'processing';
  approvedAmount?: string;
  approvedRate?: string;
  reviewedBy?: number;
  reviewedAt?: string;
  notes?: string;
  createdAt: string;
}

interface FraudRule {
  id: number;
  ruleName: string;
  ruleType: 'amount_threshold' | 'frequency' | 'velocity' | 'pattern' | 'blacklist';
  conditions: any;
  action: 'flag' | 'block' | 'review' | 'alert';
  isActive: boolean;
  priority: number;
  createdAt: string;
  lastTriggered?: string;
  triggerCount: number;
}

interface FinancialMetrics {
  totalVolume: number;
  transactionsToday: number;
  pendingSettlements: number;
  avgCreditScore: number;
  revenueMetrics: {
    totalRevenue: number;
    platformFees: number;
    providerCosts: number;
    netRevenue: number;
  };
  riskMetrics: {
    fraudAlerts: number;
    highRiskTransactions: number;
    disputedTransactions: number;
  };
}

export default function FinancialServicesAdmin() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [statusFilter, setStatusFilter] = useState('all');
  const [providerFilter, setProviderFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTransaction, setSelectedTransaction] = useState<FinancialTransaction | null>(null);
  const [selectedCreditApp, setSelectedCreditApp] = useState<CreditApplication | null>(null);
  const [approvalNotes, setApprovalNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const { toast } = useToast();

  // Fetch comprehensive financial data
  const { data: metrics } = useQuery<FinancialMetrics>({
    queryKey: ['/api/admin/financial/metrics-summary']
  });

  const { data: transactionsResponse, isLoading: transactionsLoading, refetch: refetchTransactions, error: transactionsError } = useQuery<FinancialTransaction[]>({
    queryKey: ['/api/admin/financial/transactions', statusFilter, providerFilter],
    queryFn: () => apiRequest(`/api/admin/financial/transactions?status=${statusFilter !== 'all' ? statusFilter : ''}&provider=${providerFilter !== 'all' ? providerFilter : ''}`)
  });

  // Safely handle API response - ensure transactions is always an array
  const transactions = Array.isArray(transactionsResponse) ? transactionsResponse : [];

  const { data: creditApplicationsResponse, isLoading: creditAppsLoading, error: creditAppsError } = useQuery<CreditApplication[]>({
    queryKey: ['/api/admin/financial/credit-applications']
  });

  // Safely handle API response
  const creditApplications = Array.isArray(creditApplicationsResponse) ? creditApplicationsResponse : [];

  const { data: fraudRulesResponse, isLoading: fraudRulesLoading, error: fraudRulesError } = useQuery<FraudRule[]>({
    queryKey: ['/api/admin/financial/fraud-rules']
  });

  // Safely handle API response
  const fraudRules = Array.isArray(fraudRulesResponse) ? fraudRulesResponse : [];

  const { data: fraudAlerts = [] } = useQuery({
    queryKey: ['/api/admin/financial/fraud-alerts']
  });

  const { data: settlements = [] } = useQuery({
    queryKey: ['/api/admin/financial/settlements']
  });

  // Transaction actions
  const approveTransaction = useMutation({
    mutationFn: async ({ id, notes }: { id: number; notes: string }) => {
      return apiRequest(`/api/admin/financial/transactions/${id}/approve`, {
        method: 'POST',
        body: JSON.stringify({ notes })
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/financial/transactions'] });
      toast({ title: 'Transaction approved successfully' });
      setSelectedTransaction(null);
      setApprovalNotes('');
    }
  });

  const flagTransaction = useMutation({
    mutationFn: async ({ id, reason }: { id: number; reason: string }) => {
      return apiRequest(`/api/admin/financial/transactions/${id}/flag`, {
        method: 'POST',
        body: JSON.stringify({ reason })
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/financial/transactions'] });
      toast({ title: 'Transaction flagged for review' });
    }
  });

  // Credit application actions
  const approveCreditApplication = useMutation({
    mutationFn: async ({ id, approvedAmount, approvedRate, notes }: { 
      id: number; 
      approvedAmount: string; 
      approvedRate: string; 
      notes: string;
    }) => {
      return apiRequest(`/api/admin/financial/credit-applications/${id}/approve`, {
        method: 'POST',
        body: JSON.stringify({ approvedAmount, approvedRate, notes })
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/financial/credit-applications'] });
      toast({ title: 'Credit application approved' });
      setSelectedCreditApp(null);
      setApprovalNotes('');
    }
  });

  const rejectCreditApplication = useMutation({
    mutationFn: async ({ id, reason }: { id: number; reason: string }) => {
      return apiRequest(`/api/admin/financial/credit-applications/${id}/reject`, {
        method: 'POST',
        body: JSON.stringify({ reason })
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/financial/credit-applications'] });
      toast({ title: 'Credit application rejected' });
      setSelectedCreditApp(null);
      setRejectionReason('');
    }
  });

  // Process settlement
  const processSettlement = useMutation({
    mutationFn: async (settlementId: number) => {
      return apiRequest(`/api/admin/financial/settlements/${settlementId}/process`, {
        method: 'POST'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/financial/settlements'] });
      toast({ title: 'Settlement processed successfully' });
    }
  });

  // Utility functions
  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'completed': case 'approved': return 'default';
      case 'pending': case 'processing': return 'secondary';
      case 'failed': case 'rejected': case 'flagged': return 'destructive';
      case 'cancelled': return 'outline';
      default: return 'outline';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': case 'approved': return <CheckCircle className="w-3 h-3" />;
      case 'pending': case 'processing': return <Clock className="w-3 h-3" />;
      case 'failed': case 'rejected': case 'flagged': return <AlertTriangle className="w-3 h-3" />;
      case 'cancelled': return <XCircle className="w-3 h-3" />;
      default: return null;
    }
  };

  const getRiskLevelColor = (level: string) => {
    switch (level) {
      case 'low': return 'text-green-600 bg-green-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'high': return 'text-red-600 bg-red-100';
      case 'critical': return 'text-red-800 bg-red-200';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const filteredTransactions = transactions.filter(transaction => {
    const matchesSearch = transaction.reference.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         transaction.userName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  return (
    <div className="space-y-6" data-testid="financial-services-admin">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Financial Services Admin
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Comprehensive financial operations management for the Empawa platform
          </p>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm" data-testid="button-export-reports">
            <Download className="w-4 h-4 mr-2" />
            Export Reports
          </Button>
          <Button size="sm" onClick={() => refetchTransactions()} data-testid="button-refresh">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh Data
          </Button>
        </div>
      </div>

      {/* Permission Error Handling */}
      {(transactionsError || creditAppsError || fraudRulesError) && (
        <div className="mb-4 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-yellow-600" />
            <span className="text-sm text-yellow-800 dark:text-yellow-200">
              Some features may be limited due to permission restrictions. Contact your administrator to access all financial services.
            </span>
          </div>
        </div>
      )}

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="dashboard" data-testid="tab-dashboard">
            Dashboard
          </TabsTrigger>
          <TabsTrigger value="transactions" data-testid="tab-transactions">
            Transactions ({filteredTransactions.length})
          </TabsTrigger>
          <TabsTrigger value="credit" data-testid="tab-credit">
            Credit Apps ({creditApplications.length})
          </TabsTrigger>
          <TabsTrigger value="settlements" data-testid="tab-settlements">
            Settlements ({settlements.length})
          </TabsTrigger>
          <TabsTrigger value="fraud" data-testid="tab-fraud">
            Fraud Control
          </TabsTrigger>
          <TabsTrigger value="analytics" data-testid="tab-analytics">
            Analytics
          </TabsTrigger>
        </TabsList>

        {/* Dashboard Tab */}
        <TabsContent value="dashboard" className="space-y-6">
          {/* Key Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card data-testid="metric-total-volume">
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <DollarSign className="w-4 h-4 text-green-500" />
                  <div className="flex-1">
                    <div className="text-xs text-gray-500 dark:text-gray-400">Total Volume</div>
                    <div className="text-xl font-bold">GH₵{metrics?.totalVolume?.toLocaleString() || '0'}</div>
                    <div className="text-xs text-green-600">+12% this month</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="metric-transactions-today">
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <Activity className="w-4 h-4 text-blue-500" />
                  <div className="flex-1">
                    <div className="text-xs text-gray-500 dark:text-gray-400">Transactions Today</div>
                    <div className="text-xl font-bold">{metrics?.transactionsToday || 0}</div>
                    <div className="text-xs text-blue-600">Active processing</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="metric-fraud-alerts">
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <Shield className="w-4 h-4 text-red-500" />
                  <div className="flex-1">
                    <div className="text-xs text-gray-500 dark:text-gray-400">Fraud Alerts</div>
                    <div className="text-xl font-bold">{metrics?.riskMetrics?.fraudAlerts || 0}</div>
                    <div className="text-xs text-red-600">Requires attention</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="metric-net-revenue">
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="w-4 h-4 text-green-500" />
                  <div className="flex-1">
                    <div className="text-xs text-gray-500 dark:text-gray-400">Net Revenue</div>
                    <div className="text-xl font-bold">GH₵{metrics?.revenueMetrics?.netRevenue?.toLocaleString() || '0'}</div>
                    <div className="text-xs text-green-600">Platform earnings</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions & Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Zap className="w-4 h-4" />
                  <span>Quick Actions</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full justify-start" variant="outline" data-testid="quick-action-process-settlements">
                  <Banknote className="w-4 h-4 mr-2" />
                  Process Pending Settlements ({metrics?.pendingSettlements || 0})
                </Button>
                <Button className="w-full justify-start" variant="outline" data-testid="quick-action-review-credit">
                  <FileText className="w-4 h-4 mr-2" />
                  Review Credit Applications ({creditApplications.filter(app => app.status === 'pending').length})
                </Button>
                <Button className="w-full justify-start" variant="outline" data-testid="quick-action-fraud-alerts">
                  <AlertTriangle className="w-4 h-4 mr-2" />
                  Review Fraud Alerts ({fraudAlerts.length})
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <BarChart3 className="w-4 h-4" />
                  <span>Financial Health</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Platform Fees</span>
                  <span className="font-medium">GH₵{metrics?.revenueMetrics?.platformFees?.toLocaleString() || '0'}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Provider Costs</span>
                  <span className="font-medium">GH₵{metrics?.revenueMetrics?.providerCosts?.toLocaleString() || '0'}</span>
                </div>
                <Separator />
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Average Credit Score</span>
                  <span className="font-bold text-lg">{metrics?.avgCreditScore || '650'}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Transactions Tab */}
        <TabsContent value="transactions" className="space-y-4">
          {/* Transaction Filters */}
          <Card>
            <CardHeader>
              <CardTitle>Transaction Management</CardTitle>
              <CardDescription>Monitor and manage all financial transactions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap items-center gap-4 mb-6">
                <div className="flex items-center space-x-2">
                  <Search className="w-4 h-4" />
                  <Input
                    placeholder="Search transactions..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-64"
                    data-testid="input-search-transactions"
                  />
                </div>
                
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-40" data-testid="select-status-filter">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="failed">Failed</SelectItem>
                    <SelectItem value="flagged">Flagged</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={providerFilter} onValueChange={setProviderFilter}>
                  <SelectTrigger className="w-40" data-testid="select-provider-filter">
                    <SelectValue placeholder="Provider" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Providers</SelectItem>
                    <SelectItem value="mtn_momo">MTN MoMo</SelectItem>
                    <SelectItem value="vodafone_cash">Vodafone Cash</SelectItem>
                    <SelectItem value="airteltigo_money">AirtelTigo Money</SelectItem>
                    <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Transactions Table */}
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Reference</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Provider</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Risk Level</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactionsLoading ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-8">
                        Loading transactions...
                      </TableCell>
                    </TableRow>
                  ) : filteredTransactions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-8">
                        No transactions found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredTransactions.map((transaction) => (
                      <TableRow key={transaction.id} data-testid={`row-transaction-${transaction.id}`}>
                        <TableCell className="font-mono text-xs">{transaction.reference}</TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{transaction.userName}</div>
                            <div className="text-xs text-gray-500">ID: {transaction.userId}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{transaction.currency} {parseFloat(transaction.amount).toFixed(2)}</div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{transaction.transactionType}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{transaction.provider}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={getStatusBadgeVariant(transaction.status)} className="flex items-center space-x-1">
                            {getStatusIcon(transaction.status)}
                            <span>{transaction.status}</span>
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={getRiskLevelColor(transaction.riskLevel)}>
                            {transaction.riskLevel}
                          </Badge>
                        </TableCell>
                        <TableCell>{new Date(transaction.createdAt).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-1">
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setSelectedTransaction(transaction)}
                                  data-testid={`button-view-transaction-${transaction.id}`}
                                >
                                  <Eye className="w-3 h-3" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-2xl">
                                <DialogHeader>
                                  <DialogTitle>Transaction Details</DialogTitle>
                                  <DialogDescription>
                                    Review and manage transaction {selectedTransaction?.reference}
                                  </DialogDescription>
                                </DialogHeader>
                                {selectedTransaction && (
                                  <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                      <div>
                                        <label className="text-sm font-medium">Amount</label>
                                        <div className="text-lg font-bold">
                                          {selectedTransaction.currency} {parseFloat(selectedTransaction.amount).toFixed(2)}
                                        </div>
                                      </div>
                                      <div>
                                        <label className="text-sm font-medium">Status</label>
                                        <Badge variant={getStatusBadgeVariant(selectedTransaction.status)}>
                                          {selectedTransaction.status}
                                        </Badge>
                                      </div>
                                    </div>
                                    
                                    {selectedTransaction.status === 'pending' && (
                                      <div className="space-y-2">
                                        <Textarea
                                          placeholder="Approval notes..."
                                          value={approvalNotes}
                                          onChange={(e) => setApprovalNotes(e.target.value)}
                                          data-testid="textarea-approval-notes"
                                        />
                                        <div className="flex space-x-2">
                                          <Button
                                            onClick={() => approveTransaction.mutate({ 
                                              id: selectedTransaction.id, 
                                              notes: approvalNotes 
                                            })}
                                            data-testid={`button-approve-transaction-${selectedTransaction.id}`}
                                          >
                                            Approve Transaction
                                          </Button>
                                          <Button
                                            variant="outline"
                                            onClick={() => flagTransaction.mutate({ 
                                              id: selectedTransaction.id, 
                                              reason: 'Manual review required' 
                                            })}
                                            data-testid={`button-flag-transaction-${selectedTransaction.id}`}
                                          >
                                            Flag for Review
                                          </Button>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </DialogContent>
                            </Dialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Credit Applications Tab */}
        <TabsContent value="credit" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Credit Application Management</CardTitle>
              <CardDescription>Review and process credit applications with comprehensive risk assessment</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Requested Amount</TableHead>
                    <TableHead>Term (months)</TableHead>
                    <TableHead>Credit Score</TableHead>
                    <TableHead>Risk Level</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Applied</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {creditAppsLoading ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8">
                        Loading credit applications...
                      </TableCell>
                    </TableRow>
                  ) : creditApplications.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8">
                        No credit applications found
                      </TableCell>
                    </TableRow>
                  ) : (
                    creditApplications.map((app) => (
                      <TableRow key={app.id} data-testid={`row-credit-app-${app.id}`}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{app.userName}</div>
                            <div className="text-xs text-gray-500">ID: {app.userId}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">GH₵{parseFloat(app.requestedAmount).toFixed(2)}</div>
                        </TableCell>
                        <TableCell>{app.requestedTerm} months</TableCell>
                        <TableCell>
                          <div className="font-bold text-lg">{app.currentScore}</div>
                        </TableCell>
                        <TableCell>
                          <Badge className={getRiskLevelColor(app.riskAssessment)}>
                            {app.riskAssessment}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={getStatusBadgeVariant(app.status)}>
                            {app.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{new Date(app.createdAt).toLocaleDateString()}</TableCell>
                        <TableCell>
                          {app.status === 'pending' && (
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setSelectedCreditApp(app)}
                                  data-testid={`button-review-credit-${app.id}`}
                                >
                                  Review
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-2xl">
                                <DialogHeader>
                                  <DialogTitle>Credit Application Review</DialogTitle>
                                  <DialogDescription>
                                    Review credit application for {selectedCreditApp?.userName}
                                  </DialogDescription>
                                </DialogHeader>
                                {selectedCreditApp && (
                                  <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                      <div>
                                        <label className="text-sm font-medium">Requested Amount</label>
                                        <div className="text-lg">GH₵{parseFloat(selectedCreditApp.requestedAmount).toFixed(2)}</div>
                                      </div>
                                      <div>
                                        <label className="text-sm font-medium">Credit Score</label>
                                        <div className="text-lg font-bold">{selectedCreditApp.currentScore}</div>
                                      </div>
                                    </div>
                                    
                                    <div className="space-y-2">
                                      <label className="text-sm font-medium">Decision & Notes</label>
                                      <Textarea
                                        placeholder="Review notes..."
                                        value={approvalNotes}
                                        onChange={(e) => setApprovalNotes(e.target.value)}
                                        data-testid="textarea-credit-notes"
                                      />
                                    </div>
                                    
                                    <div className="flex space-x-2">
                                      <Button
                                        onClick={() => approveCreditApplication.mutate({ 
                                          id: selectedCreditApp.id,
                                          approvedAmount: selectedCreditApp.requestedAmount,
                                          approvedRate: '15.5',
                                          notes: approvalNotes
                                        })}
                                        data-testid={`button-approve-credit-${selectedCreditApp.id}`}
                                      >
                                        Approve Application
                                      </Button>
                                      <Button
                                        variant="outline"
                                        onClick={() => rejectCreditApplication.mutate({ 
                                          id: selectedCreditApp.id, 
                                          reason: rejectionReason || 'Credit criteria not met' 
                                        })}
                                        data-testid={`button-reject-credit-${selectedCreditApp.id}`}
                                      >
                                        Reject Application
                                      </Button>
                                    </div>
                                  </div>
                                )}
                              </DialogContent>
                            </Dialog>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Settlements Tab */}
        <TabsContent value="settlements" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Settlement Processing</CardTitle>
              <CardDescription>Manage payouts and settlements to sellers and partners</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Settlement ID</TableHead>
                    <TableHead>Recipient</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Transactions</TableHead>
                    <TableHead>Provider</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Scheduled</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {settlements.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8">
                        No settlements found
                      </TableCell>
                    </TableRow>
                  ) : (
                    settlements.map((settlement: any) => (
                      <TableRow key={settlement.id} data-testid={`row-settlement-${settlement.id}`}>
                        <TableCell>#{settlement.id}</TableCell>
                        <TableCell>{settlement.recipientName}</TableCell>
                        <TableCell>
                          <div className="font-medium">
                            {settlement.currency} {settlement.amount?.toFixed(2)}
                          </div>
                        </TableCell>
                        <TableCell>{settlement.transactionCount || 0} txns</TableCell>
                        <TableCell>
                          <Badge variant="outline">{settlement.provider}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={getStatusBadgeVariant(settlement.status)}>
                            {settlement.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{settlement.scheduledDate ? new Date(settlement.scheduledDate).toLocaleDateString() : 'N/A'}</TableCell>
                        <TableCell>
                          {settlement.status === 'pending' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => processSettlement.mutate(settlement.id)}
                              data-testid={`button-process-settlement-${settlement.id}`}
                            >
                              Process
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Fraud Control Tab */}
        <TabsContent value="fraud" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="w-4 h-4" />
                <span>Fraud Detection & Prevention</span>
              </CardTitle>
              <CardDescription>Advanced fraud detection rules and real-time monitoring</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-medium mb-3">Active Fraud Rules</h3>
                  <div className="space-y-2">
                    {fraudRulesLoading ? (
                      <div>Loading fraud rules...</div>
                    ) : fraudRules.length === 0 ? (
                      <div className="text-gray-500">No fraud rules configured</div>
                    ) : (
                      fraudRules.map((rule) => (
                        <Card key={rule.id} className="p-3" data-testid={`fraud-rule-${rule.id}`}>
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="font-medium">{rule.ruleName}</div>
                              <div className="text-xs text-gray-500">
                                {rule.ruleType} • Priority: {rule.priority}
                              </div>
                            </div>
                            <Badge variant={rule.isActive ? 'default' : 'secondary'}>
                              {rule.isActive ? 'Active' : 'Inactive'}
                            </Badge>
                          </div>
                          <div className="text-xs text-gray-500 mt-2">
                            Triggered {rule.triggerCount} times
                            {rule.lastTriggered && ` • Last: ${new Date(rule.lastTriggered).toLocaleDateString()}`}
                          </div>
                        </Card>
                      ))
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="font-medium mb-3">Recent Fraud Alerts</h3>
                  <div className="space-y-2">
                    {fraudAlerts.length === 0 ? (
                      <div className="text-gray-500">No recent fraud alerts</div>
                    ) : (
                      fraudAlerts.slice(0, 5).map((alert: any, index: number) => (
                        <Card key={index} className="p-3 border-red-200" data-testid={`fraud-alert-${index}`}>
                          <div className="flex items-center space-x-2">
                            <AlertTriangle className="w-4 h-4 text-red-500" />
                            <div>
                              <div className="font-medium text-sm">{alert.message}</div>
                              <div className="text-xs text-gray-500">
                                {alert.timestamp && new Date(alert.timestamp).toLocaleString()}
                              </div>
                            </div>
                          </div>
                        </Card>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="w-4 h-4" />
                <span>Financial Analytics</span>
              </CardTitle>
              <CardDescription>Comprehensive financial performance metrics and insights</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Revenue Breakdown</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Total Revenue</span>
                        <span className="font-medium">GH₵{metrics?.revenueMetrics?.totalRevenue?.toLocaleString() || '0'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Platform Fees</span>
                        <span className="font-medium">GH₵{metrics?.revenueMetrics?.platformFees?.toLocaleString() || '0'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Provider Costs</span>
                        <span className="font-medium text-red-600">-GH₵{metrics?.revenueMetrics?.providerCosts?.toLocaleString() || '0'}</span>
                      </div>
                      <Separator />
                      <div className="flex justify-between font-bold">
                        <span className="text-sm">Net Revenue</span>
                        <span>GH₵{metrics?.revenueMetrics?.netRevenue?.toLocaleString() || '0'}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Risk Metrics</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Fraud Alerts</span>
                        <Badge variant="destructive">{metrics?.riskMetrics?.fraudAlerts || 0}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">High Risk Transactions</span>
                        <Badge variant="secondary">{metrics?.riskMetrics?.highRiskTransactions || 0}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Disputed Transactions</span>
                        <Badge variant="outline">{metrics?.riskMetrics?.disputedTransactions || 0}</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Platform Health</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span>Success Rate</span>
                          <span>94.5%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-green-600 h-2 rounded-full" style={{ width: '94.5%' }} />
                        </div>
                      </div>
                      
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span>Average Processing Time</span>
                          <span>1.2s</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-blue-600 h-2 rounded-full" style={{ width: '80%' }} />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}