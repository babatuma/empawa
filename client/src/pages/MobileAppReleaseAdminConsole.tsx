import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { 
  Smartphone, 
  Flag, 
  Rocket, 
  Settings, 
  Shield, 
  Activity, 
  AlertTriangle, 
  Play, 
  Pause, 
  RotateCcw,
  Eye,
  Edit,
  Trash2,
  Plus,
  Download,
  Upload,
  Clock,
  Users,
  TrendingUp,
  BarChart3,
  Zap,
  Target,
  Globe,
  Monitor,
  RefreshCw
} from "lucide-react";

// Types
interface FeatureFlag {
  id: number;
  flagKey: string;
  flagName: string;
  description: string;
  status: 'draft' | 'active' | 'paused' | 'archived' | 'rollback';
  rolloutType: 'immediate' | 'gradual' | 'targeted' | 'scheduled';
  rolloutPercentage: number;
  targetPlatforms: string[];
  targetVersions: string[];
  targetUserSegments: string[];
  targetRegions: string[];
  rolloutStartDate?: string;
  rolloutEndDate?: string;
  emergencyStop: boolean;
  createdAt: string;
  updatedAt: string;
  currentValue?: boolean;
  isSystemDefined?: boolean;
}

interface AppRelease {
  id: number;
  releaseVersion: string;
  releaseName: string;
  platform: 'ios' | 'android' | 'web' | 'all';
  channel: 'development' | 'staging' | 'beta' | 'production';
  status: 'draft' | 'testing' | 'approved' | 'released' | 'rolled_back';
  buildNumber?: string;
  releaseNotes?: string;
  forceUpdate: boolean;
  minimumSupportedVersion?: string;
  rolloutPercentage: number;
  rolloutRegions: string[];
  emergencyRollback: boolean;
  appStoreUrls: Record<string, string>;
  testingChecklist: string[];
  releaseDate?: string;
  createdAt: string;
  updatedAt: string;
}

interface RemoteConfig {
  id: number;
  configKey: string;
  configValue: string;
  configType: 'string' | 'number' | 'boolean' | 'json' | 'color' | 'url';
  scope: 'global' | 'platform' | 'version' | 'user_segment';
  platform: 'ios' | 'android' | 'web' | 'all';
  minAppVersion?: string;
  maxAppVersion?: string;
  userSegments: string[];
  regions: string[];
  description?: string;
  isActive: boolean;
  validationSchema: Record<string, any>;
  defaultValue?: string;
  lastValidated?: string;
  createdAt: string;
  updatedAt: string;
}

interface EmergencyControl {
  id: number;
  controlType: 'kill_switch' | 'forced_update' | 'maintenance_mode' | 'feature_rollback';
  title: string;
  message?: string;
  isActive: boolean;
  platform: 'ios' | 'android' | 'web' | 'all';
  affectedVersions: string[];
  targetRegions: string[];
  forceUpdateUrl?: string;
  maintenanceStartTime?: string;
  maintenanceEndTime?: string;
  activatedAt?: string;
  deactivatedAt?: string;
  createdAt: string;
}

interface MobileAppAnalytics {
  totalActiveUsers: number;
  versionDistribution: Record<string, number>;
  crashRate: number;
  averageSessionDuration: number;
  featureFlagUsage: Array<{
    flagKey: string;
    flagName: string;
    rolloutPercentage: number;
    userCount: number;
    conversionRate: number;
  }>;
  releaseMetrics: Array<{
    version: string;
    platform: string;
    adoptionRate: number;
    crashCount: number;
    performanceScore: number;
  }>;
  remoteConfigUpdates: Array<{
    configKey: string;
    updateCount: number;
    lastUpdated: string;
  }>;
}

export default function MobileAppReleaseAdminConsole() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [selectedPlatform, setSelectedPlatform] = useState<string>("all");
  const [timeframe, setTimeframe] = useState<string>("7d");

  // Feature Flag States
  const [featureFlagDialog, setFeatureFlagDialog] = useState(false);
  const [editingFlag, setEditingFlag] = useState<FeatureFlag | null>(null);
  const [flagFormData, setFlagFormData] = useState<{
    flagKey: string;
    flagName: string;
    description: string;
    rolloutType: 'immediate' | 'gradual' | 'targeted' | 'scheduled';
    rolloutPercentage: number;
    targetPlatforms: string[];
    targetVersions: string[];
    targetUserSegments: string[];
    targetRegions: string[];
    rolloutStartDate: string;
    rolloutEndDate: string;
  }>({
    flagKey: "",
    flagName: "",
    description: "",
    rolloutType: "immediate",
    rolloutPercentage: 0,
    targetPlatforms: ["all"],
    targetVersions: [],
    targetUserSegments: [],
    targetRegions: [],
    rolloutStartDate: "",
    rolloutEndDate: ""
  });

  // App Release States
  const [releaseDialog, setReleaseDialog] = useState(false);
  const [editingRelease, setEditingRelease] = useState<AppRelease | null>(null);
  const [releaseFormData, setReleaseFormData] = useState<{
    releaseVersion: string;
    releaseName: string;
    platform: 'ios' | 'android' | 'web' | 'all';
    channel: 'development' | 'staging' | 'beta' | 'production';
    releaseNotes: string;
    forceUpdate: boolean;
    minimumSupportedVersion: string;
    rolloutPercentage: number;
    rolloutRegions: string[];
    testingChecklist: string[];
  }>({
    releaseVersion: "",
    releaseName: "",
    platform: "all",
    channel: "development",
    releaseNotes: "",
    forceUpdate: false,
    minimumSupportedVersion: "",
    rolloutPercentage: 0,
    rolloutRegions: [],
    testingChecklist: []
  });

  // Remote Config States
  const [configDialog, setConfigDialog] = useState(false);
  const [editingConfig, setEditingConfig] = useState<RemoteConfig | null>(null);
  const [configFormData, setConfigFormData] = useState<{
    configKey: string;
    configValue: string;
    configType: 'string' | 'number' | 'boolean' | 'json' | 'color' | 'url';
    scope: 'global' | 'platform' | 'version' | 'user_segment';
    platform: 'ios' | 'android' | 'web' | 'all';
    description: string;
    minAppVersion: string;
    maxAppVersion: string;
    userSegments: string[];
    regions: string[];
    defaultValue: string;
  }>({
    configKey: "",
    configValue: "",
    configType: "string",
    scope: "global",
    platform: "all",
    description: "",
    minAppVersion: "",
    maxAppVersion: "",
    userSegments: [],
    regions: [],
    defaultValue: ""
  });

  // Emergency Control States
  const [emergencyDialog, setEmergencyDialog] = useState(false);
  const [emergencyFormData, setEmergencyFormData] = useState<{
    controlType: 'kill_switch' | 'forced_update' | 'maintenance_mode' | 'feature_rollback';
    title: string;
    message: string;
    platform: 'ios' | 'android' | 'web' | 'all';
    affectedVersions: string[];
    targetRegions: string[];
    forceUpdateUrl: string;
    maintenanceStartTime: string;
    maintenanceEndTime: string;
  }>({
    controlType: "kill_switch",
    title: "",
    message: "",
    platform: "all",
    affectedVersions: [],
    targetRegions: [],
    forceUpdateUrl: "",
    maintenanceStartTime: "",
    maintenanceEndTime: ""
  });

  // Dashboard Data Query
  const { data: dashboardData, isLoading: dashboardLoading } = useQuery({
    queryKey: ['/api/admin/mobile-app/dashboard'],
    queryFn: async () => {
      const response = await apiRequest('/api/admin/mobile-app/dashboard', { method: 'GET' });
      return await response.json();
    },
  });

  // Feature Flags Query
  const { data: featureFlags = [], isLoading: flagsLoading } = useQuery({
    queryKey: ['/api/admin/mobile-app/feature-flags', selectedPlatform],
    queryFn: async () => {
      const response = await apiRequest(`/api/admin/mobile-app/feature-flags?platform=${selectedPlatform}`, { method: 'GET' });
      return await response.json();
    },
  });

  // App Releases Query
  const { data: appReleases = [], isLoading: releasesLoading } = useQuery({
    queryKey: ['/api/admin/mobile-app/releases', selectedPlatform],
    queryFn: async () => {
      const response = await apiRequest(`/api/admin/mobile-app/releases?platform=${selectedPlatform}`, { method: 'GET' });
      return await response.json();
    },
  });

  // Remote Configs Query
  const { data: remoteConfigs = [], isLoading: configsLoading } = useQuery({
    queryKey: ['/api/admin/mobile-app/remote-config', selectedPlatform],
    queryFn: async () => {
      const response = await apiRequest(`/api/admin/mobile-app/remote-config?platform=${selectedPlatform}`, { method: 'GET' });
      return await response.json();
    },
  });

  // Emergency Controls Query
  const { data: emergencyControls = [], isLoading: emergencyLoading } = useQuery({
    queryKey: ['/api/admin/mobile-app/emergency-controls'],
    queryFn: async () => {
      const response = await apiRequest('/api/admin/mobile-app/emergency-controls', { method: 'GET' });
      return await response.json();
    },
  });

  // Analytics Query
  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ['/api/admin/mobile-app/analytics', timeframe, selectedPlatform],
    queryFn: async () => {
      const response = await apiRequest(`/api/admin/mobile-app/analytics?timeframe=${timeframe}&platform=${selectedPlatform}`, { method: 'GET' });
      return await response.json();
    },
  });

  // Mutations
  const createFeatureFlagMutation = useMutation({
    mutationFn: (data: any) => apiRequest('/api/admin/mobile-app/feature-flags', { method: 'POST', body: data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/mobile-app/feature-flags'] });
      setFeatureFlagDialog(false);
      resetFlagForm();
      toast({ title: "Feature flag created successfully" });
    },
    onError: () => {
      toast({ title: "Failed to create feature flag", variant: "destructive" });
    }
  });

  const updateFeatureFlagMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => 
      apiRequest(`/api/admin/mobile-app/feature-flags/${id}`, { method: 'PUT', body: data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/mobile-app/feature-flags'] });
      toast({ title: "Feature flag updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update feature flag", variant: "destructive" });
    }
  });

  const emergencyStopFlagMutation = useMutation({
    mutationFn: ({ id, reason }: { id: number; reason: string }) => 
      apiRequest(`/api/admin/mobile-app/feature-flags/${id}/emergency-stop`, { method: 'POST', body: { reason } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/mobile-app/feature-flags'] });
      toast({ title: "Emergency stop activated", variant: "destructive" });
    }
  });

  const createAppReleaseMutation = useMutation({
    mutationFn: (data: any) => apiRequest('/api/admin/mobile-app/releases', { method: 'POST', body: data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/mobile-app/releases'] });
      setReleaseDialog(false);
      resetReleaseForm();
      toast({ title: "App release created successfully" });
    },
    onError: () => {
      toast({ title: "Failed to create app release", variant: "destructive" });
    }
  });

  const rollbackReleaseMutation = useMutation({
    mutationFn: ({ id, reason }: { id: number; reason: string }) => 
      apiRequest(`/api/admin/mobile-app/releases/${id}/rollback`, { method: 'POST', body: { reason } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/mobile-app/releases'] });
      toast({ title: "Release rolled back", variant: "destructive" });
    }
  });

  const createRemoteConfigMutation = useMutation({
    mutationFn: (data: any) => apiRequest('/api/admin/mobile-app/remote-config', { method: 'POST', body: data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/mobile-app/remote-config'] });
      setConfigDialog(false);
      resetConfigForm();
      toast({ title: "Remote config created successfully" });
    },
    onError: () => {
      toast({ title: "Failed to create remote config", variant: "destructive" });
    }
  });

  const updateRemoteConfigMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => 
      apiRequest(`/api/admin/mobile-app/remote-config/${id}`, { method: 'PUT', body: data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/mobile-app/remote-config'] });
      toast({ title: "Remote config updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update remote config", variant: "destructive" });
    }
  });

  const createEmergencyControlMutation = useMutation({
    mutationFn: (data: any) => apiRequest('/api/admin/mobile-app/emergency-controls', { method: 'POST', body: data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/mobile-app/emergency-controls'] });
      setEmergencyDialog(false);
      resetEmergencyForm();
      toast({ title: "Emergency control activated", variant: "destructive" });
    },
    onError: () => {
      toast({ title: "Failed to activate emergency control", variant: "destructive" });
    }
  });

  const deactivateEmergencyControlMutation = useMutation({
    mutationFn: (id: number) => 
      apiRequest(`/api/admin/mobile-app/emergency-controls/${id}/deactivate`, { method: 'PUT' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/mobile-app/emergency-controls'] });
      toast({ title: "Emergency control deactivated" });
    }
  });

  // Form reset functions
  const resetFlagForm = () => {
    setFlagFormData({
      flagKey: "",
      flagName: "",
      description: "",
      rolloutType: "immediate",
      rolloutPercentage: 0,
      targetPlatforms: ["all"],
      targetVersions: [],
      targetUserSegments: [],
      targetRegions: [],
      rolloutStartDate: "",
      rolloutEndDate: ""
    });
    setEditingFlag(null);
  };

  const resetReleaseForm = () => {
    setReleaseFormData({
      releaseVersion: "",
      releaseName: "",
      platform: "all",
      channel: "development",
      releaseNotes: "",
      forceUpdate: false,
      minimumSupportedVersion: "",
      rolloutPercentage: 0,
      rolloutRegions: [],
      testingChecklist: []
    });
    setEditingRelease(null);
  };

  const resetConfigForm = () => {
    setConfigFormData({
      configKey: "",
      configValue: "",
      configType: "string",
      scope: "global",
      platform: "all",
      description: "",
      minAppVersion: "",
      maxAppVersion: "",
      userSegments: [],
      regions: [],
      defaultValue: ""
    });
    setEditingConfig(null);
  };

  const resetEmergencyForm = () => {
    setEmergencyFormData({
      controlType: "kill_switch",
      title: "",
      message: "",
      platform: "all",
      affectedVersions: [],
      targetRegions: [],
      forceUpdateUrl: "",
      maintenanceStartTime: "",
      maintenanceEndTime: ""
    });
  };

  // Helper functions
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
      case 'released':
        return 'bg-green-100 text-green-800';
      case 'paused':
      case 'testing':
        return 'bg-yellow-100 text-yellow-800';
      case 'draft':
        return 'bg-gray-100 text-gray-800';
      case 'archived':
      case 'rolled_back':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'ios':
        return '🍎';
      case 'android':
        return '🤖';
      case 'web':
        return '🌐';
      default:
        return '📱';
    }
  };

  return (
    <div className="container mx-auto py-6 space-y-6" data-testid="mobile-app-admin-console">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3" data-testid="page-title">
            <Smartphone className="w-8 h-8 text-blue-600" />
            Mobile App Release Management
          </h1>
          <p className="text-muted-foreground mt-2">
            Administrative control over mobile app deployment and configuration
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Select value={selectedPlatform} onValueChange={setSelectedPlatform} data-testid="platform-filter">
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Platform" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Platforms</SelectItem>
              <SelectItem value="ios">iOS</SelectItem>
              <SelectItem value="android">Android</SelectItem>
              <SelectItem value="web">Web</SelectItem>
            </SelectContent>
          </Select>
          <Button 
            variant="outline" 
            onClick={() => queryClient.invalidateQueries()}
            data-testid="refresh-button"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Emergency Controls Alert */}
      {emergencyControls.some((control: EmergencyControl) => control.isActive) && (
        <Alert className="border-red-200 bg-red-50" data-testid="emergency-alert">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <AlertTitle className="text-red-800">Emergency Controls Active</AlertTitle>
          <AlertDescription className="text-red-700">
            {emergencyControls.filter((control: EmergencyControl) => control.isActive).length} emergency control(s) are currently active. 
            Check the Emergency Controls tab for details.
          </AlertDescription>
        </Alert>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-6 w-full" data-testid="admin-tabs">
          <TabsTrigger value="dashboard" className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            Dashboard
          </TabsTrigger>
          <TabsTrigger value="feature-flags" className="flex items-center gap-2">
            <Flag className="w-4 h-4" />
            Feature Flags
          </TabsTrigger>
          <TabsTrigger value="releases" className="flex items-center gap-2">
            <Rocket className="w-4 h-4" />
            Releases
          </TabsTrigger>
          <TabsTrigger value="remote-config" className="flex items-center gap-2">
            <Settings className="w-4 h-4" />
            Remote Config
          </TabsTrigger>
          <TabsTrigger value="emergency" className="flex items-center gap-2">
            <Shield className="w-4 h-4" />
            Emergency
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-2">
            <Activity className="w-4 h-4" />
            Analytics
          </TabsTrigger>
        </TabsList>

        {/* Dashboard Tab */}
        <TabsContent value="dashboard" className="space-y-6">
          {dashboardLoading ? (
            <div className="text-center py-8">Loading dashboard...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Feature Flags Summary */}
              <Card data-testid="feature-flags-summary">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Flag className="w-5 h-5 text-blue-600" />
                    Feature Flags
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{dashboardData?.featureFlags?.total || 0}</div>
                  <div className="text-sm text-muted-foreground">
                    {dashboardData?.featureFlags?.active || 0} active, {dashboardData?.featureFlags?.scheduled || 0} scheduled
                  </div>
                  {dashboardData?.featureFlags?.emergency > 0 && (
                    <Badge variant="destructive" className="mt-2">
                      {dashboardData.featureFlags.emergency} emergency stops
                    </Badge>
                  )}
                </CardContent>
              </Card>

              {/* Releases Summary */}
              <Card data-testid="releases-summary">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Rocket className="w-5 h-5 text-green-600" />
                    App Releases
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{dashboardData?.releases?.totalReleases || 0}</div>
                  <div className="text-sm text-muted-foreground">
                    {dashboardData?.releases?.live || 0} live, {dashboardData?.releases?.pendingApproval || 0} pending
                  </div>
                </CardContent>
              </Card>

              {/* Emergency Controls Summary */}
              <Card data-testid="emergency-summary">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Shield className="w-5 h-5 text-red-600" />
                    Emergency Controls
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{dashboardData?.emergencyControls?.active?.length || 0}</div>
                  <div className="text-sm text-muted-foreground">
                    {dashboardData?.emergencyControls?.killSwitches || 0} kill switches, 
                    {dashboardData?.emergencyControls?.forceUpdates || 0} force updates
                  </div>
                </CardContent>
              </Card>

              {/* Analytics Summary */}
              <Card data-testid="analytics-summary">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Users className="w-5 h-5 text-purple-600" />
                    Active Users
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{dashboardData?.summary?.totalActiveUsers?.toLocaleString() || '0'}</div>
                  <div className="text-sm text-muted-foreground">
                    Crash rate: {((dashboardData?.summary?.crashRate || 0) * 100).toFixed(2)}%
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        {/* Feature Flags Tab */}
        <TabsContent value="feature-flags" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-semibold">Feature Flag Management</h2>
            <Button 
              onClick={() => setFeatureFlagDialog(true)}
              data-testid="create-feature-flag-button"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Feature Flag
            </Button>
          </div>

          {flagsLoading ? (
            <div className="text-center py-8">Loading feature flags...</div>
          ) : (
            <div className="grid gap-4">
              {featureFlags.map((flag: FeatureFlag) => (
                <Card key={flag.id} data-testid={`feature-flag-${flag.id}`}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="flex items-center gap-3">
                          {flag.flagKey}
                          <Badge className={getStatusColor(flag.status)}>
                            {flag.status}
                          </Badge>
                          {flag.emergencyStop && (
                            <Badge variant="destructive">Emergency Stop</Badge>
                          )}
                        </CardTitle>
                        <CardDescription className="mt-2">
                          {flag.description}
                        </CardDescription>
                      </div>
                      <div className="flex items-center gap-2">
                        {flag.status === 'active' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => emergencyStopFlagMutation.mutate({ 
                              id: flag.id, 
                              reason: 'Admin emergency stop' 
                            })}
                            data-testid={`emergency-stop-${flag.id}`}
                          >
                            <AlertTriangle className="w-4 h-4 mr-2" />
                            Emergency Stop
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setEditingFlag(flag);
                            setFlagFormData({
                              flagKey: flag.flagKey,
                              flagName: flag.flagName,
                              description: flag.description,
                              rolloutType: flag.rolloutType,
                              rolloutPercentage: flag.rolloutPercentage,
                              targetPlatforms: flag.targetPlatforms,
                              targetVersions: flag.targetVersions,
                              targetUserSegments: flag.targetUserSegments,
                              targetRegions: flag.targetRegions,
                              rolloutStartDate: flag.rolloutStartDate || "",
                              rolloutEndDate: flag.rolloutEndDate || ""
                            });
                            setFeatureFlagDialog(true);
                          }}
                          data-testid={`edit-flag-${flag.id}`}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="font-medium">Rollout:</span>
                        <div className="mt-1">
                          <Progress value={flag.rolloutPercentage} className="h-2" />
                          <span className="text-xs text-muted-foreground">
                            {flag.rolloutPercentage}%
                          </span>
                        </div>
                      </div>
                      <div>
                        <span className="font-medium">Type:</span>
                        <div className="text-muted-foreground">{flag.rolloutType}</div>
                      </div>
                      <div>
                        <span className="font-medium">Platforms:</span>
                        <div className="flex gap-1 mt-1">
                          {flag.targetPlatforms.map(platform => (
                            <span key={platform} className="text-xs">
                              {getPlatformIcon(platform)}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <span className="font-medium">System Value:</span>
                        <div className="text-muted-foreground">
                          {flag.currentValue ? 'Enabled' : 'Disabled'}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* App Releases Tab */}
        <TabsContent value="releases" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-semibold">App Release Management</h2>
            <Button 
              onClick={() => setReleaseDialog(true)}
              data-testid="create-release-button"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Release
            </Button>
          </div>

          {releasesLoading ? (
            <div className="text-center py-8">Loading releases...</div>
          ) : (
            <div className="grid gap-4">
              {appReleases.map((release: AppRelease) => (
                <Card key={release.id} data-testid={`release-${release.id}`}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="flex items-center gap-3">
                          {getPlatformIcon(release.platform)}
                          {release.releaseName} ({release.releaseVersion})
                          <Badge className={getStatusColor(release.status)}>
                            {release.status}
                          </Badge>
                          {release.forceUpdate && (
                            <Badge variant="outline">Force Update</Badge>
                          )}
                        </CardTitle>
                        <CardDescription className="mt-2">
                          {release.platform} • {release.channel} channel
                        </CardDescription>
                      </div>
                      <div className="flex items-center gap-2">
                        {release.status === 'released' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => rollbackReleaseMutation.mutate({ 
                              id: release.id, 
                              reason: 'Admin rollback' 
                            })}
                            data-testid={`rollback-${release.id}`}
                          >
                            <RotateCcw className="w-4 h-4 mr-2" />
                            Rollback
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="font-medium">Rollout:</span>
                        <div className="mt-1">
                          <Progress value={release.rolloutPercentage} className="h-2" />
                          <span className="text-xs text-muted-foreground">
                            {release.rolloutPercentage}%
                          </span>
                        </div>
                      </div>
                      <div>
                        <span className="font-medium">Build:</span>
                        <div className="text-muted-foreground">{release.buildNumber || 'N/A'}</div>
                      </div>
                      <div>
                        <span className="font-medium">Min Version:</span>
                        <div className="text-muted-foreground">{release.minimumSupportedVersion || 'N/A'}</div>
                      </div>
                      <div>
                        <span className="font-medium">Released:</span>
                        <div className="text-muted-foreground">
                          {release.releaseDate ? new Date(release.releaseDate).toLocaleDateString() : 'Not released'}
                        </div>
                      </div>
                    </div>
                    {release.releaseNotes && (
                      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                        <span className="font-medium text-sm">Release Notes:</span>
                        <p className="text-sm text-muted-foreground mt-1">{release.releaseNotes}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Remote Config Tab */}
        <TabsContent value="remote-config" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-semibold">Remote Configuration</h2>
            <Button 
              onClick={() => setConfigDialog(true)}
              data-testid="create-config-button"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Config
            </Button>
          </div>

          {configsLoading ? (
            <div className="text-center py-8">Loading remote configs...</div>
          ) : (
            <div className="grid gap-4">
              {remoteConfigs.map((config: RemoteConfig) => (
                <Card key={config.id} data-testid={`config-${config.id}`}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="flex items-center gap-3">
                          {config.configKey}
                          <Badge variant={config.isActive ? 'default' : 'secondary'}>
                            {config.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                          <Badge variant="outline">{config.configType}</Badge>
                        </CardTitle>
                        <CardDescription className="mt-2">
                          {config.description || 'No description'}
                        </CardDescription>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEditingConfig(config);
                          setConfigFormData({
                            configKey: config.configKey,
                            configValue: config.configValue,
                            configType: config.configType,
                            scope: config.scope,
                            platform: config.platform,
                            description: config.description || "",
                            minAppVersion: config.minAppVersion || "",
                            maxAppVersion: config.maxAppVersion || "",
                            userSegments: config.userSegments,
                            regions: config.regions,
                            defaultValue: config.defaultValue || ""
                          });
                          setConfigDialog(true);
                        }}
                        data-testid={`edit-config-${config.id}`}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="font-medium">Value:</span>
                        <div className="text-muted-foreground font-mono text-xs mt-1 p-2 bg-gray-50 rounded">
                          {config.configValue}
                        </div>
                      </div>
                      <div>
                        <span className="font-medium">Scope:</span>
                        <div className="text-muted-foreground">{config.scope}</div>
                      </div>
                      <div>
                        <span className="font-medium">Platform:</span>
                        <div className="text-muted-foreground">
                          {getPlatformIcon(config.platform)} {config.platform}
                        </div>
                      </div>
                      <div>
                        <span className="font-medium">Last Validated:</span>
                        <div className="text-muted-foreground">
                          {config.lastValidated ? new Date(config.lastValidated).toLocaleDateString() : 'Never'}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Emergency Controls Tab */}
        <TabsContent value="emergency" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-semibold">Emergency Controls</h2>
            <Button 
              onClick={() => setEmergencyDialog(true)}
              variant="destructive"
              data-testid="create-emergency-button"
            >
              <AlertTriangle className="w-4 h-4 mr-2" />
              Activate Emergency Control
            </Button>
          </div>

          {emergencyLoading ? (
            <div className="text-center py-8">Loading emergency controls...</div>
          ) : (
            <div className="grid gap-4">
              {emergencyControls.map((control: EmergencyControl) => (
                <Card key={control.id} className={control.isActive ? 'border-red-200 bg-red-50' : ''} data-testid={`emergency-${control.id}`}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="flex items-center gap-3">
                          <AlertTriangle className={`w-5 h-5 ${control.isActive ? 'text-red-600' : 'text-gray-400'}`} />
                          {control.title}
                          <Badge variant={control.isActive ? 'destructive' : 'secondary'}>
                            {control.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                          <Badge variant="outline">{control.controlType}</Badge>
                        </CardTitle>
                        <CardDescription className="mt-2">
                          {control.message || 'No message provided'}
                        </CardDescription>
                      </div>
                      {control.isActive && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => deactivateEmergencyControlMutation.mutate(control.id)}
                          data-testid={`deactivate-emergency-${control.id}`}
                        >
                          Deactivate
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="font-medium">Platform:</span>
                        <div className="text-muted-foreground">
                          {getPlatformIcon(control.platform)} {control.platform}
                        </div>
                      </div>
                      <div>
                        <span className="font-medium">Affected Versions:</span>
                        <div className="text-muted-foreground">
                          {control.affectedVersions.length ? control.affectedVersions.join(', ') : 'All versions'}
                        </div>
                      </div>
                      <div>
                        <span className="font-medium">Regions:</span>
                        <div className="text-muted-foreground">
                          {control.targetRegions.length ? control.targetRegions.join(', ') : 'All regions'}
                        </div>
                      </div>
                      <div>
                        <span className="font-medium">Activated:</span>
                        <div className="text-muted-foreground">
                          {control.activatedAt ? new Date(control.activatedAt).toLocaleString() : 'Not activated'}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-semibold">Mobile App Analytics</h2>
            <Select value={timeframe} onValueChange={setTimeframe} data-testid="timeframe-filter">
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Timeframe" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="24h">24 Hours</SelectItem>
                <SelectItem value="7d">7 Days</SelectItem>
                <SelectItem value="30d">30 Days</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {analyticsLoading ? (
            <div className="text-center py-8">Loading analytics...</div>
          ) : analytics ? (
            <div className="space-y-6">
              {/* Key Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card data-testid="total-users-metric">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Users className="w-5 h-5 text-blue-600" />
                      Total Active Users
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">{analytics.totalActiveUsers.toLocaleString()}</div>
                  </CardContent>
                </Card>

                <Card data-testid="crash-rate-metric">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-red-600" />
                      Crash Rate
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">{(analytics.crashRate * 100).toFixed(2)}%</div>
                  </CardContent>
                </Card>

                <Card data-testid="session-duration-metric">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Clock className="w-5 h-5 text-green-600" />
                      Avg Session Duration
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">{Math.round(analytics.averageSessionDuration)}s</div>
                  </CardContent>
                </Card>

                <Card data-testid="version-distribution-metric">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Target className="w-5 h-5 text-purple-600" />
                      Version Distribution
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {Object.entries(analytics.versionDistribution).slice(0, 3).map(([version, count]) => (
                        <div key={version} className="flex justify-between text-sm">
                          <span>{version}:</span>
                          <span className="font-medium">{String(count)}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Feature Flag Usage */}
              <Card data-testid="feature-flag-usage-chart">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Flag className="w-5 h-5" />
                    Feature Flag Usage
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analytics.featureFlagUsage.map((flag: any, index: number) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <div className="font-medium">{flag.flagName}</div>
                          <div className="text-sm text-muted-foreground">{flag.flagKey}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium">{flag.userCount.toLocaleString()} users</div>
                          <div className="text-sm text-muted-foreground">
                            {flag.rolloutPercentage}% rollout • {(flag.conversionRate * 100).toFixed(1)}% conversion
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Release Metrics */}
              <Card data-testid="release-metrics-chart">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Rocket className="w-5 h-5" />
                    Release Performance
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analytics.releaseMetrics.map((release: any, index: number) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <span className="text-lg">{getPlatformIcon(release.platform)}</span>
                          <div>
                            <div className="font-medium">{release.version}</div>
                            <div className="text-sm text-muted-foreground">{release.platform}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium">{(release.adoptionRate * 100).toFixed(1)}% adoption</div>
                          <div className="text-sm text-muted-foreground">
                            {release.crashCount} crashes • Score: {release.performanceScore}/100
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <div className="text-center py-8">No analytics data available</div>
          )}
        </TabsContent>
      </Tabs>

      {/* Feature Flag Dialog */}
      <Dialog open={featureFlagDialog} onOpenChange={setFeatureFlagDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto" data-testid="feature-flag-dialog">
          <DialogHeader>
            <DialogTitle>
              {editingFlag ? 'Edit Feature Flag' : 'Create Feature Flag'}
            </DialogTitle>
            <DialogDescription>
              Configure feature flag settings and rollout strategy
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="flag-key">Flag Key</Label>
                <Input
                  id="flag-key"
                  value={flagFormData.flagKey}
                  onChange={(e) => setFlagFormData(prev => ({ ...prev, flagKey: e.target.value }))}
                  placeholder="FF_NEW_FEATURE"
                  data-testid="flag-key-input"
                />
              </div>
              <div>
                <Label htmlFor="flag-name">Flag Name</Label>
                <Input
                  id="flag-name"
                  value={flagFormData.flagName}
                  onChange={(e) => setFlagFormData(prev => ({ ...prev, flagName: e.target.value }))}
                  placeholder="New Feature"
                  data-testid="flag-name-input"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="flag-description">Description</Label>
              <Textarea
                id="flag-description"
                value={flagFormData.description}
                onChange={(e) => setFlagFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Describe what this feature flag controls"
                data-testid="flag-description-input"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="rollout-type">Rollout Type</Label>
                <Select 
                  value={flagFormData.rolloutType} 
                  onValueChange={(value: any) => setFlagFormData(prev => ({ ...prev, rolloutType: value }))}
                >
                  <SelectTrigger data-testid="rollout-type-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="immediate">Immediate</SelectItem>
                    <SelectItem value="gradual">Gradual</SelectItem>
                    <SelectItem value="targeted">Targeted</SelectItem>
                    <SelectItem value="scheduled">Scheduled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="rollout-percentage">Rollout Percentage</Label>
                <Input
                  id="rollout-percentage"
                  type="number"
                  min="0"
                  max="100"
                  value={flagFormData.rolloutPercentage}
                  onChange={(e) => setFlagFormData(prev => ({ ...prev, rolloutPercentage: parseInt(e.target.value) || 0 }))}
                  data-testid="rollout-percentage-input"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFeatureFlagDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={() => {
                if (editingFlag) {
                  updateFeatureFlagMutation.mutate({ 
                    id: editingFlag.id, 
                    data: flagFormData 
                  });
                } else {
                  createFeatureFlagMutation.mutate(flagFormData);
                }
              }}
              data-testid="save-feature-flag-button"
            >
              {editingFlag ? 'Update' : 'Create'} Feature Flag
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* App Release Dialog */}
      <Dialog open={releaseDialog} onOpenChange={setReleaseDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto" data-testid="release-dialog">
          <DialogHeader>
            <DialogTitle>
              {editingRelease ? 'Edit App Release' : 'Create App Release'}
            </DialogTitle>
            <DialogDescription>
              Configure app release settings and deployment strategy
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="release-version">Release Version</Label>
                <Input
                  id="release-version"
                  value={releaseFormData.releaseVersion}
                  onChange={(e) => setReleaseFormData(prev => ({ ...prev, releaseVersion: e.target.value }))}
                  placeholder="1.0.0"
                  data-testid="release-version-input"
                />
              </div>
              <div>
                <Label htmlFor="release-name">Release Name</Label>
                <Input
                  id="release-name"
                  value={releaseFormData.releaseName}
                  onChange={(e) => setReleaseFormData(prev => ({ ...prev, releaseName: e.target.value }))}
                  placeholder="Major Update"
                  data-testid="release-name-input"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="release-platform">Platform</Label>
                <Select 
                  value={releaseFormData.platform} 
                  onValueChange={(value: any) => setReleaseFormData(prev => ({ ...prev, platform: value }))}
                >
                  <SelectTrigger data-testid="release-platform-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Platforms</SelectItem>
                    <SelectItem value="ios">iOS</SelectItem>
                    <SelectItem value="android">Android</SelectItem>
                    <SelectItem value="web">Web</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="release-channel">Channel</Label>
                <Select 
                  value={releaseFormData.channel} 
                  onValueChange={(value: any) => setReleaseFormData(prev => ({ ...prev, channel: value }))}
                >
                  <SelectTrigger data-testid="release-channel-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="development">Development</SelectItem>
                    <SelectItem value="staging">Staging</SelectItem>
                    <SelectItem value="beta">Beta</SelectItem>
                    <SelectItem value="production">Production</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="release-notes">Release Notes</Label>
              <Textarea
                id="release-notes"
                value={releaseFormData.releaseNotes}
                onChange={(e) => setReleaseFormData(prev => ({ ...prev, releaseNotes: e.target.value }))}
                placeholder="Describe the changes in this release"
                data-testid="release-notes-input"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="min-version">Minimum Supported Version</Label>
                <Input
                  id="min-version"
                  value={releaseFormData.minimumSupportedVersion}
                  onChange={(e) => setReleaseFormData(prev => ({ ...prev, minimumSupportedVersion: e.target.value }))}
                  placeholder="0.9.0"
                  data-testid="min-version-input"
                />
              </div>
              <div>
                <Label htmlFor="release-rollout-percentage">Rollout Percentage</Label>
                <Input
                  id="release-rollout-percentage"
                  type="number"
                  min="0"
                  max="100"
                  value={releaseFormData.rolloutPercentage}
                  onChange={(e) => setReleaseFormData(prev => ({ ...prev, rolloutPercentage: parseInt(e.target.value) || 0 }))}
                  data-testid="release-rollout-percentage-input"
                />
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="force-update"
                checked={releaseFormData.forceUpdate}
                onCheckedChange={(checked) => setReleaseFormData(prev => ({ ...prev, forceUpdate: checked }))}
                data-testid="force-update-switch"
              />
              <Label htmlFor="force-update">Force Update Required</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReleaseDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={() => createAppReleaseMutation.mutate(releaseFormData)}
              data-testid="save-release-button"
            >
              Create Release
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Remote Config Dialog */}
      <Dialog open={configDialog} onOpenChange={setConfigDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto" data-testid="config-dialog">
          <DialogHeader>
            <DialogTitle>
              {editingConfig ? 'Edit Remote Config' : 'Create Remote Config'}
            </DialogTitle>
            <DialogDescription>
              Configure remote application settings and parameters
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="config-key">Config Key</Label>
                <Input
                  id="config-key"
                  value={configFormData.configKey}
                  onChange={(e) => setConfigFormData(prev => ({ ...prev, configKey: e.target.value }))}
                  placeholder="app_theme_color"
                  data-testid="config-key-input"
                />
              </div>
              <div>
                <Label htmlFor="config-type">Config Type</Label>
                <Select 
                  value={configFormData.configType} 
                  onValueChange={(value: any) => setConfigFormData(prev => ({ ...prev, configType: value }))}
                >
                  <SelectTrigger data-testid="config-type-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="string">String</SelectItem>
                    <SelectItem value="number">Number</SelectItem>
                    <SelectItem value="boolean">Boolean</SelectItem>
                    <SelectItem value="json">JSON</SelectItem>
                    <SelectItem value="color">Color</SelectItem>
                    <SelectItem value="url">URL</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="config-value">Config Value</Label>
              <Textarea
                id="config-value"
                value={configFormData.configValue}
                onChange={(e) => setConfigFormData(prev => ({ ...prev, configValue: e.target.value }))}
                placeholder="Enter the configuration value"
                data-testid="config-value-input"
              />
            </div>
            <div>
              <Label htmlFor="config-description">Description</Label>
              <Textarea
                id="config-description"
                value={configFormData.description}
                onChange={(e) => setConfigFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Describe this configuration setting"
                data-testid="config-description-input"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="config-scope">Scope</Label>
                <Select 
                  value={configFormData.scope} 
                  onValueChange={(value: any) => setConfigFormData(prev => ({ ...prev, scope: value }))}
                >
                  <SelectTrigger data-testid="config-scope-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="global">Global</SelectItem>
                    <SelectItem value="platform">Platform</SelectItem>
                    <SelectItem value="version">Version</SelectItem>
                    <SelectItem value="user_segment">User Segment</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="config-platform">Platform</Label>
                <Select 
                  value={configFormData.platform} 
                  onValueChange={(value: any) => setConfigFormData(prev => ({ ...prev, platform: value }))}
                >
                  <SelectTrigger data-testid="config-platform-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Platforms</SelectItem>
                    <SelectItem value="ios">iOS</SelectItem>
                    <SelectItem value="android">Android</SelectItem>
                    <SelectItem value="web">Web</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="min-app-version">Min App Version</Label>
                <Input
                  id="min-app-version"
                  value={configFormData.minAppVersion}
                  onChange={(e) => setConfigFormData(prev => ({ ...prev, minAppVersion: e.target.value }))}
                  placeholder="1.0.0"
                  data-testid="min-app-version-input"
                />
              </div>
              <div>
                <Label htmlFor="max-app-version">Max App Version</Label>
                <Input
                  id="max-app-version"
                  value={configFormData.maxAppVersion}
                  onChange={(e) => setConfigFormData(prev => ({ ...prev, maxAppVersion: e.target.value }))}
                  placeholder="2.0.0"
                  data-testid="max-app-version-input"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="default-value">Default Value</Label>
              <Input
                id="default-value"
                value={configFormData.defaultValue}
                onChange={(e) => setConfigFormData(prev => ({ ...prev, defaultValue: e.target.value }))}
                placeholder="Fallback value if config is unavailable"
                data-testid="default-value-input"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfigDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={() => {
                if (editingConfig) {
                  updateRemoteConfigMutation.mutate({ 
                    id: editingConfig.id, 
                    data: configFormData 
                  });
                } else {
                  createRemoteConfigMutation.mutate(configFormData);
                }
              }}
              data-testid="save-config-button"
            >
              {editingConfig ? 'Update' : 'Create'} Config
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Emergency Control Dialog */}
      <Dialog open={emergencyDialog} onOpenChange={setEmergencyDialog}>
        <DialogContent className="max-w-2xl" data-testid="emergency-dialog">
          <DialogHeader>
            <DialogTitle className="text-red-600 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              Activate Emergency Control
            </DialogTitle>
            <DialogDescription>
              This will immediately affect live applications. Use with extreme caution.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="emergency-type">Control Type</Label>
              <Select 
                value={emergencyFormData.controlType} 
                onValueChange={(value: any) => setEmergencyFormData(prev => ({ ...prev, controlType: value }))}
              >
                <SelectTrigger data-testid="emergency-type-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="kill_switch">Kill Switch</SelectItem>
                  <SelectItem value="forced_update">Forced Update</SelectItem>
                  <SelectItem value="maintenance_mode">Maintenance Mode</SelectItem>
                  <SelectItem value="feature_rollback">Feature Rollback</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="emergency-title">Title</Label>
              <Input
                id="emergency-title"
                value={emergencyFormData.title}
                onChange={(e) => setEmergencyFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Emergency Control Title"
                data-testid="emergency-title-input"
              />
            </div>
            <div>
              <Label htmlFor="emergency-message">Message</Label>
              <Textarea
                id="emergency-message"
                value={emergencyFormData.message}
                onChange={(e) => setEmergencyFormData(prev => ({ ...prev, message: e.target.value }))}
                placeholder="Message to display to users"
                data-testid="emergency-message-input"
              />
            </div>
            <div>
              <Label htmlFor="emergency-platform">Platform</Label>
              <Select 
                value={emergencyFormData.platform} 
                onValueChange={(value: any) => setEmergencyFormData(prev => ({ ...prev, platform: value }))}
              >
                <SelectTrigger data-testid="emergency-platform-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Platforms</SelectItem>
                  <SelectItem value="ios">iOS</SelectItem>
                  <SelectItem value="android">Android</SelectItem>
                  <SelectItem value="web">Web</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {emergencyFormData.controlType === 'forced_update' && (
              <div>
                <Label htmlFor="force-update-url">Force Update URL</Label>
                <Input
                  id="force-update-url"
                  value={emergencyFormData.forceUpdateUrl}
                  onChange={(e) => setEmergencyFormData(prev => ({ ...prev, forceUpdateUrl: e.target.value }))}
                  placeholder="https://app-store-url"
                  data-testid="force-update-url-input"
                />
              </div>
            )}
            {emergencyFormData.controlType === 'maintenance_mode' && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="maintenance-start">Maintenance Start</Label>
                  <Input
                    id="maintenance-start"
                    type="datetime-local"
                    value={emergencyFormData.maintenanceStartTime}
                    onChange={(e) => setEmergencyFormData(prev => ({ ...prev, maintenanceStartTime: e.target.value }))}
                    data-testid="maintenance-start-input"
                  />
                </div>
                <div>
                  <Label htmlFor="maintenance-end">Maintenance End</Label>
                  <Input
                    id="maintenance-end"
                    type="datetime-local"
                    value={emergencyFormData.maintenanceEndTime}
                    onChange={(e) => setEmergencyFormData(prev => ({ ...prev, maintenanceEndTime: e.target.value }))}
                    data-testid="maintenance-end-input"
                  />
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEmergencyDialog(false)}>
              Cancel
            </Button>
            <Button 
              variant="destructive"
              onClick={() => createEmergencyControlMutation.mutate(emergencyFormData)}
              data-testid="activate-emergency-button"
            >
              Activate Emergency Control
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}