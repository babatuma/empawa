import { useEffect } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '@/hooks/use-auth';
import { useSellerPosMode } from '@/hooks/useSellerPosMode';
import { Card, CardContent } from '@/components/ui/card';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'wouter';
import { getSmartDashboardRoute } from '@/lib/smart-routing';

/**
 * POS Mode Configuration - Controls tabs and defaults per seller type
 */
export const POS_MODE_CONFIG = {
  restaurant: {
    defaultView: 'orders',
    tabs: ['orders', 'menu', 'history'],
    labels: {
      orders: 'Orders',
      menu: 'Menu',
      history: 'History'
    }
  },
  retail: {
    defaultView: 'sell',
    tabs: ['sell', 'inventory', 'history'],
    labels: {
      sell: 'Sell',
      inventory: 'Inventory',
      history: 'History'
    }
  },
  wholesale: {
    defaultView: 'sell',
    tabs: ['sell', 'customers', 'pricing', 'history'],
    labels: {
      sell: 'Sell',
      customers: 'Customers',
      pricing: 'Price Lists',
      history: 'History'
    }
  },
  mini_supermarket: {
    defaultView: 'sell',
    tabs: ['sell', 'inventory', 'history'],
    labels: {
      sell: 'Quick Sell',
      inventory: 'Inventory',
      history: 'History'
    }
  }
} as const;

export default function POS() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { mode, isLoading, isError, confidence } = useSellerPosMode(user?.id || 0);
  
  const dashboardRoute = getSmartDashboardRoute(mode, confidence);

  // Auto-route to seller-specific POS interface
  useEffect(() => {
    if (!isLoading && !isError && user && mode) {
      const config = POS_MODE_CONFIG[mode];
      const defaultPath = `/pos/${mode}/${config.defaultView}`;
      
      console.log(`🏪 Auto-routing ${user.name} (${mode}) to ${defaultPath}`);
      setLocation(defaultPath);
    }
  }, [mode, isLoading, isError, user, setLocation]);

  // Access control
  if (!user || user.role !== 'seller') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <AlertTriangle className="w-16 h-16 mx-auto text-orange-500 mb-4" />
            <h2 className="text-xl font-bold mb-2">Access Restricted</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              POS system is only available to sellers.
            </p>
            <Link href="/login">
              <Button>Login as Seller</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Loading state while detecting business type
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <Loader2 className="w-16 h-16 mx-auto text-blue-500 mb-4 animate-spin" />
            <h2 className="text-xl font-bold mb-2">Setting Up Your POS</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-2">
              Analyzing your business type to provide the best interface...
            </p>
            <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
              <p className="text-sm text-blue-700 dark:text-blue-300">
                🧠 Intelligent detection in progress
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Error state
  if (isError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <AlertTriangle className="w-16 h-16 mx-auto text-red-500 mb-4" />
            <h2 className="text-xl font-bold mb-2">Setup Error</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Unable to configure your POS interface. Please try again.
            </p>
            <div className="space-y-2">
              <Link href="/seller/console">
                <Button variant="outline" className="w-full">
                  Use Advanced Console
                </Button>
              </Link>
              <Link href={dashboardRoute}>
                <Button className="w-full">
                  Return to Dashboard
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Low confidence - show mode chooser (future feature)
  if (confidence < 0.7) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <Card className="w-full max-w-lg">
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-bold mb-4">Choose Your Business Type</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              We detected multiple possible business types. Please select your primary business:
            </p>
            <div className="grid grid-cols-2 gap-3">
              <Button 
                onClick={() => setLocation('/pos/restaurant/orders')}
                className="h-20 flex flex-col"
              >
                <span className="text-2xl mb-1">🍽️</span>
                Restaurant
              </Button>
              <Button 
                onClick={() => setLocation('/pos/retail/sell')}
                className="h-20 flex flex-col"
                variant="outline"
              >
                <span className="text-2xl mb-1">🏪</span>
                Retail Store
              </Button>
              <Button 
                onClick={() => setLocation('/pos/mini_supermarket/sell')}
                className="h-20 flex flex-col"
                variant="outline"
              >
                <span className="text-2xl mb-1">🛍️</span>
                Market Vendor
              </Button>
              <Button 
                onClick={() => setLocation('/pos/wholesale/sell')}
                className="h-20 flex flex-col"
                variant="outline"
              >
                <span className="text-2xl mb-1">📦</span>
                Wholesale
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Should not reach here - will redirect via useEffect
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
      <Card className="w-full max-w-md">
        <CardContent className="p-6 text-center">
          <Loader2 className="w-16 h-16 mx-auto text-blue-500 mb-4 animate-spin" />
          <p className="text-gray-600 dark:text-gray-400">
            Redirecting to your POS interface...
          </p>
        </CardContent>
      </Card>
    </div>
  );
}