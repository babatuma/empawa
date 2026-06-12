import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Shield, Settings2, Eye, Edit, Save, RotateCcw, Users, Zap,
  CheckCircle, AlertTriangle, Clock, TrendingUp, BarChart3,
  UserCheck, HandHeart, MessageCircle, FileText
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

interface SetupOversightSettings {
  autoAssistance: {
    enabled: boolean;
    timeThreshold: number; // days before offering help
    completionThreshold: number; // % completion before triggering
  };
  notifications: {
    slackWebhook?: string;
    emailAlerts: boolean;
    smsAlerts: boolean;
  };
  consentSettings: {
    defaultConsentText: string;
    requireExplicitConsent: boolean;
    auditRetentionDays: number;
  };
  ambassadorRoles: {
    canEditBusinessInfo: boolean;
    canSetupPayments: boolean; 
    canAddProducts: boolean;
    canConfigureSettings: boolean;
  };
}

interface OnBehalfAction {
  id: string;
  sellerId: string;
  sellerName: string;
  ambassadorId: string;
  ambassadorName: string;
  actionType: string;
  actionDescription: string;
  consentStatus: 'pending' | 'approved' | 'denied' | 'expired';
  requestedAt: string;
  respondedAt?: string;
  completedAt?: string;
  auditTrail: Array<{
    timestamp: string;
    action: string;
    details: string;
  }>;
}

interface SetupAnalytics {
  completionRates: {
    overall: number;
    byBusinessType: Record<string, number>;
    byRegion: Record<string, number>;
    byAmbassador: Record<string, number>;
  };
  timeToComplete: {
    average: number;
    byCapability: Record<string, number>;
    trends: Array<{ date: string; avgTime: number }>;
  };
  assistanceEffectiveness: {
    successRateWithHelp: number;
    successRateWithoutHelp: number;
    avgTimeReduction: number;
    mostEffectiveActions: string[];
  };
  ambassadorPerformance: Array<{
    ambassadorId: string;
    ambassadorName: string;
    sellersAssisted: number;
    completionRate: number;
    avgResponseTime: number;
    satisfaction: number;
  }>;
}

export default function AdminSetupOversight() {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedAction, setSelectedAction] = useState<OnBehalfAction | null>(null);
  const [showActionDetails, setShowActionDetails] = useState(false);
  const [settingsChanged, setSettingsChanged] = useState(false);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch setup oversight settings
  const { data: settings, isLoading: settingsLoading } = useQuery<SetupOversightSettings>({
    queryKey: ['/api/admin/setup-oversight/settings']
  });

  // Fetch on-behalf actions
  const { data: onBehalfActions = [], isLoading: actionsLoading } = useQuery<OnBehalfAction[]>({
    queryKey: ['/api/admin/setup-oversight/on-behalf-actions'],
    refetchInterval: 30000
  });

  // Fetch setup analytics
  const { data: analytics, isLoading: analyticsLoading } = useQuery<SetupAnalytics>({
    queryKey: ['/api/admin/setup-oversight/analytics']
  });

  // Update settings mutation
  const updateSettingsMutation = useMutation({
    mutationFn: (newSettings: SetupOversightSettings) =>
      apiRequest('/api/admin/setup-oversight/settings', 'PUT', newSettings),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/setup-oversight/settings'] });
      setSettingsChanged(false);
      toast({
        title: "✅ Settings Updated",
        description: "Setup oversight settings have been saved successfully."
      });
    },
    onError: (error: any) => {
      toast({
        description: error.message || 'Failed to update settings',
        variant: 'destructive'
      });
    }
  });

  // Approve/deny on-behalf action
  const respondToActionMutation = useMutation({
    mutationFn: (data: { actionId: string; response: 'approve' | 'deny'; notes?: string }) =>
      apiRequest(`/api/admin/setup-oversight/on-behalf-actions/${data.actionId}/respond`, 'POST', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/setup-oversight/on-behalf-actions'] });
      setShowActionDetails(false);
      toast({
        title: "✅ Response Recorded",
        description: "Your response to the assistance request has been processed."
      });
    }
  });

  const [localSettings, setLocalSettings] = useState<SetupOversightSettings | null>(null);

  useEffect(() => {
    if (settings && !localSettings) {
      setLocalSettings(settings);
    }
  }, [settings, localSettings]);

  const updateLocalSetting = (path: string, value: any) => {
    if (!localSettings) return;
    
    const keys = path.split('.');
    const newSettings = { ...localSettings };
    let current: any = newSettings;
    
    for (let i = 0; i < keys.length - 1; i++) {
      current = current[keys[i]];
    }
    current[keys[keys.length - 1]] = value;
    
    setLocalSettings(newSettings);
    setSettingsChanged(true);
  };

  const getActionStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'denied': return 'bg-red-100 text-red-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'expired': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (settingsLoading || !localSettings) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4" data-testid="loading-spinner"></div>
          <p className="text-gray-500" data-testid="loading-message">Loading oversight settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="px-4 py-6 mx-auto max-w-7xl sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white" data-testid="admin-setup-oversight-title">
              Setup Oversight & Analytics
            </h1>
            <p className="mt-2 text-gray-600 dark:text-gray-400" data-testid="page-description">
              Configure ambassador permissions, on-behalf actions, and analyze setup performance
            </p>
          </div>
          
          {settingsChanged && (
            <div className="flex space-x-2">
              <Button
                variant="outline"
                onClick={() => {
                  setLocalSettings(settings || null);
                  setSettingsChanged(false);
                }}
                data-testid="revert-changes"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Revert
              </Button>
              <Button
                onClick={() => updateSettingsMutation.mutate(localSettings)}
                disabled={updateSettingsMutation.isPending}
                data-testid="save-settings"
              >
                <Save className="w-4 h-4 mr-2" />
                {updateSettingsMutation.isPending ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          )}
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="settings" data-testid="tab-settings">Settings</TabsTrigger>
            <TabsTrigger value="actions" data-testid="tab-actions">On-Behalf Actions</TabsTrigger>
            <TabsTrigger value="analytics" data-testid="tab-analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white" data-testid="overall-completion-card">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-blue-100 text-sm font-medium" data-testid="overall-completion-label">Overall Completion</p>
                      <p className="text-3xl font-bold" data-testid="overall-completion">
                        {analytics?.completionRates.overall || 0}%
                      </p>
                    </div>
                    <CheckCircle className="w-8 h-8 text-blue-200" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white" data-testid="avg-time-complete-card">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-green-100 text-sm font-medium" data-testid="avg-time-complete-label">Avg. Time to Complete</p>
                      <p className="text-3xl font-bold" data-testid="avg-time-complete">
                        {analytics?.timeToComplete.average || 0}d
                      </p>
                    </div>
                    <Clock className="w-8 h-8 text-green-200" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-purple-100 text-sm font-medium">Success w/ Help</p>
                      <p className="text-3xl font-bold" data-testid="success-with-help">
                        {analytics?.assistanceEffectiveness.successRateWithHelp || 0}%
                      </p>
                    </div>
                    <HandHeart className="w-8 h-8 text-purple-200" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-orange-100 text-sm font-medium">Pending Actions</p>
                      <p className="text-3xl font-bold" data-testid="pending-actions">
                        {onBehalfActions.filter(a => a.consentStatus === 'pending').length}
                      </p>
                    </div>
                    <AlertTriangle className="w-8 h-8 text-orange-200" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Zap className="w-5 h-5 text-yellow-500" />
                  <span>Recent On-Behalf Actions</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {onBehalfActions.slice(0, 5).map((action) => (
                    <div key={action.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium text-gray-900 dark:text-white">
                            {action.ambassadorName}
                          </span>
                          <span className="text-gray-500">wants to</span>
                          <span className="font-medium text-blue-600">{action.actionType.replace('-', ' ')}</span>
                          <span className="text-gray-500">for</span>
                          <span className="font-medium text-gray-900 dark:text-white">
                            {action.sellerName}
                          </span>
                        </div>
                        <div className="text-sm text-gray-500 mt-1">
                          {action.actionDescription}
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Badge className={getActionStatusColor(action.consentStatus)}>
                          {action.consentStatus}
                        </Badge>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedAction(action);
                            setShowActionDetails(true);
                          }}
                          data-testid={`view-action-${action.id}`}
                        >
                          <Eye className="w-3 h-3 mr-1" />
                          View
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              
              {/* Auto-Assistance Settings */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Settings2 className="w-5 h-5 text-blue-500" />
                    <span>Auto-Assistance</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="auto-assistance-enabled">Enable auto-assistance</Label>
                    <Switch
                      id="auto-assistance-enabled"
                      checked={localSettings.autoAssistance.enabled}
                      onCheckedChange={(checked) => updateLocalSetting('autoAssistance.enabled', checked)}
                      data-testid="auto-assistance-toggle"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="time-threshold">Days before offering help</Label>
                    <Input
                      id="time-threshold"
                      type="number"
                      min="1"
                      max="30"
                      value={localSettings.autoAssistance.timeThreshold}
                      onChange={(e) => updateLocalSetting('autoAssistance.timeThreshold', parseInt(e.target.value))}
                      data-testid="time-threshold-input"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="completion-threshold">Completion % threshold</Label>
                    <Input
                      id="completion-threshold" 
                      type="number"
                      min="0"
                      max="100"
                      value={localSettings.autoAssistance.completionThreshold}
                      onChange={(e) => updateLocalSetting('autoAssistance.completionThreshold', parseInt(e.target.value))}
                      data-testid="completion-threshold-input"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Ambassador Permissions */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <UserCheck className="w-5 h-5 text-green-500" />
                    <span>Ambassador Permissions</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="can-edit-business">Edit business info</Label>
                    <Switch
                      id="can-edit-business"
                      checked={localSettings.ambassadorRoles.canEditBusinessInfo}
                      onCheckedChange={(checked) => updateLocalSetting('ambassadorRoles.canEditBusinessInfo', checked)}
                      data-testid="can-edit-business-toggle"
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <Label htmlFor="can-setup-payments">Setup payments</Label>
                    <Switch
                      id="can-setup-payments"
                      checked={localSettings.ambassadorRoles.canSetupPayments}
                      onCheckedChange={(checked) => updateLocalSetting('ambassadorRoles.canSetupPayments', checked)}
                      data-testid="can-setup-payments-toggle"
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <Label htmlFor="can-add-products">Add products</Label>
                    <Switch
                      id="can-add-products" 
                      checked={localSettings.ambassadorRoles.canAddProducts}
                      onCheckedChange={(checked) => updateLocalSetting('ambassadorRoles.canAddProducts', checked)}
                      data-testid="can-add-products-toggle"
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <Label htmlFor="can-configure-settings">Configure settings</Label>
                    <Switch
                      id="can-configure-settings"
                      checked={localSettings.ambassadorRoles.canConfigureSettings}
                      onCheckedChange={(checked) => updateLocalSetting('ambassadorRoles.canConfigureSettings', checked)}
                      data-testid="can-configure-settings-toggle"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Consent Settings */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Shield className="w-5 h-5 text-red-500" />
                    <span>Consent & Audit</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="require-consent">Require explicit consent</Label>
                    <Switch
                      id="require-consent"
                      checked={localSettings.consentSettings.requireExplicitConsent}
                      onCheckedChange={(checked) => updateLocalSetting('consentSettings.requireExplicitConsent', checked)}
                      data-testid="require-consent-toggle"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="audit-retention">Audit retention (days)</Label>
                    <Input
                      id="audit-retention"
                      type="number"
                      min="30"
                      max="365"
                      value={localSettings.consentSettings.auditRetentionDays}
                      onChange={(e) => updateLocalSetting('consentSettings.auditRetentionDays', parseInt(e.target.value))}
                      data-testid="audit-retention-input"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="consent-text">Default consent text</Label>
                    <Textarea
                      id="consent-text"
                      value={localSettings.consentSettings.defaultConsentText}
                      onChange={(e) => updateLocalSetting('consentSettings.defaultConsentText', e.target.value)}
                      className="min-h-[100px]"
                      data-testid="consent-text-input"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Notification Settings */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <MessageCircle className="w-5 h-5 text-purple-500" />
                    <span>Notifications</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="email-alerts">Email alerts</Label>
                    <Switch
                      id="email-alerts"
                      checked={localSettings.notifications.emailAlerts}
                      onCheckedChange={(checked) => updateLocalSetting('notifications.emailAlerts', checked)}
                      data-testid="email-alerts-toggle"
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <Label htmlFor="sms-alerts">SMS alerts</Label>
                    <Switch
                      id="sms-alerts"
                      checked={localSettings.notifications.smsAlerts}
                      onCheckedChange={(checked) => updateLocalSetting('notifications.smsAlerts', checked)}
                      data-testid="sms-alerts-toggle"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="slack-webhook">Slack webhook URL</Label>
                    <Input
                      id="slack-webhook"
                      type="url"
                      placeholder="https://hooks.slack.com/..."
                      value={localSettings.notifications.slackWebhook || ''}
                      onChange={(e) => updateLocalSetting('notifications.slackWebhook', e.target.value)}
                      data-testid="slack-webhook-input"
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* On-Behalf Actions Tab */}
          <TabsContent value="actions" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Pending Consent Requests</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {actionsLoading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto mb-2"></div>
                      <p className="text-gray-500">Loading actions...</p>
                    </div>
                  ) : onBehalfActions.filter(a => a.consentStatus === 'pending').length === 0 ? (
                    <div className="text-center py-8">
                      <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">All caught up!</h3>
                      <p className="text-gray-500">No pending consent requests at the moment.</p>
                    </div>
                  ) : (
                    onBehalfActions
                      .filter(a => a.consentStatus === 'pending')
                      .map((action) => (
                        <Card key={action.id} className="border-yellow-200 bg-yellow-50 dark:bg-yellow-950/20">
                          <CardContent className="p-6">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center space-x-2 mb-2">
                                  <UserCheck className="w-4 h-4 text-blue-600" />
                                  <span className="font-semibold text-gray-900 dark:text-white">
                                    {action.ambassadorName}
                                  </span>
                                  <span className="text-gray-500">requests permission to</span>
                                  <Badge className="bg-blue-100 text-blue-800">
                                    {action.actionType.replace('-', ' ')}
                                  </Badge>
                                </div>
                                
                                <div className="space-y-2">
                                  <p className="text-gray-700 dark:text-gray-300">
                                    <strong>For:</strong> {action.sellerName}
                                  </p>
                                  <p className="text-gray-700 dark:text-gray-300">
                                    <strong>Description:</strong> {action.actionDescription}
                                  </p>
                                  <p className="text-sm text-gray-500">
                                    Requested {new Date(action.requestedAt).toLocaleString()}
                                  </p>
                                </div>
                              </div>
                              
                              <div className="flex space-x-2 ml-4">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-green-600 border-green-600 hover:bg-green-50"
                                  onClick={() => respondToActionMutation.mutate({
                                    actionId: action.id,
                                    response: 'approve'
                                  })}
                                  disabled={respondToActionMutation.isPending}
                                  data-testid={`approve-action-${action.id}`}
                                >
                                  <CheckCircle className="w-3 h-3 mr-1" />
                                  Approve
                                </Button>
                                
                                <Button
                                  size="sm"
                                  variant="outline" 
                                  className="text-red-600 border-red-600 hover:bg-red-50"
                                  onClick={() => respondToActionMutation.mutate({
                                    actionId: action.id,
                                    response: 'deny'
                                  })}
                                  disabled={respondToActionMutation.isPending}
                                  data-testid={`deny-action-${action.id}`}
                                >
                                  <AlertTriangle className="w-3 h-3 mr-1" />
                                  Deny
                                </Button>
                                
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    setSelectedAction(action);
                                    setShowActionDetails(true);
                                  }}
                                  data-testid={`details-action-${action.id}`}
                                >
                                  <FileText className="w-3 h-3 mr-1" />
                                  Details
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            {analyticsLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-500">Loading analytics...</p>
              </div>
            ) : (
              <div className="space-y-6">
                
                {/* Completion Rates by Business Type */}
                <Card data-testid="analytics-business-type-card">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <BarChart3 className="w-5 h-5 text-blue-500" />
                      <span>Completion Rates by Business Type</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {Object.entries(analytics?.completionRates.byBusinessType || {}).map(([type, rate]) => (
                        <div key={type}>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium capitalize">
                              {type.replace('_', ' ')}
                            </span>
                            <span className="text-sm font-semibold">{rate}%</span>
                          </div>
                          <Progress value={rate} className="h-2" data-testid={`business-type-progress-${type}`} />
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Ambassador Performance */}
                <Card data-testid="analytics-ambassador-performance-card">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <TrendingUp className="w-5 h-5 text-green-500" />
                      <span>Ambassador Performance</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {analytics?.ambassadorPerformance.map((ambassador) => (
                        <div key={ambassador.ambassadorId} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg" data-testid={`ambassador-performance-${ambassador.ambassadorId}`}>
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="font-semibold text-gray-900 dark:text-white">
                              {ambassador.ambassadorName}
                            </h4>
                            <Badge className="bg-blue-100 text-blue-800">
                              {ambassador.completionRate}% success rate
                            </Badge>
                          </div>
                          
                          <div className="grid grid-cols-3 gap-4 text-sm">
                            <div>
                              <p className="text-gray-500">Sellers Assisted</p>
                              <p className="font-semibold text-gray-900 dark:text-white">
                                {ambassador.sellersAssisted}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-500">Avg Response Time</p>
                              <p className="font-semibold text-gray-900 dark:text-white">
                                {ambassador.avgResponseTime}h
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-500">Satisfaction</p>
                              <p className="font-semibold text-gray-900 dark:text-white">
                                {ambassador.satisfaction}/5
                              </p>
                            </div>
                          </div>
                        </div>
                      )) || []}
                    </div>
                  </CardContent>
                </Card>

                {/* Assistance Effectiveness */}
                <Card data-testid="analytics-assistance-effectiveness-card">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <HandHeart className="w-5 h-5 text-purple-500" />
                      <span>Assistance Effectiveness</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Success Comparison</h4>
                        <div className="space-y-3">
                          <div>
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm text-gray-600">With Help</span>
                              <span className="text-sm font-semibold text-green-600">
                                {analytics?.assistanceEffectiveness.successRateWithHelp}%
                              </span>
                            </div>
                            <Progress value={analytics?.assistanceEffectiveness.successRateWithHelp} className="h-2" data-testid="success-rate-with-help-progress" />
                          </div>
                          
                          <div>
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm text-gray-600">Without Help</span>
                              <span className="text-sm font-semibold text-gray-600">
                                {analytics?.assistanceEffectiveness.successRateWithoutHelp}%
                              </span>
                            </div>
                            <Progress value={analytics?.assistanceEffectiveness.successRateWithoutHelp} className="h-2" data-testid="success-rate-without-help-progress" />
                          </div>
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Most Effective Actions</h4>
                        <div className="space-y-2">
                          {analytics?.assistanceEffectiveness.mostEffectiveActions.map((action, index) => (
                            <div key={index} className="flex items-center justify-between">
                              <span className="text-sm text-gray-600 capitalize">{action.replace('-', ' ')}</span>
                              <Badge className="bg-green-100 text-green-800 text-xs">High Impact</Badge>
                            </div>
                          )) || []}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Action Details Dialog */}
        <Dialog open={showActionDetails} onOpenChange={setShowActionDetails}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Action Details</DialogTitle>
            </DialogHeader>
            {selectedAction && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Ambassador</Label>
                    <p className="font-semibold">{selectedAction.ambassadorName}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Seller</Label>
                    <p className="font-semibold">{selectedAction.sellerName}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Action Type</Label>
                    <p className="font-semibold">{selectedAction.actionType.replace('-', ' ')}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Status</Label>
                    <Badge className={getActionStatusColor(selectedAction.consentStatus)}>
                      {selectedAction.consentStatus}
                    </Badge>
                  </div>
                </div>
                
                <div>
                  <Label className="text-sm font-medium text-gray-500">Description</Label>
                  <p className="mt-1">{selectedAction.actionDescription}</p>
                </div>
                
                <div>
                  <Label className="text-sm font-medium text-gray-500">Audit Trail</Label>
                  <div className="mt-2 space-y-2 max-h-40 overflow-y-auto">
                    {selectedAction.auditTrail.map((entry, index) => (
                      <div key={index} className="text-sm p-2 bg-gray-50 dark:bg-gray-800 rounded">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{entry.action}</span>
                          <span className="text-xs text-gray-500">
                            {new Date(entry.timestamp).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">{entry.details}</p>
                      </div>
                    ))}
                  </div>
                </div>
                
                {selectedAction.consentStatus === 'pending' && (
                  <div className="flex justify-end space-x-2 pt-4 border-t">
                    <Button
                      variant="outline"
                      className="text-red-600 border-red-600 hover:bg-red-50"
                      onClick={() => respondToActionMutation.mutate({
                        actionId: selectedAction.id,
                        response: 'deny'
                      })}
                      disabled={respondToActionMutation.isPending}
                      data-testid={`dialog-deny-action-${selectedAction.id}`}
                    >
                      Deny
                    </Button>
                    <Button
                      className="text-green-600 border-green-600 hover:bg-green-50"
                      onClick={() => respondToActionMutation.mutate({
                        actionId: selectedAction.id,
                        response: 'approve'
                      })}
                      disabled={respondToActionMutation.isPending}
                      data-testid={`dialog-approve-action-${selectedAction.id}`}
                    >
                      Approve
                    </Button>
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}