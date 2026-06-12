import { useAuth } from '@/hooks/use-auth';
import { useSellerPosMode } from '@/hooks/useSellerPosMode';
import { PosProductCatalog } from '@/components/PosProductCatalog';
import { ProfessionalPOS } from '@/components/ProfessionalPOS';
import { AdvancedInventoryDashboard } from '@/components/AdvancedInventoryDashboard';
import { RetailTransactionHistory } from '@/components/RetailTransactionHistory';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, ShoppingBag } from 'lucide-react';
import { Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { useScreenSize } from '@/lib/feature-flags';
import { getSmartDashboardRoute } from '@/lib/smart-routing';

export default function POSRetail() {
  const { user } = useAuth();
  const { mode, confidence } = useSellerPosMode(user?.id || 0);
  const screenSize = useScreenSize();
  const [location] = useLocation();
  const [activeTab, setActiveTab] = useState(() => {
    const path = location.split('/');
    return path[3] || 'sell'; // Default to sell
  });
  
  const dashboardRoute = getSmartDashboardRoute(mode, confidence);

  if (!user || user.role !== 'seller') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-bold mb-2">Access Restricted</h2>
            <p className="text-gray-600 mb-4">Retail POS is only available to sellers.</p>
            <Link href="/login"><Button>Login as Seller</Button></Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const tabs = [
    { id: 'sell', label: 'Sell', icon: ShoppingBag, path: '/pos/retail/sell' },
    { id: 'inventory', label: 'Inventory', icon: ShoppingBag, path: '/pos/retail/inventory' },
    { id: 'history', label: 'History', icon: ShoppingBag, path: '/pos/retail/history' }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'sell':
        return (
          <ProfessionalPOS />
        );
      case 'inventory':
        return (
          <AdvancedInventoryDashboard 
            sellerId={user.id}
            isTabletMode={screenSize === 'tablet'}
          />
        );
      case 'history':
        return <RetailTransactionHistory sellerId={user.id} sellerName={user.name} />;
      default:
        return (
          <PosProductCatalog 
            isTabletMode={screenSize === 'tablet'}
            screenSize={screenSize}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* CLEAN SINGLE-TAB DESIGN - Jobs would approve */}
      {activeTab === 'sell' && (
        <ProfessionalPOS />
      )}
      {activeTab === 'inventory' && (
        <AdvancedInventoryDashboard 
          sellerId={user.id}
          isTabletMode={screenSize === 'tablet'}
        />
      )}
      {activeTab === 'history' && (
        <RetailTransactionHistory sellerId={user.id} sellerName={user.name} />
      )}

      {/* MINIMAL TAB SWITCHER - Bottom corner, subtle */}
      <div className="fixed bottom-4 right-4 bg-white border border-gray-300 rounded-lg shadow-lg p-2 flex gap-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`p-2 rounded transition-colors ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
            title={tab.label}
            data-testid={`tab-${tab.id}`}
          >
            <tab.icon className="w-5 h-5" />
          </button>
        ))}
      </div>
    </div>
  );
}