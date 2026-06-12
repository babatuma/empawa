import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { 
  Banknote,
  TrendingUp,
  Users,
  AlertTriangle,
  CheckCircle,
  Clock,
  FileText,
  Settings,
  Download,
  Upload,
  Eye,
  MoreHorizontal,
  DollarSign,
  Activity,
  Shield,
  RefreshCw
} from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';

// Types for the admin console
interface PaymentMetrics {
  totalVolume: number;
  totalTransactions: number;
  successRate: number;
  averageAmount: number;
  growthRate: number;
}

interface ReconciliationSummary {
  pending: number;
  matched: number;
  unmatched: number;
  disputed: number;
  totalVariance: number;
}

interface PayoutSummary {
  queued: number;
  processing: number;
  completed: number;
  failed: number;
  totalAmount: number;
}

interface ProviderHealth {
  provider: string;
  status: 'healthy' | 'degraded' | 'critical' | 'down';
  successRate: number;
  averageResponseTime: number;
  lastIncident?: string;
}

interface DashboardData {
  transactionVolume: PaymentMetrics;
  reconciliationStatus: ReconciliationSummary;
  payoutSummary: PayoutSummary;
  providerHealth: ProviderHealth[];
  recentActivity: any[];
  lastUpdated: string;
}

interface MomoReconciliation {
  id: string;
  settlementDate: string;
  provider: string;
  settlementReference: string;
  totalAmount: number;
  totalTransactions: number;
  status: 'pending' | 'matched' | 'unmatched' | 'disputed' | 'resolved';
  matchedTransactions: number;
  unmatchedTransactions: number;
  amountVariance: number;
  createdAt: string;
}

interface Payout {
  id: string;
  recipientName: string;
  recipientPhone: string;
  recipientType: string;
  payoutType: string;
  amount: number;
  status: 'queued' | 'processing' | 'completed' | 'failed' | 'cancelled' | 'held';
  scheduledAt?: string;
  completedAt?: string;
  failureReason?: string;
}

interface FeeSchedule {
  id: number;
  feeName: string;
  feeType: string;
  provider?: string;
  calculationMethod: 'percentage' | 'fixed' | 'tiered';
  percentageRate?: number;
  fixedAmount?: number;
  status: 'draft' | 'active' | 'scheduled' | 'archived';
  effectiveFrom?: string;
  effectiveUntil?: string;
}

export default function PaymentsSettlementsAdminConsole() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedTimeframe, setSelectedTimeframe] = useState('7d');
  const [reconciliationFile, setReconciliationFile] = useState<File | null>(null);

  // Dashboard data query
  const { data: dashboardData, isLoading: isDashboardLoading } = useQuery<DashboardData>({
    queryKey: ['/api/admin/payments/analytics/dashboard', selectedTimeframe],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Reconciliation data query
  const { data: reconciliations, isLoading: isReconciliationLoading } = useQuery<MomoReconciliation[]>({
    queryKey: ['/api/admin/payments/reconciliation'],
  });

  // Payouts data query
  const { data: payouts, isLoading: isPayoutsLoading } = useQuery<Payout[]>({
    queryKey: ['/api/admin/payments/payouts'],
  });

  // Fee schedules data query
  const { data: feeSchedules, isLoading: isFeeSchedulesLoading } = useQuery<FeeSchedule[]>({
    queryKey: ['/api/admin/payments/fee-schedules'],
  });

  // Mutations
  const processReconciliationMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest('/api/admin/payments/reconciliation/process', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      toast({
        title: 'Reconciliation Processed',
        description: 'Settlement file has been processed successfully.',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/payments/reconciliation'] });
    },
    onError: () => {
      toast({
        title: 'Processing Failed',
        description: 'Failed to process settlement file.',
        variant: 'destructive',
      });
    }
  });

  const approvePayoutMutation = useMutation({
    mutationFn: async ({ id, notes }: { id: string; notes: string }) => {
      return apiRequest(`/api/admin/payments/payouts/${id}/approve`, {
        method: 'PUT',
        body: JSON.stringify({ notes }),
      });
    },
    onSuccess: () => {
      toast({
        title: 'Payout Approved',
        description: 'Payout has been approved and will be processed.',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/payments/payouts'] });
    },
  });

  const createFeeScheduleMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest('/api/admin/payments/fee-schedules', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      toast({
        title: 'Fee Schedule Created',
        description: 'New fee schedule has been created.',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/payments/fee-schedules'] });
    },
  });

  // Helper functions
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-GH', {
      style: 'currency',
      currency: 'GHS',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive'> = {
      pending: 'secondary',
      queued: 'secondary',
      processing: 'default',
      completed: 'default',
      matched: 'default',
      active: 'default',
      failed: 'destructive',
      disputed: 'destructive',
      unmatched: 'destructive',
      cancelled: 'destructive',
    };

    return (
      <Badge variant={variants[status] || 'secondary'} data-testid={`badge-status-${status}`}>
        {status.replace('_', ' ').toUpperCase()}
      </Badge>
    );
  };

  const handleReconciliationFileUpload = async () => {
    if (!reconciliationFile) {
      toast({
        title: 'No File Selected',
        description: 'Please select a settlement file to upload.',
        variant: 'destructive',
      });
      return;
    }

    try {
      // Parse CSV file (simplified for demo)
      const fileContent = await reconciliationFile.text();
      const lines = fileContent.split('\n').slice(1); // Skip header
      const settlementData = lines.map(line => {
        const [reference, amount, fee, date] = line.split(',');
        return { reference, amount: parseFloat(amount), fee: parseFloat(fee), date };
      });

      await processReconciliationMutation.mutateAsync({
        provider: 'mtn_momo',
        settlementDate: new Date().toISOString().split('T')[0],
        settlementReference: `SETTLEMENT_${Date.now()}`,
        settlementData,
      });

      setReconciliationFile(null);
    } catch (error) {
      toast({
        title: 'File Processing Error',
        description: 'Failed to process the settlement file.',
        variant: 'destructive',
      });
    }
  };

  if (isDashboardLoading) {
    return (
      <div className="flex items-center justify-center h-96" data-testid="loading-dashboard">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading Payment Administration Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6" data-testid="payments-admin-console">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold" data-testid="title-console">
            Payments & Settlements Administration
          </h1>
          <p className="text-muted-foreground">
            Comprehensive mobile money governance for Ghana's marketplace
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Select value={selectedTimeframe} onValueChange={setSelectedTimeframe}>
            <SelectTrigger className="w-32" data-testid="select-timeframe">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="24h">24 Hours</SelectItem>
              <SelectItem value="7d">7 Days</SelectItem>
              <SelectItem value="30d">30 Days</SelectItem>
              <SelectItem value="90d">90 Days</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            onClick={() => queryClient.invalidateQueries()}
            data-testid="button-refresh"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid grid-cols-5 w-full">
          <TabsTrigger value="dashboard" data-testid="tab-dashboard">
            <Activity className="h-4 w-4 mr-2" />
            Dashboard
          </TabsTrigger>
          <TabsTrigger value="reconciliation" data-testid="tab-reconciliation">
            <FileText className="h-4 w-4 mr-2" />
            Reconciliation
          </TabsTrigger>
          <TabsTrigger value="payouts" data-testid="tab-payouts">
            <Banknote className="h-4 w-4 mr-2" />
            Payouts
          </TabsTrigger>
          <TabsTrigger value="fees" data-testid="tab-fees">
            <Settings className="h-4 w-4 mr-2" />
            Fee Schedules
          </TabsTrigger>
          <TabsTrigger value="audit" data-testid="tab-audit">
            <Shield className="h-4 w-4 mr-2" />
            Audit & Compliance
          </TabsTrigger>
        </TabsList>

        {/* Dashboard Tab */}
        <TabsContent value="dashboard" className="space-y-6">
          {/* Key Metrics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card data-testid="card-transaction-volume">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Transaction Volume</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="metric-total-volume">
                  {formatCurrency(dashboardData?.transactionVolume.totalVolume || 0)}
                </div>
                <p className="text-xs text-muted-foreground">
                  +{dashboardData?.transactionVolume.growthRate || 0}% from last period
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-success-rate">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="metric-success-rate">
                  {(dashboardData?.transactionVolume.successRate || 0).toFixed(1)}%
                </div>
                <Progress 
                  value={dashboardData?.transactionVolume.successRate || 0} 
                  className="mt-2"
                />
              </CardContent>
            </Card>

            <Card data-testid="card-pending-reconciliations">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Reconciliations</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="metric-pending-reconciliations">
                  {dashboardData?.reconciliationStatus.pending || 0}
                </div>
                <p className="text-xs text-muted-foreground">
                  {dashboardData?.reconciliationStatus.unmatched || 0} unmatched
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-payout-queue">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Payout Queue</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="metric-payout-queue">
                  {dashboardData?.payoutSummary.queued || 0}
                </div>
                <p className="text-xs text-muted-foreground">
                  {formatCurrency(dashboardData?.payoutSummary.totalAmount || 0)} pending
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Provider Health Status */}
          <Card data-testid="card-provider-health">
            <CardHeader>
              <CardTitle>Provider Health Status</CardTitle>
              <CardDescription>
                Real-time monitoring of mobile money providers
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {dashboardData?.providerHealth.map((provider) => (
                  <div 
                    key={provider.provider} 
                    className="border rounded-lg p-4"
                    data-testid={`provider-health-${provider.provider}`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">{provider.provider.toUpperCase()}</h4>
                      <Badge 
                        variant={provider.status === 'healthy' ? 'default' : 'destructive'}
                        data-testid={`provider-status-${provider.provider}`}
                      >
                        {provider.status}
                      </Badge>
                    </div>
                    <div className="space-y-1 text-sm text-muted-foreground">
                      <div>Success Rate: {provider.successRate.toFixed(1)}%</div>
                      <div>Avg Response: {provider.averageResponseTime}ms</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card data-testid="card-recent-activity">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest payment system events</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {dashboardData?.recentActivity.slice(0, 10).map((activity, index) => (
                  <div 
                    key={index} 
                    className="flex items-center justify-between border-b pb-2"
                    data-testid={`activity-${index}`}
                  >
                    <div>
                      <p className="font-medium">{activity.description || 'Payment Activity'}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatDate(activity.timestamp || new Date().toISOString())}
                      </p>
                    </div>
                    <Badge variant="secondary">
                      {activity.type || 'transaction'}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Reconciliation Tab */}
        <TabsContent value="reconciliation" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">MoMo Reconciliation</h2>
            <Dialog>
              <DialogTrigger asChild>
                <Button data-testid="button-upload-settlement">
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Settlement File
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Upload Settlement File</DialogTitle>
                  <DialogDescription>
                    Upload a CSV file containing settlement data from mobile money providers.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="settlement-file">Settlement File (CSV)</Label>
                    <Input 
                      id="settlement-file"
                      type="file" 
                      accept=".csv"
                      onChange={(e) => setReconciliationFile(e.target.files?.[0] || null)}
                      data-testid="input-settlement-file"
                    />
                  </div>
                  <Button 
                    onClick={handleReconciliationFileUpload}
                    disabled={!reconciliationFile || processReconciliationMutation.isPending}
                    data-testid="button-process-settlement"
                  >
                    {processReconciliationMutation.isPending ? 'Processing...' : 'Process File'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Settlement Date</TableHead>
                    <TableHead>Provider</TableHead>
                    <TableHead>Reference</TableHead>
                    <TableHead>Total Amount</TableHead>
                    <TableHead>Transactions</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Variance</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reconciliations?.map((reconciliation) => (
                    <TableRow key={reconciliation.id} data-testid={`reconciliation-row-${reconciliation.id}`}>
                      <TableCell>{formatDate(reconciliation.settlementDate)}</TableCell>
                      <TableCell className="font-medium">
                        {reconciliation.provider.toUpperCase()}
                      </TableCell>
                      <TableCell>{reconciliation.settlementReference}</TableCell>
                      <TableCell>{formatCurrency(reconciliation.totalAmount)}</TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div>{reconciliation.totalTransactions} total</div>
                          <div className="text-muted-foreground">
                            {reconciliation.matchedTransactions} matched, {reconciliation.unmatchedTransactions} unmatched
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(reconciliation.status)}</TableCell>
                      <TableCell className={reconciliation.amountVariance > 0 ? 'text-red-600' : 'text-green-600'}>
                        {formatCurrency(reconciliation.amountVariance)}
                      </TableCell>
                      <TableCell>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          data-testid={`button-view-reconciliation-${reconciliation.id}`}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Payouts Tab */}
        <TabsContent value="payouts" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Payout Administration</h2>
            <Button data-testid="button-create-payout">
              <Banknote className="h-4 w-4 mr-2" />
              Create Payout
            </Button>
          </div>

          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Recipient</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Scheduled</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payouts?.map((payout) => (
                    <TableRow key={payout.id} data-testid={`payout-row-${payout.id}`}>
                      <TableCell className="font-medium">{payout.recipientName}</TableCell>
                      <TableCell>{payout.recipientPhone}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{payout.payoutType}</Badge>
                      </TableCell>
                      <TableCell>{formatCurrency(payout.amount)}</TableCell>
                      <TableCell>{getStatusBadge(payout.status)}</TableCell>
                      <TableCell>
                        {payout.scheduledAt ? formatDate(payout.scheduledAt) : 'Immediate'}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {payout.status === 'queued' && (
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => approvePayoutMutation.mutate({ id: payout.id, notes: 'Approved from admin console' })}
                              data-testid={`button-approve-payout-${payout.id}`}
                            >
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                          )}
                          <Button 
                            variant="ghost" 
                            size="sm"
                            data-testid={`button-view-payout-${payout.id}`}
                          >
                            <Eye className="h-4 w-4" />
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

        {/* Fee Schedules Tab */}
        <TabsContent value="fees" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Fee Schedule Management</h2>
            <Button data-testid="button-create-fee-schedule">
              <Settings className="h-4 w-4 mr-2" />
              Create Fee Schedule
            </Button>
          </div>

          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fee Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Provider</TableHead>
                    <TableHead>Calculation</TableHead>
                    <TableHead>Rate/Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Effective Period</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {feeSchedules?.map((schedule) => (
                    <TableRow key={schedule.id} data-testid={`fee-schedule-row-${schedule.id}`}>
                      <TableCell className="font-medium">{schedule.feeName}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{schedule.feeType}</Badge>
                      </TableCell>
                      <TableCell>{schedule.provider?.toUpperCase() || 'All'}</TableCell>
                      <TableCell>{schedule.calculationMethod}</TableCell>
                      <TableCell>
                        {schedule.calculationMethod === 'percentage' 
                          ? `${((schedule.percentageRate || 0) * 100).toFixed(2)}%`
                          : formatCurrency(schedule.fixedAmount || 0)
                        }
                      </TableCell>
                      <TableCell>{getStatusBadge(schedule.status)}</TableCell>
                      <TableCell className="text-sm">
                        <div>{schedule.effectiveFrom ? formatDate(schedule.effectiveFrom) : 'Now'}</div>
                        <div className="text-muted-foreground">
                          {schedule.effectiveUntil ? `Until ${formatDate(schedule.effectiveUntil)}` : 'No end date'}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          data-testid={`button-edit-fee-schedule-${schedule.id}`}
                        >
                          <Settings className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Audit & Compliance Tab */}
        <TabsContent value="audit" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Audit & Compliance</h2>
            <Button variant="outline" data-testid="button-export-audit">
              <Download className="h-4 w-4 mr-2" />
              Export Audit Log
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card data-testid="card-compliance-score">
              <CardHeader>
                <CardTitle className="text-lg">Compliance Score</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">98.5%</div>
                <Progress value={98.5} className="mt-2" />
                <p className="text-sm text-muted-foreground mt-2">
                  All regulatory requirements met
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-risk-alerts">
              <CardHeader>
                <CardTitle className="text-lg">Risk Alerts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-orange-600">3</div>
                <p className="text-sm text-muted-foreground">
                  Active alerts requiring attention
                </p>
                <Button variant="outline" size="sm" className="mt-2">
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  View Alerts
                </Button>
              </CardContent>
            </Card>

            <Card data-testid="card-recent-audits">
              <CardHeader>
                <CardTitle className="text-lg">Recent Audits</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">24</div>
                <p className="text-sm text-muted-foreground">
                  Admin actions in last 24 hours
                </p>
                <Button variant="outline" size="sm" className="mt-2">
                  <FileText className="h-4 w-4 mr-2" />
                  View Details
                </Button>
              </CardContent>
            </Card>
          </div>

          <Alert data-testid="alert-compliance-notice">
            <Shield className="h-4 w-4" />
            <AlertDescription>
              <strong>Compliance Notice:</strong> All payment operations are logged and monitored 
              in compliance with Bank of Ghana regulations. Maintain proper documentation for 
              all administrative actions.
            </AlertDescription>
          </Alert>
        </TabsContent>
      </Tabs>
    </div>
  );
}