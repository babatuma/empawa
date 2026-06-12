import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  ArrowLeft, 
  Shield, 
  Bell, 
  Download, 
  Globe, 
  Users, 
  Key,
  AlertTriangle,
  CheckCircle,
  Settings as SettingsIcon
} from 'lucide-react';

interface EnterpriseUser {
  id: string;
  name: string;
  email: string;
  role: string;
  organization: {
    id: string;
    name: string;
    type: string;
  };
  permissions: string[];
}

export default function EnterpriseSettings() {
  const [, navigate] = useLocation();
  const [user, setUser] = useState<EnterpriseUser | null>(null);
  const [notifications, setNotifications] = useState({
    priceAlerts: true,
    marketTrends: true,
    economicUpdates: false,
    creditInsights: true,
    systemMaintenance: true
  });
  const [apiSettings, setApiSettings] = useState({
    rateLimit: '1000',
    timeout: '30',
    retries: '3'
  });

  // Load user from localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem('enterprise_user');
    const token = localStorage.getItem('enterprise_token');
    
    if (!storedUser || !token) {
      navigate('/enterprise/login');
      return;
    }
    
    try {
      setUser(JSON.parse(storedUser));
    } catch (error) {
      console.error('Error parsing stored user:', error);
      navigate('/enterprise/login');
    }
  }, [navigate]);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Header */}
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" onClick={() => navigate('/enterprise/dashboard')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-green-600 to-green-700 flex items-center justify-center">
                <SettingsIcon className="w-4 h-4 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-gray-900 dark:text-white">
                  Enterprise Settings
                </h1>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  {user.organization.name}
                </p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <Badge variant="outline" className="bg-green-50 text-green-700">
              {user.role}
            </Badge>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="notifications" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            <TabsTrigger value="api">API Settings</TabsTrigger>
            <TabsTrigger value="data">Data Export</TabsTrigger>
            <TabsTrigger value="security">Security</TabsTrigger>
            <TabsTrigger value="billing">Billing</TabsTrigger>
          </TabsList>

          {/* Notifications Tab */}
          <TabsContent value="notifications" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Bell className="w-5 h-5 mr-2" />
                  Notification Preferences
                </CardTitle>
                <CardDescription>
                  Configure how and when you receive alerts and updates
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {Object.entries({
                  priceAlerts: 'Price Alert Notifications',
                  marketTrends: 'Market Trend Updates',
                  economicUpdates: 'Economic Indicator Changes',
                  creditInsights: 'Credit Scoring Insights',
                  systemMaintenance: 'System Maintenance Alerts'
                }).map(([key, label]) => (
                  <div key={key} className="flex items-center justify-between">
                    <div>
                      <Label htmlFor={key} className="text-sm font-medium">
                        {label}
                      </Label>
                      <p className="text-xs text-gray-500 mt-1">
                        Receive notifications for {label.toLowerCase()}
                      </p>
                    </div>
                    <Switch
                      id={key}
                      checked={notifications[key as keyof typeof notifications]}
                      onCheckedChange={(checked) => 
                        setNotifications(prev => ({ ...prev, [key]: checked }))
                      }
                    />
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* API Settings Tab */}
          <TabsContent value="api" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Key className="w-5 h-5 mr-2" />
                  API Configuration
                </CardTitle>
                <CardDescription>
                  Manage API rate limits, timeouts, and access settings
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="rateLimit">Rate Limit (requests/hour)</Label>
                    <Input
                      id="rateLimit"
                      value={apiSettings.rateLimit}
                      onChange={(e) => setApiSettings(prev => ({ ...prev, rateLimit: e.target.value }))}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="timeout">Timeout (seconds)</Label>
                    <Input
                      id="timeout"
                      value={apiSettings.timeout}
                      onChange={(e) => setApiSettings(prev => ({ ...prev, timeout: e.target.value }))}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="retries">Max Retries</Label>
                    <Input
                      id="retries"
                      value={apiSettings.retries}
                      onChange={(e) => setApiSettings(prev => ({ ...prev, retries: e.target.value }))}
                      className="mt-1"
                    />
                  </div>
                </div>
                
                <Separator />
                
                <div>
                  <h3 className="text-lg font-medium mb-4">API Key Management</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">Production API Key</p>
                        <p className="text-sm text-gray-500">Last used: 2 hours ago</p>
                      </div>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm" onClick={() => {
                          const newKey = 'empw_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
                          alert('🔑 New API Key Generated!\n\n' + newKey + '\n\n⚠️ Save this key safely - it won\'t be shown again!\n✅ Old key will remain active for 24 hours');
                        }}>Regenerate</Button>
                        <Button variant="outline" size="sm" onClick={() => {
                          const apiKey = 'empw_prod_' + Math.random().toString(36).substring(2, 15) + '•••••••••';
                          navigator.clipboard.writeText(apiKey);
                          alert('📋 API Key copied to clipboard!\n\nFor security, only partial key is shown in UI.');
                        }}>Copy</Button>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Data Export Tab */}
          <TabsContent value="data" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Download className="w-5 h-5 mr-2" />
                  Data Export Settings
                </CardTitle>
                <CardDescription>
                  Configure automatic exports and data retention policies
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label>Export Format</Label>
                    <Select defaultValue="json">
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="json">JSON</SelectItem>
                        <SelectItem value="csv">CSV</SelectItem>
                        <SelectItem value="xlsx">Excel</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Automatic Export Frequency</Label>
                    <Select defaultValue="weekly">
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                        <SelectItem value="never">Never</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div>
                  <Label>Data Retention Period</Label>
                  <Select defaultValue="12months">
                    <SelectTrigger className="mt-1 w-full md:w-64">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="3months">3 Months</SelectItem>
                      <SelectItem value="6months">6 Months</SelectItem>
                      <SelectItem value="12months">12 Months</SelectItem>
                      <SelectItem value="24months">24 Months</SelectItem>
                      <SelectItem value="indefinite">Indefinite</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Security Tab */}
          <TabsContent value="security" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Shield className="w-5 h-5 mr-2" />
                  Security Settings
                </CardTitle>
                <CardDescription>
                  Manage security policies and access controls
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Two-Factor Authentication</Label>
                      <p className="text-xs text-gray-500 mt-1">Add an extra layer of security</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>IP Whitelist</Label>
                      <p className="text-xs text-gray-500 mt-1">Restrict access to specific IP addresses</p>
                    </div>
                    <Switch />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Audit Logging</Label>
                      <p className="text-xs text-gray-500 mt-1">Log all API access and changes</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </div>
                
                <Separator />
                
                <div>
                  <h3 className="text-lg font-medium mb-4">Recent Security Events</h3>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                      <div className="flex items-center">
                        <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 mr-3" />
                        <span className="text-sm font-semibold text-green-800 dark:text-green-200">Successful login from {user.email}</span>
                      </div>
                      <span className="text-sm font-medium text-green-700 dark:text-green-300">2 hours ago</span>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                      <div className="flex items-center">
                        <CheckCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 mr-3" />
                        <span className="text-sm font-semibold text-blue-800 dark:text-blue-200">API access from {user.organization.name}</span>
                      </div>
                      <span className="text-sm font-medium text-blue-700 dark:text-blue-300">1 hour ago</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Billing Tab */}
          <TabsContent value="billing" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Billing & Usage</CardTitle>
                <CardDescription>
                  Monitor your usage and manage billing preferences
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card>
                    <CardContent className="p-4">
                      <div className="text-2xl font-bold text-green-600">$2,450</div>
                      <p className="text-sm text-gray-500">Current Month Usage</p>
                      <p className="text-xs text-gray-400">of $5,000 limit</p>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-4">
                      <div className="text-2xl font-bold text-blue-600">8,753</div>
                      <p className="text-sm text-gray-500">API Credits Remaining</p>
                      <p className="text-xs text-gray-400">Resets monthly</p>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-4">
                      <div className="text-2xl font-bold text-purple-600">2.3 GB</div>
                      <p className="text-sm text-gray-500">Data Volume</p>
                      <p className="text-xs text-gray-400">This month</p>
                    </CardContent>
                  </Card>
                </div>
                
                <div className="flex justify-between items-center p-4 bg-yellow-50 rounded-lg">
                  <div className="flex items-center">
                    <AlertTriangle className="w-5 h-5 text-yellow-600 mr-2" />
                    <div>
                      <p className="font-medium text-yellow-800">Approaching Usage Limit</p>
                      <p className="text-sm text-yellow-600">You've used 49% of your monthly allowance</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => {
                    alert('🚀 Upgrade to Enterprise Pro\n\n✅ Unlimited API calls\n✅ Advanced analytics\n✅ Priority support\n✅ Custom integrations\n✅ Dedicated account manager\n\n💰 Contact sales: enterprise@empawa.com\n📞 +233 30 123 4567');
                  }}>Upgrade Plan</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}