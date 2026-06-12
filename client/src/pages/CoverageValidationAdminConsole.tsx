/**
 * COVERAGE VALIDATION ADMIN CONSOLE
 * 
 * Comprehensive administrative control over sophisticated coverage validation infrastructure.
 * Provides system coverage analysis dashboard, validation rule management, CI/CD governance,
 * quality assurance workflow administration, and real-time monitoring with EntitlementMiddleware protection.
 * 
 * Integrates with existing CapabilityRegistrar, ingestion monitoring systems, and test infrastructure
 * to provide 100% system coverage validation and administrative oversight.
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
  Target,
  Zap,
  GitBranch,
  TestTube,
  CheckSquare,
  XCircle,
  TrendingDown,
  BarChart,
  PieChart,
  LineChart,
  Cpu,
  HardDrive,
  PlayCircle,
  StopCircle,
  PauseCircle,
  RotateCcw,
  Gauge,
  Code,
  Bug,
  Layers,
  Network,
  Monitor,
  Server,
  Building2,
  Workflow,
  Timer,
  Flag,
  Archive
} from 'lucide-react';

// ==================================================================================
// TYPE DEFINITIONS FOR COVERAGE VALIDATION ADMIN
// ==================================================================================

interface CoverageValidationAdminSetting {
  id: string;
  configKey: 'minimum_test_coverage_percentage' | 'minimum_branch_coverage_percentage' | 'minimum_function_coverage_percentage' |
           'coverage_report_enabled' | 'coverage_enforcement_enabled' | 'coverage_quality_gate_enabled' |
           'automated_validation_enabled' | 'ci_check_enforcement_enabled' | 'qa_workflow_enabled' |
           'coverage_alert_threshold_warning' | 'coverage_alert_threshold_critical' | 'coverage_trend_monitoring_enabled' |
           'test_execution_timeout_minutes' | 'test_retry_attempts' | 'test_parallel_execution_enabled';
  configValue: string;
  configValueType: 'string' | 'number' | 'boolean' | 'json';
  description: string;
  category: 'coverage' | 'validation' | 'ci_cd' | 'qa_workflow' | 'automation';
  isActive: boolean;
  requiresRestart: boolean;
  environmentScope: 'development' | 'testing' | 'staging' | 'production' | 'all';
  featureScope: string[];
  modifiedBy: number;
  previousValue?: string;
  changeReason?: string;
  effectiveFrom: string;
  effectiveUntil?: string;
  createdAt: string;
  updatedAt: string;
}

interface SystemCoverageAnalysis {
  id: string;
  analysisId: string;
  analysisType: 'manual' | 'scheduled' | 'ci_triggered' | 'emergency';
  analysisScope: 'full_system' | 'capability_specific' | 'domain_specific' | 'incremental';
  totalCapabilities: number;
  activeCapabilities: number;
  testCoverage: number;
  branchCoverage: number;
  functionCoverage: number;
  overallCoverageScore: number;
  analysisStatus: 'pending' | 'in_progress' | 'completed' | 'failed' | 'cancelled';
  startedAt: string;
  completedAt?: string;
  analysisTimeSeconds?: number;
  coverageIssues: any[];
  missingCapabilities: any[];
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  qualityGateStatus: 'passed' | 'failed' | 'warning';
  domainCoverageBreakdown: Record<string, any>;
  channelCoverageBreakdown: Record<string, any>;
  regionCoverageBreakdown: Record<string, any>;
  previousAnalysisId?: string;
  coverageTrend: 'improving' | 'stable' | 'declining' | 'critical';
  trendPercentageChange?: number;
  triggeredBy?: number;
  triggeredBySystem?: string;
  environmentContext?: string;
  reportGenerated: boolean;
  reportUrl?: string;
  reportFormat?: 'html' | 'json' | 'pdf' | 'csv';
  createdAt: string;
  updatedAt: string;
}

interface AutomatedValidationConfiguration {
  id: string;
  ruleName: string;
  ruleType: 'coverage_threshold' | 'quality_gate' | 'capability_requirement' | 'integration_test';
  description: string;
  ruleConditions: Record<string, any>;
  ruleAction: 'block' | 'warn' | 'log' | 'escalate' | 'auto_fix';
  enforcementLevel: 'strict' | 'warn' | 'advisory';
  actionParams: Record<string, any>;
  appliesToEnvironments: string[];
  appliesToCapabilities: string[];
  appliesToDomains: string[];
  appliesToChannels: string[];
  ruleStatus: 'active' | 'inactive' | 'testing' | 'deprecated';
  priority: number;
  effectiveFrom: string;
  effectiveUntil?: string;
  executionTimeoutMs: number;
  maxRetries: number;
  lastExecutedAt?: string;
  executionCount: number;
  successCount: number;
  failureCount: number;
  allowExceptions: boolean;
  exceptionApprovalRequired: boolean;
  exceptionExpiryDays: number;
  createdBy: number;
  approvedBy?: number;
  approvedAt?: string;
  lastModifiedBy?: number;
  createdAt: string;
  updatedAt: string;
}

interface CiCheckAdministration {
  id: string;
  checkName: string;
  checkType: 'coverage_gate' | 'security_scan' | 'integration_test' | 'performance_test' | 'quality_gate';
  description: string;
  pipelineStages: string[];
  triggerConditions: Record<string, any>;
  executionOrder: number;
  checkParameters: Record<string, any>;
  checkStatus: 'enabled' | 'disabled' | 'bypassed' | 'maintenance';
  isRequired: boolean;
  allowBypass: boolean;
  bypassApprovalRequired: boolean;
  timeoutMinutes: number;
  retryAttempts: number;
  parallelExecution: boolean;
  resourceRequirements: Record<string, any>;
  environmentRestrictions: string[];
  branchPatterns: string[];
  fileChangePatterns: string[];
  failureNotificationChannels: string[];
  successMetrics: Record<string, any>;
  performanceThresholds: Record<string, any>;
  lastExecutedAt?: string;
  executionCount: number;
  successRate?: number;
  averageExecutionTimeMinutes?: number;
  createdBy: number;
  approvedBy?: number;
  approvedAt?: string;
  lastModifiedBy?: number;
  createdAt: string;
  updatedAt: string;
}

interface QualityAssuranceGovernance {
  id: string;
  workflowName: string;
  workflowType: 'code_review' | 'test_approval' | 'release_gate' | 'security_review' | 'compliance_check';
  description: string;
  workflowSteps: any[];
  approvalRequirements: Record<string, any>;
  qualityStandards: Record<string, any>;
  qualityCriteria: any[];
  escalationRules: Record<string, any>;
  workflowStatus: 'active' | 'paused' | 'under_review' | 'archived';
  isEnforced: boolean;
  allowEmergencyBypass: boolean;
  emergencyBypassApprovalRequired: boolean;
  appliesToComponents: string[];
  appliesToChangeTypes: string[];
  appliesToEnvironments: string[];
  minimumChangeSize: 'trivial' | 'minor' | 'major' | 'critical';
  slaHours: number;
  escalationTimeoutHours: number;
  autoApprovalEnabled: boolean;
  autoApprovalCriteria: Record<string, any>;
  completionRate?: number;
  averageCompletionTimeHours?: number;
  escalationRate?: number;
  lastExecutedAt?: string;
  executionCount: number;
  createdBy: number;
  approvedBy?: number;
  approvedAt?: string;
  lastModifiedBy?: number;
  reviewedAt?: string;
  nextReviewDue?: string;
  createdAt: string;
  updatedAt: string;
}

interface CoverageValidationAuditLog {
  id: string;
  adminUserId?: number;
  adminEmail?: string;
  adminRole?: string;
  action: 'config_updated' | 'coverage_analysis_completed' | 'validation_rule_created' | 'validation_rule_updated' |
          'ci_check_bypassed' | 'qa_workflow_approved' | 'coverage_threshold_changed' | 'automation_toggled' |
          'emergency_override' | 'quality_gate_modified' | 'test_execution_forced' | 'coverage_report_generated';
  actionCategory: 'configuration' | 'validation' | 'ci_cd' | 'qa_workflow' | 'coverage_analysis';
  description: string;
  targetResourceType?: 'coverage_analysis' | 'validation_rule' | 'ci_check' | 'qa_workflow';
  targetResourceId?: string;
  targetResourceName?: string;
  beforeState?: any;
  afterState?: any;
  changedFields: string[];
  sessionId?: string;
  ipAddress?: string;
  userAgent?: string;
  requestId?: string;
  environmentContext?: string;
  affectedCapabilities: number;
  affectedValidationRules: number;
  affectedCiChecks: number;
  affectedQaWorkflows: number;
  estimatedImpact: 'low' | 'medium' | 'high' | 'critical';
  coverageImpact?: Record<string, any>;
  qualityImpact?: Record<string, any>;
  riskAssessment: 'low' | 'medium' | 'high' | 'critical';
  complianceNote?: string;
  securityRiskLevel: 'low' | 'medium' | 'high';
  approvalRequired: boolean;
  approvedBy?: number;
  approvedAt?: string;
  createdAt: string;
}

interface DashboardData {
  currentCoverage: {
    overallScore: number;
    testCoverage: number;
    branchCoverage: number;
    functionCoverage: number;
    totalCapabilities: number;
    activeCapabilities: number;
  };
  trends: any[];
  systemHealth: Record<string, any>;
  governance: {
    activeValidationRules: number;
    ciChecksEnabled: number;
    ciChecksTotal: number;
    qaWorkflowsActive: number;
    qaWorkflowsTotal: number;
  };
  lastUpdated: string;
}

// ==================================================================================
// MAIN COVERAGE VALIDATION ADMIN CONSOLE COMPONENT
// ==================================================================================

export default function CoverageValidationAdminConsole() {
  const { toast } = useToast();
  const [selectedTab, setSelectedTab] = useState('dashboard');
  const [selectedAnalysis, setSelectedAnalysis] = useState<SystemCoverageAnalysis | null>(null);
  const [configDialogOpen, setConfigDialogOpen] = useState(false);
  const [analysisDialogOpen, setAnalysisDialogOpen] = useState(false);
  const [validationRuleDialogOpen, setValidationRuleDialogOpen] = useState(false);
  const [ciCheckDialogOpen, setCiCheckDialogOpen] = useState(false);
  const [qaWorkflowDialogOpen, setQaWorkflowDialogOpen] = useState(false);
  const [filters, setFilters] = useState({
    analysisType: '',
    analysisStatus: '',
    ruleStatus: '',
    checkStatus: '',
    workflowStatus: '',
    dateRange: { start: '', end: '' }
  });

  // ==================================================================================
  // DATA FETCHING WITH REACT QUERY
  // ==================================================================================

  // Dashboard data
  const { data: dashboardData, isLoading: dashboardLoading, refetch: refetchDashboard } = useQuery({
    queryKey: ['/api/admin/coverage/dashboard'],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Configuration settings
  const { data: configSettings, isLoading: configLoading, refetch: refetchConfig } = useQuery({
    queryKey: ['/api/admin/coverage/config'],
  });

  // Coverage analyses
  const { data: coverageAnalyses, isLoading: analysesLoading, refetch: refetchAnalyses } = useQuery({
    queryKey: ['/api/admin/coverage/analysis', filters.analysisType, filters.analysisStatus],
  });

  // Validation rules
  const { data: validationRules, isLoading: rulesLoading, refetch: refetchRules } = useQuery({
    queryKey: ['/api/admin/coverage/validation', filters.ruleStatus],
  });

  // CI/CD checks
  const { data: ciChecks, isLoading: checksLoading, refetch: refetchChecks } = useQuery({
    queryKey: ['/api/admin/coverage/ci-checks', filters.checkStatus],
  });

  // QA workflows
  const { data: qaWorkflows, isLoading: workflowsLoading, refetch: refetchWorkflows } = useQuery({
    queryKey: ['/api/admin/coverage/qa-governance', filters.workflowStatus],
  });

  // Audit logs
  const { data: auditLogs, isLoading: auditLoading, refetch: refetchAudit } = useQuery({
    queryKey: ['/api/admin/coverage/audit'],
  });

  // ==================================================================================
  // MUTATIONS FOR ADMIN ACTIONS
  // ==================================================================================

  // Update configuration setting
  const updateConfigMutation = useMutation({
    mutationFn: async ({ configKey, configValue, changeReason, requiresRestart, environmentScope, featureScope }: {
      configKey: string;
      configValue: string;
      changeReason: string;
      requiresRestart?: boolean;
      environmentScope?: string;
      featureScope?: string[];
    }) => {
      const response = await fetch(`/api/admin/coverage/config/${configKey}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ configValue, changeReason, requiresRestart, environmentScope, featureScope }),
      });
      if (!response.ok) throw new Error('Failed to update configuration');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/coverage/config'] });
      toast({ title: 'Configuration updated successfully' });
      setConfigDialogOpen(false);
    },
    onError: (error) => {
      toast({ title: 'Error updating configuration', description: error.message, variant: 'destructive' });
    },
  });

  // Trigger coverage analysis
  const triggerAnalysisMutation = useMutation({
    mutationFn: async ({ analysisType, analysisScope, targetCapabilities, targetDomains, environmentContext }: {
      analysisType: 'manual' | 'scheduled' | 'ci_triggered' | 'emergency';
      analysisScope: 'full_system' | 'capability_specific' | 'domain_specific' | 'incremental';
      targetCapabilities?: string[];
      targetDomains?: string[];
      environmentContext?: string;
    }) => {
      const response = await fetch('/api/admin/coverage/analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ analysisType, analysisScope, targetCapabilities, targetDomains, environmentContext }),
      });
      if (!response.ok) throw new Error('Failed to trigger coverage analysis');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/coverage/analysis'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/coverage/dashboard'] });
      toast({ title: 'Coverage analysis triggered successfully' });
      setAnalysisDialogOpen(false);
    },
    onError: (error) => {
      toast({ title: 'Error triggering analysis', description: error.message, variant: 'destructive' });
    },
  });

  // Create validation rule
  const createValidationRuleMutation = useMutation({
    mutationFn: async (ruleData: Partial<AutomatedValidationConfiguration>) => {
      const response = await fetch('/api/admin/coverage/validation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ruleData),
      });
      if (!response.ok) throw new Error('Failed to create validation rule');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/coverage/validation'] });
      toast({ title: 'Validation rule created successfully' });
      setValidationRuleDialogOpen(false);
    },
    onError: (error) => {
      toast({ title: 'Error creating validation rule', description: error.message, variant: 'destructive' });
    },
  });

  // Create CI/CD check
  const createCiCheckMutation = useMutation({
    mutationFn: async (checkData: Partial<CiCheckAdministration>) => {
      const response = await fetch('/api/admin/coverage/ci-checks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(checkData),
      });
      if (!response.ok) throw new Error('Failed to create CI/CD check');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/coverage/ci-checks'] });
      toast({ title: 'CI/CD check created successfully' });
      setCiCheckDialogOpen(false);
    },
    onError: (error) => {
      toast({ title: 'Error creating CI/CD check', description: error.message, variant: 'destructive' });
    },
  });

  // Create QA workflow
  const createQaWorkflowMutation = useMutation({
    mutationFn: async (workflowData: Partial<QualityAssuranceGovernance>) => {
      const response = await fetch('/api/admin/coverage/qa-governance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(workflowData),
      });
      if (!response.ok) throw new Error('Failed to create QA workflow');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/coverage/qa-governance'] });
      toast({ title: 'QA workflow created successfully' });
      setQaWorkflowDialogOpen(false);
    },
    onError: (error) => {
      toast({ title: 'Error creating QA workflow', description: error.message, variant: 'destructive' });
    },
  });

  // Bulk operations
  const bulkActionMutation = useMutation({
    mutationFn: async ({ analysisIds, action, reason }: {
      analysisIds: string[];
      action: 'approve' | 'reject' | 'rerun' | 'archive';
      reason: string;
    }) => {
      const response = await fetch('/api/admin/coverage/bulk-actions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ analysisIds, action, reason }),
      });
      if (!response.ok) throw new Error('Failed to perform bulk action');
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/coverage/analysis'] });
      toast({ 
        title: 'Bulk action completed', 
        description: `${data.summary.successful}/${data.summary.total} operations successful` 
      });
    },
    onError: (error) => {
      toast({ title: 'Error performing bulk action', description: error.message, variant: 'destructive' });
    },
  });

  // ==================================================================================
  // UTILITY FUNCTIONS
  // ==================================================================================

  const getCoverageColor = (coverage: number) => {
    if (coverage >= 90) return 'text-green-600';
    if (coverage >= 80) return 'text-yellow-600';
    if (coverage >= 70) return 'text-orange-600';
    return 'text-red-600';
  };

  const getCoverageProgressColor = (coverage: number) => {
    if (coverage >= 90) return 'bg-green-500';
    if (coverage >= 80) return 'bg-yellow-500';
    if (coverage >= 70) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
      case 'completed':
      case 'enabled':
      case 'passed':
        return 'default';
      case 'pending':
      case 'in_progress':
      case 'warning':
        return 'secondary';
      case 'failed':
      case 'critical':
      case 'disabled':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const formatDuration = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`;
    if (seconds < 3600) return `${Math.round(seconds / 60)}m`;
    return `${Math.round(seconds / 3600)}h`;
  };

  // ==================================================================================
  // RENDER COMPONENTS
  // ==================================================================================

  // Dashboard Tab Content
  const renderDashboard = () => {
    const dashboard = dashboardData?.dashboard as DashboardData | undefined;
    
    if (dashboardLoading) {
      return (
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="w-8 h-8 animate-spin" />
        </div>
      );
    }

    if (!dashboard) {
      return (
        <Alert>
          <AlertTriangle className="w-4 h-4" />
          <AlertTitle>No dashboard data available</AlertTitle>
          <AlertDescription>Unable to load coverage validation dashboard data.</AlertDescription>
        </Alert>
      );
    }

    return (
      <div className="space-y-6" data-testid="coverage-dashboard">
        {/* Coverage Metrics Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card data-testid="card-overall-coverage">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Overall Coverage</CardTitle>
              <Target className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${getCoverageColor(dashboard.currentCoverage.overallScore)}`}>
                {formatPercentage(dashboard.currentCoverage.overallScore)}
              </div>
              <Progress 
                value={dashboard.currentCoverage.overallScore} 
                className="mt-2"
                data-testid="progress-overall-coverage"
              />
            </CardContent>
          </Card>

          <Card data-testid="card-test-coverage">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Test Coverage</CardTitle>
              <TestTube className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${getCoverageColor(dashboard.currentCoverage.testCoverage)}`}>
                {formatPercentage(dashboard.currentCoverage.testCoverage)}
              </div>
              <Progress 
                value={dashboard.currentCoverage.testCoverage} 
                className="mt-2"
                data-testid="progress-test-coverage"
              />
            </CardContent>
          </Card>

          <Card data-testid="card-branch-coverage">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Branch Coverage</CardTitle>
              <GitBranch className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${getCoverageColor(dashboard.currentCoverage.branchCoverage)}`}>
                {formatPercentage(dashboard.currentCoverage.branchCoverage)}
              </div>
              <Progress 
                value={dashboard.currentCoverage.branchCoverage} 
                className="mt-2"
                data-testid="progress-branch-coverage"
              />
            </CardContent>
          </Card>

          <Card data-testid="card-function-coverage">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Function Coverage</CardTitle>
              <Code className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${getCoverageColor(dashboard.currentCoverage.functionCoverage)}`}>
                {formatPercentage(dashboard.currentCoverage.functionCoverage)}
              </div>
              <Progress 
                value={dashboard.currentCoverage.functionCoverage} 
                className="mt-2"
                data-testid="progress-function-coverage"
              />
            </CardContent>
          </Card>
        </div>

        {/* System Health and Governance Status */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card data-testid="card-system-health">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5" />
                System Health
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Total Capabilities</span>
                  <Badge variant="secondary" data-testid="badge-total-capabilities">
                    {dashboard.currentCoverage.totalCapabilities}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Active Capabilities</span>
                  <Badge variant="default" data-testid="badge-active-capabilities">
                    {dashboard.currentCoverage.activeCapabilities}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Coverage Trend</span>
                  <Badge variant={dashboard.trends?.length > 0 ? 'default' : 'secondary'} data-testid="badge-coverage-trend">
                    {dashboard.trends?.length > 0 ? 'Improving' : 'Stable'}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-governance-status">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Governance Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Active Validation Rules</span>
                  <Badge variant="default" data-testid="badge-validation-rules">
                    {dashboard.governance.activeValidationRules}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">CI/CD Checks Enabled</span>
                  <Badge variant="default" data-testid="badge-ci-checks">
                    {dashboard.governance.ciChecksEnabled}/{dashboard.governance.ciChecksTotal}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">QA Workflows Active</span>
                  <Badge variant="default" data-testid="badge-qa-workflows">
                    {dashboard.governance.qaWorkflowsActive}/{dashboard.governance.qaWorkflowsTotal}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card data-testid="card-quick-actions">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5" />
              Quick Actions
            </CardTitle>
            <CardDescription>
              Perform common coverage validation administrative tasks
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              <Button 
                onClick={() => setAnalysisDialogOpen(true)}
                className="flex items-center gap-2"
                data-testid="button-trigger-analysis"
              >
                <PlayCircle className="w-4 h-4" />
                Trigger Analysis
              </Button>
              <Button 
                variant="outline" 
                onClick={() => refetchDashboard()}
                className="flex items-center gap-2"
                data-testid="button-refresh-dashboard"
              >
                <RefreshCw className="w-4 h-4" />
                Refresh
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setConfigDialogOpen(true)}
                className="flex items-center gap-2"
                data-testid="button-configure-settings"
              >
                <Settings className="w-4 h-4" />
                Configure
              </Button>
              <Button 
                variant="outline" 
                onClick={() => window.open('/api/admin/coverage/analysis/latest/report', '_blank')}
                className="flex items-center gap-2"
                data-testid="button-download-report"
              >
                <Download className="w-4 h-4" />
                Download Report
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  // Configuration Tab Content
  const renderConfiguration = () => {
    const settings = configSettings?.settings as CoverageValidationAdminSetting[] | undefined;

    if (configLoading) {
      return (
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="w-8 h-8 animate-spin" />
        </div>
      );
    }

    return (
      <div className="space-y-6" data-testid="coverage-configuration">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-lg font-medium">Coverage Validation Configuration</h3>
            <p className="text-sm text-muted-foreground">
              Manage system-wide coverage validation settings and thresholds
            </p>
          </div>
          <Button 
            onClick={() => setConfigDialogOpen(true)}
            className="flex items-center gap-2"
            data-testid="button-add-configuration"
          >
            <Plus className="w-4 h-4" />
            Add Setting
          </Button>
        </div>

        <div className="grid gap-4">
          {settings?.map((setting) => (
            <Card key={setting.id} data-testid={`card-config-${setting.configKey}`}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{setting.configKey}</CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge variant={getStatusBadgeVariant(setting.category)}>
                      {setting.category}
                    </Badge>
                    <Badge variant={setting.isActive ? 'default' : 'secondary'}>
                      {setting.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                    {setting.requiresRestart && (
                      <Badge variant="destructive">
                        <RotateCcw className="w-3 h-3 mr-1" />
                        Restart Required
                      </Badge>
                    )}
                  </div>
                </div>
                <CardDescription>{setting.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Current Value:</span>
                    <p className="text-muted-foreground mt-1">{setting.configValue}</p>
                  </div>
                  <div>
                    <span className="font-medium">Environment Scope:</span>
                    <p className="text-muted-foreground mt-1">{setting.environmentScope}</p>
                  </div>
                  <div>
                    <span className="font-medium">Last Modified:</span>
                    <p className="text-muted-foreground mt-1">
                      {format(new Date(setting.updatedAt), 'MMM dd, yyyy HH:mm')}
                    </p>
                  </div>
                </div>
                <div className="flex justify-end mt-4">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => {
                      // Set up edit dialog
                      setConfigDialogOpen(true);
                    }}
                    className="flex items-center gap-2"
                    data-testid={`button-edit-config-${setting.configKey}`}
                  >
                    <Edit className="w-4 h-4" />
                    Edit
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  };

  // Coverage Analysis Tab Content
  const renderCoverageAnalysis = () => {
    const analyses = coverageAnalyses?.analyses as SystemCoverageAnalysis[] | undefined;

    if (analysesLoading) {
      return (
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="w-8 h-8 animate-spin" />
        </div>
      );
    }

    return (
      <div className="space-y-6" data-testid="coverage-analysis">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-lg font-medium">System Coverage Analysis</h3>
            <p className="text-sm text-muted-foreground">
              Monitor and manage system-wide coverage analysis results
            </p>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline"
              onClick={() => refetchAnalyses()}
              className="flex items-center gap-2"
              data-testid="button-refresh-analyses"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </Button>
            <Button 
              onClick={() => setAnalysisDialogOpen(true)}
              className="flex items-center gap-2"
              data-testid="button-trigger-new-analysis"
            >
              <PlayCircle className="w-4 h-4" />
              Trigger Analysis
            </Button>
          </div>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Filter className="w-4 h-4" />
              Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Select 
                value={filters.analysisType} 
                onValueChange={(value) => setFilters(prev => ({ ...prev, analysisType: value }))}
              >
                <SelectTrigger data-testid="select-analysis-type">
                  <SelectValue placeholder="Analysis Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Types</SelectItem>
                  <SelectItem value="manual">Manual</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="ci_triggered">CI Triggered</SelectItem>
                  <SelectItem value="emergency">Emergency</SelectItem>
                </SelectContent>
              </Select>

              <Select 
                value={filters.analysisStatus} 
                onValueChange={(value) => setFilters(prev => ({ ...prev, analysisStatus: value }))}
              >
                <SelectTrigger data-testid="select-analysis-status">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>

              <Button 
                variant="outline" 
                onClick={() => setFilters({ analysisType: '', analysisStatus: '', ruleStatus: '', checkStatus: '', workflowStatus: '', dateRange: { start: '', end: '' } })}
                className="flex items-center gap-2"
                data-testid="button-clear-filters"
              >
                <XCircle className="w-4 h-4" />
                Clear Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Analysis Results */}
        <div className="grid gap-4">
          {analyses?.map((analysis) => (
            <Card key={analysis.id} data-testid={`card-analysis-${analysis.analysisId}`}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div>
                      <CardTitle className="text-base">{analysis.analysisId}</CardTitle>
                      <CardDescription>
                        {analysis.analysisType} • {analysis.analysisScope} • 
                        {format(new Date(analysis.startedAt), 'MMM dd, yyyy HH:mm')}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={getStatusBadgeVariant(analysis.analysisStatus)}>
                      {analysis.analysisStatus}
                    </Badge>
                    <Badge variant={getStatusBadgeVariant(analysis.riskLevel)}>
                      {analysis.riskLevel} risk
                    </Badge>
                    <Badge variant={getStatusBadgeVariant(analysis.qualityGateStatus)}>
                      {analysis.qualityGateStatus}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                  <div className="text-center">
                    <div className={`text-lg font-semibold ${getCoverageColor(analysis.overallCoverageScore)}`}>
                      {formatPercentage(analysis.overallCoverageScore)}
                    </div>
                    <div className="text-xs text-muted-foreground">Overall</div>
                  </div>
                  <div className="text-center">
                    <div className={`text-lg font-semibold ${getCoverageColor(analysis.testCoverage)}`}>
                      {formatPercentage(analysis.testCoverage)}
                    </div>
                    <div className="text-xs text-muted-foreground">Test</div>
                  </div>
                  <div className="text-center">
                    <div className={`text-lg font-semibold ${getCoverageColor(analysis.branchCoverage)}`}>
                      {formatPercentage(analysis.branchCoverage)}
                    </div>
                    <div className="text-xs text-muted-foreground">Branch</div>
                  </div>
                  <div className="text-center">
                    <div className={`text-lg font-semibold ${getCoverageColor(analysis.functionCoverage)}`}>
                      {formatPercentage(analysis.functionCoverage)}
                    </div>
                    <div className="text-xs text-muted-foreground">Function</div>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                  <span>Capabilities: {analysis.activeCapabilities}/{analysis.totalCapabilities}</span>
                  {analysis.analysisTimeSeconds && (
                    <span>Duration: {formatDuration(analysis.analysisTimeSeconds)}</span>
                  )}
                  {analysis.coverageIssues?.length > 0 && (
                    <span className="text-orange-600">Issues: {analysis.coverageIssues.length}</span>
                  )}
                  {analysis.missingCapabilities?.length > 0 && (
                    <span className="text-red-600">Missing: {analysis.missingCapabilities.length}</span>
                  )}
                </div>

                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    {analysis.coverageTrend === 'improving' && <TrendingUp className="w-4 h-4 text-green-600" />}
                    {analysis.coverageTrend === 'declining' && <TrendingDown className="w-4 h-4 text-red-600" />}
                    {analysis.coverageTrend === 'stable' && <BarChart className="w-4 h-4 text-blue-600" />}
                    <span className="text-sm text-muted-foreground capitalize">{analysis.coverageTrend}</span>
                    {analysis.trendPercentageChange && (
                      <span className={`text-sm ${analysis.trendPercentageChange > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {analysis.trendPercentageChange > 0 ? '+' : ''}{analysis.trendPercentageChange.toFixed(1)}%
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setSelectedAnalysis(analysis)}
                      className="flex items-center gap-2"
                      data-testid={`button-view-analysis-${analysis.analysisId}`}
                    >
                      <Eye className="w-4 h-4" />
                      View Details
                    </Button>
                    {analysis.reportGenerated && analysis.reportUrl && (
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => window.open(analysis.reportUrl, '_blank')}
                        className="flex items-center gap-2"
                        data-testid={`button-download-report-${analysis.analysisId}`}
                      >
                        <Download className="w-4 h-4" />
                        Report
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  };

  // Validation Rules Tab Content
  const renderValidationRules = () => {
    const rules = validationRules?.rules as AutomatedValidationConfiguration[] | undefined;

    if (rulesLoading) {
      return (
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="w-8 h-8 animate-spin" />
        </div>
      );
    }

    return (
      <div className="space-y-6" data-testid="validation-rules">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-lg font-medium">Automated Validation Rules</h3>
            <p className="text-sm text-muted-foreground">
              Configure and manage automated validation rules and enforcement policies
            </p>
          </div>
          <Button 
            onClick={() => setValidationRuleDialogOpen(true)}
            className="flex items-center gap-2"
            data-testid="button-create-validation-rule"
          >
            <Plus className="w-4 h-4" />
            Create Rule
          </Button>
        </div>

        <div className="grid gap-4">
          {rules?.map((rule) => (
            <Card key={rule.id} data-testid={`card-rule-${rule.ruleName}`}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base">{rule.ruleName}</CardTitle>
                    <CardDescription>{rule.description}</CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={getStatusBadgeVariant(rule.ruleType)}>
                      {rule.ruleType}
                    </Badge>
                    <Badge variant={getStatusBadgeVariant(rule.ruleStatus)}>
                      {rule.ruleStatus}
                    </Badge>
                    <Badge variant={getStatusBadgeVariant(rule.enforcementLevel)}>
                      {rule.enforcementLevel}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Action:</span>
                    <p className="text-muted-foreground mt-1">{rule.ruleAction}</p>
                  </div>
                  <div>
                    <span className="font-medium">Priority:</span>
                    <p className="text-muted-foreground mt-1">{rule.priority}</p>
                  </div>
                  <div>
                    <span className="font-medium">Success Rate:</span>
                    <p className="text-muted-foreground mt-1">
                      {rule.executionCount > 0 ? 
                        formatPercentage((rule.successCount / rule.executionCount) * 100) : 
                        'No executions'
                      }
                    </p>
                  </div>
                </div>
                
                <div className="mt-4">
                  <span className="font-medium text-sm">Applies to:</span>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {rule.appliesToEnvironments?.map((env) => (
                      <Badge key={env} variant="outline" className="text-xs">
                        {env}
                      </Badge>
                    ))}
                    {rule.appliesToDomains?.map((domain) => (
                      <Badge key={domain} variant="outline" className="text-xs">
                        {domain}
                      </Badge>
                    ))}
                  </div>
                </div>
                
                <div className="flex justify-end mt-4">
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="flex items-center gap-2"
                    data-testid={`button-edit-rule-${rule.ruleName}`}
                  >
                    <Edit className="w-4 h-4" />
                    Edit
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  };

  // CI/CD Checks Tab Content
  const renderCiChecks = () => {
    const checks = ciChecks?.checks as CiCheckAdministration[] | undefined;

    if (checksLoading) {
      return (
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="w-8 h-8 animate-spin" />
        </div>
      );
    }

    return (
      <div className="space-y-6" data-testid="ci-checks">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-lg font-medium">CI/CD Check Administration</h3>
            <p className="text-sm text-muted-foreground">
              Manage continuous integration and deployment quality gates
            </p>
          </div>
          <Button 
            onClick={() => setCiCheckDialogOpen(true)}
            className="flex items-center gap-2"
            data-testid="button-create-ci-check"
          >
            <Plus className="w-4 h-4" />
            Create Check
          </Button>
        </div>

        <div className="grid gap-4">
          {checks?.map((check) => (
            <Card key={check.id} data-testid={`card-check-${check.checkName}`}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base">{check.checkName}</CardTitle>
                    <CardDescription>{check.description}</CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={getStatusBadgeVariant(check.checkType)}>
                      {check.checkType}
                    </Badge>
                    <Badge variant={getStatusBadgeVariant(check.checkStatus)}>
                      {check.checkStatus}
                    </Badge>
                    {check.isRequired && (
                      <Badge variant="destructive">Required</Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Execution Order:</span>
                    <p className="text-muted-foreground mt-1">{check.executionOrder}</p>
                  </div>
                  <div>
                    <span className="font-medium">Timeout:</span>
                    <p className="text-muted-foreground mt-1">{check.timeoutMinutes}m</p>
                  </div>
                  <div>
                    <span className="font-medium">Success Rate:</span>
                    <p className="text-muted-foreground mt-1">
                      {check.successRate ? formatPercentage(check.successRate) : 'N/A'}
                    </p>
                  </div>
                  <div>
                    <span className="font-medium">Avg Duration:</span>
                    <p className="text-muted-foreground mt-1">
                      {check.averageExecutionTimeMinutes ? `${check.averageExecutionTimeMinutes.toFixed(1)}m` : 'N/A'}
                    </p>
                  </div>
                </div>
                
                <div className="mt-4">
                  <span className="font-medium text-sm">Pipeline Stages:</span>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {check.pipelineStages?.map((stage) => (
                      <Badge key={stage} variant="outline" className="text-xs">
                        {stage}
                      </Badge>
                    ))}
                  </div>
                </div>
                
                <div className="flex justify-end mt-4">
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="flex items-center gap-2"
                    data-testid={`button-edit-check-${check.checkName}`}
                  >
                    <Edit className="w-4 h-4" />
                    Edit
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  };

  // QA Governance Tab Content
  const renderQaGovernance = () => {
    const workflows = qaWorkflows?.workflows as QualityAssuranceGovernance[] | undefined;

    if (workflowsLoading) {
      return (
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="w-8 h-8 animate-spin" />
        </div>
      );
    }

    return (
      <div className="space-y-6" data-testid="qa-governance">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-lg font-medium">Quality Assurance Governance</h3>
            <p className="text-sm text-muted-foreground">
              Manage quality assurance workflows and approval processes
            </p>
          </div>
          <Button 
            onClick={() => setQaWorkflowDialogOpen(true)}
            className="flex items-center gap-2"
            data-testid="button-create-qa-workflow"
          >
            <Plus className="w-4 h-4" />
            Create Workflow
          </Button>
        </div>

        <div className="grid gap-4">
          {workflows?.map((workflow) => (
            <Card key={workflow.id} data-testid={`card-workflow-${workflow.workflowName}`}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base">{workflow.workflowName}</CardTitle>
                    <CardDescription>{workflow.description}</CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={getStatusBadgeVariant(workflow.workflowType)}>
                      {workflow.workflowType}
                    </Badge>
                    <Badge variant={getStatusBadgeVariant(workflow.workflowStatus)}>
                      {workflow.workflowStatus}
                    </Badge>
                    {workflow.isEnforced && (
                      <Badge variant="destructive">Enforced</Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="font-medium">SLA:</span>
                    <p className="text-muted-foreground mt-1">{workflow.slaHours}h</p>
                  </div>
                  <div>
                    <span className="font-medium">Completion Rate:</span>
                    <p className="text-muted-foreground mt-1">
                      {workflow.completionRate ? formatPercentage(workflow.completionRate) : 'N/A'}
                    </p>
                  </div>
                  <div>
                    <span className="font-medium">Avg Completion:</span>
                    <p className="text-muted-foreground mt-1">
                      {workflow.averageCompletionTimeHours ? `${workflow.averageCompletionTimeHours.toFixed(1)}h` : 'N/A'}
                    </p>
                  </div>
                  <div>
                    <span className="font-medium">Escalation Rate:</span>
                    <p className="text-muted-foreground mt-1">
                      {workflow.escalationRate ? formatPercentage(workflow.escalationRate) : 'N/A'}
                    </p>
                  </div>
                </div>
                
                <div className="mt-4">
                  <span className="font-medium text-sm">Applies to:</span>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {workflow.appliesToEnvironments?.map((env) => (
                      <Badge key={env} variant="outline" className="text-xs">
                        {env}
                      </Badge>
                    ))}
                    {workflow.appliesToComponents?.slice(0, 3).map((component) => (
                      <Badge key={component} variant="outline" className="text-xs">
                        {component}
                      </Badge>
                    ))}
                    {workflow.appliesToComponents?.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{workflow.appliesToComponents.length - 3} more
                      </Badge>
                    )}
                  </div>
                </div>
                
                <div className="flex justify-end mt-4">
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="flex items-center gap-2"
                    data-testid={`button-edit-workflow-${workflow.workflowName}`}
                  >
                    <Edit className="w-4 h-4" />
                    Edit
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  };

  // Audit Logs Tab Content
  const renderAuditLogs = () => {
    const logs = auditLogs?.auditLogs as CoverageValidationAuditLog[] | undefined;

    if (auditLoading) {
      return (
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="w-8 h-8 animate-spin" />
        </div>
      );
    }

    return (
      <div className="space-y-6" data-testid="audit-logs">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-lg font-medium">Coverage Validation Audit Logs</h3>
            <p className="text-sm text-muted-foreground">
              Monitor all administrative actions and system changes
            </p>
          </div>
          <Button 
            variant="outline"
            onClick={() => refetchAudit()}
            className="flex items-center gap-2"
            data-testid="button-refresh-audit-logs"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </Button>
        </div>

        <div className="grid gap-4">
          {logs?.map((log) => (
            <Card key={log.id} data-testid={`card-audit-log-${log.id}`}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div>
                      <CardTitle className="text-base">{log.action}</CardTitle>
                      <CardDescription>
                        {log.adminEmail} • {format(new Date(log.createdAt), 'MMM dd, yyyy HH:mm:ss')}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={getStatusBadgeVariant(log.actionCategory)}>
                      {log.actionCategory}
                    </Badge>
                    <Badge variant={getStatusBadgeVariant(log.estimatedImpact)}>
                      {log.estimatedImpact} impact
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm mb-4">{log.description}</p>
                
                {log.targetResourceType && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="font-medium">Resource Type:</span>
                      <p className="text-muted-foreground mt-1">{log.targetResourceType}</p>
                    </div>
                    <div>
                      <span className="font-medium">Resource Name:</span>
                      <p className="text-muted-foreground mt-1">{log.targetResourceName || 'N/A'}</p>
                    </div>
                    <div>
                      <span className="font-medium">Risk Assessment:</span>
                      <p className="text-muted-foreground mt-1">{log.riskAssessment}</p>
                    </div>
                  </div>
                )}
                
                {log.changedFields?.length > 0 && (
                  <div className="mt-4">
                    <span className="font-medium text-sm">Changed Fields:</span>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {log.changedFields.map((field) => (
                        <Badge key={field} variant="outline" className="text-xs">
                          {field}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  };

  // ==================================================================================
  // DIALOG COMPONENTS
  // ==================================================================================

  // Configuration Dialog
  const ConfigDialog = () => {
    const [configKey, setConfigKey] = useState('');
    const [configValue, setConfigValue] = useState('');
    const [changeReason, setChangeReason] = useState('');
    const [requiresRestart, setRequiresRestart] = useState(false);
    const [environmentScope, setEnvironmentScope] = useState('all');
    const [featureScope, setFeatureScope] = useState<string[]>(['all']);

    return (
      <Dialog open={configDialogOpen} onOpenChange={setConfigDialogOpen}>
        <DialogContent className="max-w-md" data-testid="dialog-config-setting">
          <DialogHeader>
            <DialogTitle>Update Configuration Setting</DialogTitle>
            <DialogDescription>
              Modify system coverage validation configuration
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="configKey">Configuration Key</Label>
              <Select value={configKey} onValueChange={setConfigKey}>
                <SelectTrigger data-testid="select-config-key">
                  <SelectValue placeholder="Select configuration key" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="minimum_test_coverage_percentage">Minimum Test Coverage %</SelectItem>
                  <SelectItem value="minimum_branch_coverage_percentage">Minimum Branch Coverage %</SelectItem>
                  <SelectItem value="minimum_function_coverage_percentage">Minimum Function Coverage %</SelectItem>
                  <SelectItem value="coverage_report_enabled">Coverage Report Enabled</SelectItem>
                  <SelectItem value="coverage_enforcement_enabled">Coverage Enforcement Enabled</SelectItem>
                  <SelectItem value="coverage_quality_gate_enabled">Coverage Quality Gate Enabled</SelectItem>
                  <SelectItem value="automated_validation_enabled">Automated Validation Enabled</SelectItem>
                  <SelectItem value="ci_check_enforcement_enabled">CI Check Enforcement Enabled</SelectItem>
                  <SelectItem value="qa_workflow_enabled">QA Workflow Enabled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="configValue">Configuration Value</Label>
              <Input 
                id="configValue"
                value={configValue}
                onChange={(e) => setConfigValue(e.target.value)}
                placeholder="Enter configuration value"
                data-testid="input-config-value"
              />
            </div>
            <div>
              <Label htmlFor="changeReason">Change Reason</Label>
              <Textarea 
                id="changeReason"
                value={changeReason}
                onChange={(e) => setChangeReason(e.target.value)}
                placeholder="Explain why this change is needed"
                data-testid="textarea-change-reason"
              />
            </div>
            <div>
              <Label htmlFor="environmentScope">Environment Scope</Label>
              <Select value={environmentScope} onValueChange={setEnvironmentScope}>
                <SelectTrigger data-testid="select-environment-scope">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Environments</SelectItem>
                  <SelectItem value="development">Development</SelectItem>
                  <SelectItem value="testing">Testing</SelectItem>
                  <SelectItem value="staging">Staging</SelectItem>
                  <SelectItem value="production">Production</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="requiresRestart"
                checked={requiresRestart}
                onCheckedChange={setRequiresRestart}
                data-testid="checkbox-requires-restart"
              />
              <Label htmlFor="requiresRestart">Requires system restart</Label>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                onClick={() => setConfigDialogOpen(false)}
                data-testid="button-cancel-config"
              >
                Cancel
              </Button>
              <Button 
                onClick={() => updateConfigMutation.mutate({ 
                  configKey, 
                  configValue, 
                  changeReason, 
                  requiresRestart, 
                  environmentScope, 
                  featureScope 
                })}
                disabled={!configKey || !configValue || !changeReason || updateConfigMutation.isPending}
                data-testid="button-save-config"
              >
                {updateConfigMutation.isPending ? 'Saving...' : 'Save Configuration'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  };

  // Analysis Dialog
  const AnalysisDialog = () => {
    const [analysisType, setAnalysisType] = useState<'manual' | 'scheduled' | 'ci_triggered' | 'emergency'>('manual');
    const [analysisScope, setAnalysisScope] = useState<'full_system' | 'capability_specific' | 'domain_specific' | 'incremental'>('full_system');
    const [environmentContext, setEnvironmentContext] = useState('production');

    return (
      <Dialog open={analysisDialogOpen} onOpenChange={setAnalysisDialogOpen}>
        <DialogContent className="max-w-md" data-testid="dialog-trigger-analysis">
          <DialogHeader>
            <DialogTitle>Trigger Coverage Analysis</DialogTitle>
            <DialogDescription>
              Start a new system coverage analysis
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="analysisType">Analysis Type</Label>
              <Select value={analysisType} onValueChange={(value: any) => setAnalysisType(value)}>
                <SelectTrigger data-testid="select-analysis-type-dialog">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="manual">Manual</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="ci_triggered">CI Triggered</SelectItem>
                  <SelectItem value="emergency">Emergency</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="analysisScope">Analysis Scope</Label>
              <Select value={analysisScope} onValueChange={(value: any) => setAnalysisScope(value)}>
                <SelectTrigger data-testid="select-analysis-scope-dialog">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="full_system">Full System</SelectItem>
                  <SelectItem value="capability_specific">Capability Specific</SelectItem>
                  <SelectItem value="domain_specific">Domain Specific</SelectItem>
                  <SelectItem value="incremental">Incremental</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="environmentContext">Environment Context</Label>
              <Select value={environmentContext} onValueChange={setEnvironmentContext}>
                <SelectTrigger data-testid="select-environment-context">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="development">Development</SelectItem>
                  <SelectItem value="testing">Testing</SelectItem>
                  <SelectItem value="staging">Staging</SelectItem>
                  <SelectItem value="production">Production</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                onClick={() => setAnalysisDialogOpen(false)}
                data-testid="button-cancel-analysis"
              >
                Cancel
              </Button>
              <Button 
                onClick={() => triggerAnalysisMutation.mutate({ 
                  analysisType, 
                  analysisScope, 
                  environmentContext 
                })}
                disabled={triggerAnalysisMutation.isPending}
                data-testid="button-trigger-analysis-confirm"
              >
                {triggerAnalysisMutation.isPending ? 'Triggering...' : 'Trigger Analysis'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  };

  // ==================================================================================
  // MAIN RENDER
  // ==================================================================================

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Coverage Validation Admin Console</h1>
          <p className="text-muted-foreground">
            Comprehensive administrative control over system coverage validation infrastructure
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="text-xs">
            Last Updated: {dashboardData?.dashboard?.lastUpdated ? 
              format(new Date(dashboardData.dashboard.lastUpdated), 'HH:mm:ss') : 
              'Never'
            }
          </Badge>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => {
              refetchDashboard();
              refetchConfig();
              refetchAnalyses();
              refetchRules();
              refetchChecks();
              refetchWorkflows();
              refetchAudit();
            }}
            className="flex items-center gap-2"
            data-testid="button-refresh-all"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh All
          </Button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-6" data-testid="coverage-admin-tabs">
          <TabsTrigger value="dashboard" data-testid="tab-dashboard">
            <BarChart3 className="w-4 h-4 mr-2" />
            Dashboard
          </TabsTrigger>
          <TabsTrigger value="configuration" data-testid="tab-configuration">
            <Settings className="w-4 h-4 mr-2" />
            Configuration
          </TabsTrigger>
          <TabsTrigger value="analysis" data-testid="tab-analysis">
            <Target className="w-4 h-4 mr-2" />
            Analysis
          </TabsTrigger>
          <TabsTrigger value="validation" data-testid="tab-validation">
            <CheckSquare className="w-4 h-4 mr-2" />
            Validation
          </TabsTrigger>
          <TabsTrigger value="ci-checks" data-testid="tab-ci-checks">
            <GitBranch className="w-4 h-4 mr-2" />
            CI/CD
          </TabsTrigger>
          <TabsTrigger value="audit" data-testid="tab-audit">
            <Shield className="w-4 h-4 mr-2" />
            Audit
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="space-y-6">
          {renderDashboard()}
        </TabsContent>

        <TabsContent value="configuration" className="space-y-6">
          {renderConfiguration()}
        </TabsContent>

        <TabsContent value="analysis" className="space-y-6">
          {renderCoverageAnalysis()}
        </TabsContent>

        <TabsContent value="validation" className="space-y-6">
          {renderValidationRules()}
        </TabsContent>

        <TabsContent value="ci-checks" className="space-y-6">
          {renderCiChecks()}
        </TabsContent>

        <TabsContent value="audit" className="space-y-6">
          {renderAuditLogs()}
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <ConfigDialog />
      <AnalysisDialog />

      {/* Analysis Details Dialog */}
      {selectedAnalysis && (
        <Dialog open={!!selectedAnalysis} onOpenChange={() => setSelectedAnalysis(null)}>
          <DialogContent className="max-w-4xl" data-testid="dialog-analysis-details">
            <DialogHeader>
              <DialogTitle>Coverage Analysis Details - {selectedAnalysis.analysisId}</DialogTitle>
              <DialogDescription>
                Comprehensive coverage analysis results and recommendations
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-6">
              {/* Analysis Summary */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="pt-4">
                    <div className="text-center">
                      <div className={`text-2xl font-bold ${getCoverageColor(selectedAnalysis.overallCoverageScore)}`}>
                        {formatPercentage(selectedAnalysis.overallCoverageScore)}
                      </div>
                      <div className="text-sm text-muted-foreground">Overall Coverage</div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-4">
                    <div className="text-center">
                      <div className={`text-2xl font-bold ${getCoverageColor(selectedAnalysis.testCoverage)}`}>
                        {formatPercentage(selectedAnalysis.testCoverage)}
                      </div>
                      <div className="text-sm text-muted-foreground">Test Coverage</div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-4">
                    <div className="text-center">
                      <div className={`text-2xl font-bold ${getCoverageColor(selectedAnalysis.branchCoverage)}`}>
                        {formatPercentage(selectedAnalysis.branchCoverage)}
                      </div>
                      <div className="text-sm text-muted-foreground">Branch Coverage</div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-4">
                    <div className="text-center">
                      <div className={`text-2xl font-bold ${getCoverageColor(selectedAnalysis.functionCoverage)}`}>
                        {formatPercentage(selectedAnalysis.functionCoverage)}
                      </div>
                      <div className="text-sm text-muted-foreground">Function Coverage</div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Analysis Metadata */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Analysis Metadata</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="font-medium">Type:</span>
                      <p className="text-muted-foreground mt-1">{selectedAnalysis.analysisType}</p>
                    </div>
                    <div>
                      <span className="font-medium">Scope:</span>
                      <p className="text-muted-foreground mt-1">{selectedAnalysis.analysisScope}</p>
                    </div>
                    <div>
                      <span className="font-medium">Duration:</span>
                      <p className="text-muted-foreground mt-1">
                        {selectedAnalysis.analysisTimeSeconds ? 
                          formatDuration(selectedAnalysis.analysisTimeSeconds) : 
                          'N/A'
                        }
                      </p>
                    </div>
                    <div>
                      <span className="font-medium">Capabilities:</span>
                      <p className="text-muted-foreground mt-1">
                        {selectedAnalysis.activeCapabilities}/{selectedAnalysis.totalCapabilities}
                      </p>
                    </div>
                    <div>
                      <span className="font-medium">Risk Level:</span>
                      <p className="text-muted-foreground mt-1">{selectedAnalysis.riskLevel}</p>
                    </div>
                    <div>
                      <span className="font-medium">Quality Gate:</span>
                      <p className="text-muted-foreground mt-1">{selectedAnalysis.qualityGateStatus}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Coverage Issues */}
              {selectedAnalysis.coverageIssues?.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-orange-500" />
                      Coverage Issues ({selectedAnalysis.coverageIssues.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="h-32">
                      <div className="space-y-2">
                        {selectedAnalysis.coverageIssues.map((issue, index) => (
                          <div key={index} className="text-sm p-2 bg-orange-50 rounded border">
                            {typeof issue === 'string' ? issue : JSON.stringify(issue)}
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>
              )}

              {/* Missing Capabilities */}
              {selectedAnalysis.missingCapabilities?.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <XCircle className="w-4 h-4 text-red-500" />
                      Missing Capabilities ({selectedAnalysis.missingCapabilities.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="h-32">
                      <div className="space-y-2">
                        {selectedAnalysis.missingCapabilities.map((capability, index) => (
                          <div key={index} className="text-sm p-2 bg-red-50 rounded border">
                            {typeof capability === 'string' ? capability : JSON.stringify(capability)}
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}