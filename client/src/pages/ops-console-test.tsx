/**
 * Quick test page to access ops console with different user roles
 */

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Shield, Users, UserPlus } from 'lucide-react';
import { Link } from 'wouter';

export default function OpsConsoleTest() {
  const [selectedRole, setSelectedRole] = useState('ops_admin');

  const roles = [
    { id: 'ops_admin', name: 'Ops Admin', description: 'Full access to all operations', icon: Shield, color: 'bg-red-500' },
    { id: 'ops_analyst', name: 'Ops Analyst', description: 'Read-only access to operations data', icon: Users, color: 'bg-blue-500' },
    { id: 'ambassador', name: 'Ambassador', description: 'Onboarding and community management', icon: UserPlus, color: 'bg-green-500' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6" data-testid="ops-console-test">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Operations Console Test</h1>
          <p className="text-gray-600 dark:text-gray-300 mt-2">Choose a role to test the ops console functionality</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {roles.map((role) => {
            const Icon = role.icon;
            return (
              <Card key={role.id} className={`cursor-pointer border-2 transition-all ${
                selectedRole === role.id ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-200 hover:border-gray-300'
              }`} onClick={() => setSelectedRole(role.id)}>
                <CardHeader className="text-center">
                  <div className={`w-12 h-12 ${role.color} rounded-full flex items-center justify-center mx-auto mb-2`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <CardTitle className="text-lg">{role.name}</CardTitle>
                  <CardDescription>{role.description}</CardDescription>
                </CardHeader>
                <CardContent className="text-center">
                  <Badge variant={selectedRole === role.id ? 'default' : 'secondary'}>
                    {selectedRole === role.id ? 'Selected' : 'Select'}
                  </Badge>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="text-center space-y-4">
          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border">
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">Selected Role:</p>
            <Badge variant="outline" className="text-lg px-4 py-2">
              {selectedRole.replace('_', ' ').toUpperCase()}
            </Badge>
          </div>

          <Link href="/ops-console">
            <Button size="lg" className="px-8 py-3 text-lg" data-testid="button-access-ops-console">
              <Shield className="h-5 w-5 mr-2" />
              Access Operations Console
            </Button>
          </Link>

          <div className="text-xs text-gray-500 dark:text-gray-400 max-w-md mx-auto">
            <p>This test page simulates different user roles. In production, roles would be determined by user authentication and database records.</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border">
          <h3 className="text-lg font-semibold mb-4">Operations Console Features</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <h4 className="font-medium text-blue-600 dark:text-blue-400">✅ Implemented</h4>
              <ul className="mt-2 space-y-1 text-gray-600 dark:text-gray-300">
                <li>• RBAC with role hierarchy</li>
                <li>• Audit logging system</li>
                <li>• Real-time metrics dashboard</li>
                <li>• User management foundation</li>
                <li>• API authentication</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-yellow-600 dark:text-yellow-400">🚧 In Progress</h4>
              <ul className="mt-2 space-y-1 text-gray-600 dark:text-gray-300">
                <li>• Ambassador onboarding flows</li>
                <li>• Dispute resolution interface</li>
                <li>• KYC verification queue</li>
                <li>• Scoped acting sessions</li>
                <li>• Advanced audit exports</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="text-center">
          <Link href="/">
            <Button variant="outline" data-testid="button-back-home">
              Back to App
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}