/**
 * PHASE 2: ENHANCED AUDIT TRAILS FOR GHANA REGULATORY COMPLIANCE
 * Immutable logging system for tracking all sales modifications, user actions, and financial transactions
 */

import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';

// RBAC Components and Utilities
import { 
  Permission, 
  usePermissions 
} from '@/lib/permissions/rbac';
import { 
  PermissionGuard,
  AnyPermissionGuard,
  ManagementOnlyGuard,
  OwnerOnlyGuard,
  FinancialGuard,
  NoAccess,
  OrganizationRequired
} from '@/lib/permissions/guards';

// UI Components
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';

// Icons
import { 
  Shield, 
  FileText, 
  User,
  DollarSign,
  Clock,
  Search,
  Filter,
  Download,
  Eye,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Settings,
  Package,
  CreditCard,
  UserCheck,
  Activity,
  Calendar
} from 'lucide-react';

interface AuditLogEntry {
  id: string;
  timestamp: string;
  userId: number;
  userName: string;
  userRole: string;
  action: string;
  resourceType: 'sale' | 'inventory' | 'user' | 'organization' | 'financial' | 'system';
  resourceId?: number;
  description: string;
  details: Record<string, any>;
  ipAddress?: string;
  deviceInfo?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  complianceTag: string[];
  isSystemGenerated: boolean;
}

interface ComplianceReport {
  period: {
    start: string;
    end: string;
  };
  totalEvents: number;
  criticalEvents: number;
  financialTransactions: number;
  userModifications: number;
  inventoryChanges: number;
  compliance: {
    gra: { status: 'compliant' | 'warning' | 'violation'; details: string };
    bog: { status: 'compliant' | 'warning' | 'violation'; details: string };
    rgd: { status: 'compliant' | 'warning' | 'violation'; details: string };
  };
}

export default function OrganizationAuditTrails() {
  const { user } = useAuth();
  const { toast } = useToast();
  const permissions = usePermissions(user);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedResourceType, setSelectedResourceType] = useState('all');
  const [selectedSeverity, setSelectedSeverity] = useState('all');
  const [dateRange, setDateRange] = useState('7d');
  const [activeTab, setActiveTab] = useState('logs');

  // Ensure user has organization context
  if (!user?.organizationId) {
    return (
      <OrganizationRequired 
        message="Audit Trails Require Organization"
        description="This audit trail system is designed for organization compliance and regulatory requirements."
      >
        <div></div>
      </OrganizationRequired>
    );
  }

  // Permission check - audit logs require management access
  if (!permissions.canViewTeamPerformance && !permissions.hasPermission(Permission.VIEW_AUDIT_LOGS)) {
    return (
      <div className="container mx-auto p-6">
        <NoAccess 
          message="Audit Trail Access Restricted"
          description="Access to audit trails requires management permissions for regulatory compliance and security purposes."
        />
      </div>
    );
  }

  // Fetch audit logs with role-appropriate filtering
  const { data: auditLogs = [], isLoading: logsLoading } = useQuery({
    queryKey: ['organization-audit-logs', user.organizationId, searchQuery, selectedResourceType, selectedSeverity, dateRange],
    queryFn: () => {
      const params = new URLSearchParams({
        search: searchQuery,
        resourceType: selectedResourceType,
        severity: selectedSeverity,
        period: dateRange
      });
      return fetch(`/api/organizations/${user.organizationId}/audit/logs?${params}`).then(res => res.json());
    },
    enabled: !!user?.organizationId,
  });

  // Fetch compliance report (owners only)
  const { data: complianceReport, isLoading: reportLoading } = useQuery({
    queryKey: ['organization-compliance-report', user.organizationId, dateRange],
    queryFn: () => fetch(`/api/organizations/${user.organizationId}/audit/compliance?period=${dateRange}`).then(res => res.json()),
    enabled: !!user?.organizationId && permissions.hasPermission(Permission.ACCESS_ADMIN_PANEL),
  });

  // Filter audit logs based on search and filters
  const filteredLogs = auditLogs.filter((log: AuditLogEntry) => {
    const matchesSearch = searchQuery === '' || 
      log.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.action.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesResourceType = selectedResourceType === 'all' || log.resourceType === selectedResourceType;
    const matchesSeverity = selectedSeverity === 'all' || log.severity === selectedSeverity;
    
    return matchesSearch && matchesResourceType && matchesSeverity;
  });

  // Get severity badge color
  const getSeverityBadge = (severity: string) => {
    const colors = {
      low: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
      high: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
      critical: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
    };
    return colors[severity as keyof typeof colors] || colors.low;
  };

  // Get resource type icon
  const getResourceIcon = (resourceType: string) => {
    const icons = {
      sale: DollarSign,
      inventory: Package,
      user: User,
      organization: Settings,
      financial: CreditCard,
      system: Activity
    };
    const IconComponent = icons[resourceType as keyof typeof icons] || FileText;
    return <IconComponent className="h-4 w-4" />;
  };

  // Audit Logs Tab
  const AuditLogsTab = () => (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="flex flex-wrap gap-4 items-center">
        <div className="relative flex-1 min-w-64">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search audit logs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search-audit"
          />
        </div>
        
        <Select value={selectedResourceType} onValueChange={setSelectedResourceType}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Resource Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="sale">Sales</SelectItem>
            <SelectItem value="inventory">Inventory</SelectItem>
            <SelectItem value="user">User Actions</SelectItem>
            <SelectItem value="financial">Financial</SelectItem>
            <SelectItem value="organization">Organization</SelectItem>
            <SelectItem value="system">System</SelectItem>
          </SelectContent>
        </Select>

        <Select value={selectedSeverity} onValueChange={setSelectedSeverity}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Severity" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Levels</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>

        <Select value={dateRange} onValueChange={setDateRange}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="24h">24 Hours</SelectItem>
            <SelectItem value="7d">7 Days</SelectItem>
            <SelectItem value="30d">30 Days</SelectItem>
            <SelectItem value="90d">90 Days</SelectItem>
          </SelectContent>
        </Select>

        <ManagementOnlyGuard>
          <Button variant="outline" data-testid="button-export-audit">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </ManagementOnlyGuard>
      </div>

      {/* Audit Log Entries */}
      <ScrollArea className="h-[600px]">
        <div className="space-y-2">
          {filteredLogs.map((log: AuditLogEntry) => (
            <Card key={log.id} data-testid={`audit-log-${log.id}`}>
              <CardContent className="pt-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3 flex-1">
                    <div className="p-2 rounded-lg bg-muted">
                      {getResourceIcon(log.resourceType)}
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium">{log.description}</h4>
                        <Badge className={`text-xs ${getSeverityBadge(log.severity)}`}>
                          {log.severity}
                        </Badge>
                      </div>
                      
                      <div className="text-sm text-muted-foreground space-y-1">
                        <div className="flex items-center gap-4">
                          <span className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {log.userName} ({log.userRole})
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {new Date(log.timestamp).toLocaleString()}
                          </span>
                          {log.resourceId && (
                            <span>ID: {log.resourceId}</span>
                          )}
                        </div>
                        
                        {log.complianceTag.length > 0 && (
                          <div className="flex items-center gap-1 mt-2">
                            <span className="text-xs">Compliance:</span>
                            {log.complianceTag.map((tag) => (
                              <Badge key={tag} variant="outline" className="text-xs">
                                {tag.toUpperCase()}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Expandable details for management */}
                  <ManagementOnlyGuard>
                    <Button variant="ghost" size="sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </ManagementOnlyGuard>
                </div>

                {/* Additional details for critical events */}
                {log.severity === 'critical' && (
                  <Alert className="mt-3">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Critical Event:</strong> This action requires regulatory attention and may need documentation for compliance reporting.
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          ))}
          
          {filteredLogs.length === 0 && !logsLoading && (
            <div className="text-center py-8">
              <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
              <p className="text-muted-foreground">No audit logs found for the selected criteria</p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );

  // Compliance Report Tab (Owner only)
  const ComplianceReportTab = () => (
    <OwnerOnlyGuard fallback={
      <NoAccess 
        message="Compliance Reports - Owner Access Only"
        description="Regulatory compliance reports are restricted to business owners for Ghana Revenue Authority (GRA), Bank of Ghana (BOG), and Registrar General Department (RGD) requirements."
      />
    }>
      <div className="space-y-6">
        {complianceReport && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* GRA Compliance */}
            <Card data-testid="card-gra-compliance">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Ghana Revenue Authority
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 mb-2">
                  {complianceReport.compliance.gra.status === 'compliant' ? (
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  ) : complianceReport.compliance.gra.status === 'warning' ? (
                    <AlertTriangle className="h-5 w-5 text-yellow-500" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-500" />
                  )}
                  <Badge variant={
                    complianceReport.compliance.gra.status === 'compliant' ? 'default' :
                    complianceReport.compliance.gra.status === 'warning' ? 'secondary' : 'destructive'
                  }>
                    {complianceReport.compliance.gra.status}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {complianceReport.compliance.gra.details}
                </p>
              </CardContent>
            </Card>

            {/* BOG Compliance */}
            <Card data-testid="card-bog-compliance">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Bank of Ghana
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 mb-2">
                  {complianceReport.compliance.bog.status === 'compliant' ? (
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  ) : complianceReport.compliance.bog.status === 'warning' ? (
                    <AlertTriangle className="h-5 w-5 text-yellow-500" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-500" />
                  )}
                  <Badge variant={
                    complianceReport.compliance.bog.status === 'compliant' ? 'default' :
                    complianceReport.compliance.bog.status === 'warning' ? 'secondary' : 'destructive'
                  }>
                    {complianceReport.compliance.bog.status}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {complianceReport.compliance.bog.details}
                </p>
              </CardContent>
            </Card>

            {/* RGD Compliance */}
            <Card data-testid="card-rgd-compliance">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserCheck className="h-5 w-5" />
                  Registrar General Dept
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 mb-2">
                  {complianceReport.compliance.rgd.status === 'compliant' ? (
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  ) : complianceReport.compliance.rgd.status === 'warning' ? (
                    <AlertTriangle className="h-5 w-5 text-yellow-500" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-500" />
                  )}
                  <Badge variant={
                    complianceReport.compliance.rgd.status === 'compliant' ? 'default' :
                    complianceReport.compliance.rgd.status === 'warning' ? 'secondary' : 'destructive'
                  }>
                    {complianceReport.compliance.rgd.status}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {complianceReport.compliance.rgd.details}
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Compliance Summary Statistics */}
        <Card>
          <CardHeader>
            <CardTitle>Compliance Summary</CardTitle>
          </CardHeader>
          <CardContent>
            {complianceReport && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold">{complianceReport.totalEvents}</div>
                  <p className="text-sm text-muted-foreground">Total Events</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-500">{complianceReport.criticalEvents}</div>
                  <p className="text-sm text-muted-foreground">Critical Events</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-500">{complianceReport.financialTransactions}</div>
                  <p className="text-sm text-muted-foreground">Financial Transactions</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-500">{complianceReport.userModifications}</div>
                  <p className="text-sm text-muted-foreground">User Changes</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Export Options */}
        <Card>
          <CardHeader>
            <CardTitle>Regulatory Export</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Generate regulatory-compliant reports for submission to Ghana authorities.
              </p>
              <div className="flex gap-2">
                <Button data-testid="button-export-gra">
                  Export for GRA
                </Button>
                <Button variant="outline" data-testid="button-export-bog">
                  Export for BOG  
                </Button>
                <Button variant="outline" data-testid="button-export-rgd">
                  Export for RGD
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </OwnerOnlyGuard>
  );

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Audit Trails & Compliance</h1>
          <p className="text-muted-foreground">
            {permissions.getAccessLevel()} • Ghana regulatory compliance tracking
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="flex items-center gap-1">
            <Shield className="h-3 w-3" />
            Compliance Ready
          </Badge>
        </div>
      </div>

      {/* COMPLIANCE DISCLAIMER - CRITICAL FOR PRODUCTION */}
      <Alert className="border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-900/20">
        <AlertTriangle className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
        <AlertDescription className="text-yellow-800 dark:text-yellow-200">
          <strong>Demo System Notice:</strong> This audit system uses mock data for demonstration purposes. 
          Production deployment requires certified tamper-evident logging, immutable data storage, 
          regulatory export compliance, and proper data retention policies per Ghana Financial Services Authority requirements.
        </AlertDescription>
      </Alert>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="logs" data-testid="tab-audit-logs">Audit Logs</TabsTrigger>
          <TabsTrigger value="compliance" data-testid="tab-compliance">Compliance Report</TabsTrigger>
        </TabsList>
        
        <TabsContent value="logs" className="space-y-4">
          <AuditLogsTab />
        </TabsContent>
        
        <TabsContent value="compliance" className="space-y-4">
          <ComplianceReportTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}