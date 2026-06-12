import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { 
  Activity, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Database, 
  MapPin,
  BarChart3,
  Cpu,
  HardDrive,
  MemoryStick,
  RefreshCw,
  Smartphone,
  Users,
  MessageSquare
} from 'lucide-react';

interface IngestionMetrics {
  timestamp: string;
  totalIngested: number;
  empawaSales: number;
  fieldDataSubmissions: number;
  successRate: number;
  averageQualityScore: number;
  averageProcessingTime: number;
  errors: IngestionError[];
  productMappings: ProductMappingStats;
  regionalBreakdown: RegionalIngestionStats[];
}

interface IngestionError {
  timestamp: string;
  source: 'empawa_sale' | 'field_data' | 'bulk';
  errorType: 'validation' | 'processing' | 'storage' | 'mapping';
  message: string;
  data?: any;
}

interface ProductMappingStats {
  totalMappingAttempts: number;
  successfulMappings: number;
  averageConfidence: number;
  topMappedProducts: Array<{
    productSlug: string;
    standardName: string;
    count: number;
    averageConfidence: number;
  }>;
  unmappedProducts: Array<{
    productName: string;
    count: number;
  }>;
}

interface RegionalIngestionStats {
  region: string;
  totalObservations: number;
  averageQualityScore: number;
  topMarkets: Array<{
    marketName: string;
    observationCount: number;
  }>;
}

interface HealthStatus {
  status: 'healthy' | 'warning' | 'critical';
  uptime: number;
  lastIngestion: string;
  currentIngestionRate: number;
  systemLoad: {
    cpu: number;
    memory: number;
    storage: number;
  };
  alerts: HealthAlert[];
}

interface HealthAlert {
  severity: 'info' | 'warning' | 'critical';
  type: 'ingestion_rate' | 'quality_decline' | 'storage_limit' | 'api_errors';
  message: string;
  timestamp: string;
  resolved: boolean;
}

function DataIngestionDashboard() {
  const [selectedTimeRange, setSelectedTimeRange] = useState('24h');

  // SMS Collection queries
  const { data: smsStats } = useQuery({
    queryKey: ['/api/sms/stats'],
    refetchInterval: 30000,
  });

  const { data: smsReports } = useQuery({
    queryKey: ['/api/sms/reports'],
    refetchInterval: 30000,
  });

  const { data: smsCollectors } = useQuery({
    queryKey: ['/api/sms/collectors'],
    refetchInterval: 60000,
  });

  // WhatsApp Collection queries
  const { data: whatsappStats } = useQuery({
    queryKey: ['/api/whatsapp/stats'],
    refetchInterval: 30000,
  });

  // Voice Collection queries  
  const { data: voiceStats } = useQuery({
    queryKey: ['/api/voice/stats'],
    refetchInterval: 30000,
  });

  // USSD Collection queries
  const { data: ussdStats } = useQuery({
    queryKey: ['/api/ussd/stats'],
    refetchInterval: 30000,
  });

  const { data: healthStatus, refetch: refetchHealth } = useQuery({
    queryKey: ['/api/pi/monitoring/health'],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const { data: metrics, refetch: refetchMetrics } = useQuery({
    queryKey: ['/api/pi/monitoring/metrics', selectedTimeRange],
    refetchInterval: 60000, // Refresh every minute
  });

  const { data: productStats } = useQuery({
    queryKey: ['/api/pi/monitoring/product-mappings'],
    refetchInterval: 300000, // Refresh every 5 minutes
  });

  const formatUptime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'healthy': return 'text-green-600';
      case 'warning': return 'text-yellow-600';
      case 'critical': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy': return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'warning': return <AlertTriangle className="h-5 w-5 text-yellow-600" />;
      case 'critical': return <AlertTriangle className="h-5 w-5 text-red-600" />;
      default: return <Activity className="h-5 w-5 text-gray-600" />;
    }
  };

  const getAlertVariant = (severity: string): "default" | "destructive" => {
    return severity === 'critical' ? 'destructive' : 'default';
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-8" data-testid="data-ingestion-dashboard">
      <div className="max-w-7xl mx-auto p-6 pb-16">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white" data-testid="dashboard-title">
              Data Ingestion Monitoring
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Real-time monitoring of Ghana Price Intelligence data ingestion pipeline
            </p>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => {
                refetchHealth();
                refetchMetrics();
              }}
              data-testid="refresh-button"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>

        {/* System Health Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
          <Card data-testid="health-status-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">System Status</CardTitle>
              {healthStatus && getStatusIcon(healthStatus.status)}
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${healthStatus ? getStatusColor(healthStatus.status) : 'text-gray-600'}`}>
                {healthStatus ? healthStatus.status.charAt(0).toUpperCase() + healthStatus.status.slice(1) : 'Loading...'}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Uptime: {healthStatus ? formatUptime(healthStatus.uptime) : 'Loading...'}
              </p>
            </CardContent>
          </Card>

          <Card data-testid="ingestion-rate-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Ingestion Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {healthStatus ? `${healthStatus.currentIngestionRate}/hr` : 'Loading...'}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Observations per hour
              </p>
            </CardContent>
          </Card>

          <Card data-testid="quality-score-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Quality Score</CardTitle>
              <BarChart3 className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {metrics && metrics.length > 0 ? `${metrics[metrics.length - 1].averageQualityScore.toFixed(1)}/100` : 'Loading...'}
              </div>
              <Progress 
                value={metrics && metrics.length > 0 ? metrics[metrics.length - 1].averageQualityScore : 0} 
                className="mt-2" 
              />
            </CardContent>
          </Card>

          <Card data-testid="processing-time-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Processing Time</CardTitle>
              <Clock className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {metrics && metrics.length > 0 ? `${metrics[metrics.length - 1].averageProcessingTime}ms` : 'Loading...'}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Per observation
              </p>
            </CardContent>
          </Card>
        </div>

        {/* System Load */}
        {healthStatus && (
          <Card className="mb-8" data-testid="system-load-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                System Resources
              </CardTitle>
              <CardDescription>Current system resource utilization</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Cpu className="h-4 w-4" />
                      <span className="text-sm font-medium">CPU</span>
                    </div>
                    <span className="text-sm text-gray-500">{healthStatus.systemLoad.cpu.toFixed(1)}%</span>
                  </div>
                  <Progress value={healthStatus.systemLoad.cpu} />
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <MemoryStick className="h-4 w-4" />
                      <span className="text-sm font-medium">Memory</span>
                    </div>
                    <span className="text-sm text-gray-500">{healthStatus.systemLoad.memory.toFixed(1)}%</span>
                  </div>
                  <Progress value={healthStatus.systemLoad.memory} />
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <HardDrive className="h-4 w-4" />
                      <span className="text-sm font-medium">Storage</span>
                    </div>
                    <span className="text-sm text-gray-500">{healthStatus.systemLoad.storage.toFixed(1)}%</span>
                  </div>
                  <Progress value={healthStatus.systemLoad.storage} />
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Active Alerts */}
        {healthStatus && healthStatus.alerts.length > 0 && (
          <div className="mb-8" data-testid="alerts-section">
            <h3 className="text-lg font-semibold mb-4">Active Alerts</h3>
            <div className="space-y-3">
              {healthStatus.alerts.map((alert, index) => (
                <Alert key={index} variant={getAlertVariant(alert.severity)} data-testid={`alert-${index}`}>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle className="flex items-center gap-2">
                    <Badge variant={alert.severity === 'critical' ? 'destructive' : 'secondary'}>
                      {alert.severity.toUpperCase()}
                    </Badge>
                    {alert.type.replace('_', ' ').toUpperCase()}
                  </AlertTitle>
                  <AlertDescription>{alert.message}</AlertDescription>
                </Alert>
              ))}
            </div>
          </div>
        )}

        {/* Detailed Analytics Tabs */}
        <Tabs defaultValue="overview" className="w-full mb-8" data-testid="analytics-tabs">
          <TabsList className="grid w-full grid-cols-7 bg-gray-800 border border-gray-700 p-1 gap-1">
            <TabsTrigger 
              value="overview"
              className="text-gray-300 data-[state=active]:bg-blue-600 data-[state=active]:text-white hover:text-white hover:bg-gray-700 px-2 py-2 text-xs whitespace-nowrap"
            >
              Overview
            </TabsTrigger>
            <TabsTrigger 
              value="sms-collection"
              className="text-gray-300 data-[state=active]:bg-blue-600 data-[state=active]:text-white hover:text-white hover:bg-gray-700 px-2 py-2 text-xs whitespace-nowrap"
            >
              SMS
            </TabsTrigger>
            <TabsTrigger 
              value="whatsapp-collection"
              className="text-gray-300 data-[state=active]:bg-blue-600 data-[state=active]:text-white hover:text-white hover:bg-gray-700 px-2 py-2 text-xs whitespace-nowrap"
            >
              WhatsApp
            </TabsTrigger>
            <TabsTrigger 
              value="voice-collection"
              className="text-gray-300 data-[state=active]:bg-blue-600 data-[state=active]:text-white hover:text-white hover:bg-gray-700 px-2 py-2 text-xs whitespace-nowrap"
            >
              Voice
            </TabsTrigger>
            <TabsTrigger 
              value="ussd-collection"
              className="text-gray-300 data-[state=active]:bg-blue-600 data-[state=active]:text-white hover:text-white hover:bg-gray-700 px-2 py-2 text-xs whitespace-nowrap"
            >
              USSD
            </TabsTrigger>
            <TabsTrigger 
              value="regional"
              className="text-gray-300 data-[state=active]:bg-blue-600 data-[state=active]:text-white hover:text-white hover:bg-gray-700 px-2 py-2 text-xs whitespace-nowrap"
            >
              Regional
            </TabsTrigger>
            <TabsTrigger 
              value="errors"
              className="text-gray-300 data-[state=active]:bg-blue-600 data-[state=active]:text-white hover:text-white hover:bg-gray-700 px-2 py-2 text-xs whitespace-nowrap"
            >
              Errors
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card data-testid="ingestion-breakdown-card">
                <CardHeader>
                  <CardTitle>Ingestion Sources Breakdown</CardTitle>
                  <CardDescription>Distribution of data sources over time</CardDescription>
                </CardHeader>
                <CardContent>
                  {metrics && metrics.length > 0 ? (
                    <div className="space-y-4">
                      {metrics.slice(-10).map((metric, index) => (
                        <div key={index} className="flex items-center justify-between">
                          <span className="text-sm text-gray-500">
                            {new Date(metric.timestamp).toLocaleTimeString()}
                          </span>
                          <div className="flex gap-4">
                            <span className="text-sm">
                              <Badge variant="outline">Empawa: {metric.empawaSales}</Badge>
                            </span>
                            <span className="text-sm">
                              <Badge variant="outline">Field: {metric.fieldDataSubmissions}</Badge>
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">No metrics data available</p>
                  )}
                </CardContent>
              </Card>

              <Card data-testid="success-rate-card">
                <CardHeader>
                  <CardTitle>Success Rate Trends</CardTitle>
                  <CardDescription>Ingestion success rate over time</CardDescription>
                </CardHeader>
                <CardContent>
                  {metrics && metrics.length > 0 ? (
                    <div className="space-y-4">
                      {metrics.slice(-10).map((metric, index) => (
                        <div key={index} className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-500">
                              {new Date(metric.timestamp).toLocaleTimeString()}
                            </span>
                            <span className="text-sm font-medium">
                              {metric.successRate.toFixed(1)}%
                            </span>
                          </div>
                          <Progress value={metric.successRate} />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">No metrics data available</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="sms-collection" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* SMS Stats Overview */}
              <Card data-testid="sms-stats-overview">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Smartphone className="h-5 w-5" />
                    SMS Collection Stats
                  </CardTitle>
                  <CardDescription>Real-time SMS field collection metrics</CardDescription>
                </CardHeader>
                <CardContent>
                  {smsStats?.stats ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="text-2xl font-bold text-blue-600">
                            {smsStats.stats.reports24h}
                          </div>
                          <p className="text-xs text-gray-500">Reports (24h)</p>
                        </div>
                        <div>
                          <div className="text-2xl font-bold text-green-600">
                            {smsStats.stats.reportsLastHour}
                          </div>
                          <p className="text-xs text-gray-500">Last Hour</p>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm">Quality Score</span>
                          <span className="text-sm font-medium">
                            {(smsStats.stats.avgQualityScore * 100).toFixed(1)}%
                          </span>
                        </div>
                        <Progress value={smsStats.stats.avgQualityScore * 100} />
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Valid Reports:</span>
                        <Badge variant="outline">{smsStats.stats.validReports24h}</Badge>
                      </div>
                    </div>
                  ) : (
                    <p className="text-gray-500">Loading SMS stats...</p>
                  )}
                </CardContent>
              </Card>

              {/* Field Collectors */}
              <Card data-testid="field-collectors-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Field Collectors
                  </CardTitle>
                  <CardDescription>Active field data collectors across Ghana</CardDescription>
                </CardHeader>
                <CardContent>
                  {smsCollectors?.collectors ? (
                    <div className="space-y-3">
                      {smsCollectors.collectors.slice(0, 4).map((collector: any, index: number) => (
                        <div key={index} className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">{collector.name}</p>
                            <p className="text-sm text-gray-500">
                              {collector.markets.join(', ')}
                            </p>
                          </div>
                          <div className="text-right">
                            <Badge variant={
                              collector.accuracyScore > 95 ? 'default' : 
                              collector.accuracyScore > 85 ? 'secondary' : 'outline'
                            }>
                              {collector.accuracyScore.toFixed(1)}%
                            </Badge>
                            <p className="text-xs text-gray-500 mt-1">
                              {collector.totalReports} reports
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">Loading collectors...</p>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Recent SMS Reports */}
            <Card data-testid="recent-sms-reports">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Recent SMS Reports
                </CardTitle>
                <CardDescription>Latest price reports from field collectors</CardDescription>
              </CardHeader>
              <CardContent>
                {smsReports?.reports ? (
                  <div className="space-y-3">
                    {smsReports.reports.slice(0, 8).map((report: any, index: number) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs">
                              {report.parsed?.product}
                            </Badge>
                            <span className="font-medium">GHS {report.parsed?.price}</span>
                            <span className="text-sm text-gray-500">
                              @ {report.parsed?.market}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 mt-1">
                            {new Date(report.timestamp).toLocaleString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <Badge variant={report.parsed?.isValid ? 'default' : 'destructive'}>
                            {report.parsed?.confidence ? 
                              `${(report.parsed.confidence * 100).toFixed(0)}%` : 
                              'Invalid'
                            }
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">Loading recent reports...</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="whatsapp-collection" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card data-testid="whatsapp-stats-overview">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="h-5 w-5" />
                    WhatsApp Collection Stats
                  </CardTitle>
                  <CardDescription>Real-time WhatsApp Business collection metrics</CardDescription>
                </CardHeader>
                <CardContent>
                  {whatsappStats?.stats ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="text-2xl font-bold text-green-600">
                            {whatsappStats.stats.messagesProcessed || 0}
                          </div>
                          <p className="text-xs text-gray-500">Messages (24h)</p>
                        </div>
                        <div>
                          <div className="text-2xl font-bold text-green-600">
                            {whatsappStats.stats.activeContacts || 0}
                          </div>
                          <p className="text-xs text-gray-500">Active Contacts</p>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Success Rate</span>
                        <span className="font-medium">
                          {whatsappStats.stats.successRate || 0}%
                        </span>
                      </div>
                      <Progress value={whatsappStats.stats.successRate || 0} />
                      <div className="text-sm text-gray-500">
                        Languages: English, Twi, Hausa
                      </div>
                    </div>
                  ) : (
                    <p className="text-gray-500">Loading WhatsApp stats...</p>
                  )}
                </CardContent>
              </Card>

              <Card data-testid="whatsapp-language-distribution">
                <CardHeader>
                  <CardTitle>Language Distribution</CardTitle>
                  <CardDescription>WhatsApp messages by language</CardDescription>
                </CardHeader>
                <CardContent>
                  {whatsappStats?.stats?.languageDistribution ? (
                    <div className="space-y-3">
                      {Object.entries(whatsappStats.stats.languageDistribution).map(([lang, count]) => (
                        <div key={lang} className="flex items-center justify-between">
                          <span className="capitalize">{lang}</span>
                          <Badge variant="outline">{count} messages</Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">No language data available</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="voice-collection" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card data-testid="voice-stats-overview">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Smartphone className="h-5 w-5" />
                    Voice Call Collection Stats
                  </CardTitle>
                  <CardDescription>Real-time voice call collection metrics</CardDescription>
                </CardHeader>
                <CardContent>
                  {voiceStats?.stats ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="text-2xl font-bold text-purple-600">
                            {voiceStats.stats.totalCalls || 0}
                          </div>
                          <p className="text-xs text-gray-500">Total Calls</p>
                        </div>
                        <div>
                          <div className="text-2xl font-bold text-purple-600">
                            {voiceStats.stats.callsLastHour || 0}
                          </div>
                          <p className="text-xs text-gray-500">Last Hour</p>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Success Rate</span>
                        <span className="font-medium">
                          {voiceStats.stats.successRate?.toFixed(1) || 0}%
                        </span>
                      </div>
                      <Progress value={voiceStats.stats.successRate || 0} />
                      <div className="text-sm text-gray-500">
                        Speech recognition in English, Twi, Hausa
                      </div>
                    </div>
                  ) : (
                    <p className="text-gray-500">Loading voice stats...</p>
                  )}
                </CardContent>
              </Card>

              <Card data-testid="voice-collectors">
                <CardHeader>
                  <CardTitle>Voice Collectors</CardTitle>
                  <CardDescription>Active collectors using voice calls</CardDescription>
                </CardHeader>
                <CardContent>
                  {voiceStats?.stats ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span>Active Collectors</span>
                        <Badge variant="outline">{voiceStats.stats.activeCollectors || 0}</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Average Accuracy</span>
                        <Badge variant="outline">{voiceStats.stats.avgAccuracy?.toFixed(1) || 0}%</Badge>
                      </div>
                      {voiceStats.stats.languageDistribution && (
                        <div className="mt-4">
                          <p className="text-sm font-medium mb-2">Languages:</p>
                          {Object.entries(voiceStats.stats.languageDistribution).map(([lang, count]) => (
                            <div key={lang} className="flex justify-between text-sm">
                              <span className="capitalize">{lang}</span>
                              <span>{count} collectors</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-gray-500">No voice collector data available</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="ussd-collection" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card data-testid="ussd-stats-overview">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Smartphone className="h-5 w-5" />
                    USSD Collection Stats
                  </CardTitle>
                  <CardDescription>Basic phone USSD menu collection metrics</CardDescription>
                </CardHeader>
                <CardContent>
                  {ussdStats?.stats ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="text-2xl font-bold text-orange-600">
                            {ussdStats.stats.totalSessions || 0}
                          </div>
                          <p className="text-xs text-gray-500">Sessions (24h)</p>
                        </div>
                        <div>
                          <div className="text-2xl font-bold text-orange-600">
                            {ussdStats.stats.activeSessions || 0}
                          </div>
                          <p className="text-xs text-gray-500">Active Now</p>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Completion Rate</span>
                        <span className="font-medium">
                          {((ussdStats.stats.sessions24h / (ussdStats.stats.totalSessions || 1)) * 100).toFixed(1)}%
                        </span>
                      </div>
                      <Progress value={(ussdStats.stats.sessions24h / (ussdStats.stats.totalSessions || 1)) * 100} />
                      <div className="text-sm text-gray-500">
                        Multi-language USSD menus for feature phones
                      </div>
                    </div>
                  ) : (
                    <p className="text-gray-500">Loading USSD stats...</p>
                  )}
                </CardContent>
              </Card>

              <Card data-testid="ussd-device-distribution">
                <CardHeader>
                  <CardTitle>Device Types</CardTitle>
                  <CardDescription>USSD usage by device type</CardDescription>
                </CardHeader>
                <CardContent>
                  {ussdStats?.stats?.deviceDistribution ? (
                    <div className="space-y-3">
                      {Object.entries(ussdStats.stats.deviceDistribution).map(([device, count]) => (
                        <div key={device} className="flex items-center justify-between">
                          <span className="capitalize">{device.replace('_', ' ')}</span>
                          <Badge variant="outline">{count} users</Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span>Feature Phone</span>
                        <Badge variant="outline">Active</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Basic Phone</span>
                        <Badge variant="outline">Active</Badge>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="product-mapping" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card data-testid="top-mapped-products-card">
                <CardHeader>
                  <CardTitle>Top Mapped Products</CardTitle>
                  <CardDescription>Most frequently mapped products with confidence scores</CardDescription>
                </CardHeader>
                <CardContent>
                  {productStats && productStats.topMappedProducts.length > 0 ? (
                    <div className="space-y-3">
                      {productStats.topMappedProducts.map((product, index) => (
                        <div key={index} className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">{product.standardName}</p>
                            <p className="text-sm text-gray-500">{product.count} mappings</p>
                          </div>
                          <div className="text-right">
                            <Badge variant="outline">
                              {(product.averageConfidence * 100).toFixed(0)}% confidence
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">No product mapping data available</p>
                  )}
                </CardContent>
              </Card>

              <Card data-testid="unmapped-products-card">
                <CardHeader>
                  <CardTitle>Unmapped Products</CardTitle>
                  <CardDescription>Products that couldn't be mapped to taxonomy</CardDescription>
                </CardHeader>
                <CardContent>
                  {productStats && productStats.unmappedProducts.length > 0 ? (
                    <div className="space-y-3">
                      {productStats.unmappedProducts.map((product, index) => (
                        <div key={index} className="flex items-center justify-between">
                          <p className="font-medium">{product.productName}</p>
                          <Badge variant="secondary">{product.count} occurrences</Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">No unmapped products found</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="regional" className="mt-6">
            <Card data-testid="regional-breakdown-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Regional Breakdown
                </CardTitle>
                <CardDescription>Data ingestion statistics by Ghana regions</CardDescription>
              </CardHeader>
              <CardContent>
                {metrics && metrics.length > 0 && metrics[metrics.length - 1].regionalBreakdown.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {metrics[metrics.length - 1].regionalBreakdown.map((region, index) => (
                      <div key={index} className="border rounded-lg p-4">
                        <h4 className="font-semibold mb-2">{region.region}</h4>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-500">Observations</span>
                            <span className="text-sm font-medium">{region.totalObservations}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-500">Avg Quality</span>
                            <span className="text-sm font-medium">{region.averageQualityScore.toFixed(1)}</span>
                          </div>
                          <div className="mt-3">
                            <p className="text-xs text-gray-500 mb-1">Top Markets:</p>
                            {region.topMarkets.slice(0, 3).map((market, mIndex) => (
                              <div key={mIndex} className="flex justify-between text-xs">
                                <span>{market.marketName}</span>
                                <span>{market.observationCount}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">No regional data available</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="errors" className="mt-6">
            <Card data-testid="recent-errors-card">
              <CardHeader>
                <CardTitle>Recent Errors</CardTitle>
                <CardDescription>Latest ingestion errors and failures</CardDescription>
              </CardHeader>
              <CardContent>
                {metrics && metrics.length > 0 ? (
                  <div className="space-y-3">
                    {metrics
                      .flatMap(m => m.errors)
                      .slice(-20)
                      .reverse()
                      .map((error, index) => (
                        <div key={index} className="border-l-4 border-red-500 pl-4 py-2">
                          <div className="flex items-center justify-between mb-1">
                            <Badge variant="destructive">{error.errorType}</Badge>
                            <span className="text-xs text-gray-500">
                              {new Date(error.timestamp).toLocaleString()}
                            </span>
                          </div>
                          <p className="text-sm font-medium">Source: {error.source}</p>
                          <p className="text-sm text-gray-600">{error.message}</p>
                        </div>
                      ))}
                    {metrics.flatMap(m => m.errors).length === 0 && (
                      <p className="text-gray-500">No recent errors found</p>
                    )}
                  </div>
                ) : (
                  <p className="text-gray-500">No error data available</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
        
        {/* Bottom spacing to ensure full content is visible */}
        <div className="h-8" />
      </div>
    </div>
  );
}

export default DataIngestionDashboard;