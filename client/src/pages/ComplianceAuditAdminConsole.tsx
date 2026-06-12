/**
 * COMPLIANCE & AUDIT ADMIN CONSOLE
 * 
 * Comprehensive administrative control over Ghana-specific compliance infrastructure.
 * Provides audit dashboard, regulatory reporting interface, dispute management administration,
 * data retention management, and cross-system compliance monitoring with real-time governance.
 * 
 * Integrates with existing enterprise audit logger, report export service, and DND compliance systems.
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
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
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
  Search,
  Calendar as CalendarIcon,
  ExternalLink,
  AlertCircle,
  Scale,
  Lock,
  UserCheck,
  Gavel,
  Archive,
  History,
  FileCheck,
  Building2,
  FileText as Report,
  Flag,
  Timer,
  MapPin
} from 'lucide-react';

// ==================================================================================
// TYPE DEFINITIONS FOR COMPLIANCE ADMIN
// ==================================================================================

interface ComplianceAdminSetting {
  id: string;
  configKey: string;
  configType: 'dnd_settings' | 'audit_retention' | 'regulatory_reporting' | 'data_privacy' | 'dispute_escalation' | 'violation_thresholds' | 'alert_policies' | 'export_controls';
  configValue: any;
  description: string;
  regulatoryAuthority?: 'bog' | 'nca' | 'data_protection_commission' | 'ministry_of_finance' | 'ministry_of_agriculture' | 'bank_of_ghana' | 'ghana_revenue_authority';
  complianceRegion: string;
  effectiveDate: string;
  expiryDate?: string;
  isActive: boolean;
  isRequired: boolean;
  priority: number;
  createdBy: string;
  updatedBy?: string;
  approvedBy?: string;
  createdAt: string;
  updatedAt: string;
  approvedAt?: string;
}

interface AuditLogAdmin {
  id: string;
  logSource: string;
  logType: string;
  retentionDays: number;
  archiveAfterDays: number;
  deleteAfterDays: number;
  allowExport: boolean;
  exportFormats: string[];
  requireApprovalForExport: boolean;
  minAccessLevel: string;
  restrictedFields: string[];
  isRegulatoryRequired: boolean;
  regulatoryAuthority?: string;
  complianceNotes?: string;
  totalRecords: number;
  oldestRecord?: string;
  newestRecord?: string;
  lastMaintenanceAt?: string;
  isActive: boolean;
  configuredBy: string;
  createdAt: string;
  updatedAt: string;
}

interface RegulatoryReport {
  id: string;
  reportCode: string;
  reportName: string;
  reportType: string;
  regulatoryAuthority: 'bog' | 'nca' | 'data_protection_commission' | 'ministry_of_finance' | 'ministry_of_agriculture' | 'bank_of_ghana' | 'ghana_revenue_authority';
  reportingFrequency: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'annual' | 'on_demand';
  submissionDeadlineDays: number;
  dataSourceTables: string[];
  dataFilters: any;
  aggregationRules: any;
  outputFormats: string[];
  template: any;
  confidentialityLevel: string;
  autoGenerate: boolean;
  autoSubmit: boolean;
  requiresApproval: boolean;
  approvalWorkflow: any[];
  reminderDaysBefore: number;
  notificationChannels: string[];
  stakeholderEmails: string[];
  isActive: boolean;
  lastGeneratedAt?: string;
  lastSubmittedAt?: string;
  nextDueDate?: string;
  reportingStatus: 'pending' | 'generated' | 'submitted' | 'acknowledged' | 'rejected' | 'overdue';
  createdBy: string;
  managedBy?: string;
  createdAt: string;
  updatedAt: string;
}

interface DisputeManagementAdmin {
  id: string;
  disputeCategory: string;
  escalationLevel: 'auto_resolve' | 'level_1' | 'level_2' | 'level_3' | 'regulatory';
  autoResolutionEnabled: boolean;
  autoResolutionCriteria: any;
  escalationTriggers: any[];
  initialResponseTimeHours: number;
  resolutionTimeHours: number;
  escalationTimeHours: number;
  defaultAssignee?: string;
  assignmentCriteria: any;
  workloadBalancing: boolean;
  evidenceRequirements: any[];
  resolutionOptions: string[];
  compensationLimits: any;
  customerNotifications: boolean;
  sellerNotifications: boolean;
  escalationNotifications: boolean;
  statusUpdateChannels: string[];
  auditRequired: boolean;
  reportToRegulator: boolean;
  regulatoryThreshold?: number;
  averageResolutionTime?: number;
  successRate?: number;
  customerSatisfactionScore?: number;
  isActive: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

interface DataRetentionPolicy {
  id: string;
  policyName: string;
  policyType: 'user_data' | 'transaction_data' | 'communication_logs' | 'audit_logs' | 'compliance_records' | 'financial_data' | 'kyc_documents';
  dataCategory: string;
  retentionPeriodDays: number;
  gracePeriodDays: number;
  retentionAction: 'archive' | 'delete' | 'anonymize' | 'encrypt' | 'migrate';
  legalBasis?: string;
  regulatoryRequirement: boolean;
  businessJustification?: string;
  applicableUserTypes: string[];
  dataFieldsIncluded: string[];
  dataFieldsExcluded: string[];
  geographicScope: string[];
  anonymizationRules: any;
  archivalLocation?: string;
  encryptionRequired: boolean;
  automaticExecution: boolean;
  executionSchedule?: string;
  batchSize: number;
  dataSubjectRights: any;
  consentRequired: boolean;
  lawfulBasisTracking: boolean;
  recordsProcessed: number;
  lastExecutionAt?: string;
  nextExecutionAt?: string;
  executionStatus: string;
  isActive: boolean;
  dataProtectionOfficerApproved: boolean;
  approvedBy?: string;
  approvedAt?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

interface ComplianceAuditLog {
  id: string;
  adminUserId: string;
  adminUserEmail?: string;
  adminRole?: string;
  adminName?: string;
  action: 'policy_created' | 'policy_updated' | 'policy_deleted' | 'audit_log_exported' | 'report_generated' | 'violation_recorded' | 'remediation_applied' | 'alert_triggered' | 'retention_executed' | 'compliance_review' | 'regulator_submission' | 'emergency_override';
  resourceType: string;
  resourceId?: string;
  resourceName?: string;
  complianceDomain?: string;
  affectedSystems: string[];
  impactAssessment?: string;
  beforeState?: any;
  afterState?: any;
  changeDescription?: string;
  businessJustification?: string;
  regulatoryImpact: boolean;
  affectedRegulations: string[];
  complianceRisk: 'low' | 'medium' | 'high' | 'critical' | 'regulatory';
  ipAddress?: string;
  userAgent?: string;
  sessionId?: string;
  apiEndpoint?: string;
  requestMethod?: string;
  workflowStage?: string;
  approvalRequired: boolean;
  approvedBy?: string;
  approvalStatus?: string;
  approvedAt?: string;
  alertGenerated: boolean;
  alertLevel?: string;
  stakeholdersNotified: string[];
  occurredAt: string;
  reportedAt: string;
  metadata: any;
  tags: string[];
}

interface ComplianceDashboard {
  activeSettings: number;
  pendingReports: number;
  criticalViolations: number;
  recentAuditLogs: number;
  lastUpdated: string;
}

// ==================================================================================
// SEARCH AND FILTER UTILITIES
// ==================================================================================

interface SearchFilters {
  search?: string;
  dateFrom?: Date;
  dateTo?: Date;
  configType?: string;
  regulatoryAuthority?: string;
  complianceDomain?: string;
  isActive?: boolean;
  adminUserId?: string;
  action?: string;
  regulatoryImpact?: boolean;
  limit?: number;
  offset?: number;
}

// ==================================================================================
// MAIN COMPONENT
// ==================================================================================

export default function ComplianceAuditAdminConsole() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchFilters, setSearchFilters] = useState<SearchFilters>({});
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);

  // ==================================================================================
  // DATA FETCHING WITH REACT QUERY
  // ==================================================================================

  // Compliance Dashboard Overview
  const { data: dashboardData, isLoading: isDashboardLoading } = useQuery({
    queryKey: ['compliance-dashboard'],
    queryFn: async () => {
      const response = await fetch('/api/admin/compliance/dashboard');
      if (!response.ok) throw new Error('Failed to fetch dashboard data');
      return response.json() as Promise<ComplianceDashboard>;
    },
  });

  // Compliance Admin Settings
  const { data: complianceSettings, isLoading: isSettingsLoading, refetch: refetchSettings } = useQuery({
    queryKey: ['compliance-settings', searchFilters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchFilters.search) params.append('search', searchFilters.search);
      if (searchFilters.configType) params.append('configType', searchFilters.configType);
      if (searchFilters.regulatoryAuthority) params.append('regulatoryAuthority', searchFilters.regulatoryAuthority);
      if (searchFilters.isActive !== undefined) params.append('isActive', String(searchFilters.isActive));
      if (searchFilters.dateFrom) params.append('dateFrom', searchFilters.dateFrom.toISOString());
      if (searchFilters.dateTo) params.append('dateTo', searchFilters.dateTo.toISOString());
      params.append('limit', String(searchFilters.limit || 50));
      params.append('offset', String(searchFilters.offset || 0));
      
      const response = await fetch(`/api/admin/compliance/settings?${params}`);
      if (!response.ok) throw new Error('Failed to fetch compliance settings');
      return response.json();
    },
    enabled: activeTab === 'settings',
  });

  // Audit Log Administration
  const { data: auditLogConfigs, isLoading: isAuditLoading, refetch: refetchAuditLogs } = useQuery({
    queryKey: ['audit-log-configs', searchFilters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchFilters.search) params.append('search', searchFilters.search);
      params.append('limit', String(searchFilters.limit || 50));
      params.append('offset', String(searchFilters.offset || 0));
      
      const response = await fetch(`/api/admin/compliance/audit-logs?${params}`);
      if (!response.ok) throw new Error('Failed to fetch audit log configurations');
      return response.json();
    },
    enabled: activeTab === 'audit-logs',
  });

  // Regulatory Reports
  const { data: regulatoryReports, isLoading: isReportsLoading, refetch: refetchReports } = useQuery({
    queryKey: ['regulatory-reports', searchFilters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchFilters.search) params.append('search', searchFilters.search);
      if (searchFilters.regulatoryAuthority) params.append('regulatoryAuthority', searchFilters.regulatoryAuthority);
      if (searchFilters.isActive !== undefined) params.append('isActive', String(searchFilters.isActive));
      params.append('limit', String(searchFilters.limit || 50));
      params.append('offset', String(searchFilters.offset || 0));
      
      const response = await fetch(`/api/admin/compliance/regulatory-reports?${params}`);
      if (!response.ok) throw new Error('Failed to fetch regulatory reports');
      return response.json();
    },
    enabled: activeTab === 'regulatory-reports',
  });

  // Dispute Management Administration
  const { data: disputeConfigs, isLoading: isDisputeLoading } = useQuery({
    queryKey: ['dispute-management'],
    queryFn: async () => {
      const response = await fetch('/api/admin/compliance/dispute-management');
      if (!response.ok) throw new Error('Failed to fetch dispute management configurations');
      return response.json();
    },
    enabled: activeTab === 'dispute-management',
  });

  // Data Retention Policies
  const { data: retentionPolicies, isLoading: isRetentionLoading } = useQuery({
    queryKey: ['data-retention'],
    queryFn: async () => {
      const response = await fetch('/api/admin/compliance/data-retention');
      if (!response.ok) throw new Error('Failed to fetch data retention policies');
      return response.json();
    },
    enabled: activeTab === 'data-retention',
  });

  // Compliance Audit Logs
  const { data: auditLogs, isLoading: isAuditLogsLoading, refetch: refetchComplianceAuditLogs } = useQuery({
    queryKey: ['compliance-audit-logs', searchFilters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchFilters.search) params.append('search', searchFilters.search);
      if (searchFilters.adminUserId) params.append('adminUserId', searchFilters.adminUserId);
      if (searchFilters.action) params.append('action', searchFilters.action);
      if (searchFilters.complianceDomain) params.append('complianceDomain', searchFilters.complianceDomain);
      if (searchFilters.regulatoryImpact !== undefined) params.append('regulatoryImpact', String(searchFilters.regulatoryImpact));
      if (searchFilters.dateFrom) params.append('dateFrom', searchFilters.dateFrom.toISOString());
      if (searchFilters.dateTo) params.append('dateTo', searchFilters.dateTo.toISOString());
      params.append('limit', String(searchFilters.limit || 50));
      params.append('offset', String(searchFilters.offset || 0));
      
      const response = await fetch(`/api/admin/compliance/audit-logs/search?${params}`);
      if (!response.ok) throw new Error('Failed to fetch compliance audit logs');
      return response.json();
    },
    enabled: activeTab === 'audit-dashboard',
  });

  // ==================================================================================
  // MUTATIONS FOR CRUD OPERATIONS
  // ==================================================================================

  const createComplianceSettingMutation = useMutation({
    mutationFn: async (data: Partial<ComplianceAdminSetting>) => {
      const response = await fetch('/api/admin/compliance/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to create compliance setting');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: 'Success', description: 'Compliance setting created successfully' });
      refetchSettings();
      setShowCreateDialog(false);
    },
    onError: (error) => {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    },
  });

  const updateComplianceSettingMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<ComplianceAdminSetting> }) => {
      const response = await fetch(`/api/admin/compliance/settings/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to update compliance setting');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: 'Success', description: 'Compliance setting updated successfully' });
      refetchSettings();
      setShowEditDialog(false);
    },
    onError: (error) => {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    },
  });

  const generateRegulatoryReportMutation = useMutation({
    mutationFn: async (reportId: string) => {
      const response = await fetch(`/api/admin/compliance/regulatory-reports/${reportId}/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!response.ok) throw new Error('Failed to generate regulatory report');
      return response.json();
    },
    onSuccess: (data) => {
      toast({ 
        title: 'Success', 
        description: `Report generated successfully. Report ID: ${data.reportId}` 
      });
      refetchReports();
    },
    onError: (error) => {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    },
  });

  const exportAuditLogsMutation = useMutation({
    mutationFn: async (filters: any) => {
      const response = await fetch('/api/admin/compliance/audit-logs/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filters, format: 'csv' }),
      });
      if (!response.ok) throw new Error('Failed to export audit logs');
      return response.json();
    },
    onSuccess: (data) => {
      toast({ 
        title: 'Success', 
        description: `Audit logs exported successfully. Export ID: ${data.exportId}` 
      });
    },
    onError: (error) => {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    },
  });

  // ==================================================================================
  // DASHBOARD TAB COMPONENT
  // ==================================================================================

  const DashboardTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Compliance & Audit Dashboard</h2>
          <p className="text-muted-foreground">
            Administrative overview of Ghana regulatory compliance infrastructure
          </p>
        </div>
        <Button onClick={() => queryClient.invalidateQueries({ queryKey: ['compliance-dashboard'] })}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Settings</CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardData?.activeSettings || 0}</div>
            <p className="text-xs text-muted-foreground">
              Compliance configurations
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Reports</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardData?.pendingReports || 0}</div>
            <p className="text-xs text-muted-foreground">
              BoG & regulatory reports
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical Violations</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{dashboardData?.criticalViolations || 0}</div>
            <p className="text-xs text-muted-foreground">
              Last 7 days
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Recent Audit Logs</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardData?.recentAuditLogs || 0}</div>
            <p className="text-xs text-muted-foreground">
              Last 24 hours
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Compliance Activity</CardTitle>
          <CardDescription>
            Latest administrative actions in the compliance system
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[300px]">
            {auditLogs?.auditLogs?.slice(0, 10).map((log: ComplianceAuditLog) => (
              <div key={log.id} className="flex items-center justify-between border-b py-2">
                <div className="flex items-center space-x-2">
                  <Badge variant={log.regulatoryImpact ? 'destructive' : 'secondary'}>
                    {log.action}
                  </Badge>
                  <span className="text-sm">{log.resourceType}</span>
                  <span className="text-xs text-muted-foreground">{log.adminUserEmail}</span>
                </div>
                <div className="text-xs text-muted-foreground">
                  {format(new Date(log.occurredAt), 'PPp')}
                </div>
              </div>
            ))}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );

  // ==================================================================================
  // COMPLIANCE SETTINGS TAB COMPONENT
  // ==================================================================================

  const ComplianceSettingsTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Compliance Admin Settings</h2>
          <p className="text-muted-foreground">
            Central configuration management for Ghana regulatory compliance
          </p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" onClick={() => setSearchFilters({})}>
            <Filter className="mr-2 h-4 w-4" />
            Clear Filters
          </Button>
          <Button onClick={() => setShowCreateDialog(true)}>
            <Plus className="mr-2 h-4 w-4" />
            New Setting
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Search & Filters</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="search">Search</Label>
              <Input
                id="search"
                placeholder="Search by config key or description..."
                value={searchFilters.search || ''}
                onChange={(e) => setSearchFilters({ ...searchFilters, search: e.target.value })}
                data-testid="input-search"
              />
            </div>
            <div>
              <Label htmlFor="configType">Config Type</Label>
              <Select
                value={searchFilters.configType || ''}
                onValueChange={(value) => setSearchFilters({ ...searchFilters, configType: value })}
              >
                <SelectTrigger data-testid="select-config-type">
                  <SelectValue placeholder="Select type..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dnd_settings">DND Settings</SelectItem>
                  <SelectItem value="audit_retention">Audit Retention</SelectItem>
                  <SelectItem value="regulatory_reporting">Regulatory Reporting</SelectItem>
                  <SelectItem value="data_privacy">Data Privacy</SelectItem>
                  <SelectItem value="dispute_escalation">Dispute Escalation</SelectItem>
                  <SelectItem value="violation_thresholds">Violation Thresholds</SelectItem>
                  <SelectItem value="alert_policies">Alert Policies</SelectItem>
                  <SelectItem value="export_controls">Export Controls</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="regulatoryAuthority">Regulatory Authority</Label>
              <Select
                value={searchFilters.regulatoryAuthority || ''}
                onValueChange={(value) => setSearchFilters({ ...searchFilters, regulatoryAuthority: value })}
              >
                <SelectTrigger data-testid="select-regulatory-authority">
                  <SelectValue placeholder="Select authority..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bog">Bank of Ghana (BoG)</SelectItem>
                  <SelectItem value="nca">National Communications Authority</SelectItem>
                  <SelectItem value="data_protection_commission">Data Protection Commission</SelectItem>
                  <SelectItem value="ministry_of_finance">Ministry of Finance</SelectItem>
                  <SelectItem value="ministry_of_agriculture">Ministry of Agriculture</SelectItem>
                  <SelectItem value="ghana_revenue_authority">Ghana Revenue Authority</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="activeOnly"
                checked={searchFilters.isActive || false}
                onCheckedChange={(checked) => setSearchFilters({ ...searchFilters, isActive: checked as boolean })}
                data-testid="checkbox-active-only"
              />
              <Label htmlFor="activeOnly">Active Only</Label>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Compliance Settings List */}
      <Card>
        <CardHeader>
          <CardTitle>Compliance Settings ({complianceSettings?.settings?.length || 0})</CardTitle>
        </CardHeader>
        <CardContent>
          {isSettingsLoading ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="h-8 w-8 animate-spin" />
            </div>
          ) : (
            <ScrollArea className="h-[500px]">
              {complianceSettings?.settings?.map((setting: ComplianceAdminSetting) => (
                <div key={setting.id} className="border-b py-4" data-testid={`setting-${setting.id}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div>
                        <h4 className="font-medium">{setting.configKey}</h4>
                        <p className="text-sm text-muted-foreground">{setting.description}</p>
                        <div className="flex items-center space-x-2 mt-1">
                          <Badge variant={setting.isActive ? 'default' : 'secondary'}>
                            {setting.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                          <Badge variant="outline">{setting.configType}</Badge>
                          {setting.regulatoryAuthority && (
                            <Badge variant="outline">{setting.regulatoryAuthority}</Badge>
                          )}
                          {setting.isRequired && (
                            <Badge variant="destructive">Required</Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedItem(setting);
                          setShowEditDialog(true);
                        }}
                        data-testid={`button-edit-${setting.id}`}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          // Implement view details
                        }}
                        data-testid={`button-view-${setting.id}`}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  );

  // ==================================================================================
  // REGULATORY REPORTS TAB COMPONENT
  // ==================================================================================

  const RegulatoryReportsTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Regulatory Reporting</h2>
          <p className="text-muted-foreground">
            BoG and government report administration for Ghana regulatory compliance
          </p>
        </div>
        <Button onClick={() => refetchReports()}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh Reports
        </Button>
      </div>

      {/* Regulatory Reports List */}
      <Card>
        <CardHeader>
          <CardTitle>Active Reports ({regulatoryReports?.reports?.length || 0})</CardTitle>
        </CardHeader>
        <CardContent>
          {isReportsLoading ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="h-8 w-8 animate-spin" />
            </div>
          ) : (
            <ScrollArea className="h-[600px]">
              {regulatoryReports?.reports?.map((report: RegulatoryReport) => (
                <div key={report.id} className="border-b py-4" data-testid={`report-${report.id}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <Building2 className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <h4 className="font-medium">{report.reportName}</h4>
                          <p className="text-sm text-muted-foreground">{report.reportCode}</p>
                          <div className="flex items-center space-x-2 mt-2">
                            <Badge variant={report.reportingStatus === 'pending' ? 'secondary' : 
                                         report.reportingStatus === 'overdue' ? 'destructive' : 'default'}>
                              {report.reportingStatus}
                            </Badge>
                            <Badge variant="outline">{report.regulatoryAuthority}</Badge>
                            <Badge variant="outline">{report.reportingFrequency}</Badge>
                            {report.nextDueDate && (
                              <span className="text-xs text-muted-foreground flex items-center">
                                <Calendar className="h-3 w-3 mr-1" />
                                Due: {format(new Date(report.nextDueDate), 'PP')}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => generateRegulatoryReportMutation.mutate(report.id)}
                        disabled={generateRegulatoryReportMutation.isPending}
                        data-testid={`button-generate-${report.id}`}
                      >
                        <Report className="h-4 w-4 mr-1" />
                        Generate
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          // Implement view report details
                        }}
                        data-testid={`button-view-report-${report.id}`}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  
                  {/* Progress bar for reports near deadline */}
                  {report.nextDueDate && (
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                        <span>Time to deadline</span>
                        <span>{Math.max(0, Math.ceil((new Date(report.nextDueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))} days</span>
                      </div>
                      <Progress 
                        value={Math.max(0, Math.min(100, ((Date.now() - new Date(report.createdAt).getTime()) / (new Date(report.nextDueDate).getTime() - new Date(report.createdAt).getTime())) * 100))} 
                        className="h-2" 
                      />
                    </div>
                  )}
                </div>
              ))}
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  );

  // ==================================================================================
  // AUDIT DASHBOARD TAB COMPONENT  
  // ==================================================================================

  const AuditDashboardTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Compliance Audit Dashboard</h2>
          <p className="text-muted-foreground">
            Comprehensive audit trail and compliance activity monitoring
          </p>
        </div>
        <div className="flex space-x-2">
          <Button
            variant="outline"
            onClick={() => exportAuditLogsMutation.mutate(searchFilters)}
            disabled={exportAuditLogsMutation.isPending}
            data-testid="button-export-audit-logs"
          >
            <Download className="mr-2 h-4 w-4" />
            Export Logs
          </Button>
          <Button onClick={() => refetchComplianceAuditLogs()}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Audit Search Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Audit Log Search</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="auditSearch">Search</Label>
              <Input
                id="auditSearch"
                placeholder="Search by admin, resource, description..."
                value={searchFilters.search || ''}
                onChange={(e) => setSearchFilters({ ...searchFilters, search: e.target.value })}
                data-testid="input-audit-search"
              />
            </div>
            <div>
              <Label htmlFor="complianceDomain">Compliance Domain</Label>
              <Select
                value={searchFilters.complianceDomain || ''}
                onValueChange={(value) => setSearchFilters({ ...searchFilters, complianceDomain: value })}
              >
                <SelectTrigger data-testid="select-compliance-domain">
                  <SelectValue placeholder="Select domain..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="configuration">Configuration</SelectItem>
                  <SelectItem value="audit_management">Audit Management</SelectItem>
                  <SelectItem value="regulatory_reporting">Regulatory Reporting</SelectItem>
                  <SelectItem value="dispute_management">Dispute Management</SelectItem>
                  <SelectItem value="data_retention">Data Retention</SelectItem>
                  <SelectItem value="dashboard">Dashboard</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="regulatoryImpact"
                checked={searchFilters.regulatoryImpact || false}
                onCheckedChange={(checked) => setSearchFilters({ ...searchFilters, regulatoryImpact: checked as boolean })}
                data-testid="checkbox-regulatory-impact"
              />
              <Label htmlFor="regulatoryImpact">Regulatory Impact Only</Label>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Audit Logs List */}
      <Card>
        <CardHeader>
          <CardTitle>Audit Logs ({auditLogs?.auditLogs?.length || 0})</CardTitle>
        </CardHeader>
        <CardContent>
          {isAuditLogsLoading ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="h-8 w-8 animate-spin" />
            </div>
          ) : (
            <ScrollArea className="h-[600px]">
              {auditLogs?.auditLogs?.map((log: ComplianceAuditLog) => (
                <div key={log.id} className="border-b py-4" data-testid={`audit-log-${log.id}`}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <Badge variant={log.regulatoryImpact ? 'destructive' : 'secondary'}>
                          {log.action}
                        </Badge>
                        <Badge variant="outline">{log.resourceType}</Badge>
                        <Badge 
                          variant={log.complianceRisk === 'critical' ? 'destructive' : 
                                 log.complianceRisk === 'high' ? 'destructive' : 
                                 log.complianceRisk === 'medium' ? 'secondary' : 'outline'}
                        >
                          {log.complianceRisk} risk
                        </Badge>
                        {log.regulatoryImpact && (
                          <Badge variant="destructive">
                            <Flag className="h-3 w-3 mr-1" />
                            Regulatory Impact
                          </Badge>
                        )}
                      </div>
                      <div className="space-y-1">
                        <p className="font-medium">{log.resourceName || log.resourceType}</p>
                        {log.changeDescription && (
                          <p className="text-sm text-muted-foreground">{log.changeDescription}</p>
                        )}
                        <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                          <span className="flex items-center">
                            <Users className="h-3 w-3 mr-1" />
                            {log.adminUserEmail || log.adminUserId}
                          </span>
                          <span className="flex items-center">
                            <Clock className="h-3 w-3 mr-1" />
                            {format(new Date(log.occurredAt), 'PPp')}
                          </span>
                          {log.ipAddress && (
                            <span className="flex items-center">
                              <MapPin className="h-3 w-3 mr-1" />
                              {log.ipAddress}
                            </span>
                          )}
                          {log.complianceDomain && (
                            <span className="flex items-center">
                              <Database className="h-3 w-3 mr-1" />
                              {log.complianceDomain}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          // Implement view audit details
                        }}
                        data-testid={`button-view-audit-${log.id}`}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  );

  // ==================================================================================
  // RENDER MAIN COMPONENT
  // ==================================================================================

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Compliance & Audit Admin Console</h1>
          <p className="text-muted-foreground">
            Comprehensive administrative control over Ghana regulatory compliance infrastructure
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="text-xs">
            <Globe className="h-3 w-3 mr-1" />
            Ghana Regulatory
          </Badge>
          <Badge variant="outline" className="text-xs">
            <Shield className="h-3 w-3 mr-1" />
            BoG Compliant
          </Badge>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="dashboard" data-testid="tab-dashboard">
            <BarChart3 className="h-4 w-4 mr-2" />
            Dashboard
          </TabsTrigger>
          <TabsTrigger value="settings" data-testid="tab-settings">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </TabsTrigger>
          <TabsTrigger value="regulatory-reports" data-testid="tab-regulatory-reports">
            <FileText className="h-4 w-4 mr-2" />
            BoG Reports
          </TabsTrigger>
          <TabsTrigger value="audit-dashboard" data-testid="tab-audit-dashboard">
            <Activity className="h-4 w-4 mr-2" />
            Audit Logs
          </TabsTrigger>
          <TabsTrigger value="dispute-management" data-testid="tab-dispute-management">
            <Gavel className="h-4 w-4 mr-2" />
            Disputes
          </TabsTrigger>
          <TabsTrigger value="data-retention" data-testid="tab-data-retention">
            <Archive className="h-4 w-4 mr-2" />
            Retention
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard">
          <DashboardTab />
        </TabsContent>

        <TabsContent value="settings">
          <ComplianceSettingsTab />
        </TabsContent>

        <TabsContent value="regulatory-reports">
          <RegulatoryReportsTab />
        </TabsContent>

        <TabsContent value="audit-dashboard">
          <AuditDashboardTab />
        </TabsContent>

        <TabsContent value="dispute-management">
          <Card>
            <CardHeader>
              <CardTitle>Dispute Management Administration</CardTitle>
              <CardDescription>
                Administrative controls over dispute workflow rules and escalation policies
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Gavel className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Dispute management administration interface coming soon...</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="data-retention">
          <Card>
            <CardHeader>
              <CardTitle>Data Retention Policy Management</CardTitle>
              <CardDescription>
                Privacy and data governance controls for Ghana DPA compliance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Archive className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Data retention policy management interface coming soon...</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Create/Edit Dialogs would go here */}
      {/* Implementation of create and edit dialogs for compliance settings */}
    </div>
  );
}