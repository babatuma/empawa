import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useLocation } from 'wouter';
import { useAuth } from '@/hooks/use-auth';
import { 
  Store, 
  ShoppingCart, 
  Users, 
  ArrowRight, 
  Sparkles,
  TrendingUp,
  Target,
  Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface Role {
  id: 'buyer' | 'seller' | 'ambassador';
  name: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  features: string[];
  quickActions: Array<{
    label: string;
    route: string;
    icon: React.ReactNode;
  }>;
}

const ROLES: Role[] = [
  {
    id: 'buyer',
    name: 'Buyer',
    description: 'Find deals, compare prices, shop smart',
    icon: <ShoppingCart className="w-6 h-6" />,
    color: 'blue',
    features: ['Price comparison', 'Trusted sellers', 'Cashback rewards', 'Local products'],
    quickActions: [
      { label: 'Price Check', route: '/price-check-hub', icon: <Target className="w-4 h-4" /> },
      { label: 'Browse Products', route: '/feed', icon: <ShoppingCart className="w-4 h-4" /> },
      { label: 'My Orders', route: '/orders', icon: <TrendingUp className="w-4 h-4" /> }
    ]
  },
  {
    id: 'seller',
    name: 'Seller',
    description: 'Grow your business, track credit, build reputation',
    icon: <Store className="w-6 h-6" />,
    color: 'green',
    features: ['Credit tracking', 'Digital ledger', 'Trust scoring', 'Auto-savings'],
    quickActions: [
      { label: 'Record Sale', route: '/seller/record-sale', icon: <Zap className="w-4 h-4" /> },
      { label: 'View Receivables', route: '/seller/receivables', icon: <TrendingUp className="w-4 h-4" /> },
      { label: 'Dashboard', route: '/seller', icon: <Store className="w-4 h-4" /> }
    ]
  },
  {
    id: 'ambassador',
    name: 'Ambassador',
    description: 'Help others, earn commissions, build communities',
    icon: <Users className="w-6 h-6" />,
    color: 'purple',
    features: ['Seller recruitment', 'Commission tracking', 'Community building', 'Training tools'],
    quickActions: [
      { label: 'Recruit Sellers', route: '/ambassador/recruitment', icon: <Users className="w-4 h-4" /> },
      { label: 'My Dashboard', route: '/ambassador', icon: <TrendingUp className="w-4 h-4" /> },
      { label: 'Training Hub', route: '/ambassador/training', icon: <Sparkles className="w-4 h-4" /> }
    ]
  }
];

interface RoleSwitcherProps {
  currentRole: string;
  onRoleChange: (role: string) => void;
  className?: string;
}

export function RoleSwitcher({ currentRole, onRoleChange, className }: RoleSwitcherProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [, navigate] = useLocation();

  const currentRoleData = ROLES.find(role => role.id === currentRole);

  return (
    <div className={cn("relative", className)}>
      {/* Current Role Display */}
      <Button
        variant="outline"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 h-12 px-4"
      >
        <div className={cn(
          "p-1 rounded-full",
          currentRole === 'buyer' && "bg-blue-100 text-blue-600",
          currentRole === 'seller' && "bg-green-100 text-green-600", 
          currentRole === 'ambassador' && "bg-purple-100 text-purple-600"
        )}>
          {currentRoleData?.icon}
        </div>
        <div className="text-left">
          <div className="font-medium text-sm">{currentRoleData?.name}</div>
          <div className="text-xs text-muted-foreground">Switch role</div>
        </div>
        <ArrowRight className={cn(
          "w-4 h-4 transition-transform",
          isOpen && "rotate-90"
        )} />
      </Button>

      {/* Role Selection Dropdown */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-800 border rounded-lg shadow-lg z-50 animate-in slide-in-from-top-2 duration-200">
          <div className="p-2 space-y-2">
            {ROLES.map((role) => (
              <div
                key={role.id}
                onClick={() => {
                  onRoleChange(role.id);
                  setIsOpen(false);
                }}
                className={cn(
                  "p-3 rounded-lg cursor-pointer transition-all hover:bg-gray-50 dark:hover:bg-gray-700",
                  currentRole === role.id && "bg-gray-100 dark:bg-gray-700 border-2",
                  role.color === 'blue' && currentRole === role.id && "border-blue-500",
                  role.color === 'green' && currentRole === role.id && "border-green-500",
                  role.color === 'purple' && currentRole === role.id && "border-purple-500"
                )}
              >
                <div className="flex items-center space-x-3 mb-2">
                  <div className={cn(
                    "p-2 rounded-full",
                    role.color === 'blue' && "bg-blue-100 text-blue-600",
                    role.color === 'green' && "bg-green-100 text-green-600",
                    role.color === 'purple' && "bg-purple-100 text-purple-600"
                  )}>
                    {role.icon}
                  </div>
                  <div>
                    <div className="font-medium">{role.name}</div>
                    <div className="text-sm text-muted-foreground">{role.description}</div>
                  </div>
                  {currentRole === role.id && (
                    <Badge className="ml-auto">Current</Badge>
                  )}
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-3 gap-1 mt-2">
                  {role.quickActions.map((action, index) => (
                    <Button
                      key={index}
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(action.route);
                        setIsOpen(false);
                      }}
                      className="h-8 text-xs justify-start"
                    >
                      {action.icon}
                      <span className="ml-1 truncate">{action.label}</span>
                    </Button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Floating role switcher for mobile
export function FloatingRoleSwitcher() {
  const { user } = useAuth();
  const [currentRole, setCurrentRole] = useState<string>(user?.role || 'buyer');
  const [, navigate] = useLocation();

  useEffect(() => {
    if (user?.role) {
      setCurrentRole(user.role);
    }
  }, [user]);

  const handleRoleChange = (newRole: string) => {
    setCurrentRole(newRole);
    
    // Store preference
    localStorage.setItem('preferredRole', newRole);
    
    // Navigate to role home
    switch (newRole) {
      case 'seller':
        navigate('/seller');
        break;
      case 'buyer':
        navigate('/');
        break;
      case 'ambassador':
        navigate('/ambassador');
        break;
    }
  };

  return (
    <div className="fixed bottom-20 left-4 z-40 md:hidden">
      <RoleSwitcher
        currentRole={currentRole}
        onRoleChange={handleRoleChange}
        className="animate-in slide-in-from-left-4 duration-300"
      />
    </div>
  );
}

// Role-based feature suggestions
interface RoleBasedSuggestionProps {
  currentRole: string;
  userActivity: {
    salesCount?: number;
    purchaseCount?: number;
    recruitsCount?: number;
  };
}

export function RoleBasedSuggestion({ currentRole, userActivity }: RoleBasedSuggestionProps) {
  const [suggestion, setSuggestion] = useState<string | null>(null);

  useEffect(() => {
    // Suggest role expansion based on activity
    if (currentRole === 'buyer' && (userActivity.purchaseCount || 0) >= 10) {
      setSuggestion('seller');
    } else if (currentRole === 'seller' && (userActivity.salesCount || 0) >= 20) {
      setSuggestion('ambassador');
    }
  }, [currentRole, userActivity]);

  if (!suggestion) return null;

  const suggestedRole = ROLES.find(role => role.id === suggestion);
  if (!suggestedRole) return null;

  return (
    <Card className="border-2 border-dashed border-orange-200 bg-orange-50 dark:bg-orange-900/20">
      <CardContent className="p-4">
        <div className="flex items-center space-x-3">
          <div className={cn(
            "p-2 rounded-full",
            suggestedRole.color === 'green' && "bg-green-100 text-green-600",
            suggestedRole.color === 'purple' && "bg-purple-100 text-purple-600"
          )}>
            {suggestedRole.icon}
          </div>
          <div className="flex-1">
            <h4 className="font-medium text-orange-800 dark:text-orange-200">
              Ready to become a {suggestedRole.name}?
            </h4>
            <p className="text-sm text-orange-700 dark:text-orange-300">
              {suggestedRole.description}
            </p>
          </div>
          <Button
            size="sm"
            className="bg-orange-500 hover:bg-orange-600 text-white"
            onClick={() => {
              // Handle role upgrade
              window.location.href = `/${suggestion}/onboarding`;
            }}
          >
            Explore
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// Hook for managing role state
export function useRoleManagement() {
  const { user } = useAuth();
  const [currentRole, setCurrentRole] = useState<string>(user?.role || 'buyer');

  useEffect(() => {
    // Load preferred role from storage or user data
    const preferredRole = localStorage.getItem('preferredRole') || user?.role || 'buyer';
    setCurrentRole(preferredRole);
  }, [user]);

  const switchRole = (newRole: string) => {
    setCurrentRole(newRole);
    localStorage.setItem('preferredRole', newRole);
    
    // Track role switching for analytics
    const switches = JSON.parse(localStorage.getItem('roleSwitches') || '[]');
    switches.push({
      from: currentRole,
      to: newRole,
      timestamp: new Date().toISOString()
    });
    localStorage.setItem('roleSwitches', JSON.stringify(switches));
  };

  const getRoleData = (roleId: string) => {
    return ROLES.find(role => role.id === roleId);
  };

  return {
    currentRole,
    switchRole,
    getRoleData,
    allRoles: ROLES
  };
}