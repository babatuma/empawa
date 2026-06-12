import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'wouter';
import { useAuth } from '@/contexts/AuthContext';
import AdminRoute from '@/components/AdminRoute';
import { AdminShell } from '@/components/AdminShell';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Users, 
  CreditCard, 
  ShoppingCart, 
  MessageSquare, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  DollarSign,
  Activity,
  Shield,
  Globe,
  Smartphone,
  Settings,
  BarChart3,
  Bell,
  ArrowUpRight,
  Crown,
  ArrowRight,
  UserX,
  ToggleLeft,
  Building,
  Megaphone,
  TestTube
} from 'lucide-react';
import { getNavigationForRole, getQuickActions, type AdminRole } from '@/lib/admin-navigation';

// Types for unified dashboard
interface DashboardTileProps {
  title: string;
  value: string | number;
  description?: string;
  icon: React.ComponentType<{ className?: string }>;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  status?: 'healthy' | 'warning' | 'critical';
  link?: string;
  action?: {
    label: string;
    href: string;
  };
}

interface PendingTask {
  id: string;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  count: number;
  actionPath: string;
  icon: string;
}

interface AdminStats {
  pendingKyc: number;
  activeSellers: number;
  flaggedTransactions: number;
  systemHealth: number;
  totalCustomers: number;
  activeSubscriptions: number;
  monthlyRevenue: number;
}

interface AdminSection {
  id: string;
  title: string;
  component: React.ComponentType<any>;
  permissions: string[];
  visible: boolean;
}

// Permission-based section visibility
function getAvailableSections(permissions: string[]): AdminSection[] {
  const hasPermission = (requiredPerms: string[]) => 
    requiredPerms.some(perm => permissions.includes(perm));

  return [
    {
      id: 'overview',
      title: 'Overview',
      component: OverviewSection,
      permissions: ['admin_access', 'user_access'],
      visible: hasPermission(['admin_access', 'user_access'])
    },
    {
      id: 'tasks',
      title: 'Tasks',
      component: TasksSection,
      permissions: ['admin_access'],
      visible: hasPermission(['admin_access'])
    },
    {
      id: 'monitoring',
      title: 'System Monitoring',
      component: MonitoringSection,
      permissions: ['full_admin', 'system_configuration'],
      visible: hasPermission(['full_admin', 'system_configuration'])
    },
    {
      id: 'advanced',
      title: 'Advanced',
      component: AdvancedSection,
      permissions: ['full_admin'],
      visible: hasPermission(['full_admin'])
    }
  ].filter(section => section.visible);
}

// Dashboard Tile Component (Enhanced from SuperAdminDashboard)
function DashboardTile({ 
  title, 
  value, 
  description, 
  icon: Icon, 
  trend, 
  status,
  link,
  action 
}: DashboardTileProps) {
  // Professional status indicator styles - left border accent instead of full card tinting
  const getStatusStyles = () => {
    if (!status) return '';
    const statusStyles = {
      healthy: 'border-l-4 border-l-green-500',
      warning: 'border-l-4 border-l-yellow-500', 
      critical: 'border-l-4 border-l-red-500'
    };
    return statusStyles[status];
  };

  // Admin path normalizer - prevents double admin paths
  const normalizeAdminPath = (p: string) => {
    const cleaned = p.trim() || '/';
    const stripped = cleaned.replace(/^\/?admin\/?/, '/');
    const ensured = stripped.startsWith('/') ? stripped : `/${stripped}`;
    return `/admin${ensured === '/' ? '' : ensured}`;
  };

  if (link) {
    return (
      <Link href={normalizeAdminPath(link)} className="block">
        <Card className={`cursor-pointer transition-all duration-200 hover:shadow-lg hover:border-gray-300 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 ${getStatusStyles()}`}>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <Icon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                </div>
                <CardTitle className="text-sm font-semibold text-gray-900 dark:text-gray-100">{title}</CardTitle>
              </div>
              {status && (
                <div className="flex items-center space-x-2">
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                    status === 'healthy' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 
                    status === 'warning' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' : 
                    'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                  }`}>
                    {status === 'healthy' ? 'Healthy' : status === 'warning' ? 'Warning' : 'Critical'}
                  </span>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-2">
              <div className="flex items-baseline space-x-2">
                <span className="text-2xl font-bold text-gray-900 dark:text-white">
                  {value}
                </span>
                {trend && (
                  <span className={`text-sm font-medium ${
                    trend.isPositive ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {trend.isPositive ? '+' : ''}{trend.value}%
                  </span>
                )}
              </div>
              {description && (
                <CardDescription className="text-xs">{description}</CardDescription>
              )}
              {action && (
                <Button variant="outline" size="sm" className="w-full mt-2" asChild>
                  <Link to={action.href}>
                    {action.label}
                    <ArrowUpRight className="w-3 h-3 ml-1" />
                  </Link>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </Link>
    );
  }

  return (
    <div className="block">
      <Card className={`transition-all duration-200 hover:shadow-lg bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 ${getStatusStyles()}`}>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <Icon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </div>
              <CardTitle className="text-sm font-semibold text-gray-900 dark:text-gray-100">{title}</CardTitle>
            </div>
            {status && (
              <div className="flex items-center space-x-2">
                <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                  status === 'healthy' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 
                  status === 'warning' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' : 
                  'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                }`}>
                  {status === 'healthy' ? 'Healthy' : status === 'warning' ? 'Warning' : 'Critical'}
                </span>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-2">
            <div className="flex items-baseline space-x-2">
              <span className="text-2xl font-bold text-gray-900 dark:text-white">
                {value}
              </span>
              {trend && (
                <span className={`text-sm font-medium ${
                  trend.isPositive ? 'text-green-600' : 'text-red-600'
                }`}>
                  {trend.isPositive ? '+' : ''}{trend.value}%
                </span>
              )}
            </div>
            {description && (
              <CardDescription className="text-xs">{description}</CardDescription>
            )}
            {action && (
              <Button variant="outline" size="sm" className="w-full mt-2" asChild>
                <Link to={action.href}>
                  {action.label}
                  <ArrowUpRight className="w-3 h-3 ml-1" />
                </Link>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Overview Section (Combined from both dashboards)
function OverviewSection({ stats, currentRole }: { stats: AdminStats, currentRole: AdminRole }) {
  const { user } = useAuth();
  const isOwner = user?.permissions?.includes('full_admin');

  return (
    <div className="space-y-6">
      {/* Welcome Header - Enhanced for role-based greeting */}
      {isOwner ? (
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-6 text-white">
          <div className="flex items-center space-x-3 mb-2">
            <Crown className="w-6 h-6 text-yellow-300" />
            <h1 className="text-2xl font-bold">Welcome Back, Owner</h1>
          </div>
          <p className="text-blue-100 mb-4">
            Complete control over your Empawa platform - all systems, all tenants, all capabilities.
          </p>
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center space-x-1">
              <CheckCircle className="w-4 h-4 text-green-300" />
              <span>Platform Healthy</span>
            </div>
            <div className="flex items-center space-x-1">
              <Activity className="w-4 h-4 text-blue-300" />
              <span>Multi-Tenant Active</span>
            </div>
            <div className="flex items-center space-x-1">
              <Globe className="w-4 h-4 text-purple-300" />
              <span>Multi-Region Deployment</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Admin Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {getRoleGreeting(currentRole)}
          </p>
        </div>
      )}

      {/* Quick Stats Cards - Combined metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">System Health</p>
                <p className="text-2xl font-bold text-green-600">{stats?.systemHealth || 95}%</p>
              </div>
              <Activity className="w-8 h-8 text-green-600" />
            </div>
            <Progress value={stats?.systemHealth || 95} className="mt-2" />
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Active Users</p>
                <p className="text-2xl font-bold">{stats?.totalCustomers || stats?.activeSellers || 156}</p>
              </div>
              <Users className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Pending Reviews</p>
                <p className="text-2xl font-bold text-orange-600">{stats?.pendingKyc || 12}</p>
              </div>
              <Clock className="w-8 h-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Flagged Items</p>
                <p className="text-2xl font-bold text-red-600">{stats?.flaggedTransactions || 3}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Tasks Section (From AdminHome)
function TasksSection({ stats, currentRole }: { stats: AdminStats, currentRole: AdminRole }) {
  const navigation = getNavigationForRole(currentRole);
  const quickActions = getQuickActions(currentRole);

  const ICON_MAP: Record<string, React.ComponentType<any>> = {
    Shield, UserX, ToggleLeft, Building, Megaphone, AlertTriangle,
    Clock, CheckCircle, TrendingUp, Users, Activity, ArrowRight, TestTube
  };

  const getPendingTasks = (role: AdminRole): PendingTask[] => {
    const baseTasks: PendingTask[] = [
      {
        id: 'pending-kyc',
        title: 'Application Reviews Pending',
        description: 'Seller applications waiting for approval',
        priority: 'high',
        count: stats?.pendingKyc || 0,
        actionPath: '/admin/seller-registry',
        icon: 'Shield'
      },
      {
        id: 'flagged-transactions',
        title: 'Flagged Transactions',
        description: 'Transactions requiring manual review',
        priority: 'medium',
        count: stats?.flaggedTransactions || 0,
        actionPath: '/admin/financial',
        icon: 'AlertTriangle'
      }
    ];
    
    if (role === 'owner') {
      baseTasks.push({
        id: 'tenant-requests',
        title: 'Customer Requests',
        description: 'New customer onboarding and support tickets',
        priority: 'medium',
        count: 5,
        actionPath: '/admin/tenants/manage',
        icon: 'Building'
      });
    }
    
    return baseTasks;
  };

  const pendingTasks = getPendingTasks(currentRole);

  const getIconComponent = (iconName: string) => {
    const IconComponent = ICON_MAP[iconName] || Activity;
    return IconComponent;
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      default: return 'default';
    }
  };

  return (
    <div className="space-y-6">
      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <Link key={action.id} to={action.path}>
              <Card className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    {(() => {
                      const IconComponent = getIconComponent(action.icon);
                      return <IconComponent className="w-6 h-6 text-blue-600" />;
                    })()}
                    <div className="flex-1">
                      <p className="font-medium text-sm">{action.title}</p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">{action.description}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-gray-400" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* Pending Tasks */}
      <div>
        <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Tasks Requiring Attention</h2>
        <div className="space-y-4">
          {pendingTasks.map((task) => (
            <Card key={task.id} className={task.priority === 'high' ? 'border-red-200 bg-red-50 dark:bg-red-950 dark:border-red-800' : ''}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    {(() => {
                      const IconComponent = getIconComponent(task.icon);
                      return <IconComponent className="w-6 h-6 text-gray-600 dark:text-gray-400" />;
                    })()}
                    <div>
                      <h3 className="font-medium text-gray-900 dark:text-white">{task.title}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{task.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={getPriorityColor(task.priority)} className="text-xs">
                      {task.count} pending
                    </Badge>
                    <Link to={task.actionPath}>
                      <Button size="sm" data-testid={`button-${task.id}`}>
                        Review
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          
          {pendingTasks.length === 0 && (
            <Card>
              <CardContent className="p-8 text-center">
                <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">All caught up!</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  No pending tasks requiring immediate attention.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

// System Monitoring Section (From SuperAdminDashboard)
function MonitoringSection({ stats }: { stats: AdminStats }) {
  return (
    <div className="space-y-6">
      {/* Core System Metrics */}
      <div>
        <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
          Core System Metrics
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <DashboardTile
            title="Active Users"
            value={stats?.totalCustomers || "0"}
            description="Total platform users"
            icon={Users}
            trend={{ value: 12, isPositive: true }}
            status="healthy"
            link="/admin/customers"
            action={{
              label: "Manage Users",
              href: "/admin/customers"
            }}
          />
          
          <DashboardTile
            title="Active Subscriptions"
            value={stats?.activeSubscriptions || "0"}
            description="Paying customers"
            icon={CreditCard}
            trend={{ value: 8, isPositive: true }}
            status="healthy"
            link="/admin/subscriptions"
          />
          
          <DashboardTile
            title="Monthly Revenue"
            value={`GHS ${stats?.monthlyRevenue || "0"}`}
            description="This month's revenue"
            icon={DollarSign}
            trend={{ value: 15, isPositive: true }}
            status="healthy"
            link="/admin/subscriptions"
          />
          
          <DashboardTile
            title="API Health"
            value="99.9%"
            description="Uptime this month"
            icon={Activity}
            status="healthy"
            link="/admin/api"
          />
        </div>
      </div>

      {/* Operational Queues */}
      <div>
        <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
          Live Operations
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <DashboardTile
            title="Message Queue"
            value="347"
            description="Messages pending delivery"
            icon={MessageSquare}
            status="warning"
            link="/admin/notifications"
            action={{
              label: "View Queue",
              href: "/admin/notifications"
            }}
          />
          
          <DashboardTile
            title="Price Updates"
            value="1,234"
            description="Recent price submissions"
            icon={TrendingUp}
            status="healthy"
            link="/admin/analytics"
          />
          
          <DashboardTile
            title="Orders Processing"
            value="89"
            description="Active orders"
            icon={ShoppingCart}
            status="healthy"
            link="/admin/sellers"
          />
          
          <DashboardTile
            title="Support Tickets"
            value="12"
            description="Open tickets"
            icon={Bell}
            status="warning"
            link="/admin/support"
            action={{
              label: "Review Tickets",
              href: "/admin/support"
            }}
          />
        </div>
      </div>

      {/* System Health & Alerts */}
      <div>
        <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
          System Health & Alerts
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <DashboardTile
            title="Data Ingestion"
            value="Active"
            description="Price data collectors running"
            icon={Activity}
            status="healthy"
            link="/admin/analytics"
          />
          
          <DashboardTile
            title="Mobile App"
            value="v2.1.4"
            description="Latest stable release"
            icon={Smartphone}
            status="healthy"
            link="/admin/mobile"
          />
          
          <DashboardTile
            title="Compliance Status"
            value="Compliant"
            description="All regulations met"
            icon={Shield}
            status="healthy"
            link="/admin/security"
          />
        </div>
      </div>
    </div>
  );
}

// Advanced Section (Full admin only)
function AdvancedSection() {
  return (
    <div className="space-y-6">
      {/* Quick Actions for System Admins */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Button variant="outline" className="h-12 justify-start" asChild>
          <Link to="/admin/health">
            <Settings className="w-4 h-4 mr-2" />
            System Configuration
          </Link>
        </Button>
        
        <Button variant="outline" className="h-12 justify-start" asChild>
          <Link to="/admin/notifications">
            <MessageSquare className="w-4 h-4 mr-2" />
            Message Center
          </Link>
        </Button>
        
        <Button variant="outline" className="h-12 justify-start" asChild>
          <Link to="/admin/subscriptions">
            <CreditCard className="w-4 h-4 mr-2" />
            Financial Overview
          </Link>
        </Button>
        
        <Button variant="outline" className="h-12 justify-start" asChild>
          <Link to="/admin/analytics">
            <BarChart3 className="w-4 h-4 mr-2" />
            Analytics Hub
          </Link>
        </Button>
      </div>

      {/* Recent System Activity */}
      <div>
        <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
          Recent System Activity
        </h2>
        
        <Card>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-start space-x-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                <div className="flex-1">
                  <div className="font-medium text-sm">System Backup Completed</div>
                  <div className="text-xs text-gray-600 dark:text-gray-400">
                    Automated backup completed successfully - 2 minutes ago
                  </div>
                </div>
              </div>
              
              <div className="flex items-start space-x-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <Activity className="w-5 h-5 text-blue-600 mt-0.5" />
                <div className="flex-1">
                  <div className="font-medium text-sm">Price Intelligence Update</div>
                  <div className="text-xs text-gray-600 dark:text-gray-400">
                    1,234 new price points ingested from Ghana markets - 5 minutes ago
                  </div>
                </div>
              </div>
              
              <div className="flex items-start space-x-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
                <div className="flex-1">
                  <div className="font-medium text-sm">High SMS Volume</div>
                  <div className="text-xs text-gray-600 dark:text-gray-400">
                    SMS queue above normal levels - monitoring - 12 minutes ago
                  </div>
                </div>
              </div>
              
              <div className="flex items-center justify-center pt-2">
                <Button variant="outline" size="sm" asChild>
                  <Link to="/admin/security">
                    View Full Activity Log
                    <ArrowUpRight className="w-3 h-3 ml-1" />
                  </Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Helper function for role greetings
function getRoleGreeting(role: AdminRole) {
  const greetings = {
    owner: 'Welcome back! Here\'s your system overview.',
    ops: 'Good morning! Here are today\'s operational priorities.',
    compliance: 'Ready to review? Here are pending review tasks.',
    finance: 'Financial overview and pending transactions.',
    messaging: 'Communication dashboard and pending updates.'
  };
  return greetings[role];
}

// Main Unified Admin Dashboard Component
export default function UnifiedAdminDashboard() {
  const { user, isAuthenticated } = useAuth();
  const [currentRole, setCurrentRole] = useState<AdminRole>('owner');
  const [activeTab, setActiveTab] = useState('overview');

  // Permission-based section visibility
  const availableSections = useMemo(() => 
    getAvailableSections(user?.permissions || []), [user?.permissions]
  );

  // Only fetch data when authenticated to prevent 401 errors
  const { data: systemStats } = useQuery({
    queryKey: ['/api/admin/system-status'],
    enabled: isAuthenticated
  });

  const { data: adminStats } = useQuery<AdminStats>({
    queryKey: ['/api/admin/stats'],
    enabled: isAuthenticated,
    placeholderData: {
      pendingKyc: 12,
      activeSellers: 156,
      flaggedTransactions: 3,
      systemHealth: 95,
      totalCustomers: 0,
      activeSubscriptions: 0,
      monthlyRevenue: 0
    }
  });

  const { data: tenants = [] } = useQuery<any[]>({
    queryKey: ['/api/admin/tenants'],
    enabled: isAuthenticated
  });

  // Show role switcher only for full admins
  const showRoleSwitcher = user?.permissions?.includes('full_admin');

  return (
    <AdminRoute>
      <AdminShell currentRole={currentRole} onRoleChange={setCurrentRole}>
        <div className="flex flex-col h-full">
          {/* Enterprise Page Header */}
          <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Platform Command Center
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  Monitor and manage the Empawa social commerce platform
                </p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    System Operational
                  </span>
                </div>
                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                  {currentRole.charAt(0).toUpperCase() + currentRole.slice(1)} Access
                </Badge>
              </div>
            </div>
          </div>

          {/* Dashboard Content */}
          <div className="flex-1 overflow-auto">
            <div className="p-6 space-y-6 max-w-7xl mx-auto">
              <UnifiedDashboardContent 
                availableSections={availableSections}
                stats={adminStats}
                currentRole={currentRole}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
              />
            </div>
          </div>
        </div>
      </AdminShell>
    </AdminRoute>
  );
}

// Content component for unified dashboard
function UnifiedDashboardContent({ 
  availableSections, 
  stats, 
  currentRole, 
  activeTab, 
  setActiveTab 
}: {
  availableSections: AdminSection[];
  stats: AdminStats | undefined;
  currentRole: AdminRole;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}) {
  const defaultTab = availableSections.length > 0 ? availableSections[0].id : 'overview';

  // Get section counts for professional tab display
  const getSectionCount = (sectionId: string) => {
    switch (sectionId) {
      case 'tasks':
        return (stats?.pendingKyc || 0) + (stats?.flaggedTransactions || 0);
      case 'messaging':
        return 4; // Active campaigns or message count
      case 'monitoring':
        return stats?.systemHealth && stats.systemHealth < 95 ? 1 : 0; // Issues count
      case 'advanced':
        return 0; // No count for advanced
      default:
        return 0;
    }
  };

  return (
    <div className="space-y-6">
      {/* Professional Tab Navigation */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="-mb-px flex space-x-8">
          {availableSections.map((section) => {
            const count = getSectionCount(section.id);
            const isActive = (activeTab || defaultTab) === section.id;
            
            return (
              <button
                key={section.id}
                onClick={() => setActiveTab(section.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors ${
                  isActive
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                }`}
              >
                <span>{section.title}</span>
                {count > 0 && (
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    isActive 
                      ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                      : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200'
                  }`}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {availableSections.map((section) => {
          const isActive = (activeTab || defaultTab) === section.id;
          if (!isActive) return null;
          
          return (
            <div key={section.id} className="space-y-6">
              <section.component stats={stats} currentRole={currentRole} />
            </div>
          );
        })}
      </div>
    </div>
  );
}