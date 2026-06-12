import React from 'react';
import { useEnterpriseRole, type EnterpriseUserRole, type OrganizationType, type RoleCapabilities } from '@/contexts/EnterpriseRoleContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Shield, 
  Settings, 
  BarChart3, 
  Users, 
  FileText, 
  Download,
  Server,
  AlertTriangle,
  TrendingUp,
  Globe
} from 'lucide-react';

interface RoleBasedProps {
  allowedRoles?: EnterpriseUserRole[];
  allowedOrgTypes?: OrganizationType[];
  requireCapability?: keyof RoleCapabilities;
  children: React.ReactNode;
}

// Role-based visibility component
export function RoleRestricted({ allowedRoles, allowedOrgTypes, requireCapability, children }: RoleBasedProps) {
  const { user, capabilities } = useEnterpriseRole();
  
  if (!user) return null;

  // Check role restriction
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return null;
  }

  // Check organization type restriction
  if (allowedOrgTypes && !allowedOrgTypes.includes(user.organizationType)) {
    return null;
  }

  // Check capability requirement
  if (requireCapability && !capabilities[requireCapability]) {
    return null;
  }

  return <>{children}</>;
}

// Role-specific dashboard cards
export function AdminDashboardCards() {
  return (
    <RoleRestricted allowedRoles={['admin']}>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
        {/* System Health Card */}
        <Card className="bg-gradient-to-br from-slate-600 to-slate-800 rounded-2xl p-6 text-white cursor-pointer hover:transform hover:scale-105 transition-all duration-200 shadow-2xl">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <Server className="w-6 h-6 text-white" />
            </div>
            <Badge className="bg-green-500 text-white px-3 py-1">HEALTHY</Badge>
          </div>
          <h3 className="text-lg font-bold mb-2">System Health</h3>
          <p className="text-slate-100 text-sm mb-4">Infrastructure monitoring & performance</p>
          <div className="text-3xl font-bold mb-1">99.8%</div>
          <div className="text-slate-200 text-sm">Uptime (30 days)</div>
        </Card>

        {/* User Management Card */}
        <Card className="bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-2xl p-6 text-white cursor-pointer hover:transform hover:scale-105 transition-all duration-200 shadow-2xl">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6 text-white" />
            </div>
            <Badge className="bg-indigo-500 text-white px-3 py-1">MANAGE</Badge>
          </div>
          <h3 className="text-lg font-bold mb-2">User Management</h3>
          <p className="text-indigo-100 text-sm mb-4">Organization access & permissions</p>
          <div className="text-3xl font-bold mb-1">47</div>
          <div className="text-indigo-200 text-sm">Active enterprise users</div>
        </Card>

        {/* Security Audit Card */}
        <Card className="bg-gradient-to-br from-red-600 to-red-800 rounded-2xl p-6 text-white cursor-pointer hover:transform hover:scale-105 transition-all duration-200 shadow-2xl">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <Badge className="bg-red-500 text-white px-3 py-1">SECURE</Badge>
          </div>
          <h3 className="text-lg font-bold mb-2">Security Audit</h3>
          <p className="text-red-100 text-sm mb-4">Access logs & compliance monitoring</p>
          <div className="text-3xl font-bold mb-1">2</div>
          <div className="text-red-200 text-sm">Security events today</div>
        </Card>

        {/* API Management Card */}
        <Card className="bg-gradient-to-br from-yellow-600 to-orange-600 rounded-2xl p-6 text-white cursor-pointer hover:transform hover:scale-105 transition-all duration-200 shadow-2xl">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <Settings className="w-6 h-6 text-white" />
            </div>
            <Badge className="bg-orange-500 text-white px-3 py-1">ACTIVE</Badge>
          </div>
          <h3 className="text-lg font-bold mb-2">API Management</h3>
          <p className="text-orange-100 text-sm mb-4">Integrations & system controls</p>
          <div className="text-3xl font-bold mb-1">12</div>
          <div className="text-orange-200 text-sm">Active integrations</div>
        </Card>
      </div>
    </RoleRestricted>
  );
}

export function GovernmentDashboardCards() {
  return (
    <RoleRestricted allowedRoles={['government']} allowedOrgTypes={['government']}>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
        {/* Economic Stability Card */}
        <Card className="bg-gradient-to-br from-emerald-600 to-green-800 rounded-2xl p-6 text-white cursor-pointer hover:transform hover:scale-105 transition-all duration-200 shadow-2xl">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <Badge className="bg-green-500 text-white px-3 py-1">STABLE</Badge>
          </div>
          <h3 className="text-lg font-bold mb-2">Economic Stability</h3>
          <p className="text-green-100 text-sm mb-4">Policy impact & economic indicators</p>
          <div className="text-3xl font-bold mb-1">8.2</div>
          <div className="text-green-200 text-sm">Stability index</div>
        </Card>

        {/* Policy Compliance Card */}
        <Card className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl p-6 text-white cursor-pointer hover:transform hover:scale-105 transition-all duration-200 shadow-2xl">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <Badge className="bg-blue-500 text-white px-3 py-1">COMPLIANT</Badge>
          </div>
          <h3 className="text-lg font-bold mb-2">Regulatory Compliance</h3>
          <p className="text-blue-100 text-sm mb-4">Policy adherence & reporting</p>
          <div className="text-3xl font-bold mb-1">94%</div>
          <div className="text-blue-200 text-sm">Compliance rate</div>
        </Card>

        {/* Cross-Border Trade Card */}
        <Card className="bg-gradient-to-br from-purple-600 to-purple-800 rounded-2xl p-6 text-white cursor-pointer hover:transform hover:scale-105 transition-all duration-200 shadow-2xl">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <Globe className="w-6 h-6 text-white" />
            </div>
            <Badge className="bg-purple-500 text-white px-3 py-1">ACTIVE</Badge>
          </div>
          <h3 className="text-lg font-bold mb-2">Cross-Border Trade</h3>
          <p className="text-purple-100 text-sm mb-4">Regional trade flow monitoring</p>
          <div className="text-3xl font-bold mb-1">₵2.4B</div>
          <div className="text-purple-200 text-sm">Monthly trade volume</div>
        </Card>

        {/* Public Reporting Card */}
        <Card className="bg-gradient-to-br from-teal-600 to-teal-800 rounded-2xl p-6 text-white cursor-pointer hover:transform hover:scale-105 transition-all duration-200 shadow-2xl">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
            <Badge className="bg-teal-500 text-white px-3 py-1">READY</Badge>
          </div>
          <h3 className="text-lg font-bold mb-2">Public Sector Reports</h3>
          <p className="text-teal-100 text-sm mb-4">Government & policy reporting</p>
          <div className="text-3xl font-bold mb-1">15</div>
          <div className="text-teal-200 text-sm">Reports generated</div>
        </Card>
      </div>
    </RoleRestricted>
  );
}

// Bank-specific dashboard cards for bank analysts
export function BankDashboardCards() {
  return (
    <RoleRestricted allowedRoles={['bank_analyst']} allowedOrgTypes={['bank']}>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
        {/* Credit Risk Card */}
        <Card className="bg-gradient-to-br from-red-600 to-red-800 rounded-2xl p-6 text-white cursor-pointer hover:transform hover:scale-105 transition-all duration-200 shadow-2xl">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <Badge className="bg-red-500 text-white px-3 py-1">MONITORED</Badge>
          </div>
          <h3 className="text-lg font-bold mb-2">Credit Risk Analytics</h3>
          <p className="text-red-100 text-sm mb-4">Loan portfolio & risk assessment</p>
          <div className="text-3xl font-bold mb-1">2.8%</div>
          <div className="text-red-200 text-sm">Default rate (30 days)</div>
        </Card>

        {/* Lending Volume Card */}
        <Card className="bg-gradient-to-br from-green-600 to-green-800 rounded-2xl p-6 text-white cursor-pointer hover:transform hover:scale-105 transition-all duration-200 shadow-2xl">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <Badge className="bg-green-500 text-white px-3 py-1">GROWING</Badge>
          </div>
          <h3 className="text-lg font-bold mb-2">Lending Portfolio</h3>
          <p className="text-green-100 text-sm mb-4">Active loans & disbursements</p>
          <div className="text-3xl font-bold mb-1">₵284M</div>
          <div className="text-green-200 text-sm">Total lending volume</div>
        </Card>

        {/* Customer Insights Card */}
        <Card className="bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-2xl p-6 text-white cursor-pointer hover:transform hover:scale-105 transition-all duration-200 shadow-2xl">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6 text-white" />
            </div>
            <Badge className="bg-indigo-500 text-white px-3 py-1">ACTIVE</Badge>
          </div>
          <h3 className="text-lg font-bold mb-2">Customer Analytics</h3>
          <p className="text-indigo-100 text-sm mb-4">Client behavior & segmentation</p>
          <div className="text-3xl font-bold mb-1">89%</div>
          <div className="text-indigo-200 text-sm">Customer satisfaction</div>
        </Card>

        {/* Market Share Card */}
        <Card className="bg-gradient-to-br from-orange-600 to-orange-800 rounded-2xl p-6 text-white cursor-pointer hover:transform hover:scale-105 transition-all duration-200 shadow-2xl">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
            <Badge className="bg-orange-500 text-white px-3 py-1">COMPETITIVE</Badge>
          </div>
          <h3 className="text-lg font-bold mb-2">Market Position</h3>
          <p className="text-orange-100 text-sm mb-4">Banking sector performance</p>
          <div className="text-3xl font-bold mb-1">12.4%</div>
          <div className="text-orange-200 text-sm">Market share</div>
        </Card>
      </div>
    </RoleRestricted>
  );
}

// Corporate-specific dashboard cards for corporate analysts
export function CorporateDashboardCards() {
  return (
    <RoleRestricted allowedRoles={['corp_analyst']} allowedOrgTypes={['corporation']}>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
        {/* Supply Chain Card */}
        <Card className="bg-gradient-to-br from-cyan-600 to-cyan-800 rounded-2xl p-6 text-white cursor-pointer hover:transform hover:scale-105 transition-all duration-200 shadow-2xl">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <Globe className="w-6 h-6 text-white" />
            </div>
            <Badge className="bg-cyan-500 text-white px-3 py-1">OPTIMIZED</Badge>
          </div>
          <h3 className="text-lg font-bold mb-2">Supply Chain Flow</h3>
          <p className="text-cyan-100 text-sm mb-4">Vendor & inventory analytics</p>
          <div className="text-3xl font-bold mb-1">94%</div>
          <div className="text-cyan-200 text-sm">On-time delivery</div>
        </Card>

        {/* Cost Analytics Card */}
        <Card className="bg-gradient-to-br from-yellow-600 to-yellow-800 rounded-2xl p-6 text-white cursor-pointer hover:transform hover:scale-105 transition-all duration-200 shadow-2xl">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <Badge className="bg-yellow-500 text-white px-3 py-1">TRACKED</Badge>
          </div>
          <h3 className="text-lg font-bold mb-2">Cost Intelligence</h3>
          <p className="text-yellow-100 text-sm mb-4">Procurement & price optimization</p>
          <div className="text-3xl font-bold mb-1">-12%</div>
          <div className="text-yellow-200 text-sm">Cost reduction (YoY)</div>
        </Card>

        {/* Market Intelligence Card */}
        <Card className="bg-gradient-to-br from-pink-600 to-pink-800 rounded-2xl p-6 text-white cursor-pointer hover:transform hover:scale-105 transition-all duration-200 shadow-2xl">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
            <Badge className="bg-pink-500 text-white px-3 py-1">INSIGHTS</Badge>
          </div>
          <h3 className="text-lg font-bold mb-2">Market Insights</h3>
          <p className="text-pink-100 text-sm mb-4">Consumer trends & competition</p>
          <div className="text-3xl font-bold mb-1">67%</div>
          <div className="text-pink-200 text-sm">Market coverage</div>
        </Card>
      </div>
    </RoleRestricted>
  );
}

// Role-specific header tools
export function RoleBasedHeaderTools() {
  const { capabilities, headerConfig } = useEnterpriseRole();

  return (
    <div className="flex items-center gap-2">
      <RoleRestricted requireCapability="canExportData">
        <Button
          variant="ghost"
          size="sm"
          className="text-white/80 hover:text-white hover:bg-white/10 p-2"
          title="Export Data"
        >
          <Download className="w-4 h-4" />
        </Button>
      </RoleRestricted>

      <RoleRestricted allowedRoles={['admin', 'government']}>
        <Button
          variant="ghost"
          size="sm"
          className="text-white/80 hover:text-white hover:bg-white/10 p-2"
          title="System Status"
        >
          <Server className="w-4 h-4" />
        </Button>
      </RoleRestricted>

      <RoleRestricted requireCapability="canViewAuditLogs">
        <Button
          variant="ghost"
          size="sm"
          className="text-white/80 hover:text-white hover:bg-white/10 p-2 relative"
          title="Security Alerts"
        >
          <AlertTriangle className="w-4 h-4" />
          <span className="absolute -top-0.5 -right-0.5 bg-yellow-500 text-white rounded-full w-3 h-3 flex items-center justify-center text-[9px]">2</span>
        </Button>
      </RoleRestricted>
    </div>
  );
}

// Role-based view selector options
export function getRoleBasedViewOptions(role: EnterpriseUserRole, orgType: OrganizationType) {
  switch (role) {
    case 'admin':
      return [
        { value: 'admin', label: 'System Admin View' },
        { value: 'executive', label: 'Executive View' },
        { value: 'analyst', label: 'Analyst View' }
      ];
    
    case 'analyst':
      return [
        { value: 'analyst', label: 'Analyst Dashboard' },
        { value: 'research', label: 'Research Mode' },
        { value: 'export', label: 'Export View' }
      ];
    
    case 'government':
      return [
        { value: 'policy', label: 'Policy View' },
        { value: 'compliance', label: 'Compliance Dashboard' },
        { value: 'economic', label: 'Economic Analysis' }
      ];
    
    case 'viewer':
    default:
      return [
        { value: 'executive', label: 'Executive View' },
        { value: 'summary', label: 'Summary View' }
      ];
  }
}