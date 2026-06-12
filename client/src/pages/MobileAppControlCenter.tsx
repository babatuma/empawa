/**
 * Mobile App Control Center - Admin Dashboard
 * Unified control panel for iOS & Android apps + Web PWA
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Smartphone, 
  Globe, 
  Settings, 
  AlertTriangle, 
  PlayCircle, 
  StopCircle,
  Upload,
  Download,
  Activity,
  Users
} from "lucide-react";

interface FeatureFlag {
  id: number;
  flagKey: string;
  flagName: string;
  status: string;
  platform: string[];
  currentValue: boolean;
  rolloutPercentage: number;
  emergencyStop: boolean;
}

interface AppRelease {
  id: number;
  releaseName: string;
  releaseVersion: string;
  platform: string;
  status: string;
  rolloutPercentage: number;
  channel: string;
}

interface EmergencyControl {
  id: number;
  controlType: string;
  title: string;
  isActive: boolean;
  platform: string[];
}

const MobileAppControlCenter: React.FC = () => {
  const queryClient = useQueryClient();
  const [selectedPlatform, setSelectedPlatform] = useState<string>('all');

  // Fetch dashboard data
  const { data: dashboard } = useQuery({
    queryKey: ['/api/admin/mobile-app/dashboard'],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch feature flags
  const { data: featureFlags } = useQuery({
    queryKey: ['/api/admin/mobile-app/feature-flags', selectedPlatform],
    queryFn: async () => {
      const params = selectedPlatform !== 'all' ? `?platform=${selectedPlatform}` : '';
      const response = await fetch(`/api/admin/mobile-app/feature-flags${params}`);
      return response.json();
    },
  });

  // Fetch app releases
  const { data: releases } = useQuery({
    queryKey: ['/api/admin/mobile-app/releases', selectedPlatform],
    queryFn: async () => {
      const params = selectedPlatform !== 'all' ? `?platform=${selectedPlatform}` : '';
      const response = await fetch(`/api/admin/mobile-app/releases${params}`);
      return response.json();
    },
  });

  // Emergency controls
  const { data: emergencyControls } = useQuery({
    queryKey: ['/api/admin/mobile-app/emergency-controls'],
  });

  // Toggle feature flag mutation
  const toggleFeatureFlag = useMutation({
    mutationFn: async ({ flagId, updates }: { flagId: number; updates: any }) => {
      const response = await fetch(`/api/admin/mobile-app/feature-flags/${flagId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/mobile-app/feature-flags'] });
    },
  });

  // Emergency stop mutation
  const emergencyStopFeature = useMutation({
    mutationFn: async ({ flagId, reason }: { flagId: number; reason: string }) => {
      const response = await fetch(`/api/admin/mobile-app/feature-flags/${flagId}/emergency-stop`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/mobile-app/feature-flags'] });
    },
  });

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="border-b pb-4">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Mobile App Control Center
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Unified control panel for iOS & Android apps + Web PWA
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Smartphone className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-medium text-gray-600">iOS App</p>
                <p className="text-2xl font-bold text-green-600">
                  {dashboard?.analytics?.ios?.activeUsers || 0}
                </p>
                <p className="text-xs text-gray-500">Active Users</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Smartphone className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium text-gray-600">Android App</p>
                <p className="text-2xl font-bold text-blue-600">
                  {dashboard?.analytics?.android?.activeUsers || 0}
                </p>
                <p className="text-xs text-gray-500">Active Users</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Globe className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm font-medium text-gray-600">Web PWA</p>
                <p className="text-2xl font-bold text-purple-600">
                  {dashboard?.analytics?.web?.activeUsers || 0}
                </p>
                <p className="text-xs text-gray-500">Active Users</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Activity className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm font-medium text-gray-600">Total</p>
                <p className="text-2xl font-bold text-orange-600">
                  {dashboard?.summary?.totalActiveUsers || 0}
                </p>
                <p className="text-xs text-gray-500">All Platforms</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Platform Filter */}
      <div className="flex space-x-4">
        <Button
          variant={selectedPlatform === 'all' ? 'default' : 'outline'}
          onClick={() => setSelectedPlatform('all')}
        >
          All Platforms
        </Button>
        <Button
          variant={selectedPlatform === 'ios' ? 'default' : 'outline'}
          onClick={() => setSelectedPlatform('ios')}
        >
          <Smartphone className="h-4 w-4 mr-2" />
          iOS
        </Button>
        <Button
          variant={selectedPlatform === 'android' ? 'default' : 'outline'}
          onClick={() => setSelectedPlatform('android')}
        >
          <Smartphone className="h-4 w-4 mr-2" />
          Android
        </Button>
        <Button
          variant={selectedPlatform === 'web' ? 'default' : 'outline'}
          onClick={() => setSelectedPlatform('web')}
        >
          <Globe className="h-4 w-4 mr-2" />
          Web PWA
        </Button>
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue="features" className="space-y-6">
        <TabsList>
          <TabsTrigger value="features">Feature Flags</TabsTrigger>
          <TabsTrigger value="releases">App Releases</TabsTrigger>
          <TabsTrigger value="emergency">Emergency Controls</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* Feature Flags Tab */}
        <TabsContent value="features" className="space-y-4">
          <div className="grid gap-4">
            {featureFlags?.map((flag: FeatureFlag) => (
              <Card key={flag.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <h3 className="font-semibold">{flag.flagName}</h3>
                        <Badge 
                          variant={flag.status === 'active' ? 'default' : 'secondary'}
                        >
                          {flag.status}
                        </Badge>
                        {flag.emergencyStop && (
                          <Badge variant="destructive">
                            <AlertTriangle className="h-3 w-3 mr-1" />
                            Emergency Stop
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mt-1">
                        Key: {flag.flagKey} • Platforms: {flag.platform?.join(', ')}
                      </p>
                      <div className="flex items-center space-x-4 mt-2">
                        <span className="text-sm">
                          Rollout: {flag.rolloutPercentage}%
                        </span>
                        <span className={`text-sm ${flag.currentValue ? 'text-green-600' : 'text-gray-500'}`}>
                          {flag.currentValue ? 'Enabled' : 'Disabled'}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <Switch
                        checked={flag.currentValue && !flag.emergencyStop}
                        disabled={flag.emergencyStop}
                        onCheckedChange={(checked) => {
                          toggleFeatureFlag.mutate({
                            flagId: flag.id,
                            updates: { status: checked ? 'active' : 'paused' }
                          });
                        }}
                      />
                      
                      {!flag.emergencyStop && (
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => {
                            const reason = prompt("Emergency stop reason:");
                            if (reason) {
                              emergencyStopFeature.mutate({ flagId: flag.id, reason });
                            }
                          }}
                        >
                          <StopCircle className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* App Releases Tab */}
        <TabsContent value="releases" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">App Releases</h2>
            <Button>
              <Upload className="h-4 w-4 mr-2" />
              New Release
            </Button>
          </div>
          
          <div className="grid gap-4">
            {releases?.map((release: AppRelease) => (
              <Card key={release.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold">
                        {release.releaseName} v{release.releaseVersion}
                      </h3>
                      <p className="text-sm text-gray-600">
                        Platform: {release.platform} • Channel: {release.channel}
                      </p>
                      <div className="flex items-center space-x-4 mt-2">
                        <Badge variant={
                          release.status === 'released' ? 'default' :
                          release.status === 'testing' ? 'secondary' : 'outline'
                        }>
                          {release.status}
                        </Badge>
                        <span className="text-sm">
                          Rollout: {release.rolloutPercentage}%
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm">
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </Button>
                      <Button variant="destructive" size="sm">
                        Rollback
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Emergency Controls Tab */}
        <TabsContent value="emergency" className="space-y-4">
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Emergency controls immediately affect all users. Use with caution.
            </AlertDescription>
          </Alert>
          
          <div className="grid gap-4">
            {emergencyControls?.map((control: EmergencyControl) => (
              <Card key={control.id} className={control.isActive ? 'border-red-500' : ''}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold">{control.title}</h3>
                      <p className="text-sm text-gray-600">
                        Type: {control.controlType} • Platforms: {control.platform?.join(', ')}
                      </p>
                    </div>
                    
                    <Badge variant={control.isActive ? 'destructive' : 'outline'}>
                      {control.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Platform Performance</CardTitle>
              <CardDescription>
                Real-time analytics across all platforms
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center text-gray-500 py-8">
                <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Analytics dashboard coming soon...</p>
                <p className="text-sm">
                  Will show user engagement, feature usage, and performance metrics
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default MobileAppControlCenter;