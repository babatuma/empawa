/**
 * ANALYTICS & REPORTING ADMIN CONSOLE
 * 
 * Comprehensive administrative control over analytics dashboards, business intelligence,
 * and reporting infrastructure. Provides complete governance over the sophisticated
 * analytics and business intelligence platform including:
 * 
 * - Real-time analytics dashboard administration with KPI monitoring
 * - Business intelligence reporting interface with scheduling and delivery management  
 * - Data visualization governance with chart configuration and standards
 * - Performance monitoring dashboard with system metrics and alerting
 * - Export governance interface with format management and compliance controls
 * 
 * Integrates with: GhanaPriceAnalyticsAPI, IngestionMonitoringService, 
 * EnterpriseDataService, ReportExportService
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { 
  BarChart3,
  TrendingUp,
  Activity,
  Database,
  Settings,
  Monitor,
  FileText,
  PieChart,
  LineChart,
  Clock,
  Bell,
  AlertTriangle,
  CheckCircle,
  XCircle,
  RefreshCw,
  Eye,
  Edit,
  Trash2,
  Plus,
  Download,
  Upload,
  Filter,
  Search,
  Play,
  Pause,
  Calendar,
  Users,
  Globe,
  Shield,
  Key,
  Building2,
  Zap,
  Target,
  Gauge,
  Package,
  DollarSign,
  Timer,
  Mail,
  Webhook,
  ExternalLink,
  AlertCircle,
  Info,
  MapPin,
  Layers
} from 'lucide-react';

// ==================================================================================
// TYPE DEFINITIONS FOR ANALYTICS & REPORTING ADMIN
// ==================================================================================

interface AnalyticsAdminSettings {
  id: string;
  configKey: string;
  configType: 'dashboard_layout' | 'kpi_definition' | 'visualization_standard' | 'data_source_mapping' | 'refresh_schedule' | 'user_access_control' | 'export_format' | 'alert_threshold';
  configValue: any;
  description: string;
  organizationId?: string;
  tenantId?: string;
  dashboardScope: string[];
  dataSourceType?: 'price_intelligence' | 'sales_data' | 'inventory_tracking' | 'customer_metrics' | 'financial_data' | 'market_data' | 'system_metrics' | 'external_api';
  dataSourceConfig: any;
  refreshIntervalMinutes: number;
  cacheEnabled: boolean;
  cacheTtlMinutes: number;
  maxDataPoints: number;
  queryTimeoutSeconds: number;
  accessLevel: string;
  requiresApproval: boolean;
  auditEnabled: boolean;
  isActive: boolean;
  priority: number;
  createdBy: string;
  updatedBy?: string;
  approvedBy?: string;
  createdAt: string;
  updatedAt: string;
  approvedAt?: string;
}

interface BusinessIntelligenceDashboard {
  id: string;
  dashboardName: string;
  dashboardType: 'executive_summary' | 'operational_metrics' | 'financial_analytics' | 'sales_performance' | 'market_intelligence' | 'price_analytics' | 'system_health' | 'custom_dashboard';
  dashboardSlug: string;
  description: string;
  organizationId?: string;
  tenantId?: string;
  isGlobal: boolean;
  layoutConfig: any;
  widgetConfiguration: any[];
  theme: string;
  responsiveBreakpoints: any;
  dataSources: string[];
  defaultFilters: any;
  globalParameters: any;
  accessLevel: string;
  allowedRoles: string[];
  allowedUsers: string[];
  guestAccessEnabled: boolean;
  autoRefreshEnabled: boolean;
  refreshIntervalSeconds: number;
  lazyLoadingEnabled: boolean;
  cacheStrategy: string;
  isPublished: boolean;
  publishedVersion?: string;
  draftChanges: any;
  lastPublishedAt?: string;
  viewCount: number;
  lastViewedAt?: string;
  averageLoadTime?: number;
  isActive: boolean;
  createdBy: string;
  updatedBy?: string;
  createdAt: string;
  updatedAt: string;
}

interface ReportSchedule {
  id: string;
  reportName: string;
  reportType: string;
  reportDescription: string;
  organizationId?: string;
  tenantId?: string;
  dashboardId?: string;
  scheduleFrequency: 'real_time' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'annually' | 'on_demand';
  cronExpression?: string;
  timezone: string;
  executionTimeHour: number;
  executionDaysOfWeek: string[];
  dataSourceFilters: any;
  dateRangeType: string;
  dateRangeConfig: any;
  includeVisualization: boolean;
  dataAggregationLevel: string;
  outputFormats: string[];
  includeCoverPage: boolean;
  includeExecutiveSummary: boolean;
  customTemplate?: string;
  branding: any;
  deliveryMethods: string[];
  recipientEmails: string[];
  recipientWebhooks: string[];
  deliverySubject: string;
  deliveryMessage: string;
  retryAttempts: number;
  retryDelayMinutes: number;
  maxFileSizeMB: number;
  compressionEnabled: boolean;
  encryptionEnabled: boolean;
  isActive: boolean;
  lastExecutionAt?: string;
  lastSuccessAt?: string;
  lastFailureAt?: string;
  lastFailureReason?: string;
  nextScheduledAt?: string;
  executionCount: number;
  successCount: number;
  failureCount: number;
  createdBy: string;
  updatedBy?: string;
  approvedBy?: string;
  createdAt: string;
  updatedAt: string;
  approvedAt?: string;
}

interface KPIConfiguration {
  id: string;
  kpiName: string;
  kpiCode: string;
  kpiCategory: 'financial' | 'operational' | 'customer' | 'market' | 'quality' | 'performance' | 'growth' | 'efficiency' | 'compliance' | 'risk';
  description: string;
  businessContext: string;
  organizationId?: string;
  tenantId?: string;
  ownerId?: string;
  departmentId?: string;
  calculationMethod: string;
  calculationFormula?: string;
  dataSourceQuery?: string;
  aggregationPeriod: string;
  calculationFrequency: 'real_time' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'annually' | 'on_demand';
  primaryDataSource: 'price_intelligence' | 'sales_data' | 'inventory_tracking' | 'customer_metrics' | 'financial_data' | 'market_data' | 'system_metrics' | 'external_api';
  secondaryDataSources: string[];
  dataSourceJoinKeys: any;
  dataValidationRules: any[];
  targetValue?: number;
  targetType: string;
  lowThreshold?: number;
  mediumThreshold?: number;
  highThreshold?: number;
  criticalThreshold?: number;
  alertingEnabled: boolean;
  alertThresholds: any;
  alertChannels: string[];
  alertRecipients: string[];
  alertFrequency: string;
  trendingEnabled: boolean;
  trendLookbackDays: number;
  forecastingEnabled: boolean;
  forecastHorizonDays: number;
  seasonalityAdjustment: boolean;
  defaultVisualization: 'line_chart' | 'bar_chart' | 'pie_chart' | 'scatter_plot' | 'heatmap' | 'gauge' | 'table' | 'metric_card' | 'trend_indicator' | 'geographic_map' | 'funnel_chart';
  displayFormat: string;
  unitOfMeasure?: string;
  decimalPlaces: number;
  isActive: boolean;
  currentValue?: number;
  lastCalculatedAt?: string;
  lastAlertAt?: string;
  calculationDurationMs?: number;
  dataQualityScore?: number;
  createdBy: string;
  updatedBy?: string;
  approvedBy?: string;
  createdAt: string;
  updatedAt: string;
  approvedAt?: string;
}

interface VisualizationGovernance {
  id: string;
  visualizationName: string;
  visualizationType: 'line_chart' | 'bar_chart' | 'pie_chart' | 'scatter_plot' | 'heatmap' | 'gauge' | 'table' | 'metric_card' | 'trend_indicator' | 'geographic_map' | 'funnel_chart';
  visualizationCode: string;
  description: string;
  organizationId?: string;
  tenantId?: string;
  isGlobalStandard: boolean;
  defaultConfiguration: any;
  styleGuidelines: any;
  dataRequirements: any;
  validationRules: any[];
  colorPalette: string[];
  fontFamily: string;
  brandingElements: any;
  responsiveSettings: any;
  maxDataPoints: number;
  recommendedRefreshRate: number;
  performanceThresholds: any;
  accessibilityCompliant: boolean;
  colorBlindFriendly: boolean;
  screenReaderSupport: boolean;
  altTextTemplate?: string;
  allowedUserRoles: string[];
  restrictedDataSources: string[];
  approvalRequired: boolean;
  isApproved: boolean;
  qualityScore?: number;
  usageCount: number;
  performanceRating?: number;
  isActive: boolean;
  version: string;
  createdBy: string;
  updatedBy?: string;
  approvedBy?: string;
  createdAt: string;
  updatedAt: string;
  approvedAt?: string;
}

interface PerformanceMetrics {
  systemMetrics: {
    cpuUsage: number;
    memoryUsage: number;
    diskUsage: number;
    networkLatency: number;
    activeConnections: number;
    errorRate: number;
    throughput: number;
    responseTime: number;
  };
  apiMetrics: {
    totalRequests: number;
    successRate: number;
    averageResponseTime: number;
    errorCount: number;
    rateLimitHits: number;
    cacheHitRate: number;
  };
  exportMetrics: {
    reportsGenerated: number;
    exportSuccessRate: number;
    averageExportTime: number;
    exportFailures: number;
    formatBreakdown: Record<string, number>;
  };
  systemHealth: {
    status: 'healthy' | 'warning' | 'critical';
    uptime: number;
    lastHealthCheck: string;
    activeAlerts: number;
    maintenanceScheduled: boolean;
  };
}

interface AnalyticsAuditLog {
  id: string;
  adminUserId: string;
  adminUserEmail: string;
  adminRole: string;
  adminName: string;
  organizationId?: string;
  tenantId?: string;
  action: 'dashboard_created' | 'dashboard_updated' | 'dashboard_deleted' | 'kpi_modified' | 'report_scheduled' | 'report_generated' | 'visualization_updated' | 'alert_configured' | 'data_source_connected' | 'export_executed' | 'access_granted' | 'config_changed';
  resourceType: string;
  resourceId?: string;
  resourceName: string;
  analyticsDomain: string;
  affectedSystems: string[];
  impactAssessment: 'low' | 'medium' | 'high' | 'critical';
  beforeState?: any;
  afterState?: any;
  changeDescription: string;
  businessJustification: string;
  performanceImpact: boolean;
  affectedDashboards: string[];
  affectedReports: string[];
  dataQualityImpact?: string;
  ipAddress: string;
  userAgent: string;
  sessionId: string;
  apiEndpoint: string;
  requestMethod: string;
  requestPayload?: any;
  responseCode?: number;
  responseTime?: number;
  dataSourcesAccessed: string[];
  sensitiveDataAccessed: boolean;
  dataExportPerformed: boolean;
  complianceImpact: boolean;
  operationSuccess: boolean;
  errorMessage?: string;
  warningMessage?: string;
  validationErrors: any[];
  alertGenerated: boolean;
  alertLevel?: 'info' | 'warning' | 'critical' | 'emergency';
  stakeholdersNotified: string[];
  escalationRequired: boolean;
  occurredAt: string;
  reportedAt: string;
  metadata: any;
  tags: string[];
}

// ==================================================================================
// ANALYTICS & REPORTING ADMIN CONSOLE COMPONENT
// ==================================================================================

export default function AnalyticsReportingAdminConsole() {
  const { toast } = useToast();
  const [selectedTab, setSelectedTab] = useState('overview');
  const [refreshInterval, setRefreshInterval] = useState(30000); // 30 seconds
  const [isAutoRefresh, setIsAutoRefresh] = useState(true);
  
  // Selected items for bulk operations
  const [selectedDashboards, setSelectedDashboards] = useState<string[]>([]);
  const [selectedReports, setSelectedReports] = useState<string[]>([]);
  const [selectedKPIs, setSelectedKPIs] = useState<string[]>([]);
  
  // Filters and search
  const [dashboardFilter, setDashboardFilter] = useState('all');
  const [reportFilter, setReportFilter] = useState('all');
  const [kpiFilter, setKPIFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Dialog states
  const [isDashboardDialogOpen, setIsDashboardDialogOpen] = useState(false);
  const [isReportDialogOpen, setIsReportDialogOpen] = useState(false);
  const [isKPIDialogOpen, setIsKPIDialogOpen] = useState(false);
  const [isVisualizationDialogOpen, setIsVisualizationDialogOpen] = useState(false);
  const [isSettingsDialogOpen, setIsSettingsDialogOpen] = useState(false);
  
  // ==================================================================================
  // DATA FETCHING WITH REACT QUERY
  // ==================================================================================
  
  // Performance metrics dashboard data
  const { data: performanceMetrics, isLoading: isLoadingPerformance } = useQuery({
    queryKey: ['/api/admin/analytics/performance/dashboard'],
    enabled: isAutoRefresh,
    refetchInterval: refreshInterval
  });
  
  // Analytics dashboards
  const { data: dashboards, isLoading: isLoadingDashboards } = useQuery({
    queryKey: ['/api/admin/analytics/dashboards'],
    enabled: selectedTab === 'dashboards' || selectedTab === 'overview'
  });
  
  // Report schedules
  const { data: reportSchedules, isLoading: isLoadingReports } = useQuery({
    queryKey: ['/api/admin/analytics/reports/schedules'],
    enabled: selectedTab === 'reports' || selectedTab === 'overview'
  });
  
  // KPI configurations
  const { data: kpiConfigurations, isLoading: isLoadingKPIs } = useQuery({
    queryKey: ['/api/admin/analytics/kpis'],
    enabled: selectedTab === 'kpis' || selectedTab === 'overview'
  });
  
  // Visualization governance
  const { data: visualizations, isLoading: isLoadingVisualizations } = useQuery({
    queryKey: ['/api/admin/analytics/visualizations'],
    enabled: selectedTab === 'visualizations'
  });
  
  // Performance alerts
  const { data: performanceAlerts, isLoading: isLoadingAlerts } = useQuery({
    queryKey: ['/api/admin/analytics/performance/alerts'],
    enabled: selectedTab === 'performance' || selectedTab === 'overview',
    refetchInterval: isAutoRefresh ? refreshInterval : false
  });
  
  // Admin settings
  const { data: adminSettings, isLoading: isLoadingSettings } = useQuery({
    queryKey: ['/api/admin/analytics/settings'],
    enabled: selectedTab === 'settings'
  });
  
  // ==================================================================================
  // MUTATIONS FOR ADMIN OPERATIONS
  // ==================================================================================
  
  // Create dashboard mutation
  const createDashboardMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/admin/analytics/dashboards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to create dashboard');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/analytics/dashboards'] });
      toast({ title: 'Success', description: 'Dashboard created successfully' });
      setIsDashboardDialogOpen(false);
    },
    onError: (error) => {
      toast({ 
        title: 'Error', 
        description: `Failed to create dashboard: ${error.message}`, 
        variant: 'destructive' 
      });
    }
  });
  
  // Create report schedule mutation
  const createReportMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/admin/analytics/reports/schedules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to create report schedule');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/analytics/reports/schedules'] });
      toast({ title: 'Success', description: 'Report schedule created successfully' });
      setIsReportDialogOpen(false);
    },
    onError: (error) => {
      toast({ 
        title: 'Error', 
        description: `Failed to create report schedule: ${error.message}`, 
        variant: 'destructive' 
      });
    }
  });
  
  // Create KPI configuration mutation
  const createKPIMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/admin/analytics/kpis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to create KPI configuration');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/analytics/kpis'] });
      toast({ title: 'Success', description: 'KPI configuration created successfully' });
      setIsKPIDialogOpen(false);
    },
    onError: (error) => {
      toast({ 
        title: 'Error', 
        description: `Failed to create KPI configuration: ${error.message}`, 
        variant: 'destructive' 
      });
    }
  });
  
  // Create visualization governance mutation
  const createVisualizationMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/admin/analytics/visualizations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to create visualization governance');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/analytics/visualizations'] });
      toast({ title: 'Success', description: 'Visualization governance created successfully' });
      setIsVisualizationDialogOpen(false);
    },
    onError: (error) => {
      toast({ 
        title: 'Error', 
        description: `Failed to create visualization governance: ${error.message}`, 
        variant: 'destructive' 
      });
    }
  });
  
  // ==================================================================================
  // REAL-TIME PERFORMANCE MONITORING DASHBOARD
  // ==================================================================================
  
  const PerformanceOverviewCard = () => (
    <Card data-testid="card-performance-overview">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-base font-medium">System Performance Overview</CardTitle>
        <div className="flex items-center space-x-2">
          <Badge 
            variant={performanceMetrics?.systemHealth?.status === 'healthy' ? 'default' : 
                    performanceMetrics?.systemHealth?.status === 'warning' ? 'secondary' : 'destructive'}
            data-testid="badge-system-status"
          >
            <Activity className="w-3 h-3 mr-1" />
            {performanceMetrics?.systemHealth?.status || 'Unknown'}
          </Badge>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => queryClient.invalidateQueries({ queryKey: ['/api/admin/analytics/performance/dashboard'] })}
            data-testid="button-refresh-performance"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {isLoadingPerformance ? (
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded animate-pulse" />
            <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4" />
            <div className="h-4 bg-gray-200 rounded animate-pulse w-1/2" />
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="space-y-1">
              <div className="text-sm font-medium text-gray-500">CPU Usage</div>
              <div className="text-2xl font-bold">{performanceMetrics?.systemMetrics?.cpuUsage || 0}%</div>
              <Progress value={performanceMetrics?.systemMetrics?.cpuUsage || 0} className="h-2" />
            </div>
            <div className="space-y-1">
              <div className="text-sm font-medium text-gray-500">Memory Usage</div>
              <div className="text-2xl font-bold">{performanceMetrics?.systemMetrics?.memoryUsage || 0}%</div>
              <Progress value={performanceMetrics?.systemMetrics?.memoryUsage || 0} className="h-2" />
            </div>
            <div className="space-y-1">
              <div className="text-sm font-medium text-gray-500">Response Time</div>
              <div className="text-2xl font-bold">{performanceMetrics?.systemMetrics?.responseTime || 0}ms</div>
              <div className="text-xs text-gray-500">Avg last hour</div>
            </div>
            <div className="space-y-1">
              <div className="text-sm font-medium text-gray-500">Success Rate</div>
              <div className="text-2xl font-bold">{performanceMetrics?.apiMetrics?.successRate || 0}%</div>
              <div className="text-xs text-gray-500">API requests</div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
  
  // ==================================================================================
  // DASHBOARD OVERVIEW SECTION
  // ==================================================================================
  
  const DashboardOverviewCards = () => (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card data-testid="card-total-dashboards">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Active Dashboards</CardTitle>
          <BarChart3 className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold" data-testid="text-dashboard-count">
            {dashboards?.data?.filter((d: BusinessIntelligenceDashboard) => d.isActive).length || 0}
          </div>
          <p className="text-xs text-muted-foreground">
            {dashboards?.data?.filter((d: BusinessIntelligenceDashboard) => d.isPublished).length || 0} published
          </p>
        </CardContent>
      </Card>
      
      <Card data-testid="card-total-reports">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Scheduled Reports</CardTitle>
          <FileText className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold" data-testid="text-report-count">
            {reportSchedules?.data?.filter((r: ReportSchedule) => r.isActive).length || 0}
          </div>
          <p className="text-xs text-muted-foreground">
            {reportSchedules?.data?.filter((r: ReportSchedule) => r.scheduleFrequency === 'daily').length || 0} daily
          </p>
        </CardContent>
      </Card>
      
      <Card data-testid="card-total-kpis">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Active KPIs</CardTitle>
          <Target className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold" data-testid="text-kpi-count">
            {kpiConfigurations?.data?.filter((k: KPIConfiguration) => k.isActive).length || 0}
          </div>
          <p className="text-xs text-muted-foreground">
            {kpiConfigurations?.data?.filter((k: KPIConfiguration) => k.alertingEnabled).length || 0} with alerts
          </p>
        </CardContent>
      </Card>
      
      <Card data-testid="card-system-alerts">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Active Alerts</CardTitle>
          <AlertTriangle className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold" data-testid="text-alert-count">
            {performanceAlerts?.data?.length || 0}
          </div>
          <p className="text-xs text-muted-foreground">
            {performanceAlerts?.data?.filter((a: any) => a.severity === 'critical').length || 0} critical
          </p>
        </CardContent>
      </Card>
    </div>
  );
  
  // ==================================================================================
  // MAIN RENDER FUNCTION
  // ==================================================================================
  
  return (
    <div className="h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white" data-testid="heading-analytics-admin">
              Analytics & Reporting Admin Console
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Comprehensive control over analytics dashboards, business intelligence, and reporting infrastructure
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Label htmlFor="auto-refresh">Auto Refresh</Label>
              <Switch
                id="auto-refresh"
                checked={isAutoRefresh}
                onCheckedChange={setIsAutoRefresh}
                data-testid="switch-auto-refresh"
              />
            </div>
            <Select value={refreshInterval.toString()} onValueChange={(value) => setRefreshInterval(parseInt(value))}>
              <SelectTrigger className="w-32" data-testid="select-refresh-interval">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5000">5s</SelectItem>
                <SelectItem value="10000">10s</SelectItem>
                <SelectItem value="30000">30s</SelectItem>
                <SelectItem value="60000">1m</SelectItem>
                <SelectItem value="300000">5m</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
      
      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="h-full flex flex-col">
          {/* Tab Navigation */}
          <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6">
            <TabsList className="h-12 bg-transparent">
              <TabsTrigger value="overview" className="flex items-center space-x-2" data-testid="tab-overview">
                <Monitor className="w-4 h-4" />
                <span>Overview</span>
              </TabsTrigger>
              <TabsTrigger value="dashboards" className="flex items-center space-x-2" data-testid="tab-dashboards">
                <BarChart3 className="w-4 h-4" />
                <span>Dashboards</span>
              </TabsTrigger>
              <TabsTrigger value="reports" className="flex items-center space-x-2" data-testid="tab-reports">
                <FileText className="w-4 h-4" />
                <span>Reports</span>
              </TabsTrigger>
              <TabsTrigger value="kpis" className="flex items-center space-x-2" data-testid="tab-kpis">
                <Target className="w-4 h-4" />
                <span>KPIs</span>
              </TabsTrigger>
              <TabsTrigger value="visualizations" className="flex items-center space-x-2" data-testid="tab-visualizations">
                <PieChart className="w-4 h-4" />
                <span>Visualizations</span>
              </TabsTrigger>
              <TabsTrigger value="performance" className="flex items-center space-x-2" data-testid="tab-performance">
                <Activity className="w-4 h-4" />
                <span>Performance</span>
              </TabsTrigger>
              <TabsTrigger value="settings" className="flex items-center space-x-2" data-testid="tab-settings">
                <Settings className="w-4 h-4" />
                <span>Settings</span>
              </TabsTrigger>
            </TabsList>
          </div>
          
          {/* Tab Content */}
          <div className="flex-1 overflow-auto p-6">
            
            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6 m-0">
              {/* Performance Overview */}
              <PerformanceOverviewCard />
              
              {/* Dashboard Summary Cards */}
              <DashboardOverviewCards />
              
              {/* Recent Activity and Alerts */}
              <div className="grid gap-6 md:grid-cols-2">
                <Card data-testid="card-recent-activity">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Clock className="w-5 h-5" />
                      <span>Recent Activity</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-green-500 rounded-full" />
                        <div className="flex-1">
                          <div className="text-sm font-medium">Executive Dashboard updated</div>
                          <div className="text-xs text-gray-500">5 minutes ago</div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-blue-500 rounded-full" />
                        <div className="flex-1">
                          <div className="text-sm font-medium">Monthly sales report generated</div>
                          <div className="text-xs text-gray-500">15 minutes ago</div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-yellow-500 rounded-full" />
                        <div className="flex-1">
                          <div className="text-sm font-medium">KPI threshold alert triggered</div>
                          <div className="text-xs text-gray-500">1 hour ago</div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card data-testid="card-system-health">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Shield className="w-5 h-5" />
                      <span>System Health</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Data Ingestion</span>
                        <Badge variant="default" data-testid="badge-ingestion-status">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Healthy
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Export Service</span>
                        <Badge variant="default" data-testid="badge-export-status">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Healthy
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Analytics API</span>
                        <Badge variant="secondary" data-testid="badge-api-status">
                          <AlertTriangle className="w-3 h-3 mr-1" />
                          Warning
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Database</span>
                        <Badge variant="default" data-testid="badge-database-status">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Healthy
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
            
            {/* Dashboards Tab */}
            <TabsContent value="dashboards" className="space-y-6 m-0">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold" data-testid="heading-dashboards">Dashboard Administration</h2>
                  <p className="text-sm text-gray-500">Manage analytics dashboards, layouts, and configurations</p>
                </div>
                <Dialog open={isDashboardDialogOpen} onOpenChange={setIsDashboardDialogOpen}>
                  <DialogTrigger asChild>
                    <Button data-testid="button-create-dashboard">
                      <Plus className="w-4 h-4 mr-2" />
                      Create Dashboard
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Create New Dashboard</DialogTitle>
                      <DialogDescription>
                        Create a new analytics dashboard with custom layout and data sources
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="dashboard-name">Dashboard Name</Label>
                          <Input 
                            id="dashboard-name" 
                            placeholder="Executive Summary Dashboard"
                            data-testid="input-dashboard-name"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="dashboard-type">Dashboard Type</Label>
                          <Select data-testid="select-dashboard-type">
                            <SelectTrigger>
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="executive_summary">Executive Summary</SelectItem>
                              <SelectItem value="operational_metrics">Operational Metrics</SelectItem>
                              <SelectItem value="financial_analytics">Financial Analytics</SelectItem>
                              <SelectItem value="sales_performance">Sales Performance</SelectItem>
                              <SelectItem value="market_intelligence">Market Intelligence</SelectItem>
                              <SelectItem value="price_analytics">Price Analytics</SelectItem>
                              <SelectItem value="system_health">System Health</SelectItem>
                              <SelectItem value="custom_dashboard">Custom Dashboard</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="dashboard-description">Description</Label>
                        <Textarea 
                          id="dashboard-description" 
                          placeholder="Brief description of the dashboard purpose and target audience"
                          data-testid="textarea-dashboard-description"
                        />
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox id="dashboard-global" data-testid="checkbox-dashboard-global" />
                        <Label htmlFor="dashboard-global">Make available to all organizations</Label>
                      </div>
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button variant="outline" onClick={() => setIsDashboardDialogOpen(false)}>Cancel</Button>
                      <Button 
                        onClick={() => createDashboardMutation.mutate({
                          dashboardName: 'Sample Dashboard',
                          dashboardType: 'executive_summary',
                          dashboardSlug: 'sample-dashboard',
                          description: 'Sample description',
                          layoutConfig: {},
                          isGlobal: false
                        })}
                        data-testid="button-save-dashboard"
                      >
                        Create Dashboard
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
              
              {/* Dashboard List */}
              <Card data-testid="card-dashboards-list">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Analytics Dashboards</CardTitle>
                    <div className="flex items-center space-x-2">
                      <Input 
                        placeholder="Search dashboards..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-64"
                        data-testid="input-search-dashboards"
                      />
                      <Select value={dashboardFilter} onValueChange={setDashboardFilter}>
                        <SelectTrigger className="w-40" data-testid="select-dashboard-filter">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Dashboards</SelectItem>
                          <SelectItem value="published">Published</SelectItem>
                          <SelectItem value="draft">Draft</SelectItem>
                          <SelectItem value="inactive">Inactive</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {isLoadingDashboards ? (
                    <div className="space-y-4">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="flex items-center space-x-4">
                          <div className="w-12 h-12 bg-gray-200 rounded animate-pulse" />
                          <div className="flex-1 space-y-2">
                            <div className="h-4 bg-gray-200 rounded animate-pulse" />
                            <div className="h-3 bg-gray-200 rounded animate-pulse w-3/4" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {dashboards?.data?.map((dashboard: BusinessIntelligenceDashboard) => (
                        <div 
                          key={dashboard.id} 
                          className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800"
                          data-testid={`dashboard-item-${dashboard.id}`}
                        >
                          <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                              <BarChart3 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div>
                              <div className="font-medium" data-testid={`text-dashboard-name-${dashboard.id}`}>
                                {dashboard.dashboardName}
                              </div>
                              <div className="text-sm text-gray-500">
                                {dashboard.description}
                              </div>
                              <div className="flex items-center space-x-2 mt-1">
                                <Badge 
                                  variant={dashboard.isPublished ? 'default' : 'secondary'}
                                  data-testid={`badge-dashboard-status-${dashboard.id}`}
                                >
                                  {dashboard.isPublished ? 'Published' : 'Draft'}
                                </Badge>
                                <Badge variant="outline" data-testid={`badge-dashboard-type-${dashboard.id}`}>
                                  {dashboard.dashboardType}
                                </Badge>
                                {dashboard.isGlobal && (
                                  <Badge variant="outline" data-testid={`badge-dashboard-global-${dashboard.id}`}>
                                    Global
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className="text-right text-sm text-gray-500">
                              <div>Views: {dashboard.viewCount}</div>
                              <div>Updated: {new Date(dashboard.updatedAt).toLocaleDateString()}</div>
                            </div>
                            <Button variant="ghost" size="sm" data-testid={`button-edit-dashboard-${dashboard.id}`}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="sm" data-testid={`button-view-dashboard-${dashboard.id}`}>
                              <Eye className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Reports Tab */}
            <TabsContent value="reports" className="space-y-6 m-0">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold" data-testid="heading-reports">Report Scheduling Administration</h2>
                  <p className="text-sm text-gray-500">Manage automated report generation and delivery schedules</p>
                </div>
                <Dialog open={isReportDialogOpen} onOpenChange={setIsReportDialogOpen}>
                  <DialogTrigger asChild>
                    <Button data-testid="button-create-report">
                      <Plus className="w-4 h-4 mr-2" />
                      Schedule Report
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Schedule New Report</DialogTitle>
                      <DialogDescription>
                        Configure automated report generation and delivery
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="report-name">Report Name</Label>
                          <Input 
                            id="report-name" 
                            placeholder="Monthly Sales Report"
                            data-testid="input-report-name"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="report-type">Report Type</Label>
                          <Select data-testid="select-report-type">
                            <SelectTrigger>
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="financial">Financial Report</SelectItem>
                              <SelectItem value="operational">Operational Report</SelectItem>
                              <SelectItem value="executive">Executive Summary</SelectItem>
                              <SelectItem value="compliance">Compliance Report</SelectItem>
                              <SelectItem value="custom">Custom Report</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="schedule-frequency">Frequency</Label>
                          <Select data-testid="select-schedule-frequency">
                            <SelectTrigger>
                              <SelectValue placeholder="Select frequency" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="daily">Daily</SelectItem>
                              <SelectItem value="weekly">Weekly</SelectItem>
                              <SelectItem value="monthly">Monthly</SelectItem>
                              <SelectItem value="quarterly">Quarterly</SelectItem>
                              <SelectItem value="annually">Annually</SelectItem>
                              <SelectItem value="on_demand">On Demand</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="output-format">Output Format</Label>
                          <Select data-testid="select-output-format">
                            <SelectTrigger>
                              <SelectValue placeholder="Select format" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pdf">PDF</SelectItem>
                              <SelectItem value="excel">Excel</SelectItem>
                              <SelectItem value="csv">CSV</SelectItem>
                              <SelectItem value="json">JSON</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="recipients">Email Recipients</Label>
                        <Textarea 
                          id="recipients" 
                          placeholder="admin@company.com, manager@company.com"
                          data-testid="textarea-recipients"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button variant="outline" onClick={() => setIsReportDialogOpen(false)}>Cancel</Button>
                      <Button 
                        onClick={() => createReportMutation.mutate({
                          reportName: 'Sample Report',
                          reportType: 'operational',
                          scheduleFrequency: 'daily',
                          timezone: 'UTC',
                          executionTimeHour: 8,
                          outputFormats: ['pdf'],
                          deliveryMethods: ['email'],
                          recipientEmails: ['admin@company.com']
                        })}
                        data-testid="button-save-report"
                      >
                        Schedule Report
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
              
              {/* Report Schedules List */}
              <Card data-testid="card-reports-list">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Report Schedules</CardTitle>
                    <div className="flex items-center space-x-2">
                      <Input 
                        placeholder="Search reports..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-64"
                        data-testid="input-search-reports"
                      />
                      <Select value={reportFilter} onValueChange={setReportFilter}>
                        <SelectTrigger className="w-40" data-testid="select-report-filter">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Reports</SelectItem>
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="paused">Paused</SelectItem>
                          <SelectItem value="failed">Failed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {isLoadingReports ? (
                    <div className="space-y-4">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="flex items-center space-x-4">
                          <div className="w-12 h-12 bg-gray-200 rounded animate-pulse" />
                          <div className="flex-1 space-y-2">
                            <div className="h-4 bg-gray-200 rounded animate-pulse" />
                            <div className="h-3 bg-gray-200 rounded animate-pulse w-3/4" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {reportSchedules?.data?.map((report: ReportSchedule) => (
                        <div 
                          key={report.id} 
                          className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800"
                          data-testid={`report-item-${report.id}`}
                        >
                          <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                              <FileText className="w-6 h-6 text-green-600 dark:text-green-400" />
                            </div>
                            <div>
                              <div className="font-medium" data-testid={`text-report-name-${report.id}`}>
                                {report.reportName}
                              </div>
                              <div className="text-sm text-gray-500">
                                {report.reportDescription}
                              </div>
                              <div className="flex items-center space-x-2 mt-1">
                                <Badge 
                                  variant={report.isActive ? 'default' : 'secondary'}
                                  data-testid={`badge-report-status-${report.id}`}
                                >
                                  {report.isActive ? 'Active' : 'Paused'}
                                </Badge>
                                <Badge variant="outline" data-testid={`badge-report-frequency-${report.id}`}>
                                  {report.scheduleFrequency}
                                </Badge>
                                <Badge variant="outline" data-testid={`badge-report-format-${report.id}`}>
                                  {report.outputFormats.join(', ')}
                                </Badge>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className="text-right text-sm text-gray-500">
                              <div>Success: {Math.round((report.successCount / Math.max(report.executionCount, 1)) * 100)}%</div>
                              <div>Next: {report.nextScheduledAt ? new Date(report.nextScheduledAt).toLocaleString() : 'Not scheduled'}</div>
                            </div>
                            <Button variant="ghost" size="sm" data-testid={`button-edit-report-${report.id}`}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="sm" data-testid={`button-run-report-${report.id}`}>
                              <Play className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* KPIs Tab */}
            <TabsContent value="kpis" className="space-y-6 m-0">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold" data-testid="heading-kpis">KPI Monitoring Configuration</h2>
                  <p className="text-sm text-gray-500">Configure key performance indicators, thresholds, and alerting</p>
                </div>
                <Dialog open={isKPIDialogOpen} onOpenChange={setIsKPIDialogOpen}>
                  <DialogTrigger asChild>
                    <Button data-testid="button-create-kpi">
                      <Plus className="w-4 h-4 mr-2" />
                      Create KPI
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Create New KPI</DialogTitle>
                      <DialogDescription>
                        Configure a new key performance indicator with monitoring and alerting
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="kpi-name">KPI Name</Label>
                          <Input 
                            id="kpi-name" 
                            placeholder="Sales Conversion Rate"
                            data-testid="input-kpi-name"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="kpi-category">Category</Label>
                          <Select data-testid="select-kpi-category">
                            <SelectTrigger>
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="financial">Financial</SelectItem>
                              <SelectItem value="operational">Operational</SelectItem>
                              <SelectItem value="customer">Customer</SelectItem>
                              <SelectItem value="market">Market</SelectItem>
                              <SelectItem value="quality">Quality</SelectItem>
                              <SelectItem value="performance">Performance</SelectItem>
                              <SelectItem value="growth">Growth</SelectItem>
                              <SelectItem value="efficiency">Efficiency</SelectItem>
                              <SelectItem value="compliance">Compliance</SelectItem>
                              <SelectItem value="risk">Risk</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="kpi-description">Description</Label>
                        <Textarea 
                          id="kpi-description" 
                          placeholder="Measures the percentage of leads that convert to customers"
                          data-testid="textarea-kpi-description"
                        />
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="target-value">Target Value</Label>
                          <Input 
                            id="target-value" 
                            type="number" 
                            placeholder="85"
                            data-testid="input-target-value"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="warning-threshold">Warning</Label>
                          <Input 
                            id="warning-threshold" 
                            type="number" 
                            placeholder="70"
                            data-testid="input-warning-threshold"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="critical-threshold">Critical</Label>
                          <Input 
                            id="critical-threshold" 
                            type="number" 
                            placeholder="50"
                            data-testid="input-critical-threshold"
                          />
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox id="enable-alerting" data-testid="checkbox-enable-alerting" />
                        <Label htmlFor="enable-alerting">Enable alerting for this KPI</Label>
                      </div>
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button variant="outline" onClick={() => setIsKPIDialogOpen(false)}>Cancel</Button>
                      <Button 
                        onClick={() => createKPIMutation.mutate({
                          kpiName: 'Sample KPI',
                          kpiCode: 'sample-kpi',
                          kpiCategory: 'operational',
                          description: 'Sample KPI description',
                          businessContext: 'Sample business context',
                          calculationMethod: 'percentage',
                          aggregationPeriod: 'daily',
                          calculationFrequency: 'daily',
                          primaryDataSource: 'sales_data',
                          targetValue: 85,
                          targetType: 'percentage',
                          alertingEnabled: true,
                          alertChannels: ['email'],
                          alertRecipients: ['admin@company.com'],
                          defaultVisualization: 'gauge'
                        })}
                        data-testid="button-save-kpi"
                      >
                        Create KPI
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
              
              {/* KPI Configuration List */}
              <Card data-testid="card-kpis-list">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>KPI Configurations</CardTitle>
                    <div className="flex items-center space-x-2">
                      <Input 
                        placeholder="Search KPIs..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-64"
                        data-testid="input-search-kpis"
                      />
                      <Select value={kpiFilter} onValueChange={setKPIFilter}>
                        <SelectTrigger className="w-40" data-testid="select-kpi-filter">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All KPIs</SelectItem>
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="alerting">With Alerts</SelectItem>
                          <SelectItem value="critical">Critical</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {isLoadingKPIs ? (
                    <div className="space-y-4">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="flex items-center space-x-4">
                          <div className="w-12 h-12 bg-gray-200 rounded animate-pulse" />
                          <div className="flex-1 space-y-2">
                            <div className="h-4 bg-gray-200 rounded animate-pulse" />
                            <div className="h-3 bg-gray-200 rounded animate-pulse w-3/4" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {kpiConfigurations?.data?.map((kpi: KPIConfiguration) => (
                        <div 
                          key={kpi.id} 
                          className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800"
                          data-testid={`kpi-item-${kpi.id}`}
                        >
                          <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center">
                              <Target className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                            </div>
                            <div>
                              <div className="font-medium" data-testid={`text-kpi-name-${kpi.id}`}>
                                {kpi.kpiName}
                              </div>
                              <div className="text-sm text-gray-500">
                                {kpi.description}
                              </div>
                              <div className="flex items-center space-x-2 mt-1">
                                <Badge 
                                  variant={kpi.isActive ? 'default' : 'secondary'}
                                  data-testid={`badge-kpi-status-${kpi.id}`}
                                >
                                  {kpi.isActive ? 'Active' : 'Inactive'}
                                </Badge>
                                <Badge variant="outline" data-testid={`badge-kpi-category-${kpi.id}`}>
                                  {kpi.kpiCategory}
                                </Badge>
                                {kpi.alertingEnabled && (
                                  <Badge variant="outline" data-testid={`badge-kpi-alerts-${kpi.id}`}>
                                    <Bell className="w-3 h-3 mr-1" />
                                    Alerting
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-4">
                            <div className="text-right">
                              <div className="text-lg font-semibold" data-testid={`text-kpi-value-${kpi.id}`}>
                                {kpi.currentValue || '--'}
                                {kpi.unitOfMeasure && <span className="text-sm text-gray-500 ml-1">{kpi.unitOfMeasure}</span>}
                              </div>
                              <div className="text-xs text-gray-500">
                                Target: {kpi.targetValue}
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Button variant="ghost" size="sm" data-testid={`button-edit-kpi-${kpi.id}`}>
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button variant="ghost" size="sm" data-testid={`button-view-kpi-${kpi.id}`}>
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
            </TabsContent>
            
            {/* Visualizations Tab */}
            <TabsContent value="visualizations" className="space-y-6 m-0">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold" data-testid="heading-visualizations">Data Visualization Governance</h2>
                  <p className="text-sm text-gray-500">Manage chart standards, configurations, and visualization policies</p>
                </div>
                <Dialog open={isVisualizationDialogOpen} onOpenChange={setIsVisualizationDialogOpen}>
                  <DialogTrigger asChild>
                    <Button data-testid="button-create-visualization">
                      <Plus className="w-4 h-4 mr-2" />
                      Create Standard
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Create Visualization Standard</DialogTitle>
                      <DialogDescription>
                        Define a new visualization standard with configuration and style guidelines
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="viz-name">Visualization Name</Label>
                          <Input 
                            id="viz-name" 
                            placeholder="Standard Line Chart"
                            data-testid="input-visualization-name"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="viz-type">Visualization Type</Label>
                          <Select data-testid="select-visualization-type">
                            <SelectTrigger>
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="line_chart">Line Chart</SelectItem>
                              <SelectItem value="bar_chart">Bar Chart</SelectItem>
                              <SelectItem value="pie_chart">Pie Chart</SelectItem>
                              <SelectItem value="scatter_plot">Scatter Plot</SelectItem>
                              <SelectItem value="heatmap">Heatmap</SelectItem>
                              <SelectItem value="gauge">Gauge</SelectItem>
                              <SelectItem value="table">Table</SelectItem>
                              <SelectItem value="metric_card">Metric Card</SelectItem>
                              <SelectItem value="trend_indicator">Trend Indicator</SelectItem>
                              <SelectItem value="geographic_map">Geographic Map</SelectItem>
                              <SelectItem value="funnel_chart">Funnel Chart</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="viz-description">Description</Label>
                        <Textarea 
                          id="viz-description" 
                          placeholder="Standard line chart for time series data with corporate branding"
                          data-testid="textarea-visualization-description"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="color-palette">Color Palette</Label>
                          <Input 
                            id="color-palette" 
                            placeholder="#1f77b4, #ff7f0e, #2ca02c"
                            data-testid="input-color-palette"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="font-family">Font Family</Label>
                          <Select data-testid="select-font-family">
                            <SelectTrigger>
                              <SelectValue placeholder="Select font" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Arial, sans-serif">Arial</SelectItem>
                              <SelectItem value="Helvetica, sans-serif">Helvetica</SelectItem>
                              <SelectItem value="Georgia, serif">Georgia</SelectItem>
                              <SelectItem value="Times, serif">Times</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                          <Checkbox id="accessibility-compliant" data-testid="checkbox-accessibility-compliant" />
                          <Label htmlFor="accessibility-compliant">Accessibility Compliant</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox id="color-blind-friendly" data-testid="checkbox-color-blind-friendly" />
                          <Label htmlFor="color-blind-friendly">Color Blind Friendly</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox id="global-standard" data-testid="checkbox-global-standard" />
                          <Label htmlFor="global-standard">Global Standard</Label>
                        </div>
                      </div>
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button variant="outline" onClick={() => setIsVisualizationDialogOpen(false)}>Cancel</Button>
                      <Button 
                        onClick={() => createVisualizationMutation.mutate({
                          visualizationName: 'Sample Visualization',
                          visualizationType: 'line_chart',
                          visualizationCode: 'sample-line-chart',
                          description: 'Sample visualization description',
                          isGlobalStandard: false,
                          defaultConfiguration: {},
                          styleGuidelines: {},
                          dataRequirements: {},
                          validationRules: [],
                          colorPalette: ['#1f77b4', '#ff7f0e', '#2ca02c'],
                          fontFamily: 'Arial, sans-serif',
                          brandingElements: {},
                          responsiveSettings: {},
                          maxDataPoints: 1000,
                          recommendedRefreshRate: 300,
                          performanceThresholds: {},
                          accessibilityCompliant: true,
                          colorBlindFriendly: true,
                          screenReaderSupport: true,
                          allowedUserRoles: [],
                          restrictedDataSources: [],
                          approvalRequired: false,
                          version: '1.0.0'
                        })}
                        data-testid="button-save-visualization"
                      >
                        Create Standard
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
              
              {/* Visualization Standards List */}
              <Card data-testid="card-visualizations-list">
                <CardHeader>
                  <CardTitle>Visualization Standards</CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoadingVisualizations ? (
                    <div className="space-y-4">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="flex items-center space-x-4">
                          <div className="w-12 h-12 bg-gray-200 rounded animate-pulse" />
                          <div className="flex-1 space-y-2">
                            <div className="h-4 bg-gray-200 rounded animate-pulse" />
                            <div className="h-3 bg-gray-200 rounded animate-pulse w-3/4" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {visualizations?.data?.map((viz: VisualizationGovernance) => (
                        <div 
                          key={viz.id} 
                          className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800"
                          data-testid={`visualization-item-${viz.id}`}
                        >
                          <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900 rounded-lg flex items-center justify-center">
                              <PieChart className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                            </div>
                            <div>
                              <div className="font-medium" data-testid={`text-visualization-name-${viz.id}`}>
                                {viz.visualizationName}
                              </div>
                              <div className="text-sm text-gray-500">
                                {viz.description}
                              </div>
                              <div className="flex items-center space-x-2 mt-1">
                                <Badge 
                                  variant={viz.isApproved ? 'default' : 'secondary'}
                                  data-testid={`badge-visualization-status-${viz.id}`}
                                >
                                  {viz.isApproved ? 'Approved' : 'Draft'}
                                </Badge>
                                <Badge variant="outline" data-testid={`badge-visualization-type-${viz.id}`}>
                                  {viz.visualizationType}
                                </Badge>
                                {viz.isGlobalStandard && (
                                  <Badge variant="outline" data-testid={`badge-visualization-global-${viz.id}`}>
                                    Global
                                  </Badge>
                                )}
                                {viz.accessibilityCompliant && (
                                  <Badge variant="outline" data-testid={`badge-visualization-accessible-${viz.id}`}>
                                    <Shield className="w-3 h-3 mr-1" />
                                    Accessible
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className="text-right text-sm text-gray-500">
                              <div>Usage: {viz.usageCount}</div>
                              <div>Version: {viz.version}</div>
                            </div>
                            <Button variant="ghost" size="sm" data-testid={`button-edit-visualization-${viz.id}`}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="sm" data-testid={`button-preview-visualization-${viz.id}`}>
                              <Eye className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Performance Tab */}
            <TabsContent value="performance" className="space-y-6 m-0">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold" data-testid="heading-performance">Performance Monitoring</h2>
                  <p className="text-sm text-gray-500">Monitor system performance, alerts, and analytics infrastructure health</p>
                </div>
                <div className="flex items-center space-x-2">
                  <Button 
                    variant="outline" 
                    onClick={() => queryClient.invalidateQueries({ queryKey: ['/api/admin/analytics/performance/dashboard'] })}
                    data-testid="button-refresh-metrics"
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Refresh Metrics
                  </Button>
                  <Button variant="outline" data-testid="button-export-metrics">
                    <Download className="w-4 h-4 mr-2" />
                    Export
                  </Button>
                </div>
              </div>
              
              {/* Detailed Performance Metrics */}
              <div className="grid gap-6 md:grid-cols-2">
                <Card data-testid="card-system-performance">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Monitor className="w-5 h-5" />
                      <span>System Performance</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {isLoadingPerformance ? (
                      <div className="space-y-4">
                        {[1, 2, 3, 4].map((i) => (
                          <div key={i} className="flex justify-between items-center">
                            <div className="h-4 bg-gray-200 rounded animate-pulse w-1/3" />
                            <div className="h-4 bg-gray-200 rounded animate-pulse w-1/4" />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">CPU Usage</span>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm">{performanceMetrics?.systemMetrics?.cpuUsage || 0}%</span>
                            <Progress value={performanceMetrics?.systemMetrics?.cpuUsage || 0} className="w-20 h-2" />
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">Memory Usage</span>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm">{performanceMetrics?.systemMetrics?.memoryUsage || 0}%</span>
                            <Progress value={performanceMetrics?.systemMetrics?.memoryUsage || 0} className="w-20 h-2" />
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">Disk Usage</span>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm">{performanceMetrics?.systemMetrics?.diskUsage || 0}%</span>
                            <Progress value={performanceMetrics?.systemMetrics?.diskUsage || 0} className="w-20 h-2" />
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">Network Latency</span>
                          <span className="text-sm">{performanceMetrics?.systemMetrics?.networkLatency || 0}ms</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">Active Connections</span>
                          <span className="text-sm">{performanceMetrics?.systemMetrics?.activeConnections || 0}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">Error Rate</span>
                          <span className="text-sm">{performanceMetrics?.systemMetrics?.errorRate || 0}%</span>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
                
                <Card data-testid="card-api-performance">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Zap className="w-5 h-5" />
                      <span>API Performance</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {isLoadingPerformance ? (
                      <div className="space-y-4">
                        {[1, 2, 3, 4].map((i) => (
                          <div key={i} className="flex justify-between items-center">
                            <div className="h-4 bg-gray-200 rounded animate-pulse w-1/3" />
                            <div className="h-4 bg-gray-200 rounded animate-pulse w-1/4" />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">Total Requests</span>
                          <span className="text-sm">{performanceMetrics?.apiMetrics?.totalRequests?.toLocaleString() || 0}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">Success Rate</span>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm">{performanceMetrics?.apiMetrics?.successRate || 0}%</span>
                            <Progress value={performanceMetrics?.apiMetrics?.successRate || 0} className="w-20 h-2" />
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">Avg Response Time</span>
                          <span className="text-sm">{performanceMetrics?.apiMetrics?.averageResponseTime || 0}ms</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">Error Count</span>
                          <span className="text-sm">{performanceMetrics?.apiMetrics?.errorCount?.toLocaleString() || 0}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">Rate Limit Hits</span>
                          <span className="text-sm">{performanceMetrics?.apiMetrics?.rateLimitHits?.toLocaleString() || 0}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">Cache Hit Rate</span>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm">{performanceMetrics?.apiMetrics?.cacheHitRate || 0}%</span>
                            <Progress value={performanceMetrics?.apiMetrics?.cacheHitRate || 0} className="w-20 h-2" />
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
              
              {/* Performance Alerts */}
              <Card data-testid="card-performance-alerts">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <AlertTriangle className="w-5 h-5" />
                    <span>Performance Alerts</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoadingAlerts ? (
                    <div className="space-y-4">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="flex items-center space-x-4">
                          <div className="w-4 h-4 bg-gray-200 rounded animate-pulse" />
                          <div className="flex-1 space-y-2">
                            <div className="h-4 bg-gray-200 rounded animate-pulse" />
                            <div className="h-3 bg-gray-200 rounded animate-pulse w-3/4" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : performanceAlerts?.data?.length ? (
                    <div className="space-y-4">
                      {performanceAlerts.data.map((alert: any, index: number) => (
                        <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center space-x-3">
                            <div className={cn(
                              "w-3 h-3 rounded-full",
                              alert.severity === 'critical' ? 'bg-red-500' :
                              alert.severity === 'warning' ? 'bg-yellow-500' :
                              alert.severity === 'info' ? 'bg-blue-500' : 'bg-gray-500'
                            )} />
                            <div>
                              <div className="font-medium text-sm">{alert.title}</div>
                              <div className="text-xs text-gray-500">{alert.description}</div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge 
                              variant={alert.severity === 'critical' ? 'destructive' : 'secondary'}
                              data-testid={`badge-alert-severity-${index}`}
                            >
                              {alert.severity}
                            </Badge>
                            <span className="text-xs text-gray-500">{alert.time}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <CheckCircle className="w-12 h-12 mx-auto mb-4 text-green-500" />
                      <div className="text-lg font-medium">All Systems Healthy</div>
                      <div className="text-sm">No performance alerts at this time</div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Settings Tab */}
            <TabsContent value="settings" className="space-y-6 m-0">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold" data-testid="heading-settings">Analytics Administration Settings</h2>
                  <p className="text-sm text-gray-500">Configure global analytics settings and administrative preferences</p>
                </div>
                <Dialog open={isSettingsDialogOpen} onOpenChange={setIsSettingsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button data-testid="button-add-setting">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Setting
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Add Configuration Setting</DialogTitle>
                      <DialogDescription>
                        Add a new analytics administration configuration setting
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="config-key">Configuration Key</Label>
                          <Input 
                            id="config-key" 
                            placeholder="dashboard.default.theme"
                            data-testid="input-config-key"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="config-type">Configuration Type</Label>
                          <Select data-testid="select-config-type">
                            <SelectTrigger>
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="dashboard_layout">Dashboard Layout</SelectItem>
                              <SelectItem value="kpi_definition">KPI Definition</SelectItem>
                              <SelectItem value="visualization_standard">Visualization Standard</SelectItem>
                              <SelectItem value="data_source_mapping">Data Source Mapping</SelectItem>
                              <SelectItem value="refresh_schedule">Refresh Schedule</SelectItem>
                              <SelectItem value="user_access_control">User Access Control</SelectItem>
                              <SelectItem value="export_format">Export Format</SelectItem>
                              <SelectItem value="alert_threshold">Alert Threshold</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="config-value">Configuration Value</Label>
                        <Textarea 
                          id="config-value" 
                          placeholder='{"theme": "dark", "autoRefresh": true}'
                          data-testid="textarea-config-value"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="config-description">Description</Label>
                        <Textarea 
                          id="config-description" 
                          placeholder="Default theme configuration for all dashboards"
                          data-testid="textarea-config-description"
                        />
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                          <Checkbox id="cache-enabled" data-testid="checkbox-cache-enabled" />
                          <Label htmlFor="cache-enabled">Enable Caching</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox id="audit-enabled" data-testid="checkbox-audit-enabled" />
                          <Label htmlFor="audit-enabled">Enable Auditing</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox id="requires-approval" data-testid="checkbox-requires-approval" />
                          <Label htmlFor="requires-approval">Requires Approval</Label>
                        </div>
                      </div>
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button variant="outline" onClick={() => setIsSettingsDialogOpen(false)}>Cancel</Button>
                      <Button data-testid="button-save-setting">
                        Add Setting
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
              
              {/* Settings Configuration List */}
              <Card data-testid="card-settings-list">
                <CardHeader>
                  <CardTitle>Configuration Settings</CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoadingSettings ? (
                    <div className="space-y-4">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <div key={i} className="flex items-center space-x-4">
                          <div className="w-8 h-8 bg-gray-200 rounded animate-pulse" />
                          <div className="flex-1 space-y-2">
                            <div className="h-4 bg-gray-200 rounded animate-pulse" />
                            <div className="h-3 bg-gray-200 rounded animate-pulse w-3/4" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {adminSettings?.data?.map((setting: AnalyticsAdminSettings) => (
                        <div 
                          key={setting.id} 
                          className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800"
                          data-testid={`setting-item-${setting.id}`}
                        >
                          <div className="flex items-center space-x-4">
                            <div className="w-8 h-8 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
                              <Settings className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                            </div>
                            <div>
                              <div className="font-medium" data-testid={`text-setting-key-${setting.id}`}>
                                {setting.configKey}
                              </div>
                              <div className="text-sm text-gray-500">
                                {setting.description}
                              </div>
                              <div className="flex items-center space-x-2 mt-1">
                                <Badge variant="outline" data-testid={`badge-setting-type-${setting.id}`}>
                                  {setting.configType}
                                </Badge>
                                {setting.cacheEnabled && (
                                  <Badge variant="outline" data-testid={`badge-setting-cached-${setting.id}`}>
                                    Cached
                                  </Badge>
                                )}
                                {setting.auditEnabled && (
                                  <Badge variant="outline" data-testid={`badge-setting-audited-${setting.id}`}>
                                    Audited
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className="text-right text-sm text-gray-500">
                              <div>Priority: {setting.priority}</div>
                              <div>Updated: {new Date(setting.updatedAt).toLocaleDateString()}</div>
                            </div>
                            <Button variant="ghost" size="sm" data-testid={`button-edit-setting-${setting.id}`}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="sm" data-testid={`button-view-setting-${setting.id}`}>
                              <Eye className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
          </div>
        </Tabs>
      </div>
    </div>
  );
}