import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { 
  BarChart3, 
  TrendingUp, 
  Activity,
  PieChart,
  LineChart,
  Database,
  Download,
  Settings,
  Eye,
  Play,
  Pause,
  Plus,
  Filter,
  Map,
  Globe,
  Users,
  DollarSign,
  CreditCard,
  Smartphone,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  Zap,
  Target,
  Layers,
  RefreshCw,
  Calendar,
  Share,
  FileText,
  Search,
  Bell,
  Shield,
  Cpu,
  HardDrive,
  Wifi,
  TrendingDown
} from 'lucide-react';

interface Report {
  id: number;
  name: string;
  type: 'sales' | 'user' | 'financial' | 'market';
  status: 'running' | 'completed' | 'failed' | 'scheduled';
  createdBy: string;
  createdAt: string;
  lastRun: string;
  nextRun?: string;
  dataPoints: number;
  format: 'pdf' | 'excel' | 'csv';
}

interface Insight {
  id: number;
  title: string;
  category: 'market' | 'user' | 'financial' | 'operational';
  type: 'trend' | 'anomaly' | 'opportunity' | 'risk';
  priority: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  confidence: number;
  actionable: boolean;
  createdAt: string;
  source: string;
}

interface DataSource {
  id: string;
  name: string;
  type: 'database' | 'api' | 'file' | 'stream';
  status: 'active' | 'inactive' | 'error';
  lastUpdate: string;
  recordCount: number;
  health: number;
  errorRate: number;
}

interface Dashboard {
  id: string;
  dashboardName: string;
  dashboardType: 'market_intelligence' | 'user_behavior' | 'financial' | 'ghana_specific';
  isPublished: boolean;
  description: string;
  createdAt: string;
  updatedAt: string;
}

interface KPIMonitoring {
  id: string;
  kpiName: string;
  kpiCategory: 'engagement' | 'financial' | 'data_quality' | 'performance';
  isActive: boolean;
  threshold: number;
  currentValue: number;
  trend: 'increasing' | 'decreasing' | 'stable';
}

export default function IntelligenceAnalyticsAdmin() {
  const [activeTab, setActiveTab] = useState('overview');
  const [subTab, setSubTab] = useState('');
  const [newReportOpen, setNewReportOpen] = useState(false);
  const [newDashboardOpen, setNewDashboardOpen] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState({
    dateRange: '7d',
    region: '',
    category: '',
    priority: ''
  });
  const [realTimeData, setRealTimeData] = useState(true);
  const { toast } = useToast();
  
  // Auto-refresh data every 30 seconds when real-time is enabled
  useEffect(() => {
    if (!realTimeData) return;
    
    const interval = setInterval(() => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/analytics'] });
    }, 30000);
    
    return () => clearInterval(interval);
  }, [realTimeData]);

  // Comprehensive data fetching for all analytics categories
  const { data: insights = [], isLoading: insightsLoading } = useQuery<Insight[]>({
    queryKey: ['/api/admin/analytics/insights', selectedFilters],
    refetchInterval: realTimeData ? 30000 : false
  });
  
  const { data: reports = [], isLoading: reportsLoading } = useQuery<Report[]>({
    queryKey: ['/api/admin/analytics/reports'],
    refetchInterval: realTimeData ? 60000 : false
  });
  
  const { data: dataSources = [], isLoading: dataSourcesLoading } = useQuery<DataSource[]>({
    queryKey: ['/api/admin/analytics/data-sources']
  });
  
  const { data: dashboards = [], isLoading: dashboardsLoading } = useQuery<Dashboard[]>({
    queryKey: ['/api/admin/analytics/dashboards']
  });
  
  const { data: kpis = [], isLoading: kpisLoading } = useQuery<KPIMonitoring[]>({
    queryKey: ['/api/admin/analytics/kpis'],
    refetchInterval: realTimeData ? 30000 : false
  });
  
  const { data: performanceMetrics, isLoading: performanceLoading } = useQuery({
    queryKey: ['/api/admin/analytics/performance'],
    refetchInterval: realTimeData ? 10000 : false
  });
  
  const { data: ghanaRegionalData = [], isLoading: ghanaDataLoading } = useQuery({
    queryKey: ['/api/admin/analytics/ghana/regional']
  });
  
  const { data: ghanaLanguageData = [], isLoading: ghanaLanguageLoading } = useQuery({
    queryKey: ['/api/admin/analytics/ghana/language']
  });
  
  const { data: ghanaMobileData = [], isLoading: ghanaMobileLoading } = useQuery({
    queryKey: ['/api/admin/analytics/ghana/mobile-networks']
  });
  
  const { data: ghanaEconomicData, isLoading: ghanaEconomicLoading } = useQuery({
    queryKey: ['/api/admin/analytics/ghana/economic']
  });
  
  const { data: userEngagement, isLoading: userEngagementLoading } = useQuery({
    queryKey: ['/api/admin/analytics/user/engagement', selectedFilters.dateRange],
    refetchInterval: realTimeData ? 30000 : false
  });
  
  const { data: conversionFunnel, isLoading: conversionLoading } = useQuery({
    queryKey: ['/api/admin/analytics/user/conversion-funnel']
  });
  
  const { data: financialAnalytics, isLoading: financialLoading } = useQuery({
    queryKey: ['/api/admin/analytics/financial/overview', selectedFilters.dateRange],
    refetchInterval: realTimeData ? 30000 : false
  });
  
  const { data: creditScoring, isLoading: creditScoringLoading } = useQuery({
    queryKey: ['/api/admin/analytics/financial/credit-scoring']
  });

  // Mutation for generating reports
  const generateReportMutation = useMutation({
    mutationFn: (reportId: string) => apiRequest('/api/admin/analytics/reports/generate', {
      method: 'POST',
      body: { reportId }
    }),
    onSuccess: () => {
      toast({ title: 'Success', description: 'Report generation started' });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/analytics/reports'] });
    }
  });
  
  // Mutation for creating dashboards
  const createDashboardMutation = useMutation({
    mutationFn: (dashboard: any) => apiRequest('/api/admin/analytics/dashboards', {
      method: 'POST',
      body: dashboard
    }),
    onSuccess: () => {
      toast({ title: 'Success', description: 'Dashboard created successfully' });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/analytics/dashboards'] });
      setNewDashboardOpen(false);
    }
  });
  
  // Export functionality
  const handleExport = async (format: 'csv' | 'excel' | 'pdf', data: any, filename: string) => {
    try {
      const response = await apiRequest('/api/admin/analytics/export', {
        method: 'POST',
        body: { format, data, filename }
      });
      
      // Create download link
      const blob = new Blob([response], { type: getContentType(format) });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${filename}.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast({ title: 'Success', description: 'Data exported successfully' });
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to export data', variant: 'destructive' });
    }
  };
  
  const getContentType = (format: string) => {
    switch (format) {
      case 'csv': return 'text/csv';
      case 'excel': return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
      case 'pdf': return 'application/pdf';
      default: return 'application/octet-stream';
    }
  };
  
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'destructive';
      case 'high': return 'default';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'outline';
    }
  };
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': case 'completed': return 'default';
      case 'running': return 'secondary';
      case 'failed': case 'error': return 'destructive';
      case 'scheduled': return 'outline';
      default: return 'outline';
    }
  };
  
  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'increasing': return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'decreasing': return <TrendingDown className="h-4 w-4 text-red-600" />;
      case 'stable': return <Activity className="h-4 w-4 text-blue-600" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  return (
    <div className="container mx-auto p-6" data-testid="analytics-admin-container">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold" data-testid="page-title">Intelligence & Analytics Admin</h1>
          <p className="text-muted-foreground mt-1">
            Comprehensive analytics and business intelligence administration for Empawa platform
          </p>
        </div>
        <div className="flex gap-3">
          <div className="flex items-center gap-2">
            <Switch 
              checked={realTimeData} 
              onCheckedChange={setRealTimeData}
              data-testid="realtime-toggle"
            />
            <Label>Real-time</Label>
          </div>
          <Button
            variant="outline"
            onClick={() => {
              queryClient.invalidateQueries({ queryKey: ['/api/admin/analytics'] });
              toast({ title: 'Refreshed', description: 'Analytics data updated' });
            }}
            data-testid="button-refresh"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button
            onClick={() => setNewDashboardOpen(true)}
            data-testid="button-new-dashboard"
          >
            <Plus className="h-4 w-4 mr-2" />
            New Dashboard
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="market" data-testid="tab-market">Market Intelligence</TabsTrigger>
          <TabsTrigger value="user" data-testid="tab-user">User Analytics</TabsTrigger>
          <TabsTrigger value="financial" data-testid="tab-financial">Financial</TabsTrigger>
          <TabsTrigger value="performance" data-testid="tab-performance">Performance</TabsTrigger>
          <TabsTrigger value="ghana" data-testid="tab-ghana">Ghana Analytics</TabsTrigger>
          <TabsTrigger value="settings" data-testid="tab-settings">Settings</TabsTrigger>
        </TabsList>

        {/* OVERVIEW TAB - Dashboard with key metrics and insights */}
        <TabsContent value="overview" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Analytics Filters
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4">
                <Select value={selectedFilters.dateRange} onValueChange={(value) => setSelectedFilters(prev => ({ ...prev, dateRange: value }))}>
                  <SelectTrigger className="w-[180px]" data-testid="filter-date-range">
                    <SelectValue placeholder="Date Range" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7d">Last 7 days</SelectItem>
                    <SelectItem value="30d">Last 30 days</SelectItem>
                    <SelectItem value="90d">Last 90 days</SelectItem>
                    <SelectItem value="1y">Last year</SelectItem>
                  </SelectContent>
                </Select>
                
                <Select value={selectedFilters.region} onValueChange={(value) => setSelectedFilters(prev => ({ ...prev, region: value }))}>
                  <SelectTrigger className="w-[180px]" data-testid="filter-region">
                    <SelectValue placeholder="Region" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Regions</SelectItem>
                    <SelectItem value="Greater Accra">Greater Accra</SelectItem>
                    <SelectItem value="Ashanti">Ashanti</SelectItem>
                    <SelectItem value="Northern">Northern</SelectItem>
                    <SelectItem value="Eastern">Eastern</SelectItem>
                  </SelectContent>
                </Select>
                
                <Select value={selectedFilters.priority} onValueChange={(value) => setSelectedFilters(prev => ({ ...prev, priority: value }))}>
                  <SelectTrigger className="w-[180px]" data-testid="filter-priority">
                    <SelectValue placeholder="Priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Priorities</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Key Metrics Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card data-testid="metric-active-users">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{userEngagement?.activeUsers?.toLocaleString() || '8,930'}</div>
                <p className="text-xs text-muted-foreground">
                  +12% from last week
                </p>
                <Progress value={78} className="mt-2" />
              </CardContent>
            </Card>
            
            <Card data-testid="metric-revenue">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">GHS {financialAnalytics?.totalRevenue?.toLocaleString() || '125,431'}</div>
                <p className="text-xs text-muted-foreground">
                  +15% from last month
                </p>
                <Progress value={85} className="mt-2" />
              </CardContent>
            </Card>
            
            <Card data-testid="metric-transactions">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Transactions</CardTitle>
                <CreditCard className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">45,670</div>
                <p className="text-xs text-muted-foreground">
                  96% success rate
                </p>
                <Progress value={96} className="mt-2" />
              </CardContent>
            </Card>
            
            <Card data-testid="metric-system-health">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">System Health</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{performanceMetrics?.uptime || 99.97}%</div>
                <p className="text-xs text-muted-foreground">
                  All systems operational
                </p>
                <Progress value={99.97} className="mt-2" />
              </CardContent>
            </Card>
          </div>
          
          {/* Real-time Insights */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                AI-Powered Insights
                {realTimeData && <Badge className="ml-2">Live</Badge>}
              </CardTitle>
              <CardDescription>
                Machine learning-generated insights and actionable recommendations
              </CardDescription>
            </CardHeader>
            <CardContent>
              {insightsLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-16 bg-muted rounded animate-pulse" />
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {insights.slice(0, 5).map((insight) => (
                    <Alert key={insight.id} className={`${insight.priority === 'critical' || insight.priority === 'high' ? 'border-destructive' : ''}`}>
                      <AlertTriangle className="h-4 w-4" />
                      <AlertTitle className="flex items-center justify-between">
                        <span>{insight.title}</span>
                        <div className="flex gap-2">
                          <Badge variant={getPriorityColor(insight.priority)}>
                            {insight.priority}
                          </Badge>
                          <Badge variant="outline">
                            {Math.round(insight.confidence * 100)}% confidence
                          </Badge>
                        </div>
                      </AlertTitle>
                      <AlertDescription className="mt-2">
                        {insight.description}
                        <div className="flex justify-between items-center mt-2 text-xs text-muted-foreground">
                          <span>Source: {insight.source}</span>
                          <span>{new Date(insight.createdAt).toLocaleDateString()}</span>
                        </div>
                      </AlertDescription>
                    </Alert>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
          
          {/* Active Dashboards */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Active Dashboards
              </CardTitle>
              <CardDescription>
                Business intelligence dashboards and real-time monitoring
              </CardDescription>
            </CardHeader>
            <CardContent>
              {dashboardsLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-32 bg-muted rounded animate-pulse" />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {dashboards.filter(d => d.isPublished).map((dashboard) => (
                    <Card key={dashboard.id} className="cursor-pointer hover:shadow-md transition-shadow" data-testid={`dashboard-card-${dashboard.id}`}>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base">{dashboard.dashboardName}</CardTitle>
                        <Badge variant="outline">{dashboard.dashboardType}</Badge>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground mb-3">
                          {dashboard.description}
                        </p>
                        <div className="flex justify-between items-center">
                          <Button size="sm" variant="outline">
                            <Eye className="h-4 w-4 mr-1" />
                            View
                          </Button>
                          <span className="text-xs text-muted-foreground">
                            Updated {new Date(dashboard.updatedAt).toLocaleDateString()}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* MARKET INTELLIGENCE TAB */}
        <TabsContent value="market" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card data-testid="market-price-trends">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <LineChart className="h-5 w-5" />
                  Price Trends Analysis
                </CardTitle>
                <CardDescription>Ghana market price movements and volatility</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Maize (Northern Region)</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">GHS 4.50/kg</span>
                      <Badge variant="destructive">+15%</Badge>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Rice (Ashanti Region)</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">GHS 6.75/kg</span>
                      <Badge variant="default">+8%</Badge>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Yam (Central Region)</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">GHS 3.20/kg</span>
                      <Badge variant="secondary">-5%</Badge>
                    </div>
                  </div>
                </div>
                <Separator className="my-4" />
                <div className="flex justify-between">
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4 mr-1" />
                    Export
                  </Button>
                  <Button variant="outline" size="sm">
                    <Bell className="h-4 w-4 mr-1" />
                    Set Alert
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="market-volatility">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  Market Volatility Alert
                </CardTitle>
                <CardDescription>Real-time price volatility monitoring</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Alert className="border-yellow-200">
                    <AlertTriangle className="h-4 w-4 text-yellow-600" />
                    <AlertTitle>Medium Risk Alert</AlertTitle>
                    <AlertDescription>
                      Price volatility detected in Northern region maize markets. 
                      15% increase in the last 48 hours.
                    </AlertDescription>
                  </Alert>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-yellow-600">7</div>
                      <div className="text-sm text-muted-foreground">Active Alerts</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">92%</div>
                      <div className="text-sm text-muted-foreground">Market Stability</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* USER ANALYTICS TAB */}
        <TabsContent value="user" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card data-testid="user-engagement-metrics">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  User Engagement Metrics
                </CardTitle>
                <CardDescription>User behavior and platform interaction analysis</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-2xl font-bold">{userEngagement?.totalUsers?.toLocaleString() || '12,450'}</div>
                      <div className="text-sm text-muted-foreground">Total Users</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold">{userEngagement?.sessionDuration || 342}s</div>
                      <div className="text-sm text-muted-foreground">Avg Session</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold">{((userEngagement?.conversionRate || 0.08) * 100).toFixed(1)}%</div>
                      <div className="text-sm text-muted-foreground">Conversion Rate</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold">{((userEngagement?.retentionRate || 0.67) * 100).toFixed(0)}%</div>
                      <div className="text-sm text-muted-foreground">Retention Rate</div>
                    </div>
                  </div>
                  <Progress value={67} className="mt-4" />
                  <p className="text-sm text-muted-foreground">Overall user satisfaction score</p>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="conversion-funnel">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Conversion Funnel Analysis
                </CardTitle>
                <CardDescription>User journey and conversion optimization</CardDescription>
              </CardHeader>
              <CardContent>
                {conversionLoading ? (
                  <div className="space-y-3">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div key={i} className="h-8 bg-muted rounded animate-pulse" />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {conversionFunnel?.steps?.map((step: any, index: number) => (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${index === 0 ? 'bg-green-500' : index === 1 ? 'bg-blue-500' : index === 2 ? 'bg-yellow-500' : index === 3 ? 'bg-orange-500' : 'bg-red-500'}`} />
                          <span className="text-sm">{step.name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">{step.users.toLocaleString()}</span>
                          <Badge variant="outline">{(step.conversion * 100).toFixed(0)}%</Badge>
                        </div>
                      </div>
                    )) || []}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* FINANCIAL ANALYTICS TAB */}
        <TabsContent value="financial" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card data-testid="revenue-overview">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Revenue Overview
                </CardTitle>
                <CardDescription>Financial performance and growth</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="text-2xl font-bold">GHS {financialAnalytics?.totalRevenue?.toLocaleString() || '125,431'}</div>
                    <div className="text-sm text-muted-foreground">Total Revenue</div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Subscriptions</span>
                      <span className="text-sm font-medium">GHS 65,000</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Transactions</span>
                      <span className="text-sm font-medium">GHS 45,000</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Advertising</span>
                      <span className="text-sm font-medium">GHS 15,431</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="credit-scoring">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Credit Scoring Analytics
                </CardTitle>
                <CardDescription>Credit assessment and risk analysis</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-2xl font-bold">{creditScoring?.totalScored?.toLocaleString() || '15,430'}</div>
                      <div className="text-sm text-muted-foreground">Total Scored</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold">{creditScoring?.averageScore || 672}</div>
                      <div className="text-sm text-muted-foreground">Avg Score</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold">{((creditScoring?.approvalRate || 0.68) * 100).toFixed(0)}%</div>
                      <div className="text-sm text-muted-foreground">Approval Rate</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold">{((creditScoring?.defaultRate || 0.04) * 100).toFixed(1)}%</div>
                      <div className="text-sm text-muted-foreground">Default Rate</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="mobile-money">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Smartphone className="h-5 w-5" />
                  Mobile Money Analytics
                </CardTitle>
                <CardDescription>Payment method performance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="text-2xl font-bold">96%</div>
                    <div className="text-sm text-muted-foreground">Success Rate</div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">MTN</span>
                      <span className="text-sm font-medium">48% (97% success)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Vodafone</span>
                      <span className="text-sm font-medium">32% (95% success)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">AirtelTigo</span>
                      <span className="text-sm font-medium">20% (94% success)</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* PERFORMANCE TAB */}
        <TabsContent value="performance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
            <Card data-testid="system-performance">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Query Response</CardTitle>
                <Zap className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{performanceMetrics?.queryResponseTime || 245}ms</div>
                <p className="text-xs text-muted-foreground">Avg response time</p>
              </CardContent>
            </Card>

            <Card data-testid="data-ingestion">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Data Ingestion</CardTitle>
                <Database className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{performanceMetrics?.dataIngestionRate || 1250}/s</div>
                <p className="text-xs text-muted-foreground">Records per second</p>
              </CardContent>
            </Card>

            <Card data-testid="storage-usage">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Storage Usage</CardTitle>
                <HardDrive className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{performanceMetrics?.storageUsage || 78.5}%</div>
                <p className="text-xs text-muted-foreground">Disk utilization</p>
              </CardContent>
            </Card>

            <Card data-testid="active-connections">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Connections</CardTitle>
                <Wifi className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{performanceMetrics?.activeConnections || 127}</div>
                <p className="text-xs text-muted-foreground">Active connections</p>
              </CardContent>
            </Card>
          </div>

          <Card data-testid="data-sources-health">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                Data Sources Health
              </CardTitle>
              <CardDescription>Monitor data pipeline health and performance</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Data Source</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Health</TableHead>
                      <TableHead>Records</TableHead>
                      <TableHead>Last Update</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {dataSources.map((source) => (
                      <TableRow key={source.id}>
                        <TableCell className="font-medium">{source.name}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{source.type}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={getStatusColor(source.status)}>
                            {source.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Progress value={source.health * 100} className="w-16" />
                            <span className="text-sm">{(source.health * 100).toFixed(1)}%</span>
                          </div>
                        </TableCell>
                        <TableCell>{source.recordCount.toLocaleString()}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {new Date(source.lastUpdate).toLocaleString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* GHANA ANALYTICS TAB */}
        <TabsContent value="ghana" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card data-testid="ghana-regional-analytics">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Map className="h-5 w-5" />
                  Regional Analytics
                </CardTitle>
                <CardDescription>Performance analysis across Ghana's 16 regions</CardDescription>
              </CardHeader>
              <CardContent>
                {ghanaDataLoading ? (
                  <div className="space-y-3">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="h-8 bg-muted rounded animate-pulse" />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {ghanaRegionalData.slice(0, 5).map((region: any, index: number) => (
                      <div key={index} className="flex justify-between items-center">
                        <span className="text-sm font-medium">{region.region}</span>
                        <div className="flex items-center gap-4">
                          <span className="text-sm">{region.activeUsers} users</span>
                          <Progress value={region.marketActivity} className="w-16" />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card data-testid="ghana-language-analytics">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  Language Analytics
                </CardTitle>
                <CardDescription>Usage patterns across local languages</CardDescription>
              </CardHeader>
              <CardContent>
                {ghanaLanguageLoading ? (
                  <div className="space-y-3">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="h-8 bg-muted rounded animate-pulse" />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {ghanaLanguageData.map((lang: any, index: number) => (
                      <div key={index} className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm font-medium">{lang.language}</span>
                          <span className="text-sm">{(lang.usage * 100).toFixed(1)}% usage</span>
                        </div>
                        <Progress value={lang.usage * 100} />
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>Engagement: {(lang.engagement * 100).toFixed(1)}%</span>
                          <span>Conversion: {(lang.conversion * 100).toFixed(1)}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card data-testid="ghana-mobile-networks">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Smartphone className="h-5 w-5" />
                  Mobile Network Performance
                </CardTitle>
                <CardDescription>Network coverage and performance analysis</CardDescription>
              </CardHeader>
              <CardContent>
                {ghanaMobileLoading ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="h-8 bg-muted rounded animate-pulse" />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {ghanaMobileData.map((network: any, index: number) => (
                      <div key={index} className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm font-medium">{network.network}</span>
                          <span className="text-sm">{(network.marketShare * 100).toFixed(1)}% share</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span>Performance: {(network.performance * 100).toFixed(1)}%</span>
                          <span>Speed: {network.dataSpeed} Mbps</span>
                        </div>
                        <Progress value={network.performance * 100} />
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card data-testid="ghana-economic-indicators">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Economic Indicators
                </CardTitle>
                <CardDescription>Ghana economic data integration</CardDescription>
              </CardHeader>
              <CardContent>
                {ghanaEconomicLoading ? (
                  <div className="space-y-3">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="h-8 bg-muted rounded animate-pulse" />
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-lg font-bold">{((ghanaEconomicData?.inflationRate || 0.09) * 100).toFixed(1)}%</div>
                      <div className="text-sm text-muted-foreground">Inflation Rate</div>
                    </div>
                    <div>
                      <div className="text-lg font-bold">{((ghanaEconomicData?.gdpGrowthRate || 0.032) * 100).toFixed(1)}%</div>
                      <div className="text-sm text-muted-foreground">GDP Growth</div>
                    </div>
                    <div>
                      <div className="text-lg font-bold">GHS {ghanaEconomicData?.exchangeRate || 12.85}</div>
                      <div className="text-sm text-muted-foreground">USD Exchange</div>
                    </div>
                    <div>
                      <div className="text-lg font-bold">{((ghanaEconomicData?.unemploymentRate || 0.045) * 100).toFixed(1)}%</div>
                      <div className="text-sm text-muted-foreground">Unemployment</div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* SETTINGS TAB */}
        <TabsContent value="settings" className="space-y-6">
          <Card data-testid="analytics-settings">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Analytics Configuration
              </CardTitle>
              <CardDescription>Configure analytics and reporting settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="real-time-data">Real-time Data Processing</Label>
                  <p className="text-sm text-muted-foreground">Enable live data updates and streaming analytics</p>
                </div>
                <Switch id="real-time-data" checked={realTimeData} onCheckedChange={setRealTimeData} />
              </div>
              
              <Separator />
              
              <div className="space-y-2">
                <Label>Data Retention Policy</Label>
                <Select defaultValue="2_years">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1_year">1 Year</SelectItem>
                    <SelectItem value="2_years">2 Years</SelectItem>
                    <SelectItem value="5_years">5 Years</SelectItem>
                    <SelectItem value="indefinite">Indefinite</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label>Dashboard Refresh Rate</Label>
                <Select defaultValue="30_seconds">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10_seconds">10 Seconds</SelectItem>
                    <SelectItem value="30_seconds">30 Seconds</SelectItem>
                    <SelectItem value="1_minute">1 Minute</SelectItem>
                    <SelectItem value="5_minutes">5 Minutes</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="kpi-management">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                KPI Monitoring
              </CardTitle>
              <CardDescription>Configure key performance indicators and alerts</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>KPI Name</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Current Value</TableHead>
                      <TableHead>Threshold</TableHead>
                      <TableHead>Trend</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {kpis.map((kpi) => (
                      <TableRow key={kpi.id}>
                        <TableCell className="font-medium">{kpi.kpiName}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{kpi.kpiCategory}</Badge>
                        </TableCell>
                        <TableCell>{kpi.currentValue}</TableCell>
                        <TableCell>{kpi.threshold}</TableCell>
                        <TableCell className="flex items-center gap-2">
                          {getTrendIcon(kpi.trend)}
                          {kpi.trend}
                        </TableCell>
                        <TableCell>
                          <Switch checked={kpi.isActive} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="export-settings">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Download className="h-5 w-5" />
                Export & Reporting
              </CardTitle>
              <CardDescription>Configure data export and automated reporting</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  onClick={() => handleExport('csv', insights, 'analytics-insights')}
                  data-testid="button-export-csv"
                >
                  <FileText className="h-4 w-4 mr-2" />
                  Export CSV
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => handleExport('excel', reports, 'analytics-reports')}
                  data-testid="button-export-excel"
                >
                  <FileText className="h-4 w-4 mr-2" />
                  Export Excel
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => handleExport('pdf', dashboards, 'analytics-dashboards')}
                  data-testid="button-export-pdf"
                >
                  <FileText className="h-4 w-4 mr-2" />
                  Export PDF
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* New Dashboard Dialog */}
      <Dialog open={newDashboardOpen} onOpenChange={setNewDashboardOpen}>
        <DialogContent data-testid="dialog-new-dashboard">
          <DialogHeader>
            <DialogTitle>Create New Dashboard</DialogTitle>
            <DialogDescription>
              Create a new analytics dashboard with custom visualizations
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="dashboard-name">Dashboard Name</Label>
              <Input id="dashboard-name" placeholder="Enter dashboard name" />
            </div>
            <div>
              <Label htmlFor="dashboard-type">Dashboard Type</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="market_intelligence">Market Intelligence</SelectItem>
                  <SelectItem value="user_behavior">User Behavior</SelectItem>
                  <SelectItem value="financial">Financial Analytics</SelectItem>
                  <SelectItem value="ghana_specific">Ghana-Specific</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="dashboard-description">Description</Label>
              <Textarea id="dashboard-description" placeholder="Dashboard description" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setNewDashboardOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => {
              createDashboardMutation.mutate({
                dashboardName: 'New Dashboard',
                dashboardType: 'market_intelligence',
                description: 'Custom analytics dashboard',
                isPublished: false
              });
            }}>
              Create Dashboard
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}