import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Store, 
  Shield, 
  TrendingUp, 
  Star, 
  Users,
  ArrowRight,
  Plus
} from 'lucide-react';

interface RegistryStatus {
  registered: boolean;
  level?: string;
  registry?: {
    id: number;
    businessName: string;
    registryLevel: 'basic' | 'verified' | 'premium';
    sellerCode?: string;
    marketLocation: string;
  };
  canUpgrade?: boolean;
}

const REGISTRY_LEVELS = {
  basic: {
    label: 'Level 1 - Basic',
    shortLabel: 'L1 Basic',
    color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200',
    icon: Store,
    benefits: ['Buyer Discovery', 'Phone Contact'],
    nextLevel: 'Level 2 - Verified'
  },
  verified: {
    label: 'Level 2 - Verified', 
    shortLabel: 'L2 Verified',
    color: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-200',
    icon: Shield,
    benefits: ['Enhanced Profile', 'Ambassador Support'],
    nextLevel: 'Level 3 - Premium'
  },
  premium: {
    label: 'Level 3 - Premium',
    shortLabel: 'L3 Premium',
    color: 'bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-200',
    icon: Star,
    benefits: ['QR Code', 'Priority Support'],
    nextLevel: null
  }
};

interface SellerRegistryStatusCardProps {
  variant?: 'market' | 'shop' | 'compact';
}

export function SellerRegistryStatusCard({ variant = 'shop' }: SellerRegistryStatusCardProps) {
  // Fetch registry status
  const { data: registryStatus, isLoading } = useQuery<RegistryStatus>({
    queryKey: ["/api/seller-registry/status"],
    retry: false,
  });

  if (isLoading) {
    return (
      <Card className={variant === 'market' ? 'bg-gray-900 border-gray-800' : ''}>
        <CardContent className="p-4">
          <div className="animate-pulse space-y-3">
            <div className={`h-4 rounded w-1/2 ${variant === 'market' ? 'bg-gray-700' : 'bg-gray-200 dark:bg-gray-700'}`}></div>
            <div className={`h-3 rounded w-2/3 ${variant === 'market' ? 'bg-gray-700' : 'bg-gray-200 dark:bg-gray-700'}`}></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Not registered state
  if (!registryStatus?.registered) {
    if (variant === 'market') {
      return (
        <div className="bg-gray-900 rounded-2xl p-4 border border-gray-800">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <Store className="w-5 h-5 text-blue-400" />
              <span className="text-white font-medium">Join Registry</span>
            </div>
            <div className="bg-blue-600 text-white text-xs px-2 py-1 rounded-full">
              New
            </div>
          </div>
          <div className="text-gray-400 text-sm mb-3">
            Get discovered by more buyers
          </div>
          <Link href="/seller/registry">
            <Button size="sm" className="w-full bg-blue-600 hover:bg-blue-700" data-testid="button-join-registry-market">
              <Plus className="w-4 h-4 mr-1" />
              Register Now
            </Button>
          </Link>
        </div>
      );
    }

    return (
      <Card className="border-blue-200 bg-blue-50 dark:bg-blue-900/20">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Store className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <CardTitle className="text-lg text-blue-800 dark:text-blue-200">
              Join the Seller Registry
            </CardTitle>
            <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200">
              New
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <p className="text-blue-600 dark:text-blue-300 text-sm mb-4">
            Register your business to be discovered by buyers across Ghana. Start with Level 1 (Basic) - it's free!
          </p>
          <div className="space-y-2 mb-4">
            <div className="flex items-center gap-2 text-sm text-blue-700 dark:text-blue-300">
              <Users className="w-4 h-4" />
              <span>Get found by local buyers</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-blue-700 dark:text-blue-300">
              <TrendingUp className="w-4 h-4" />
              <span>Upgrade to higher levels later</span>
            </div>
          </div>
          <Link href="/seller/registry">
            <Button className="w-full" data-testid="button-join-registry-shop">
              <Plus className="w-4 h-4 mr-2" />
              Register My Business
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  // Registered state
  const level = registryStatus.registry?.registryLevel || 'basic';
  const levelConfig = REGISTRY_LEVELS[level];
  const IconComponent = levelConfig.icon;

  if (variant === 'market') {
    return (
      <div className="bg-gray-900 rounded-2xl p-4 border border-gray-800">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <IconComponent className="w-5 h-5 text-green-400" />
            <span className="text-white font-medium">Registry Active</span>
          </div>
          <Badge className={`text-xs ${levelConfig.color.replace('bg-', 'bg-opacity-20 bg-').replace('text-', 'text-')}`}>
            {levelConfig.shortLabel}
          </Badge>
        </div>
        
        {registryStatus.registry?.sellerCode && (
          <div className="mb-3">
            <div className="flex items-center space-x-2">
              <Star className="w-4 h-4 text-yellow-500" />
              <span className="text-white font-mono text-sm">{registryStatus.registry.sellerCode}</span>
            </div>
          </div>
        )}
        
        <div className="text-gray-400 text-sm mb-3">
          {registryStatus.registry?.businessName || 'Registered Business'}
        </div>
        
        {registryStatus.canUpgrade && (
          <Link href="/seller/registry">
            <Button size="sm" variant="outline" className="w-full border-blue-600 text-blue-400 hover:bg-blue-600" data-testid="button-upgrade-registry-market">
              <TrendingUp className="w-4 h-4 mr-1" />
              Upgrade to {levelConfig.nextLevel}
            </Button>
          </Link>
        )}
      </div>
    );
  }

  return (
    <Card className="border-green-200 bg-green-50 dark:bg-green-900/20">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <IconComponent className="h-5 w-5 text-green-600 dark:text-green-400" />
            <CardTitle className="text-lg text-green-800 dark:text-green-200">
              Registry Active
            </CardTitle>
          </div>
          <Badge className={levelConfig.color} data-testid="badge-registry-level">
            {levelConfig.label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="grid grid-cols-1 gap-3 mb-4">
          <div>
            <p className="text-sm font-medium text-green-700 dark:text-green-300 mb-1">Business Name</p>
            <p className="text-green-800 dark:text-green-200" data-testid="text-business-name">
              {registryStatus.registry?.businessName || 'Registered Business'}
            </p>
          </div>
          
          {registryStatus.registry?.sellerCode && (
            <div>
              <p className="text-sm font-medium text-green-700 dark:text-green-300 mb-1">Seller Code</p>
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 text-yellow-500" />
                <span className="font-mono text-sm text-green-800 dark:text-green-200" data-testid="text-seller-code">
                  {registryStatus.registry.sellerCode}
                </span>
              </div>
            </div>
          )}
          
          <div>
            <p className="text-sm font-medium text-green-700 dark:text-green-300 mb-1">Location</p>
            <p className="text-green-800 dark:text-green-200" data-testid="text-market-location">
              {registryStatus.registry?.marketLocation || 'Location Not Set'}
            </p>
          </div>
        </div>

        {/* Current Level Benefits */}
        <div className="mb-4">
          <p className="text-sm font-medium text-green-700 dark:text-green-300 mb-2">Active Benefits</p>
          <div className="flex flex-wrap gap-1">
            {levelConfig.benefits.map((benefit, index) => (
              <Badge key={index} variant="outline" className="text-xs text-green-700 dark:text-green-300">
                {benefit}
              </Badge>
            ))}
          </div>
        </div>

        {/* Upgrade Section */}
        {registryStatus.canUpgrade && levelConfig.nextLevel && (
          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-700">
            <div className="flex items-start gap-3">
              <TrendingUp className="h-4 w-4 text-blue-600 dark:text-blue-400 mt-0.5" />
              <div className="flex-1">
                <p className="font-medium text-blue-800 dark:text-blue-200 text-sm">Ready to Upgrade?</p>
                <p className="text-xs text-blue-600 dark:text-blue-300 mt-1">
                  Unlock more features with {levelConfig.nextLevel}
                </p>
                <Link href="/seller/registry">
                  <Button size="sm" className="mt-2 h-8 text-xs" data-testid="button-upgrade-registry-shop">
                    Request Upgrade
                    <ArrowRight className="w-3 h-3 ml-1" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Manage Link */}
        <div className="mt-4 pt-3 border-t border-green-200 dark:border-green-700">
          <Link href="/seller/registry">
            <Button variant="ghost" size="sm" className="w-full text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300" data-testid="button-manage-registry">
              Manage Registry Profile
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}