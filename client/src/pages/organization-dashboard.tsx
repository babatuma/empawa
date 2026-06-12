/**
 * PHASE 2: ORGANIZATION MANAGEMENT DASHBOARD  
 * Central control hub for Ghana organizations - owners/managers monitor team activity, manage permissions, and oversee organizational performance
 */

import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { Link } from 'wouter';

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
  OrganizationRequired,
  PermissionBadge
} from '@/lib/permissions/guards';

// UI Components
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';

// Icons
import { 
  Building2, 
  Users, 
  Settings,
  BarChart3,
  Package,
  Shield,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  Calendar,
  Clock,
  Plus,
  UserPlus,
  Activity,
  Target,
  Award,
  Bell,
  FileText,
  Eye,
  Edit,
  CheckCircle,
  XCircle,
  Star
} from 'lucide-react';

interface OrganizationOverview {
  id: number;
  name: string;
  businessType: string;
  totalMembers: number;
  activeMembers: number;
  todaysSales: number;
  monthlyRevenue: number;
  inventoryItems: number;
  lowStockItems: number;
  teamEfficiency: number;
  complianceScore: number;
}

interface RecentActivity {
  id: string;
  type: 'sale' | 'inventory' | 'user' | 'system';
  description: string;
  userId: number;
  userName: string;
  userRole: string;
  timestamp: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

interface TeamMember {
  id: number;
  name: string;
  role: 'owner' | 'manager' | 'cashier' | 'kitchen_staff';
  phone: string;
  isActive: boolean;
  lastActiveAt: string;
  todaysSales: number;
  salesCount: number;
  efficiencyScore: number;
}

interface AlertNotification {
  id: string;
  title: string;
  description: string;
  type: 'inventory' | 'compliance' | 'performance' | 'system';
  severity: 'info' | 'warning' | 'error';
  timestamp: string;
  isRead: boolean;
}

export default function OrganizationDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const permissions = usePermissions(user);

  // Ensure user has organization context and management permissions
  if (!user?.organizationId) {
    return (
      <OrganizationRequired 
        message="Organization Dashboard Access Required"
        description="This management dashboard is designed for organization owners and managers to oversee team operations and performance."
      >
        <div></div>
      </OrganizationRequired>
    );
  }

  if (!permissions.canManageTeam && !permissions.canViewTeamPerformance) {
    return (
      <div className="container mx-auto p-6">
        <NoAccess 
          message="Management Dashboard Access Required"
          description="This dashboard requires management permissions to view organization-wide information and controls."
        />
      </div>
    );
  }

  // Fetch organization overview data
  const { data: orgOverview, isLoading: overviewLoading } = useQuery({
    queryKey: ['organization-overview', user.organizationId],
    queryFn: () => fetch(`/api/organizations/${user.organizationId}/overview`).then(res => res.json()),
    enabled: !!user?.organizationId,
  });

  // Fetch recent activity (management access)
  const { data: recentActivity = [], isLoading: activityLoading } = useQuery({
    queryKey: ['organization-recent-activity', user.organizationId],
    queryFn: () => fetch(`/api/organizations/${user.organizationId}/activity/recent`).then(res => res.json()),
    enabled: !!user?.organizationId && permissions.canViewTeamPerformance,
  });

  // Fetch team members
  const { data: teamMembers = [], isLoading: membersLoading } = useQuery({
    queryKey: ['organization-team-summary', user.organizationId],
    queryFn: () => fetch(`/api/organizations/${user.organizationId}/members/summary`).then(res => res.json()),
    enabled: !!user?.organizationId && permissions.canViewTeamPerformance,
  });

  // Fetch alert notifications
  const { data: alerts = [], isLoading: alertsLoading } = useQuery({
    queryKey: ['organization-alerts', user.organizationId],
    queryFn: () => fetch(`/api/organizations/${user.organizationId}/alerts`).then(res => res.json()),
    enabled: !!user?.organizationId,
  });

  // Mark alert as read mutation
  const markAlertReadMutation = useMutation({
    mutationFn: (alertId: string) => apiRequest(`/api/organizations/${user.organizationId}/alerts/${alertId}/read`, { method: 'PATCH' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organization-alerts', user.organizationId] });
    },
  });

  // Get role badge color
  const getRoleBadgeColor = (role: string) => {
    const colors = {
      owner: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
      manager: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      cashier: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      kitchen_staff: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
    };
    return colors[role as keyof typeof colors] || colors.cashier;
  };

  // Get activity icon
  const getActivityIcon = (type: string) => {
    const icons = {
      sale: DollarSign,
      inventory: Package,
      user: Users,
      system: Settings
    };
    const IconComponent = icons[type as keyof typeof icons] || Activity;
    return <IconComponent className="h-4 w-4" />;
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Building2 className="h-8 w-8" />
            {orgOverview?.name || 'Organization Dashboard'}
          </h1>
          <div className="flex items-center gap-4 mt-2">
            <PermissionBadge user={user} />
            <Badge variant="outline" className="capitalize">
              {orgOverview?.businessType?.replace('_', ' ')}
            </Badge>
            <span className="text-muted-foreground text-sm">
              {orgOverview?.totalMembers} team members
            </span>
          </div>
        </div>

        <div className="flex gap-2">
          <ManagementOnlyGuard>
            <Button variant="outline" asChild data-testid="button-view-reports">
              <Link href="/organization/team-analytics">
                <BarChart3 className="h-4 w-4 mr-2" />
                View Reports
              </Link>
            </Button>
          </ManagementOnlyGuard>
          
          <OwnerOnlyGuard>
            <Button asChild data-testid="button-organization-settings">
              <Link href="/organization/settings">
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Link>
            </Button>
          </OwnerOnlyGuard>
        </div>
      </div>

      {/* Quick Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card data-testid="card-todays-sales">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Sales</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <FinancialGuard fallback={<div className="text-sm text-muted-foreground">Access Restricted</div>}>
              <div className="text-2xl font-bold text-green-600" data-testid="text-todays-sales">
                GHS {orgOverview?.todaysSales?.toFixed(2) || '0.00'}
              </div>
            </FinancialGuard>
          </CardContent>
        </Card>

        <Card data-testid="card-active-members">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Members</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-active-members">
              {orgOverview?.activeMembers || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              of {orgOverview?.totalMembers || 0} total
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-inventory-status">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Inventory</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-inventory-items">
              {orgOverview?.inventoryItems || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              {orgOverview?.lowStockItems || 0} low stock
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-team-efficiency">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Team Efficiency</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600" data-testid="text-team-efficiency">
              {orgOverview?.teamEfficiency || 0}%
            </div>
            <Progress 
              value={orgOverview?.teamEfficiency || 0} 
              className="mt-2"
            />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Team & Activity */}
        <div className="lg:col-span-2 space-y-6">
          {/* Team Performance Summary */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Team Performance
              </CardTitle>
              <Button variant="outline" size="sm" asChild>
                <Link href="/organization/team-analytics" data-testid="link-view-all-team">
                  View All
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {teamMembers.slice(0, 5).map((member: TeamMember) => (
                  <div key={member.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <div className="flex items-center space-x-3">
                      <Avatar>
                        <AvatarFallback>
                          {member.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h4 className="font-medium">{member.name}</h4>
                        <div className="flex items-center gap-2">
                          <Badge className={`text-xs ${getRoleBadgeColor(member.role)}`}>
                            {member.role.replace('_', ' ')}
                          </Badge>
                          {member.isActive ? (
                            <Badge variant="outline" className="text-xs text-green-600">
                              Active
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-xs text-muted-foreground">
                              Inactive
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <FinancialGuard fallback={<span className="text-xs text-muted-foreground">Hidden</span>}>
                        <div className="text-sm font-medium">
                          GHS {member.todaysSales?.toFixed(2) || '0.00'}
                        </div>
                      </FinancialGuard>
                      <div className="text-xs text-muted-foreground">
                        {member.salesCount} sales
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentActivity.slice(0, 8).map((activity: RecentActivity) => (
                  <div key={activity.id} className="flex items-start space-x-3 pb-3">
                    <div className={`p-2 rounded-full ${
                      activity.severity === 'critical' ? 'bg-red-100 text-red-600' :
                      activity.severity === 'high' ? 'bg-orange-100 text-orange-600' :
                      activity.severity === 'medium' ? 'bg-yellow-100 text-yellow-600' :
                      'bg-blue-100 text-blue-600'
                    }`}>
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{activity.description}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                        <span>{activity.userName} ({activity.userRole})</span>
                        <span>•</span>
                        <span>{new Date(activity.timestamp).toLocaleTimeString()}</span>
                      </div>
                    </div>
                  </div>
                ))}
                
                {recentActivity.length === 0 && !activityLoading && (
                  <div className="text-center py-4">
                    <Activity className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No recent activity</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Alerts & Quick Actions */}
        <div className="space-y-6">
          {/* Alert Notifications */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Alerts
                {alerts.filter((a: AlertNotification) => !a.isRead).length > 0 && (
                  <Badge variant="destructive" className="text-xs">
                    {alerts.filter((a: AlertNotification) => !a.isRead).length}
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {alerts.slice(0, 6).map((alert: AlertNotification) => (
                  <Alert 
                    key={alert.id} 
                    variant={alert.severity === 'error' ? 'destructive' : 'default'}
                    className={`cursor-pointer transition-opacity ${alert.isRead ? 'opacity-60' : ''}`}
                    onClick={() => !alert.isRead && markAlertReadMutation.mutate(alert.id)}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="font-medium text-sm">{alert.title}</div>
                        <AlertDescription className="text-xs mt-1">
                          {alert.description}
                        </AlertDescription>
                        <div className="text-xs text-muted-foreground mt-1">
                          {new Date(alert.timestamp).toLocaleString()}
                        </div>
                      </div>
                      {!alert.isRead && (
                        <Badge variant="outline" className="ml-2">New</Badge>
                      )}
                    </div>
                  </Alert>
                ))}
                
                {alerts.length === 0 && (
                  <div className="text-center py-4">
                    <CheckCircle className="h-8 w-8 text-green-500 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No active alerts</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Button 
                  variant="outline" 
                  className="w-full justify-start" 
                  asChild
                  data-testid="quick-action-inventory"
                >
                  <Link href="/organization/inventory">
                    <Package className="h-4 w-4 mr-2" />
                    Manage Inventory
                  </Link>
                </Button>
                
                <ManagementOnlyGuard>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start" 
                    asChild
                    data-testid="quick-action-add-member"
                  >
                    <Link href="/organization/staff">
                      <UserPlus className="h-4 w-4 mr-2" />
                      Add Team Member
                    </Link>
                  </Button>
                </ManagementOnlyGuard>
                
                <Button 
                  variant="outline" 
                  className="w-full justify-start" 
                  asChild
                  data-testid="quick-action-audit"
                >
                  <Link href="/organization/audit-trails">
                    <Shield className="h-4 w-4 mr-2" />
                    View Audit Logs
                  </Link>
                </Button>
                
                <OwnerOnlyGuard>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start" 
                    asChild
                    data-testid="quick-action-compliance"
                  >
                    <Link href="/organization/audit-trails?tab=compliance">
                      <FileText className="h-4 w-4 mr-2" />
                      Compliance Reports
                    </Link>
                  </Button>
                </OwnerOnlyGuard>
              </div>
            </CardContent>
          </Card>

          {/* Compliance Status (Owner Only) */}
          <OwnerOnlyGuard>
            <Card data-testid="card-compliance-status">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Compliance Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Overall Score</span>
                    <div className="flex items-center gap-2">
                      <Progress 
                        value={orgOverview?.complianceScore || 0} 
                        className="w-20"
                      />
                      <span className="text-sm font-medium">
                        {orgOverview?.complianceScore || 0}%
                      </span>
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between items-center">
                      <span>Ghana Revenue Authority</span>
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Bank of Ghana</span>
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Registrar General Dept</span>
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </OwnerOnlyGuard>
        </div>
      </div>
    </div>
  );
}