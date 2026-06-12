/**
 * @deprecated This component has been replaced by UnifiedAdminDashboard.tsx
 * All functionality has been migrated to the unified dashboard.
 * This file is kept for reference only and should not be used in new code.
 * Date deprecated: September 21, 2025
 */

import { useQuery } from '@tanstack/react-query';
import { Link } from 'wouter';
import { useAuth } from '@/contexts/AuthContext';
import AdminRoute from '@/components/AdminRoute';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
  Crown
} from 'lucide-react';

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
  const statusColors = {
    healthy: 'text-green-600 bg-green-50 border-green-200',
    warning: 'text-yellow-600 bg-yellow-50 border-yellow-200',
    critical: 'text-red-600 bg-red-50 border-red-200'
  };

  const statusColor = status ? statusColors[status] : 'border-gray-200';

  // Admin path normalizer - prevents double admin paths
  const normalizeAdminPath = (p: string) => {
    const cleaned = p.trim() || '/';
    const stripped = cleaned.replace(/^\/?admin\/?/, '/');
    const ensured = stripped.startsWith('/') ? stripped : `/${stripped}`;
    return `/admin${ensured === '/' ? '' : ensured}`;
  };

  const CardWrapper = link ? Link : 'div';
  const cardProps = link ? { href: normalizeAdminPath(link), className: "block" } : { className: "block" };

  return (
    <CardWrapper {...cardProps}>
      <Card className={`cursor-pointer transition-all hover:shadow-md ${statusColor}`}>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Icon className="w-5 h-5 text-gray-500" />
              <CardTitle className="text-sm font-medium">{title}</CardTitle>
            </div>
            {status && (
              <div className={`w-2 h-2 rounded-full ${
                status === 'healthy' ? 'bg-green-500' : 
                status === 'warning' ? 'bg-yellow-500' : 'bg-red-500'
              }`} />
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
                <Link href={action.href}>
                  {action.label}
                  <ArrowUpRight className="w-3 h-3 ml-1" />
                </Link>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </CardWrapper>
  );
}

export default function SuperAdminDashboard() {
  const { isAuthenticated } = useAuth();

  // Only fetch data when authenticated to prevent 401 errors
  const { data: systemStats } = useQuery({
    queryKey: ['/api/admin/system-status'],
    enabled: isAuthenticated
  });

  const { data: adminStats } = useQuery<any>({
    queryKey: ['/api/admin/stats'],
    enabled: isAuthenticated
  });

  const { data: tenants = [] } = useQuery<any[]>({
    queryKey: ['/api/admin/tenants'],
    enabled: isAuthenticated
  });

  return (
    <AdminRoute>
      <div className="space-y-6">
      {/* Welcome Header */}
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
            <span>{tenants?.length || 0} Tenants Active</span>
          </div>
          <div className="flex items-center space-x-1">
            <Globe className="w-4 h-4 text-purple-300" />
            <span>Multi-Region Deployment</span>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Button variant="outline" className="h-12 justify-start" asChild>
          <Link href="/foundation-governance">
            <Settings className="w-4 h-4 mr-2" />
            System Configuration
          </Link>
        </Button>
        
        <Button variant="outline" className="h-12 justify-start" asChild>
          <Link href="/messaging">
            <MessageSquare className="w-4 h-4 mr-2" />
            Message Center
          </Link>
        </Button>
        
        <Button variant="outline" className="h-12 justify-start" asChild>
          <Link href="/financial">
            <CreditCard className="w-4 h-4 mr-2" />
            Financial Overview
          </Link>
        </Button>
        
        <Button variant="outline" className="h-12 justify-start" asChild>
          <Link href="/intelligence">
            <BarChart3 className="w-4 h-4 mr-2" />
            Analytics Hub
          </Link>
        </Button>
      </div>

      {/* Core System Metrics */}
      <div>
        <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
          Core System Metrics
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <DashboardTile
            title="Active Users"
            value={adminStats?.totalCustomers || "0"}
            description="Total platform users"
            icon={Users}
            trend={{ value: 12, isPositive: true }}
            status="healthy"
            link="/marketplace"
            action={{
              label: "Manage Users",
              href: "/marketplace"
            }}
          />
          
          <DashboardTile
            title="Active Subscriptions"
            value={adminStats?.activeSubscriptions || "0"}
            description="Paying customers"
            icon={CreditCard}
            trend={{ value: 8, isPositive: true }}
            status="healthy"
            link="/financial"
          />
          
          <DashboardTile
            title="Monthly Revenue"
            value={`GHS ${adminStats?.monthlyRevenue || "0"}`}
            description="This month's revenue"
            icon={DollarSign}
            trend={{ value: 15, isPositive: true }}
            status="healthy"
            link="/financial"
          />
          
          <DashboardTile
            title="API Health"
            value="99.9%"
            description="Uptime this month"
            icon={Activity}
            status="healthy"
            link="/enterprise"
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
            link="/messaging"
            action={{
              label: "View Queue",
              href: "/messaging"
            }}
          />
          
          <DashboardTile
            title="Price Updates"
            value="1,234"
            description="Recent price submissions"
            icon={TrendingUp}
            status="healthy"
            link="/intelligence"
          />
          
          <DashboardTile
            title="Orders Processing"
            value="89"
            description="Active orders"
            icon={ShoppingCart}
            status="healthy"
            link="/marketplace"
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
            link="/intelligence"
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
            link="/admin/compliance"
          />
        </div>
      </div>

      {/* Recent Activity */}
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
                  <Link href="/compliance">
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
    </AdminRoute>
  );
}