import { useAuth } from '@/hooks/use-auth';
import { useSellerPosMode } from '@/hooks/useSellerPosMode';
import { QueueManagement } from '@/components/QueueManagement';
import { FoodMenuManager } from '@/components/FoodMenuManager';
import { SellerOrderManagement } from '@/components/SellerOrderManagement';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, ChefHat } from 'lucide-react';
import { Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { getSmartDashboardRoute } from '@/lib/smart-routing';

export default function POSRestaurant() {
  const { user } = useAuth();
  const { mode, confidence } = useSellerPosMode(user?.id || 0);
  const [location] = useLocation();
  const [activeTab, setActiveTab] = useState(() => {
    const path = location.split('/');
    return path[3] || 'orders'; // Default to orders
  });
  
  const dashboardRoute = getSmartDashboardRoute(mode, confidence);

  if (!user || user.role !== 'seller') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-bold mb-2">Access Restricted</h2>
            <p className="text-gray-600 mb-4">Restaurant POS is only available to sellers.</p>
            <Link href="/login"><Button>Login as Seller</Button></Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const tabs = [
    { id: 'orders', label: 'Orders', icon: ChefHat, path: '/pos/restaurant/orders' },
    { id: 'menu', label: 'Menu', icon: ChefHat, path: '/pos/restaurant/menu' },
    { id: 'history', label: 'History', icon: ChefHat, path: '/pos/restaurant/history' }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'orders':
        return <QueueManagement sellerId={user.id} sellerName={user.name} />;
      case 'menu':
        return (
          <FoodMenuManager 
            sellerId={user.id}
            isEditable={true}
            displayMode="grid"
            showStats={false}
            isPOSMode={true}
          />
        );
      case 'history':
        return <SellerOrderManagement sellerId={user.id} sellerName={user.name} mode="restaurant" />;
      default:
        return <QueueManagement sellerId={user.id} sellerName={user.name} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Restaurant Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href={dashboardRoute}>
              <Button variant="outline" size="sm" className="h-9 px-3">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Dashboard
              </Button>
            </Link>
            <div className="border-l border-gray-300 pl-4">
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
                🍽️ Restaurant POS
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Kitchen Display & Order Management
              </p>
            </div>
          </div>
          
          <div className="text-right bg-orange-100 px-4 py-2 rounded-lg border">
            <p className="text-xl font-bold text-orange-900">{user.name}</p>
            <p className="text-sm text-orange-700 font-medium">Restaurant Mode</p>
          </div>
        </div>
      </div>

      {/* Restaurant Tabs */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="flex space-x-8 px-6">
          {tabs.map((tab) => (
            <Link key={tab.id} href={tab.path}>
              <button
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-orange-500 text-orange-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
                data-testid={`tab-${tab.id}`}
              >
                {tab.label}
              </button>
            </Link>
          ))}
        </div>
      </div>

      {/* Restaurant Content */}
      <div className="p-4">
        {renderTabContent()}
      </div>
    </div>
  );
}