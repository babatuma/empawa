import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle,
  Eye,
  Download,
  Filter,
  Search,
  Lock,
  Activity,
  Users,
  Server
} from 'lucide-react';

interface AuditLog {
  id: number;
  timestamp: string;
  action: string;
  resource: string;
  userId: number;
  userName: string;
  userRole: string;
  ip: string;
  userAgent: string;
  details: any;
}

interface SecurityAlert {
  id: number;
  type: 'authentication' | 'authorization' | 'data' | 'system';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  timestamp: string;
  resolved: boolean;
  affectedUsers: number;
}

interface AccessControl {
  id: string;
  resource: string;
  role: string;
  permissions: string[];
  lastModified: string;
  modifiedBy: string;
}

export default function SecurityAuditAdmin() {
  const [activeTab, setActiveTab] = useState('audit');
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState('all');

  // Fetch audit logs
  const { data: auditLogs = [], isLoading: auditLoading } = useQuery<AuditLog[]>({
    queryKey: ['/api/admin/security/audit-logs']
  });

  // Fetch security alerts
  const { data: securityAlerts = [], isLoading: alertsLoading } = useQuery<SecurityAlert[]>({
    queryKey: ['/api/admin/security/alerts']
  });

  // Fetch access controls
  const { data: accessControls = [], isLoading: accessLoading } = useQuery<AccessControl[]>({
    queryKey: ['/api/admin/security/access-controls']
  });

  // Fetch security metrics
  const { data: metrics } = useQuery({
    queryKey: ['/api/admin/security/metrics']
  });

  const getSeverityBadgeVariant = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'destructive';
      case 'high':
        return 'default';
      case 'medium':
        return 'secondary';
      case 'low':
        return 'outline';
      default:
        return 'outline';
    }
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'VIEW':
        return <Eye className="w-3 h-3" />;
      case 'CREATE':
      case 'UPDATE':
      case 'DELETE':
        return <Activity className="w-3 h-3" />;
      case 'LOGIN':
      case 'LOGOUT':
        return <Users className="w-3 h-3" />;
      default:
        return <Server className="w-3 h-3" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Security & Audit
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Monitor security events, audit logs, and access controls
          </p>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export Logs
          </Button>
          <Button size="sm">
            <Shield className="w-4 h-4 mr-2" />
            Security Scan
          </Button>
        </div>
      </div>

      {/* Security Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Shield className="w-4 h-4 text-green-500" />
              <div className="flex-1">
                <div className="text-xs text-gray-500 dark:text-gray-400">Security Score</div>
                <div className="text-xl font-bold">{(metrics as any)?.securityScore || '94'}%</div>
                <div className="text-xs text-green-600">Excellent</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 text-yellow-500" />
              <div className="flex-1">
                <div className="text-xs text-gray-500 dark:text-gray-400">Active Alerts</div>
                <div className="text-xl font-bold">{(metrics as any)?.activeAlerts || securityAlerts.filter(a => !a.resolved).length}</div>
                <div className="text-xs text-yellow-600">Need attention</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Activity className="w-4 h-4 text-blue-500" />
              <div className="flex-1">
                <div className="text-xs text-gray-500 dark:text-gray-400">Actions Today</div>
                <div className="text-xl font-bold">{(metrics as any)?.actionsToday || auditLogs.length}</div>
                <div className="text-xs text-blue-600">Admin actions</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Lock className="w-4 h-4 text-purple-500" />
              <div className="flex-1">
                <div className="text-xs text-gray-500 dark:text-gray-400">Access Controls</div>
                <div className="text-xl font-bold">{(metrics as any)?.accessControls || accessControls.length}</div>
                <div className="text-xs text-purple-600">Active rules</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="audit" data-testid="tab-audit">
            Audit Logs ({auditLogs.length})
          </TabsTrigger>
          <TabsTrigger value="alerts" data-testid="tab-alerts">
            Security Alerts ({securityAlerts.length})
          </TabsTrigger>
          <TabsTrigger value="access" data-testid="tab-access">
            Access Controls ({accessControls.length})
          </TabsTrigger>
        </TabsList>

        {/* Audit Logs Tab */}
        <TabsContent value="audit" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Audit Trail</CardTitle>
                  <CardDescription>Complete log of all administrative actions</CardDescription>
                </div>
                <div className="flex items-center space-x-2">
                  <Input
                    placeholder="Search actions..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-64"
                    data-testid="input-search-audit"
                  />
                  <Button variant="outline" size="sm">
                    <Filter className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Timestamp</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Resource</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>IP Address</TableHead>
                    <TableHead>Details</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {auditLoading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        Loading audit logs...
                      </TableCell>
                    </TableRow>
                  ) : auditLogs.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        No audit logs found
                      </TableCell>
                    </TableRow>
                  ) : (
                    auditLogs
                      .filter(log => 
                        searchQuery === '' || 
                        log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        log.resource.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        log.userName.toLowerCase().includes(searchQuery.toLowerCase())
                      )
                      .map((log) => (
                        <TableRow key={log.id} data-testid={`row-audit-${log.id}`}>
                          <TableCell>{new Date(log.timestamp).toLocaleString()}</TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-1">
                              {getActionIcon(log.action)}
                              <Badge variant="outline">{log.action}</Badge>
                            </div>
                          </TableCell>
                          <TableCell>{log.resource}</TableCell>
                          <TableCell>
                            <div>
                              <div className="font-medium">{log.userName}</div>
                              <div className="text-sm text-gray-500">{log.userRole}</div>
                            </div>
                          </TableCell>
                          <TableCell>{log.ip}</TableCell>
                          <TableCell>
                            <div className="max-w-xs truncate">
                              {JSON.stringify(log.details)}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="sm"
                              data-testid={`button-view-audit-${log.id}`}
                            >
                              <Eye className="w-3 h-3" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Alerts Tab */}
        <TabsContent value="alerts" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Security Alerts</CardTitle>
                  <CardDescription>Active security threats and incidents</CardDescription>
                </div>
                <Select value={severityFilter} onValueChange={setSeverityFilter}>
                  <SelectTrigger className="w-40" data-testid="select-severity-filter">
                    <SelectValue placeholder="Filter by severity" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Severities</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Alert</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Severity</TableHead>
                    <TableHead>Affected Users</TableHead>
                    <TableHead>Timestamp</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {alertsLoading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        Loading security alerts...
                      </TableCell>
                    </TableRow>
                  ) : securityAlerts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        No security alerts found
                      </TableCell>
                    </TableRow>
                  ) : (
                    securityAlerts
                      .filter(alert => severityFilter === 'all' || alert.severity === severityFilter)
                      .map((alert) => (
                        <TableRow key={alert.id} data-testid={`row-alert-${alert.id}`}>
                          <TableCell>
                            <div>
                              <div className="font-medium">{alert.title}</div>
                              <div className="text-sm text-gray-500 max-w-xs truncate">
                                {alert.description}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{alert.type}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={getSeverityBadgeVariant(alert.severity)}>
                              {alert.severity}
                            </Badge>
                          </TableCell>
                          <TableCell>{alert.affectedUsers}</TableCell>
                          <TableCell>{new Date(alert.timestamp).toLocaleString()}</TableCell>
                          <TableCell>
                            <Badge variant={alert.resolved ? 'default' : 'destructive'}>
                              {alert.resolved ? 'Resolved' : 'Active'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                data-testid={`button-view-alert-${alert.id}`}
                              >
                                <Eye className="w-3 h-3" />
                              </Button>
                              {!alert.resolved && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  data-testid={`button-resolve-alert-${alert.id}`}
                                >
                                  Resolve
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Access Controls Tab */}
        <TabsContent value="access" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Role-Based Access Control</CardTitle>
              <CardDescription>Manage user permissions and access controls</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Resource</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Permissions</TableHead>
                    <TableHead>Last Modified</TableHead>
                    <TableHead>Modified By</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {accessLoading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8">
                        Loading access controls...
                      </TableCell>
                    </TableRow>
                  ) : accessControls.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8">
                        No access controls found
                      </TableCell>
                    </TableRow>
                  ) : (
                    accessControls.map((control) => (
                      <TableRow key={control.id} data-testid={`row-access-${control.id}`}>
                        <TableCell>{control.resource}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{control.role}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {control.permissions.map((permission, index) => (
                              <Badge key={index} variant="secondary" className="text-xs">
                                {permission}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell>{new Date(control.lastModified).toLocaleDateString()}</TableCell>
                        <TableCell>{control.modifiedBy}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              data-testid={`button-edit-access-${control.id}`}
                            >
                              Edit
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              data-testid={`button-delete-access-${control.id}`}
                            >
                              Delete
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}