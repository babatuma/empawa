/**
 * PHASE 2: TEAM PERFORMANCE ANALYTICS & REPORTING DASHBOARD
 * Role-based team analytics for Ghana organizations with appropriate data visibility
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
  FinancialGuard,
  NoAccess,
  OrganizationRequired
} from '@/lib/permissions/guards';

// UI Components
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// Icons
import { 
  Users, 
  TrendingUp, 
  DollarSign, 
  Target,
  Calendar,
  Award,
  BarChart3,
  PieChart,
  Activity,
  Star,
  Clock,
  ShoppingCart,
  CreditCard,
  Eye
} from 'lucide-react';

interface TeamMember {
  id: number;
  name: string;
  role: 'owner' | 'manager' | 'cashier' | 'kitchen_staff';
  phone: string;
  joinedAt: string;
  isActive: boolean;
}

interface TeamPerformanceMetrics {
  userId: number;
  name: string;
  role: string;
  totalSales: number;
  salesCount: number;
  averageSaleValue: number;
  topPerformingDay: string;
  customerRetentionRate?: number;
  efficiencyScore: number;
  lastActiveAt: string;
}

interface OrganizationAnalytics {
  totalRevenue: number;
  totalTransactions: number;
  averageTransactionValue: number;
  topPerformingMember: TeamPerformanceMetrics;
  teamEfficiencyScore: number;
  growthRate: number;
  period: {
    start: string;
    end: string;
  };
}

export default function OrganizationTeamAnalytics() {
  const { user } = useAuth();
  const { toast } = useToast();
  const permissions = usePermissions(user);
  const [selectedPeriod, setSelectedPeriod] = useState('7d');
  const [activeTab, setActiveTab] = useState('overview');

  // Ensure user has organization context
  if (!user?.organizationId) {
    return (
      <OrganizationRequired 
        message="Team Analytics Requires Organization"
        description="This team analytics dashboard is designed for organization members to track team performance and individual metrics."
      >
        <div></div>
      </OrganizationRequired>
    );
  }

  // Fetch team members (management access required to see all team data)
  const { data: teamMembers = [], isLoading: membersLoading } = useQuery({
    queryKey: ['organization-team-members', user.organizationId],
    queryFn: () => fetch(`/api/organizations/${user.organizationId}/members`).then(res => res.json()),
    enabled: !!user?.organizationId && permissions.canViewTeamPerformance,
  });

  // Fetch team performance metrics (role-appropriate data)
  const { data: teamMetrics = [], isLoading: metricsLoading } = useQuery({
    queryKey: ['organization-team-metrics', user.organizationId, selectedPeriod],
    queryFn: () => fetch(`/api/organizations/${user.organizationId}/analytics/team?period=${selectedPeriod}`).then(res => res.json()),
    enabled: !!user?.organizationId && permissions.canViewTeamPerformance,
  });

  // Fetch organization-level analytics (financial data filtered by role)
  const { data: orgAnalytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ['organization-analytics', user.organizationId, selectedPeriod],
    queryFn: () => fetch(`/api/organizations/${user.organizationId}/analytics?period=${selectedPeriod}`).then(res => res.json()),
    enabled: !!user?.organizationId,
  });

  // Permission check - show different views based on role
  if (!permissions.canViewTeamPerformance) {
    return (
      <div className="container mx-auto p-6">
        <NoAccess 
          message="Team Analytics Access Required"
          description="This analytics dashboard requires management permissions to view team performance data."
        />
        
        {/* Show limited personal analytics for individual users */}
        <PermissionGuard permission={Permission.VIEW_SALES}>
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Your Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                <p className="text-muted-foreground">Your personal sales metrics and performance would be displayed here.</p>
              </div>
            </CardContent>
          </Card>
        </PermissionGuard>
      </div>
    );
  }

  // Overview Tab - Team summary with role-appropriate data
  const OverviewTab = () => (
    <div className="space-y-6">
      {/* Organization Performance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card data-testid="card-total-team-members">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Team Members</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-team-size">{teamMembers.length}</div>
            <p className="text-xs text-muted-foreground">
              {teamMembers.filter((m: TeamMember) => m.isActive).length} active
            </p>
          </CardContent>
        </Card>

        <FinancialGuard fallback={
          <Card data-testid="card-total-revenue-restricted">
            <CardHeader>
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-muted-foreground">Access Restricted</div>
            </CardContent>
          </Card>
        }>
          <Card data-testid="card-total-revenue">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-500" data-testid="text-total-revenue">
                GHS {orgAnalytics?.totalRevenue?.toFixed(2) || '0.00'}
              </div>
              <p className="text-xs text-muted-foreground">
                {selectedPeriod === '7d' ? 'Last 7 days' : selectedPeriod === '30d' ? 'Last 30 days' : 'This month'}
              </p>
            </CardContent>
          </Card>
        </FinancialGuard>

        <Card data-testid="card-total-transactions">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Transactions</CardTitle>
            <ShoppingCart className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-500" data-testid="text-total-transactions">
              {orgAnalytics?.totalTransactions || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Avg: GHS {orgAnalytics?.averageTransactionValue?.toFixed(2) || '0.00'}
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-team-efficiency">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Team Efficiency</CardTitle>
            <Target className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-500" data-testid="text-team-efficiency">
              {Math.round(orgAnalytics?.teamEfficiencyScore || 0)}%
            </div>
            <p className="text-xs text-muted-foreground">
              Performance score
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Top Performer Highlight */}
      {orgAnalytics?.topPerformingMember && (
        <Card data-testid="card-top-performer">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5 text-yellow-500" />
              Top Performer
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-lg">{orgAnalytics.topPerformingMember.name}</h3>
                <p className="text-muted-foreground capitalize">{orgAnalytics.topPerformingMember.role}</p>
              </div>
              <div className="text-right">
                <FinancialGuard fallback={<span className="text-muted-foreground">Revenue Hidden</span>}>
                  <div className="text-2xl font-bold text-green-500">
                    GHS {orgAnalytics.topPerformingMember.totalSales?.toFixed(2)}
                  </div>
                </FinancialGuard>
                <p className="text-sm text-muted-foreground">
                  {orgAnalytics.topPerformingMember.salesCount} sales
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );

  // Team Performance Tab - Individual member metrics
  const TeamPerformanceTab = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Individual Performance</h3>
        <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7d">7 Days</SelectItem>
            <SelectItem value="30d">30 Days</SelectItem>
            <SelectItem value="90d">90 Days</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {teamMetrics.map((member: TeamPerformanceMetrics) => (
          <Card key={member.userId} data-testid={`card-member-performance-${member.userId}`}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg">{member.name}</CardTitle>
                  <Badge variant="outline" className="mt-1 capitalize">
                    {member.role.replace('_', ' ')}
                  </Badge>
                </div>
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 text-yellow-500" />
                  <span className="text-sm font-medium">{member.efficiencyScore}%</span>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Sales Count:</span>
                  <span className="text-sm font-medium">{member.salesCount}</span>
                </div>
                
                <FinancialGuard fallback={
                  <div className="text-xs text-muted-foreground">Revenue data restricted</div>
                }>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Total Sales:</span>
                    <span className="text-sm font-medium">GHS {member.totalSales?.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Avg per Sale:</span>
                    <span className="text-sm font-medium">GHS {member.averageSaleValue?.toFixed(2)}</span>
                  </div>
                </FinancialGuard>

                {member.customerRetentionRate && (
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Retention:</span>
                    <span className="text-sm font-medium">{member.customerRetentionRate}%</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Last Active:</span>
                  <span className="text-sm font-medium">
                    {new Date(member.lastActiveAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {teamMetrics.length === 0 && !metricsLoading && (
        <div className="text-center py-8">
          <Users className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
          <p className="text-muted-foreground">No team performance data available for the selected period</p>
        </div>
      )}
    </div>
  );

  // Reports Tab - Detailed analytics and insights
  const ReportsTab = () => (
    <ManagementOnlyGuard fallback={
      <NoAccess 
        message="Management Reports Access Required"
        description="Detailed reports and analytics are restricted to business owners and managers."
      />
    }>
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Growth Trends
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                <p className="text-muted-foreground">Growth trend visualization would appear here</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="h-5 w-5" />
                Role Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {Object.entries(
                  teamMembers.reduce((acc: Record<string, number>, member: TeamMember) => {
                    acc[member.role] = (acc[member.role] || 0) + 1;
                    return acc;
                  }, {})
                ).map(([role, count]) => (
                  <div key={role} className="flex justify-between items-center">
                    <span className="capitalize">{role.replace('_', ' ')}</span>
                    <Badge variant="outline">{count}</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Performance Insights</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
                <h4 className="font-semibold mb-2">Team Collaboration</h4>
                <p className="text-sm text-muted-foreground">
                  Your team is performing well with {Math.round(orgAnalytics?.teamEfficiencyScore || 0)}% efficiency. 
                  Consider recognizing top performers to maintain momentum.
                </p>
              </div>
              
              {orgAnalytics?.growthRate && orgAnalytics.growthRate > 0 && (
                <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg">
                  <h4 className="font-semibold mb-2">Growth Opportunity</h4>
                  <p className="text-sm text-muted-foreground">
                    Revenue has grown by {Math.round(orgAnalytics.growthRate)}% compared to the previous period. 
                    Great work by the team!
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </ManagementOnlyGuard>
  );

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Team Analytics</h1>
          <p className="text-muted-foreground">
            {permissions.getAccessLevel()} • Team performance and insights
          </p>
        </div>
        
        <ManagementOnlyGuard>
          <Button variant="outline" data-testid="button-export-report">
            Export Report
          </Button>
        </ManagementOnlyGuard>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="team" data-testid="tab-team-performance">Team Performance</TabsTrigger>
          <TabsTrigger value="reports" data-testid="tab-reports">Reports</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-4">
          <OverviewTab />
        </TabsContent>
        
        <TabsContent value="team" className="space-y-4">
          <TeamPerformanceTab />
        </TabsContent>
        
        <TabsContent value="reports" className="space-y-4">
          <ReportsTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}