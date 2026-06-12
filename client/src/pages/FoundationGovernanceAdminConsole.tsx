/**
 * FOUNDATION & GOVERNANCE ADMIN CONSOLE
 * Phase 2: Complete CRUD interface for Foundation & Governance capabilities
 * - Tenant Configuration Management
 * - Smart Coordination Service
 * - Operations Governance
 * - User & Permission Management
 */

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  Settings, 
  Users, 
  Shield, 
  Workflow,
  Plus,
  Edit,
  Trash2,
  Search,
  CheckCircle,
  AlertTriangle,
  Clock,
  Ban
} from 'lucide-react';

interface TenantConfiguration {
  id: number;
  tenantId: string;
  configKey: string;
  configValue: any;
  dataType: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

interface SmartCoordinationRule {
  id: number;
  tenantId: string;
  ruleName: string;
  ruleType: string;
  triggerConditions: any;
  actionDefinition: any;
  priority: number;
  isActive: boolean;
  createdAt: string;
}

interface OperationsGovernancePolicy {
  id: number;
  tenantId: string;
  policyName: string;
  policyType: string;
  scope: string;
  policyDefinition: any;
  enforcementLevel: 'warning' | 'error' | 'block';
  createdAt: string;
}

interface UserPermission {
  id: number;
  userId: number;
  permissionKey: string;
  scope: string;
  scopeValue?: string;
  grantedBy: number;
  expiresAt?: string;
  createdAt: string;
}

interface RolePermission {
  id: number;
  roleName: string;
  permissionKey: string;
  scope: string;
  tenantId: string;
  createdAt: string;
}

export default function FoundationGovernanceAdminConsole() {
  const [selectedTenant, setSelectedTenant] = useState('default_tenant');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 bg-gray-50 dark:bg-gray-900 min-h-screen">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Foundation & Governance
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Phase 2: Tenant configuration, smart coordination, operations governance, and user permissions
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <Select value={selectedTenant} onValueChange={setSelectedTenant}>
            <SelectTrigger className="w-64" data-testid="select-tenant">
              <SelectValue placeholder="Select tenant" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="default_tenant">Default Tenant</SelectItem>
              <SelectItem value="bog-001">Bank of Ghana</SelectItem>
              <SelectItem value="gcb-001">GCB Bank</SelectItem>
              <SelectItem value="unilever-gh-001">Unilever Ghana</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Tabs defaultValue="tenant-config" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="tenant-config" className="flex items-center gap-2">
            <Settings className="w-4 h-4" />
            Tenant Config
          </TabsTrigger>
          <TabsTrigger value="smart-coordination" className="flex items-center gap-2">
            <Workflow className="w-4 h-4" />
            Smart Coordination
          </TabsTrigger>
          <TabsTrigger value="operations-governance" className="flex items-center gap-2">
            <Shield className="w-4 h-4" />
            Operations Governance
          </TabsTrigger>
          <TabsTrigger value="user-permissions" className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            User Permissions
          </TabsTrigger>
        </TabsList>

        <TabsContent value="tenant-config">
          <TenantConfigurationManager tenantId={selectedTenant} />
        </TabsContent>

        <TabsContent value="smart-coordination">
          <SmartCoordinationManager tenantId={selectedTenant} />
        </TabsContent>

        <TabsContent value="operations-governance">
          <OperationsGovernanceManager tenantId={selectedTenant} />
        </TabsContent>

        <TabsContent value="user-permissions">
          <UserPermissionManager tenantId={selectedTenant} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Tenant Configuration Management Component
function TenantConfigurationManager({ tenantId }: { tenantId: string }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingConfig, setEditingConfig] = useState<TenantConfiguration | null>(null);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch tenant configurations
  const { data: configs, isLoading, error } = useQuery({
    queryKey: ['/api/admin/foundation/tenant-configurations', tenantId],
    queryFn: async () => {
      const response = await fetch(`/api/admin/foundation/tenant-configurations?tenantId=${encodeURIComponent(tenantId)}`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      return response.json();
    },
    retry: 2,
    refetchOnWindowFocus: false
  });

  // Create configuration mutation
  const createConfigMutation = useMutation({
    mutationFn: (data: any) => apiRequest('/api/admin/foundation/tenant-configurations', { method: 'POST', body: data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/foundation/tenant-configurations'] });
      setShowCreateDialog(false);
      toast({ description: 'Configuration created successfully' });
    },
    onError: (error: any) => {
      toast({ 
        description: error.message || 'Failed to create configuration',
        variant: 'destructive'
      });
    }
  });

  // Update configuration mutation
  const updateConfigMutation = useMutation({
    mutationFn: (data: { id: number; updates: any }) => 
      apiRequest(`/api/admin/foundation/tenant-configurations/${data.id}`, { method: 'PATCH', body: data.updates }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/foundation/tenant-configurations'] });
      setEditingConfig(null);
      toast({ description: 'Configuration updated successfully' });
    },
    onError: (error: any) => {
      toast({ 
        description: error.message || 'Failed to update configuration',
        variant: 'destructive'
      });
    }
  });

  // Delete configuration mutation
  const deleteConfigMutation = useMutation({
    mutationFn: (id: number) => apiRequest(`/api/admin/foundation/tenant-configurations/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/foundation/tenant-configurations'] });
      toast({ description: 'Configuration deleted successfully' });
    },
    onError: (error: any) => {
      toast({ 
        description: error.message || 'Failed to delete configuration',
        variant: 'destructive'
      });
    }
  });

  const configurations = configs?.success ? configs.data?.configurations || [] : [];
  const filteredConfigs = configurations.filter((config: TenantConfiguration) =>
    config.configKey?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    config.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5" />
              Tenant Configuration Management
            </CardTitle>
            <CardDescription>
              Manage tenant-specific configuration settings and parameters
            </CardDescription>
          </div>
          
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button data-testid="button-create-config">
                <Plus className="w-4 h-4 mr-2" />
                Add Configuration
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Create Tenant Configuration</DialogTitle>
              </DialogHeader>
              <TenantConfigForm 
                tenantId={tenantId}
                onSubmit={(data) => createConfigMutation.mutate(data)}
                isLoading={createConfigMutation.isPending}
              />
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="flex gap-4">
          <div className="flex-1">
            <Input
              placeholder="Search configurations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full"
              data-testid="input-search-configs"
            />
          </div>
        </div>

        <div className="space-y-2">
          {isLoading ? (
            <div className="text-center py-8">Loading configurations...</div>
          ) : error ? (
            <div className="text-center py-8 text-red-500">
              Failed to load configurations: {error instanceof Error ? error.message : 'Unknown error'}
            </div>
          ) : filteredConfigs.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No configurations found for tenant {tenantId}
            </div>
          ) : (
            filteredConfigs.map((config: TenantConfiguration) => (
              <div 
                key={config.id}
                className="border rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                data-testid={`config-item-${config.id}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold">{config.configKey}</h3>
                      <Badge variant="outline">{config.dataType}</Badge>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      {config.description || 'No description'}
                    </p>
                    <div className="text-xs text-gray-500 font-mono bg-gray-100 dark:bg-gray-800 p-2 rounded">
                      {typeof config.configValue === 'object' 
                        ? JSON.stringify(config.configValue, null, 2)
                        : String(config.configValue)
                      }
                    </div>
                  </div>

                  <div className="flex items-center gap-2 ml-4">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setEditingConfig(config)}
                      data-testid={`button-edit-config-${config.id}`}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deleteConfigMutation.mutate(config.id)}
                      data-testid={`button-delete-config-${config.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>

      {/* Edit Configuration Dialog */}
      {editingConfig && (
        <Dialog open={!!editingConfig} onOpenChange={() => setEditingConfig(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Edit Configuration</DialogTitle>
            </DialogHeader>
            <TenantConfigForm 
              tenantId={tenantId}
              initialData={editingConfig}
              onSubmit={(data) => updateConfigMutation.mutate({ id: editingConfig.id, updates: data })}
              isLoading={updateConfigMutation.isPending}
            />
          </DialogContent>
        </Dialog>
      )}
    </Card>
  );
}

// Tenant Configuration Form Component
function TenantConfigForm({ 
  tenantId,
  initialData,
  onSubmit, 
  isLoading 
}: { 
  tenantId: string;
  initialData?: TenantConfiguration;
  onSubmit: (data: any) => void; 
  isLoading: boolean;
}) {
  const [formData, setFormData] = useState({
    configurationKey: initialData?.configKey || '',
    configurationValue: initialData?.configValue ? JSON.stringify(initialData.configValue, null, 2) : '',
    configType: initialData?.dataType || 'string',
    description: initialData?.description || '',
    tenantId: tenantId
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    let parsedValue;
    try {
      if (formData.configType === 'json') {
        parsedValue = JSON.parse(formData.configurationValue);
      } else if (formData.configType === 'number') {
        parsedValue = Number(formData.configurationValue);
      } else if (formData.configType === 'boolean') {
        parsedValue = formData.configurationValue === 'true';
      } else {
        parsedValue = formData.configurationValue;
      }
    } catch (error) {
      parsedValue = formData.configurationValue; // Fallback to string
    }

    onSubmit({
      ...formData,
      configurationValue: parsedValue
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="configurationKey">Configuration Key</Label>
        <Input
          id="configurationKey"
          value={formData.configurationKey}
          onChange={(e) => setFormData({ ...formData, configurationKey: e.target.value })}
          placeholder="e.g., api_rate_limit"
          required
          data-testid="input-config-key"
        />
      </div>

      <div>
        <Label htmlFor="configType">Data Type</Label>
        <Select 
          value={formData.configType} 
          onValueChange={(value) => setFormData({ ...formData, configType: value })}
        >
          <SelectTrigger data-testid="select-data-type">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="string">String</SelectItem>
            <SelectItem value="number">Number</SelectItem>
            <SelectItem value="boolean">Boolean</SelectItem>
            <SelectItem value="json">JSON</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="configurationValue">Configuration Value</Label>
        <Textarea
          id="configurationValue"
          value={formData.configurationValue}
          onChange={(e) => setFormData({ ...formData, configurationValue: e.target.value })}
          placeholder={formData.configType === 'json' ? '{"key": "value"}' : 'Configuration value'}
          required
          data-testid="textarea-config-value"
        />
      </div>

      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Describe this configuration setting"
          data-testid="textarea-description"
        />
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button 
          type="submit" 
          disabled={isLoading || !formData.configurationKey || !formData.configurationValue}
          data-testid="button-submit-config"
        >
          {isLoading ? 'Saving...' : (initialData ? 'Update' : 'Create')}
        </Button>
      </div>
    </form>
  );
}

// Smart Coordination Manager Component
function SmartCoordinationManager({ tenantId }: { tenantId: string }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingRule, setEditingRule] = useState<SmartCoordinationRule | null>(null);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch smart coordination rules
  const { data: rules, isLoading, error } = useQuery({
    queryKey: ['/api/admin/foundation/smart-coordination-rules', tenantId],
    queryFn: async () => {
      const response = await fetch(`/api/admin/foundation/smart-coordination-rules?tenantId=${encodeURIComponent(tenantId)}`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      return response.json();
    },
    retry: 2,
    refetchOnWindowFocus: false
  });

  // Create rule mutation
  const createRuleMutation = useMutation({
    mutationFn: (data: any) => apiRequest('/api/admin/foundation/smart-coordination-rules', { method: 'POST', body: data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/foundation/smart-coordination-rules'] });
      setShowCreateDialog(false);
      toast({ description: 'Smart coordination rule created successfully' });
    },
    onError: (error: any) => {
      toast({ 
        description: error.message || 'Failed to create rule',
        variant: 'destructive'
      });
    }
  });

  // Update rule mutation
  const updateRuleMutation = useMutation({
    mutationFn: (data: { id: number; updates: any }) => 
      apiRequest(`/api/admin/foundation/smart-coordination-rules/${data.id}`, { method: 'PATCH', body: data.updates }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/foundation/smart-coordination-rules'] });
      setEditingRule(null);
      toast({ description: 'Smart coordination rule updated successfully' });
    },
    onError: (error: any) => {
      toast({ 
        description: error.message || 'Failed to update rule',
        variant: 'destructive'
      });
    }
  });

  // Delete rule mutation
  const deleteRuleMutation = useMutation({
    mutationFn: (id: number) => apiRequest(`/api/admin/foundation/smart-coordination-rules/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/foundation/smart-coordination-rules'] });
      toast({ description: 'Smart coordination rule deleted successfully' });
    },
    onError: (error: any) => {
      toast({ 
        description: error.message || 'Failed to delete rule',
        variant: 'destructive'
      });
    }
  });

  const rulesData = rules?.success ? rules.data?.rules || [] : [];
  const filteredRules = rulesData.filter((rule: SmartCoordinationRule) =>
    rule.ruleName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    rule.ruleType.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Workflow className="w-5 h-5" />
              Smart Coordination Service
            </CardTitle>
            <CardDescription>
              Configure automated business rules and coordination logic
            </CardDescription>
          </div>
          
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button data-testid="button-create-rule">
                <Plus className="w-4 h-4 mr-2" />
                Add Rule
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create Smart Coordination Rule</DialogTitle>
              </DialogHeader>
              <SmartCoordinationForm 
                tenantId={tenantId}
                onSubmit={(data) => createRuleMutation.mutate(data)}
                isLoading={createRuleMutation.isPending}
              />
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="flex gap-4">
          <div className="flex-1">
            <Input
              placeholder="Search rules..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full"
              data-testid="input-search-rules"
            />
          </div>
        </div>

        <div className="space-y-2">
          {isLoading ? (
            <div className="text-center py-8">Loading rules...</div>
          ) : error ? (
            <div className="text-center py-8 text-red-500">
              Failed to load rules: {error instanceof Error ? error.message : 'Unknown error'}
            </div>
          ) : filteredRules.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No smart coordination rules found for tenant {tenantId}
            </div>
          ) : (
            filteredRules.map((rule: SmartCoordinationRule) => (
              <div 
                key={rule.id}
                className="border rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                data-testid={`rule-item-${rule.id}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold">{rule.ruleName}</h3>
                      <Badge variant="outline">{rule.ruleType}</Badge>
                      <Badge variant={rule.isActive ? 'default' : 'secondary'}>
                        {rule.isActive ? (
                          <>
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Active
                          </>
                        ) : (
                          <>
                            <Ban className="w-3 h-3 mr-1" />
                            Inactive
                          </>
                        )}
                      </Badge>
                      <Badge variant="outline">Priority: {rule.priority}</Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <div>
                        <span className="font-medium">Trigger Conditions:</span>
                        <div className="bg-gray-100 dark:bg-gray-800 p-2 rounded mt-1 font-mono">
                          {JSON.stringify(rule.triggerConditions, null, 2)}
                        </div>
                      </div>
                      <div>
                        <span className="font-medium">Actions:</span>
                        <div className="bg-gray-100 dark:bg-gray-800 p-2 rounded mt-1 font-mono">
                          {JSON.stringify(rule.actionDefinition, null, 2)}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 ml-4">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setEditingRule(rule)}
                      data-testid={`button-edit-rule-${rule.id}`}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deleteRuleMutation.mutate(rule.id)}
                      data-testid={`button-delete-rule-${rule.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>

      {/* Edit Rule Dialog */}
      {editingRule && (
        <Dialog open={!!editingRule} onOpenChange={() => setEditingRule(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit Smart Coordination Rule</DialogTitle>
            </DialogHeader>
            <SmartCoordinationForm 
              tenantId={tenantId}
              initialData={editingRule}
              onSubmit={(data) => updateRuleMutation.mutate({ id: editingRule.id, updates: data })}
              isLoading={updateRuleMutation.isPending}
            />
          </DialogContent>
        </Dialog>
      )}
    </Card>
  );
}

// Smart Coordination Form Component
function SmartCoordinationForm({ 
  tenantId,
  initialData,
  onSubmit, 
  isLoading 
}: { 
  tenantId: string;
  initialData?: SmartCoordinationRule;
  onSubmit: (data: any) => void; 
  isLoading: boolean;
}) {
  const [formData, setFormData] = useState({
    ruleName: initialData?.ruleName || '',
    ruleType: initialData?.ruleType || 'automation',
    triggerConditions: initialData?.triggerConditions ? JSON.stringify(initialData.triggerConditions, null, 2) : '{}',
    actionDefinition: initialData?.actionDefinition ? JSON.stringify(initialData.actionDefinition, null, 2) : '{}',
    priority: initialData?.priority || 1,
    isActive: initialData?.isActive ?? true,
    tenantId: tenantId
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const data = {
        ...formData,
        triggerConditions: JSON.parse(formData.triggerConditions),
        actionDefinition: JSON.parse(formData.actionDefinition)
      };
      onSubmit(data);
    } catch (error) {
      toast({ 
        description: 'Invalid JSON in trigger conditions or action definition',
        variant: 'destructive'
      });
    }
  };

  const { toast } = useToast();

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="ruleName">Rule Name</Label>
          <Input
            id="ruleName"
            value={formData.ruleName}
            onChange={(e) => setFormData({ ...formData, ruleName: e.target.value })}
            placeholder="e.g., Auto Approval Rule"
            required
            data-testid="input-rule-name"
          />
        </div>

        <div>
          <Label htmlFor="ruleType">Rule Type</Label>
          <Select 
            value={formData.ruleType} 
            onValueChange={(value) => setFormData({ ...formData, ruleType: value })}
          >
            <SelectTrigger data-testid="select-rule-type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="automation">Automation</SelectItem>
              <SelectItem value="validation">Validation</SelectItem>
              <SelectItem value="notification">Notification</SelectItem>
              <SelectItem value="escalation">Escalation</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="priority">Priority</Label>
          <Input
            id="priority"
            type="number"
            value={formData.priority}
            onChange={(e) => setFormData({ ...formData, priority: Number(e.target.value) })}
            min={1}
            max={100}
            required
            data-testid="input-priority"
          />
        </div>

        <div className="flex items-center space-x-2 pt-6">
          <input
            type="checkbox"
            id="isActive"
            checked={formData.isActive}
            onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
            data-testid="checkbox-is-active"
          />
          <Label htmlFor="isActive">Active</Label>
        </div>
      </div>

      <div>
        <Label htmlFor="triggerConditions">Trigger Conditions (JSON)</Label>
        <Textarea
          id="triggerConditions"
          value={formData.triggerConditions}
          onChange={(e) => setFormData({ ...formData, triggerConditions: e.target.value })}
          placeholder='{"event": "order_created", "amount": {"$gt": 100}}'
          className="font-mono h-24"
          required
          data-testid="textarea-trigger-conditions"
        />
      </div>

      <div>
        <Label htmlFor="actionDefinition">Action Definition (JSON)</Label>
        <Textarea
          id="actionDefinition"
          value={formData.actionDefinition}
          onChange={(e) => setFormData({ ...formData, actionDefinition: e.target.value })}
          placeholder='{"action": "send_notification", "recipient": "admin", "template": "high_value_order"}'
          className="font-mono h-24"
          required
          data-testid="textarea-action-definition"
        />
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button 
          type="submit" 
          disabled={isLoading || !formData.ruleName}
          data-testid="button-submit-rule"
        >
          {isLoading ? 'Saving...' : (initialData ? 'Update' : 'Create')}
        </Button>
      </div>
    </form>
  );
}

// Operations Governance Manager Component
function OperationsGovernanceManager({ tenantId }: { tenantId: string }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState<OperationsGovernancePolicy | null>(null);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch operations governance policies
  const { data: policies, isLoading, error } = useQuery({
    queryKey: ['/api/admin/foundation/operations-governance', tenantId],
    queryFn: async () => {
      const response = await fetch(`/api/admin/foundation/operations-governance?tenantId=${encodeURIComponent(tenantId)}`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      return response.json();
    },
    retry: 2,
    refetchOnWindowFocus: false
  });

  // Create policy mutation
  const createPolicyMutation = useMutation({
    mutationFn: (data: any) => apiRequest('/api/admin/foundation/operations-governance', { method: 'POST', body: data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/foundation/operations-governance'] });
      setShowCreateDialog(false);
      toast({ description: 'Operations governance policy created successfully' });
    },
    onError: (error: any) => {
      toast({ 
        description: error.message || 'Failed to create policy',
        variant: 'destructive'
      });
    }
  });

  // Update policy mutation
  const updatePolicyMutation = useMutation({
    mutationFn: (data: { id: number; updates: any }) => 
      apiRequest(`/api/admin/foundation/operations-governance/${data.id}`, { method: 'PATCH', body: data.updates }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/foundation/operations-governance'] });
      setEditingPolicy(null);
      toast({ description: 'Operations governance policy updated successfully' });
    },
    onError: (error: any) => {
      toast({ 
        description: error.message || 'Failed to update policy',
        variant: 'destructive'
      });
    }
  });

  // Delete policy mutation
  const deletePolicyMutation = useMutation({
    mutationFn: (id: number) => apiRequest(`/api/admin/foundation/operations-governance/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/foundation/operations-governance'] });
      toast({ description: 'Operations governance policy deleted successfully' });
    },
    onError: (error: any) => {
      toast({ 
        description: error.message || 'Failed to delete policy',
        variant: 'destructive'
      });
    }
  });

  const policiesData = policies?.success ? policies.data?.policies || [] : [];
  const filteredPolicies = policiesData.filter((policy: OperationsGovernancePolicy) =>
    policy.policyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    policy.policyType.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getEnforcementColor = (level: string) => {
    switch (level) {
      case 'warning': return 'bg-yellow-100 text-yellow-800';
      case 'error': return 'bg-red-100 text-red-800';
      case 'block': return 'bg-red-200 text-red-900';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getEnforcementIcon = (level: string) => {
    switch (level) {
      case 'warning': return <AlertTriangle className="w-3 h-3 mr-1" />;
      case 'error': return <Ban className="w-3 h-3 mr-1" />;
      case 'block': return <Ban className="w-3 h-3 mr-1" />;
      default: return <CheckCircle className="w-3 h-3 mr-1" />;
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Operations Governance
            </CardTitle>
            <CardDescription>
              Define and enforce operational policies and compliance rules
            </CardDescription>
          </div>
          
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button data-testid="button-create-policy">
                <Plus className="w-4 h-4 mr-2" />
                Add Policy
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create Operations Governance Policy</DialogTitle>
              </DialogHeader>
              <OperationsGovernanceForm 
                tenantId={tenantId}
                onSubmit={(data) => createPolicyMutation.mutate(data)}
                isLoading={createPolicyMutation.isPending}
              />
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="flex gap-4">
          <div className="flex-1">
            <Input
              placeholder="Search policies..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full"
              data-testid="input-search-policies"
            />
          </div>
        </div>

        <div className="space-y-2">
          {isLoading ? (
            <div className="text-center py-8">Loading policies...</div>
          ) : error ? (
            <div className="text-center py-8 text-red-500">
              Failed to load policies: {error instanceof Error ? error.message : 'Unknown error'}
            </div>
          ) : filteredPolicies.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No operations governance policies found for tenant {tenantId}
            </div>
          ) : (
            filteredPolicies.map((policy: OperationsGovernancePolicy) => (
              <div 
                key={policy.id}
                className="border rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                data-testid={`policy-item-${policy.id}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold">{policy.policyName}</h3>
                      <Badge variant="outline">{policy.policyType}</Badge>
                      <Badge className={getEnforcementColor(policy.enforcementLevel)}>
                        {getEnforcementIcon(policy.enforcementLevel)}
                        {policy.enforcementLevel.toUpperCase()}
                      </Badge>
                      <Badge variant="outline">Scope: {policy.scope}</Badge>
                    </div>
                    <div className="text-xs">
                      <span className="font-medium">Policy Definition:</span>
                      <div className="bg-gray-100 dark:bg-gray-800 p-2 rounded mt-1 font-mono">
                        {JSON.stringify(policy.policyDefinition, null, 2)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 ml-4">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setEditingPolicy(policy)}
                      data-testid={`button-edit-policy-${policy.id}`}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deletePolicyMutation.mutate(policy.id)}
                      data-testid={`button-delete-policy-${policy.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>

      {/* Edit Policy Dialog */}
      {editingPolicy && (
        <Dialog open={!!editingPolicy} onOpenChange={() => setEditingPolicy(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit Operations Governance Policy</DialogTitle>
            </DialogHeader>
            <OperationsGovernanceForm 
              tenantId={tenantId}
              initialData={editingPolicy}
              onSubmit={(data) => updatePolicyMutation.mutate({ id: editingPolicy.id, updates: data })}
              isLoading={updatePolicyMutation.isPending}
            />
          </DialogContent>
        </Dialog>
      )}
    </Card>
  );
}

// Operations Governance Form Component
function OperationsGovernanceForm({ 
  tenantId,
  initialData,
  onSubmit, 
  isLoading 
}: { 
  tenantId: string;
  initialData?: OperationsGovernancePolicy;
  onSubmit: (data: any) => void; 
  isLoading: boolean;
}) {
  const [formData, setFormData] = useState({
    policyName: initialData?.policyName || '',
    policyType: initialData?.policyType || 'compliance',
    scope: initialData?.scope || 'global',
    policyDefinition: initialData?.policyDefinition ? JSON.stringify(initialData.policyDefinition, null, 2) : '{}',
    enforcementLevel: initialData?.enforcementLevel || 'warning' as const,
    tenantId: tenantId
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const data = {
        ...formData,
        policyDefinition: JSON.parse(formData.policyDefinition)
      };
      onSubmit(data);
    } catch (error) {
      toast({ 
        description: 'Invalid JSON in policy definition',
        variant: 'destructive'
      });
    }
  };

  const { toast } = useToast();

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="policyName">Policy Name</Label>
          <Input
            id="policyName"
            value={formData.policyName}
            onChange={(e) => setFormData({ ...formData, policyName: e.target.value })}
            placeholder="e.g., Data Retention Policy"
            required
            data-testid="input-policy-name"
          />
        </div>

        <div>
          <Label htmlFor="policyType">Policy Type</Label>
          <Select 
            value={formData.policyType} 
            onValueChange={(value) => setFormData({ ...formData, policyType: value })}
          >
            <SelectTrigger data-testid="select-policy-type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="compliance">Compliance</SelectItem>
              <SelectItem value="security">Security</SelectItem>
              <SelectItem value="data_governance">Data Governance</SelectItem>
              <SelectItem value="operational">Operational</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="scope">Scope</Label>
          <Select 
            value={formData.scope} 
            onValueChange={(value) => setFormData({ ...formData, scope: value })}
          >
            <SelectTrigger data-testid="select-scope">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="global">Global</SelectItem>
              <SelectItem value="tenant">Tenant</SelectItem>
              <SelectItem value="user">User</SelectItem>
              <SelectItem value="api">API</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="enforcementLevel">Enforcement Level</Label>
          <Select 
            value={formData.enforcementLevel} 
            onValueChange={(value: any) => setFormData({ ...formData, enforcementLevel: value })}
          >
            <SelectTrigger data-testid="select-enforcement-level">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="warning">Warning</SelectItem>
              <SelectItem value="error">Error</SelectItem>
              <SelectItem value="block">Block</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label htmlFor="policyDefinition">Policy Definition (JSON)</Label>
        <Textarea
          id="policyDefinition"
          value={formData.policyDefinition}
          onChange={(e) => setFormData({ ...formData, policyDefinition: e.target.value })}
          placeholder='{"rules": [], "conditions": {}, "actions": []}'
          className="font-mono h-32"
          required
          data-testid="textarea-policy-definition"
        />
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button 
          type="submit" 
          disabled={isLoading || !formData.policyName}
          data-testid="button-submit-policy"
        >
          {isLoading ? 'Saving...' : (initialData ? 'Update' : 'Create')}
        </Button>
      </div>
    </form>
  );
}

// User Permission Manager Component
function UserPermissionManager({ tenantId }: { tenantId: string }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showGrantDialog, setShowGrantDialog] = useState(false);
  const [activeTab, setActiveTab] = useState('user-permissions');
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch user permissions
  const { data: userPermissions, isLoading: loadingUserPerms, error: userPermsError } = useQuery({
    queryKey: ['/api/admin/foundation/user-permissions/999999'], // Using emergency admin user
    queryFn: async () => {
      const response = await fetch('/api/admin/foundation/user-permissions/999999');
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      return response.json();
    },
    retry: 2,
    refetchOnWindowFocus: false
  });

  // Fetch role permissions
  const { data: rolePermissions, isLoading: loadingRolePerms, error: rolePermsError } = useQuery({
    queryKey: ['/api/admin/foundation/role-permissions', tenantId],
    queryFn: async () => {
      const response = await fetch(`/api/admin/foundation/role-permissions?tenantId=${encodeURIComponent(tenantId)}`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      return response.json();
    },
    retry: 2,
    refetchOnWindowFocus: false
  });

  // Grant user permission mutation
  const grantPermissionMutation = useMutation({
    mutationFn: (data: any) => apiRequest('/api/admin/foundation/user-permissions', { method: 'POST', body: data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/foundation/user-permissions'] });
      setShowGrantDialog(false);
      toast({ description: 'User permission granted successfully' });
    },
    onError: (error: any) => {
      toast({ 
        description: error.message || 'Failed to grant permission',
        variant: 'destructive'
      });
    }
  });

  // Revoke user permission mutation
  const revokePermissionMutation = useMutation({
    mutationFn: (id: number) => apiRequest(`/api/admin/foundation/user-permissions/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/foundation/user-permissions'] });
      toast({ description: 'User permission revoked successfully' });
    },
    onError: (error: any) => {
      toast({ 
        description: error.message || 'Failed to revoke permission',
        variant: 'destructive'
      });
    }
  });

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              User & Permission Management
            </CardTitle>
            <CardDescription>
              Manage user permissions and role-based access controls
            </CardDescription>
          </div>
          
          <Dialog open={showGrantDialog} onOpenChange={setShowGrantDialog}>
            <DialogTrigger asChild>
              <Button data-testid="button-grant-permission">
                <Plus className="w-4 h-4 mr-2" />
                Grant Permission
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Grant User Permission</DialogTitle>
              </DialogHeader>
              <GrantPermissionForm 
                tenantId={tenantId}
                onSubmit={(data) => grantPermissionMutation.mutate(data)}
                isLoading={grantPermissionMutation.isPending}
              />
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="user-permissions">User Permissions</TabsTrigger>
            <TabsTrigger value="role-permissions">Role Permissions</TabsTrigger>
          </TabsList>

          <TabsContent value="user-permissions" className="space-y-4">
            <div className="flex gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Search user permissions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full"
                  data-testid="input-search-user-permissions"
                />
              </div>
            </div>

            <div className="space-y-2">
              {loadingUserPerms ? (
                <div className="text-center py-8">Loading user permissions...</div>
              ) : userPermsError ? (
                <div className="text-center py-8 text-red-500">
                  Failed to load user permissions: {userPermsError instanceof Error ? userPermsError.message : 'Unknown error'}
                </div>
              ) : (userPermissions?.success ? userPermissions.data?.permissions || [] : []).length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No user permissions found
                </div>
              ) : (
                (userPermissions as any)?.data?.permissions?.map((permission: UserPermission) => (
                  <div 
                    key={permission.id}
                    className="border rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                    data-testid={`user-permission-item-${permission.id}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold">{permission.permissionKey}</h3>
                          <Badge variant="outline">{permission.scope}</Badge>
                          {permission.scopeValue && (
                            <Badge variant="secondary">{permission.scopeValue}</Badge>
                          )}
                          {permission.expiresAt && (
                            <Badge variant="outline" className="text-yellow-600">
                              <Clock className="w-3 h-3 mr-1" />
                              Expires: {new Date(permission.expiresAt).toLocaleDateString()}
                            </Badge>
                          )}
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          Granted by User ID: {permission.grantedBy} • 
                          Created: {new Date(permission.createdAt).toLocaleDateString()}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 ml-4">
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => revokePermissionMutation.mutate(permission.id)}
                          data-testid={`button-revoke-permission-${permission.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                          Revoke
                        </Button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="role-permissions" className="space-y-4">
            <div className="space-y-2">
              {loadingRolePerms ? (
                <div className="text-center py-8">Loading role permissions...</div>
              ) : rolePermsError ? (
                <div className="text-center py-8 text-red-500">
                  Failed to load role permissions: {rolePermsError instanceof Error ? rolePermsError.message : 'Unknown error'}
                </div>
              ) : (rolePermissions?.success ? rolePermissions.data?.permissions || [] : []).length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No role permissions found for tenant {tenantId}
                </div>
              ) : (
                (rolePermissions?.success ? rolePermissions.data?.permissions || [] : []).map((permission: RolePermission, index: number) => (
                  <div 
                    key={index}
                    className="border rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                    data-testid={`role-permission-item-${index}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold">{permission.roleName}</h3>
                          <Badge variant="outline">{permission.permissionKey}</Badge>
                          <Badge variant="secondary">{permission.scope}</Badge>
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          Tenant: {permission.tenantId} • 
                          Created: {new Date(permission.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

// Grant Permission Form Component
function GrantPermissionForm({ 
  tenantId,
  onSubmit, 
  isLoading 
}: { 
  tenantId: string;
  onSubmit: (data: any) => void; 
  isLoading: boolean;
}) {
  const [formData, setFormData] = useState({
    userId: 999999, // Emergency admin user
    capability: '',
    scope: 'global',
    tenantId: tenantId,
    expiresAt: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const data = {
      ...formData,
      expiresAt: formData.expiresAt || undefined
    };
    onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="userId">User ID</Label>
        <Input
          id="userId"
          type="number"
          value={formData.userId}
          onChange={(e) => setFormData({ ...formData, userId: Number(e.target.value) })}
          required
          data-testid="input-user-id"
        />
      </div>

      <div>
        <Label htmlFor="capability">Capability</Label>
        <Select 
          value={formData.capability} 
          onValueChange={(value) => setFormData({ ...formData, capability: value })}
        >
          <SelectTrigger data-testid="select-capability">
            <SelectValue placeholder="Select capability" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="admin_access">Admin Access</SelectItem>
            <SelectItem value="tenant_management">Tenant Management</SelectItem>
            <SelectItem value="user_management">User Management</SelectItem>
            <SelectItem value="read_only">Read Only</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="scope">Scope</Label>
        <Select 
          value={formData.scope} 
          onValueChange={(value) => setFormData({ ...formData, scope: value })}
        >
          <SelectTrigger data-testid="select-scope">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="global">Global</SelectItem>
            <SelectItem value="tenant">Tenant</SelectItem>
            <SelectItem value="user">User</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="expiresAt">Expires At (Optional)</Label>
        <Input
          id="expiresAt"
          type="datetime-local"
          value={formData.expiresAt}
          onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })}
          data-testid="input-expires-at"
        />
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button 
          type="submit" 
          disabled={isLoading || !formData.capability}
          data-testid="button-submit-grant"
        >
          {isLoading ? 'Granting...' : 'Grant Permission'}
        </Button>
      </div>
    </form>
  );
}