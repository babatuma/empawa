/**
 * @deprecated This component has been replaced by UnifiedAdminDashboard.tsx
 * All functionality has been migrated to the unified dashboard.
 * This file is kept for reference only and should not be used in new code.
 * Date deprecated: September 21, 2025
 */

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'wouter';
import { 
  Shield, UserX, ToggleLeft, Building, Megaphone, AlertTriangle,
  Clock, CheckCircle, TrendingUp, Users, Activity, ArrowRight, TestTube
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { AdminShell } from '@/components/AdminShell';
import AdminRoute from '@/components/AdminRoute';
import { getNavigationForRole, getQuickActions, type AdminRole } from '@/lib/admin-navigation';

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
}

const ICON_MAP: Record<string, React.ComponentType<any>> = {
  Shield, UserX, ToggleLeft, Building, Megaphone, AlertTriangle,
  Clock, CheckCircle, TrendingUp, Users, Activity, ArrowRight, TestTube
};

export default function AdminHome() {
  const [currentRole, setCurrentRole] = useState<AdminRole>('owner');
  
  // Fetch admin stats
  const { data: stats } = useQuery<AdminStats>({
    queryKey: ['/api/admin/stats'],
    placeholderData: {
      pendingKyc: 12,
      activeSellers: 156,
      flaggedTransactions: 3,
      systemHealth: 95
    }
  });
  
  // Get role-specific navigation and tasks
  const navigation = getNavigationForRole(currentRole);
  const quickActions = getQuickActions(currentRole);
  
  // Mock pending tasks based on role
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
    
    if (role === 'messaging') {
      baseTasks.push({
        id: 'message-templates',
        title: 'Template Updates',
        description: 'Message templates need seasonal updates',
        priority: 'low',
        count: 2,
        actionPath: '/admin/messaging/templates',
        icon: 'Megaphone'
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
  
  const getRoleGreeting = (role: AdminRole) => {
    const greetings = {
      owner: 'Welcome back! Here\'s your system overview.',
      ops: 'Good morning! Here are today\'s operational priorities.',
      compliance: 'Ready to review? Here are pending review tasks.',
      finance: 'Financial overview and pending transactions.',
      messaging: 'Communication dashboard and pending updates.'
    };
    return greetings[role];
  };
  
  return (
    <AdminRoute>
      <AdminShell currentRole={currentRole} onRoleChange={setCurrentRole}>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {navigation.sections[0]?.title || 'Dashboard'}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {getRoleGreeting(currentRole)}
          </p>
        </div>
        
        {/* Quick Stats Cards */}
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
                  <p className="text-sm text-gray-600 dark:text-gray-400">Active Sellers</p>
                  <p className="text-2xl font-bold">{stats?.activeSellers || 156}</p>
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
        
        {/* Quick Actions */}
        <div>
          <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action) => (
              <Link key={action.id} href={action.path}>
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
                      <Link href={task.actionPath}>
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
        
        {/* Recent Activity Summary (Role-specific) */}
        <div>
          <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Recent Activity</h2>
          <Card>
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-gray-600 dark:text-gray-400">2 KYC approvals completed today</span>
                  <span className="text-xs text-gray-500 ml-auto">10 minutes ago</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span className="text-gray-600 dark:text-gray-400">Feature flag updated: POS interface enabled</span>
                  <span className="text-xs text-gray-500 ml-auto">1 hour ago</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                  <span className="text-gray-600 dark:text-gray-400">1 seller suspended for policy violation</span>
                  <span className="text-xs text-gray-500 ml-auto">3 hours ago</span>
                </div>
                
                <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
                  <Link href="/activity/logs">
                    <Button variant="ghost" size="sm" className="w-full">
                      View All Activity
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      </AdminShell>
    </AdminRoute>
  );
}