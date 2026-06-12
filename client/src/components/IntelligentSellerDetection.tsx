import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { useSellerContext } from '@/hooks/use-seller-context';
import { apiRequest } from '@/lib/queryClient';
import { 
  Brain, 
  TrendingUp, 
  Store, 
  ShoppingBag, 
  Users, 
  Package,
  Clock,
  CheckCircle,
  AlertTriangle,
  BarChart3,
  Zap,
  Target,
  Eye,
  Settings,
  ArrowRight,
  RefreshCw
} from 'lucide-react';

interface SellerAnalytics {
  sellerId: number;
  totalTransactions: number;
  avgTransactionValue: number;
  customerRetentionRate: number;
  creditSalesPercentage: number;
  peakHours: string[];
  topCategories: string[];
  inventoryTurnover: number;
  techUsageScore: number;
  timeOnPlatform: number; // days
}

interface BusinessTypeDetection {
  sellerId: number;
  detectedType: string;
  confidence: number;
  reasoning: string[];
  businessCharacteristics: {
    scale: 'micro' | 'small' | 'medium';
    formality: 'informal' | 'semi-formal' | 'formal';
    complexity: 'simple' | 'moderate' | 'complex';
    techSavviness: 'traditional' | 'comfortable' | 'power';
    customerBase: 'local' | 'regional' | 'mixed';
  };
  recommendedFeatures: string[];
  optimalConfiguration: {
    posMode: 'simple' | 'standard' | 'advanced';
    inventoryLevel: 'basic' | 'intermediate' | 'comprehensive';
    analyticsDepth: 'essential' | 'detailed' | 'advanced';
    supportLevel: 'self-service' | 'guided' | 'full-support';
  };
  lastDetectionAt: string;
  accuracyScore: number;
}

interface AdaptiveConfiguration {
  id: string;
  sellerId: number;
  currentDetection: BusinessTypeDetection;
  userOverrides: {
    posMode?: string;
    inventoryLevel?: string;
    featurePreferences?: string[];
  };
  adaptationHistory: {
    timestamp: string;
    fromType: string;
    toType: string;
    trigger: string;
    confidence: number;
  }[];
}

interface IntelligentSellerDetectionProps {
  sellerId: number;
  isTabletMode?: boolean;
  onConfigurationChange?: (config: any) => void;
}

export function IntelligentSellerDetection({
  sellerId,
  isTabletMode = false,
  onConfigurationChange
}: IntelligentSellerDetectionProps) {
  const [selectedAnalyticsPeriod, setSelectedAnalyticsPeriod] = useState<'7d' | '30d' | '90d'>('30d');
  const [showDetailedReasons, setShowDetailedReasons] = useState(false);
  const [autoAdaptEnabled, setAutoAdaptEnabled] = useState(true);
  const [showAutoApplyDialog, setShowAutoApplyDialog] = useState(false);
  const [pendingConfiguration, setPendingConfiguration] = useState<BusinessTypeDetection | null>(null);

  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { currentUser } = useSellerContext();

  // Fetch seller analytics for detection
  const { data: analytics, isLoading: analyticsLoading } = useQuery<SellerAnalytics>({
    queryKey: ['/api/intelligent-detection/analytics', sellerId, selectedAnalyticsPeriod],
    queryFn: async () => {
      const response = await fetch(`/api/intelligent-detection/analytics/${sellerId}/${selectedAnalyticsPeriod}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('sessionId') || ''}`,
        },
      });
      if (!response.ok) {
        throw new Error('Failed to fetch analytics');
      }
      return response.json();
    },
  });

  // Fetch current business type detection
  const { data: detection, isLoading: detectionLoading } = useQuery<BusinessTypeDetection>({
    queryKey: ['/api/intelligent-detection/business-type', sellerId],
    queryFn: async () => {
      const response = await fetch(`/api/intelligent-detection/business-type/${sellerId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('sessionId') || ''}`,
        },
      });
      if (!response.ok) {
        throw new Error('Failed to fetch business type detection');
      }
      return response.json();
    },
  });

  // Fetch adaptive configuration
  const { data: configuration, isLoading: configLoading } = useQuery<AdaptiveConfiguration>({
    queryKey: ['/api/intelligent-detection/configuration', sellerId],
    queryFn: async () => {
      const response = await fetch(`/api/intelligent-detection/configuration/${sellerId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('sessionId') || ''}`,
        },
      });
      if (!response.ok) {
        throw new Error('Failed to fetch configuration');
      }
      return response.json();
    },
  });

  // Run detection analysis mutation
  const runDetection = useMutation({
    mutationFn: async ({ forceRecalculation = false }: { forceRecalculation?: boolean }): Promise<BusinessTypeDetection> => {
      const response = await apiRequest('/api/intelligent-detection/analyze', 'POST', { 
        sellerId, 
        forceRecalculation 
      });
      return await response.json();
    },
    onSuccess: (result: BusinessTypeDetection) => {
      queryClient.invalidateQueries({ queryKey: ['/api/intelligent-detection/business-type'] });
      queryClient.invalidateQueries({ queryKey: ['/api/intelligent-detection/configuration'] });
      toast({
        title: "Detection Complete",
        description: `Business type detected with ${result.confidence}% confidence`,
      });
    },
  });

  // Apply configuration changes mutation
  const applyConfiguration = useMutation({
    mutationFn: async (configChanges: any) => {
      return await apiRequest('/api/intelligent-detection/configure', 'POST', {
        sellerId,
        ...configChanges
      });
    },
    onSuccess: () => {
      // Invalidate both configuration and business-type queries since useSellerPosMode depends on both
      queryClient.invalidateQueries({ queryKey: ['/api/intelligent-detection/configuration'] });
      queryClient.invalidateQueries({ queryKey: ['/api/intelligent-detection/business-type'] });
      
      if (onConfigurationChange) {
        onConfigurationChange(configuration);
      }
      
      toast({
        title: "Configuration Updated",
        description: "Your POS interface has been optimized for your business",
      });
    },
  });

  // Show confirmation dialog when auto-adapt conditions are met
  useEffect(() => {
    if (detection && autoAdaptEnabled && detection.confidence > 75 && !showAutoApplyDialog) {
      setPendingConfiguration(detection);
      setShowAutoApplyDialog(true);
    }
  }, [detection, autoAdaptEnabled, showAutoApplyDialog]);

  // Handle user confirmation for auto-apply
  const handleAutoApplyConfirm = () => {
    if (pendingConfiguration) {
      applyConfiguration.mutate({
        autoApply: true,
        configuration: pendingConfiguration.optimalConfiguration
      });
    }
    setShowAutoApplyDialog(false);
    setPendingConfiguration(null);
  };

  // Handle user dismissal of auto-apply
  const handleAutoApplyDismiss = () => {
    setShowAutoApplyDialog(false);
    setPendingConfiguration(null);
    toast({
      title: "Auto-Apply Declined",
      description: "You can manually apply configurations anytime from the settings",
    });
  };

  const getBusinessTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'market_vendor': return <ShoppingBag className="h-5 w-5" />;
      case 'retail_shop': return <Store className="h-5 w-5" />;
      case 'restaurant': return <Users className="h-5 w-5" />;
      case 'wholesale': return <Package className="h-5 w-5" />;
      default: return <Store className="h-5 w-5" />;
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return 'text-green-600';
    if (confidence >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const formatBusinessType = (type: string) => {
    return type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  if (analyticsLoading || detectionLoading || configLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-6 bg-gray-200 rounded w-1/3"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Detection Overview */}
      {detection && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5" />
              Business Type Detection
              <Badge 
                variant={detection.confidence >= 80 ? 'default' : detection.confidence >= 60 ? 'secondary' : 'destructive'}
                data-testid="detection-confidence"
              >
                {detection.confidence}% confident
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {getBusinessTypeIcon(detection.detectedType)}
                <div>
                  <h3 className="font-semibold text-lg" data-testid="detected-business-type">
                    {formatBusinessType(detection.detectedType)}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Detected based on your business patterns
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                onClick={() => runDetection.mutate({ forceRecalculation: true })}
                disabled={runDetection.isPending}
                data-testid="rerun-detection"
              >
                {runDetection.isPending ? (
                  <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <RefreshCw className="h-4 w-4 mr-2" />
                )}
                Re-analyze
              </Button>
            </div>

            {/* Business Characteristics */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Scale</p>
                <Badge variant="outline" className="capitalize">
                  {detection.businessCharacteristics.scale}
                </Badge>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Formality</p>
                <Badge variant="outline" className="capitalize">
                  {detection.businessCharacteristics.formality}
                </Badge>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Complexity</p>
                <Badge variant="outline" className="capitalize">
                  {detection.businessCharacteristics.complexity}
                </Badge>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Tech Level</p>
                <Badge variant="outline" className="capitalize">
                  {detection.businessCharacteristics.techSavviness}
                </Badge>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Customer Base</p>
                <Badge variant="outline" className="capitalize">
                  {detection.businessCharacteristics.customerBase}
                </Badge>
              </div>
            </div>

            {/* Confidence Breakdown */}
            <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium">Detection Confidence</span>
                <span className={`font-bold ${getConfidenceColor(detection.confidence)}`}>
                  {detection.confidence}%
                </span>
              </div>
              <Progress value={detection.confidence} className="h-2 mb-2" />
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">
                  Accuracy Score: {detection.accuracyScore}%
                </span>
                <span className="text-gray-600 dark:text-gray-400">
                  Last updated: {new Date(detection.lastDetectionAt).toLocaleDateString()}
                </span>
              </div>
            </div>

            {/* Detection Reasoning */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-medium">Why this classification?</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowDetailedReasons(!showDetailedReasons)}
                  data-testid="toggle-reasons"
                >
                  <Eye className="h-4 w-4 mr-2" />
                  {showDetailedReasons ? 'Hide' : 'Show'} Details
                </Button>
              </div>
              
              {showDetailedReasons && (
                <div className="bg-blue-50 dark:bg-blue-950 p-3 rounded-lg">
                  <ul className="space-y-1 text-sm">
                    {detection.reasoning.map((reason, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                        {reason}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Tabs */}
      <Tabs defaultValue="analytics" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="analytics" data-testid="analytics-tab">
            Business Analytics
          </TabsTrigger>
          <TabsTrigger value="configuration" data-testid="configuration-tab">
            Adaptive Configuration
          </TabsTrigger>
          <TabsTrigger value="recommendations" data-testid="recommendations-tab">
            Smart Recommendations
          </TabsTrigger>
        </TabsList>

        {/* Business Analytics Tab */}
        <TabsContent value="analytics" className="space-y-4">
          <div className="flex items-center gap-4 mb-4">
            <span className="text-sm font-medium">Analysis Period:</span>
            <div className="flex gap-2">
              <Button
                variant={selectedAnalyticsPeriod === '7d' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedAnalyticsPeriod('7d')}
                data-testid="period-7d"
              >
                7 Days
              </Button>
              <Button
                variant={selectedAnalyticsPeriod === '30d' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedAnalyticsPeriod('30d')}
                data-testid="period-30d"
              >
                30 Days
              </Button>
              <Button
                variant={selectedAnalyticsPeriod === '90d' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedAnalyticsPeriod('90d')}
                data-testid="period-90d"
              >
                90 Days
              </Button>
            </div>
          </div>

          {analytics ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Total Transactions</p>
                      <p className="text-2xl font-bold" data-testid="total-transactions">
                        {analytics.totalTransactions.toLocaleString()}
                      </p>
                    </div>
                    <BarChart3 className="h-8 w-8 text-blue-500" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Avg Transaction</p>
                      <p className="text-2xl font-bold text-green-600" data-testid="avg-transaction">
                        GH₵{analytics.avgTransactionValue.toFixed(2)}
                      </p>
                    </div>
                    <TrendingUp className="h-8 w-8 text-green-500" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Customer Retention</p>
                      <p className="text-2xl font-bold text-purple-600" data-testid="retention-rate">
                        {analytics.customerRetentionRate.toFixed(1)}%
                      </p>
                    </div>
                    <Users className="h-8 w-8 text-purple-500" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Tech Usage Score</p>
                      <p className="text-2xl font-bold text-orange-600" data-testid="tech-score">
                        {analytics.techUsageScore}/100
                      </p>
                    </div>
                    <Zap className="h-8 w-8 text-orange-500" />
                  </div>
                </CardContent>
              </Card>

              <Card className="md:col-span-2">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Business Patterns</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Peak Hours</p>
                    <div className="flex flex-wrap gap-2">
                      {analytics.peakHours.map((hour, index) => (
                        <Badge key={index} variant="outline">
                          {hour}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Top Categories</p>
                    <div className="flex flex-wrap gap-2">
                      {analytics.topCategories.map((category, index) => (
                        <Badge key={index} variant="secondary">
                          {category}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="md:col-span-2">
                <CardContent className="p-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Credit Sales</p>
                      <p className="text-lg font-bold">
                        {analytics.creditSalesPercentage.toFixed(1)}%
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Inventory Turnover</p>
                      <p className="text-lg font-bold">
                        {analytics.inventoryTurnover.toFixed(2)}x
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Days on Platform</p>
                      <p className="text-lg font-bold">
                        {analytics.timeOnPlatform} days
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card>
              <CardContent className="p-6 text-center">
                <BarChart3 className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium mb-2">No Analytics Data</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Start using the platform to generate business intelligence.
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Adaptive Configuration Tab */}
        <TabsContent value="configuration" className="space-y-4">
          {configuration && detection ? (
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="h-5 w-5" />
                    Current Configuration
                    <Badge variant={autoAdaptEnabled ? 'default' : 'secondary'}>
                      {autoAdaptEnabled ? 'Auto-Adaptive' : 'Manual'}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-medium">Auto-Adapt Interface</span>
                    <Button
                      variant={autoAdaptEnabled ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setAutoAdaptEnabled(!autoAdaptEnabled)}
                      data-testid="toggle-auto-adapt"
                    >
                      {autoAdaptEnabled ? 'Enabled' : 'Disabled'}
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium mb-2">Optimal Configuration</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>POS Mode:</span>
                          <Badge variant="outline">
                            {detection.optimalConfiguration.posMode}
                          </Badge>
                        </div>
                        <div className="flex justify-between">
                          <span>Inventory Level:</span>
                          <Badge variant="outline">
                            {detection.optimalConfiguration.inventoryLevel}
                          </Badge>
                        </div>
                        <div className="flex justify-between">
                          <span>Analytics Depth:</span>
                          <Badge variant="outline">
                            {detection.optimalConfiguration.analyticsDepth}
                          </Badge>
                        </div>
                        <div className="flex justify-between">
                          <span>Support Level:</span>
                          <Badge variant="outline">
                            {detection.optimalConfiguration.supportLevel}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium mb-2">User Overrides</h4>
                      {Object.keys(configuration.userOverrides).length > 0 ? (
                        <div className="space-y-2 text-sm">
                          {Object.entries(configuration.userOverrides).map(([key, value]) => (
                            <div key={key} className="flex justify-between">
                              <span className="capitalize">{key.replace(/([A-Z])/g, ' $1')}:</span>
                              <Badge variant="secondary">
                                {Array.isArray(value) ? value.join(', ') : String(value)}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          No manual overrides set
                        </p>
                      )}
                    </div>
                  </div>

                  {!autoAdaptEnabled && (
                    <Button
                      onClick={() => applyConfiguration.mutate({
                        configuration: detection.optimalConfiguration
                      })}
                      disabled={applyConfiguration.isPending}
                      className="w-full"
                      data-testid="apply-optimal-config"
                    >
                      <Target className="h-4 w-4 mr-2" />
                      Apply Optimal Configuration
                    </Button>
                  )}
                </CardContent>
              </Card>

              {/* Adaptation History */}
              {configuration.adaptationHistory.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Clock className="h-5 w-5" />
                      Adaptation History
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {configuration.adaptationHistory.slice(0, 5).map((adaptation, index) => (
                        <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-700 last:border-0">
                          <div className="flex-1">
                            <p className="text-sm font-medium">
                              {formatBusinessType(adaptation.fromType)} → {formatBusinessType(adaptation.toType)}
                            </p>
                            <p className="text-xs text-gray-600 dark:text-gray-400">
                              {adaptation.trigger} • {adaptation.confidence}% confidence
                            </p>
                          </div>
                          <span className="text-xs text-gray-500">
                            {new Date(adaptation.timestamp).toLocaleDateString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          ) : (
            <Card>
              <CardContent className="p-6 text-center">
                <Settings className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium mb-2">No Configuration Data</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Run business analysis to generate adaptive configuration.
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Smart Recommendations Tab */}
        <TabsContent value="recommendations" className="space-y-4">
          {detection && (
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    Recommended Features
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {detection.recommendedFeatures.map((feature, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-950 rounded-lg">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <span className="text-sm font-medium capitalize">
                            {feature.replace('_', ' ')}
                          </span>
                        </div>
                        <Button variant="ghost" size="sm">
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Business Growth Recommendations</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
                    <h4 className="font-medium text-blue-800 dark:text-blue-200 mb-2">
                      Optimize for Your Business Type
                    </h4>
                    <ul className="space-y-1 text-sm text-blue-700 dark:text-blue-300">
                      <li>• Enable inventory tracking for better stock management</li>
                      <li>• Set up customer credit limits based on trust scores</li>
                      <li>• Use analytics to identify peak sales times</li>
                      <li>• Consider mobile payment options for convenience</li>
                    </ul>
                  </div>

                  {analytics && analytics.techUsageScore < 50 && (
                    <div className="bg-amber-50 dark:bg-amber-950 p-4 rounded-lg">
                      <h4 className="font-medium text-amber-800 dark:text-amber-200 mb-2">
                        <AlertTriangle className="h-4 w-4 inline mr-2" />
                        Tech Usage Improvement
                      </h4>
                      <p className="text-sm text-amber-700 dark:text-amber-300">
                        Your current tech usage score is {analytics.techUsageScore}/100. 
                        Try exploring the analytics dashboard and inventory features to improve efficiency.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Auto-Apply Configuration Confirmation Dialog */}
      <AlertDialog open={showAutoApplyDialog} onOpenChange={setShowAutoApplyDialog}>
        <AlertDialogContent data-testid="auto-apply-confirmation">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5" />
              Auto-Apply Configuration Detected
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-3">
              <div>
                We've analyzed your business and detected it as a <strong>{pendingConfiguration?.detectedType?.replace('_', ' ')}</strong> with <strong>{pendingConfiguration?.confidence}% confidence</strong>.
              </div>
              
              <div>
                <p className="font-medium mb-2">Recommended optimizations:</p>
                <ul className="text-sm space-y-1 ml-4">
                  <li>• POS Mode: <span className="font-medium">{pendingConfiguration?.optimalConfiguration?.posMode}</span></li>
                  <li>• Inventory Level: <span className="font-medium">{pendingConfiguration?.optimalConfiguration?.inventoryLevel}</span></li>
                  <li>• Analytics Depth: <span className="font-medium">{pendingConfiguration?.optimalConfiguration?.analyticsDepth}</span></li>
                  <li>• Support Level: <span className="font-medium">{pendingConfiguration?.optimalConfiguration?.supportLevel}</span></li>
                </ul>
              </div>

              <div className="bg-amber-50 dark:bg-amber-950 p-3 rounded-lg">
                <p className="text-sm text-amber-800 dark:text-amber-200">
                  <AlertTriangle className="h-4 w-4 inline mr-1" />
                  This will automatically optimize your POS interface. You can change these settings anytime.
                </p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleAutoApplyDismiss} data-testid="auto-apply-decline">
              No, Keep Current Settings
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleAutoApplyConfirm} 
              className="bg-green-600 hover:bg-green-700"
              data-testid="auto-apply-confirm"
            >
              Yes, Optimize My Interface
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}