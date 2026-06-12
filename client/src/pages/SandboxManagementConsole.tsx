/**
 * Sandbox Management Console - Admin interface for managing environments
 * Integrates with existing Admin Command Center
 */

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Plus, 
  Trash2, 
  Clock, 
  Users, 
  Shield, 
  AlertTriangle,
  ExternalLink,
  Copy,
  Settings
} from "lucide-react";

interface SandboxConfig {
  id: string;
  name: string;
  mode: 'uat' | 'partner' | 'preview';
  owner: {
    type: 'admin' | 'partner' | 'developer';
    id: string;
    organization?: string;
  };
  configuration: {
    dataSet: 'synthetic' | 'masked_production' | 'minimal';
    integrations: {
      momo: 'test' | 'disabled';
      sms: 'test' | 'disabled';
      whatsapp: 'test' | 'disabled';
    };
    regions: string[];
    userLimit: number;
  };
  status: 'active' | 'suspended' | 'expired';
  createdAt: string;
  lastUsed: string;
  expiresAt?: string;
  usage: {
    users: number;
    transactions: number;
    apiCalls: number;
  };
}

const SandboxManagementConsole: React.FC = () => {
  const queryClient = useQueryClient();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [newSandboxConfig, setNewSandboxConfig] = useState({
    mode: 'partner' as const,
    name: '',
    organization: '',
    dataSet: 'synthetic' as const,
    regions: ['Greater Accra'],
    userLimit: 100,
    integrations: {
      momo: 'test' as const,
      sms: 'disabled' as const,
      whatsapp: 'disabled' as const
    }
  });

  // Fetch all sandboxes
  const { data: sandboxes, isLoading } = useQuery({
    queryKey: ['/api/admin/sandboxes'],
    refetchInterval: 30000,
  });

  // Create sandbox mutation
  const createSandbox = useMutation({
    mutationFn: async (config: typeof newSandboxConfig) => {
      const response = await fetch('/api/admin/sandboxes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/sandboxes'] });
      setCreateDialogOpen(false);
      setNewSandboxConfig({
        mode: 'partner',
        name: '',
        organization: '',
        dataSet: 'synthetic',
        regions: ['Greater Accra'],
        userLimit: 100,
        integrations: {
          momo: 'test',
          sms: 'disabled',
          whatsapp: 'disabled'
        }
      });
    },
  });

  // Delete sandbox mutation
  const deleteSandbox = useMutation({
    mutationFn: async (sandboxId: string) => {
      const response = await fetch(`/api/admin/sandboxes/${sandboxId}`, {
        method: 'DELETE',
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/sandboxes'] });
    },
  });

  const getModeColor = (mode: string) => {
    switch (mode) {
      case 'uat': return 'bg-blue-100 text-blue-800';
      case 'partner': return 'bg-green-100 text-green-800';
      case 'preview': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'suspended': return 'bg-red-100 text-red-800';
      case 'expired': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Sandbox Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Manage development, testing, and partner integration environments
          </p>
        </div>
        
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Sandbox
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Sandbox</DialogTitle>
              <DialogDescription>
                Set up a safe environment for development, testing, or partner integration
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="sandbox-mode">Environment Type</Label>
                  <Select 
                    value={newSandboxConfig.mode} 
                    onValueChange={(value: any) => setNewSandboxConfig({...newSandboxConfig, mode: value})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="uat">UAT - User Acceptance Testing</SelectItem>
                      <SelectItem value="partner">Partner - API Integration</SelectItem>
                      <SelectItem value="preview">Preview - Feature Testing</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="sandbox-name">Sandbox Name</Label>
                  <Input
                    id="sandbox-name"
                    value={newSandboxConfig.name}
                    onChange={(e) => setNewSandboxConfig({...newSandboxConfig, name: e.target.value})}
                    placeholder="Bank of Ghana Testing"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="organization">Organization</Label>
                <Input
                  id="organization"
                  value={newSandboxConfig.organization}
                  onChange={(e) => setNewSandboxConfig({...newSandboxConfig, organization: e.target.value})}
                  placeholder="Bank of Ghana"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Data Set</Label>
                  <Select 
                    value={newSandboxConfig.dataSet} 
                    onValueChange={(value: any) => setNewSandboxConfig({...newSandboxConfig, dataSet: value})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="synthetic">Synthetic - Test data only</SelectItem>
                      <SelectItem value="masked_production">Masked - Real data (anonymized)</SelectItem>
                      <SelectItem value="minimal">Minimal - Basic test data</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>User Limit</Label>
                  <Input
                    type="number"
                    value={newSandboxConfig.userLimit}
                    onChange={(e) => setNewSandboxConfig({...newSandboxConfig, userLimit: parseInt(e.target.value)})}
                  />
                </div>
              </div>

              <div>
                <Label>Integration Tests</Label>
                <div className="grid grid-cols-3 gap-4 mt-2">
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={newSandboxConfig.integrations.momo === 'test'}
                      onCheckedChange={(checked) => 
                        setNewSandboxConfig({
                          ...newSandboxConfig, 
                          integrations: {
                            ...newSandboxConfig.integrations,
                            momo: checked ? 'test' : 'disabled'
                          }
                        })
                      }
                    />
                    <Label>Mobile Money</Label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={newSandboxConfig.integrations.sms === 'test'}
                      onCheckedChange={(checked) => 
                        setNewSandboxConfig({
                          ...newSandboxConfig, 
                          integrations: {
                            ...newSandboxConfig.integrations,
                            sms: checked ? 'test' : 'disabled'
                          }
                        })
                      }
                    />
                    <Label>SMS</Label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={newSandboxConfig.integrations.whatsapp === 'test'}
                      onCheckedChange={(checked) => 
                        setNewSandboxConfig({
                          ...newSandboxConfig, 
                          integrations: {
                            ...newSandboxConfig.integrations,
                            whatsapp: checked ? 'test' : 'disabled'
                          }
                        })
                      }
                    />
                    <Label>WhatsApp</Label>
                  </div>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button 
                onClick={() => createSandbox.mutate(newSandboxConfig)}
                disabled={createSandbox.isPending}
              >
                {createSandbox.isPending ? 'Creating...' : 'Create Sandbox'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Sandbox List */}
      <div className="grid gap-6">
        {isLoading ? (
          <div className="text-center py-8">Loading sandboxes...</div>
        ) : (
          sandboxes?.map((sandbox: SandboxConfig) => (
            <Card key={sandbox.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold">{sandbox.name}</h3>
                      <Badge className={getModeColor(sandbox.mode)}>
                        {sandbox.mode.toUpperCase()}
                      </Badge>
                      <Badge className={getStatusColor(sandbox.status)}>
                        {sandbox.status}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                      <div>
                        <span className="font-medium">Organization:</span><br />
                        {sandbox.owner.organization || 'Internal'}
                      </div>
                      <div>
                        <span className="font-medium">Data Set:</span><br />
                        {sandbox.configuration.dataSet}
                      </div>
                      <div>
                        <span className="font-medium">Users:</span><br />
                        {sandbox.usage?.users || 0} / {sandbox.configuration.userLimit}
                      </div>
                      <div>
                        <span className="font-medium">Last Used:</span><br />
                        {new Date(sandbox.lastUsed).toLocaleDateString()}
                      </div>
                    </div>

                    <div className="mt-4 flex items-center space-x-4">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs text-gray-500">Sandbox URL:</span>
                        <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                          https://{sandbox.id}.sandbox.empawa.com
                        </code>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyToClipboard(`https://${sandbox.id}.sandbox.empawa.com`)}
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>

                    {/* Integration Status */}
                    <div className="mt-3 flex space-x-4">
                      {Object.entries(sandbox.configuration.integrations).map(([service, status]) => (
                        <div key={service} className="flex items-center space-x-1">
                          <div className={`w-2 h-2 rounded-full ${status === 'test' ? 'bg-green-400' : 'bg-gray-300'}`}></div>
                          <span className="text-xs text-gray-600 capitalize">{service}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(`https://${sandbox.id}.sandbox.empawa.com`, '_blank')}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                    
                    <Button
                      variant="outline"
                      size="sm"
                    >
                      <Settings className="h-4 w-4" />
                    </Button>
                    
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => {
                        if (confirm('Are you sure you want to delete this sandbox?')) {
                          deleteSandbox.mutate(sandbox.id);
                        }
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {sandbox.expiresAt && (
                  <Alert className="mt-4">
                    <Clock className="h-4 w-4" />
                    <AlertDescription>
                      This sandbox expires on {new Date(sandbox.expiresAt).toLocaleDateString()}
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default SandboxManagementConsole;