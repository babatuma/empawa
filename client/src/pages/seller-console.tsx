import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent } from '@/components/ui/card';
import { POSTransactionInterface } from '@/components/POSTransactionInterface';
import { QueueManagement } from '@/components/QueueManagement';
import { FoodMenuManager } from '@/components/FoodMenuManager';
import { SellerOrderManagement } from '@/components/SellerOrderManagement';
import { RetailVariantSelector } from '@/components/RetailVariantSelector';
import { AdvancedInventoryDashboard } from '@/components/AdvancedInventoryDashboard';
import { ArrowLeft, AlertTriangle, Store, ShoppingCart, Clock, History, Package, Warehouse } from 'lucide-react';
import { Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { isPOSEnabled, useScreenSize } from '@/lib/feature-flags';
import { useQuery } from '@tanstack/react-query';
import { useSellerPosMode } from '@/hooks/useSellerPosMode';

export default function UnifiedSellerConsole() {
  const { user } = useAuth();
  const screenSize = useScreenSize();
  const [location] = useLocation();
  
  // Get active tab from query params (default: sell)
  const urlParams = new URLSearchParams(window.location.search);
  const [activeTab, setActiveTab] = useState(urlParams.get('tab') || 'sell');
  
  // Get intelligent seller mode detection
  const {
    mode: sellerMode,
    confidence,
    isLoading: modeLoading,
    source,
    detection
  } = useSellerPosMode(user?.id || 1);
  
  // Live order counts for Ghana-perfect glanceable status
  const { data: orders = [] } = useQuery({
    queryKey: ['/api/food/orders/seller', user?.id || 1],
    refetchInterval: 5000 // Live updates every 5 seconds
  });

  const pendingCount = Array.isArray(orders) ? orders.filter((order: any) => 
    order.status === 'pending' || order.status === 'preparing'
  ).length : 0;
  
  const readyCount = Array.isArray(orders) ? orders.filter((order: any) => 
    order.status === 'ready'
  ).length : 0;

  // Update URL when tab changes (deep linking)
  const switchTab = (tab: string) => {
    setActiveTab(tab);
    const newUrl = tab === 'sell' ? '/seller/console' : `/seller/console?tab=${tab}`;
    window.history.pushState({}, '', newUrl);
  };

  // Enhanced access control
  if (!isPOSEnabled()) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <AlertTriangle className="w-16 h-16 mx-auto text-orange-500 mb-4" />
            <h2 className="text-xl font-bold mb-2">POS System Unavailable</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              The system is temporarily disabled. Please try again later.
            </p>
            <Link href="/seller">
              <Button>Return to Dashboard</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!user || user.role !== 'seller') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-bold mb-2">Access Restricted</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Seller console is only available to sellers.
            </p>
            <Link href="/login">
              <Button>Login as Seller</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Mobile-first design with Ghana-perfect bottom navigation
  if (screenSize === 'mobile') {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20">
        {/* Mobile Header - Glanceable Status */}
        <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3 sticky top-0 z-20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/seller">
                <Button variant="outline" size="sm" className="h-8 px-2" data-testid="button-back-dashboard">
                  <ArrowLeft className="w-4 h-4" />
                </Button>
              </Link>
              <div>
                <h1 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  {sellerMode === 'restaurant' ? <Store className="w-5 h-5" /> : 
                   sellerMode === 'retail' ? <Package className="w-5 h-5" /> : 
                   sellerMode === 'wholesale' ? <Warehouse className="w-5 h-5" /> : 
                   <Store className="w-5 h-5" />}
                  {sellerMode === 'restaurant' ? "Ama's Kitchen" :
                   sellerMode === 'retail' ? "Retail Store" :
                   sellerMode === 'wholesale' ? "Wholesale Hub" :
                   "Mini-Supermarket"} 🇬🇭
                </h1>
                <p className="text-xs text-amber-600 font-medium">
                  Akwaaba! {sellerMode === 'restaurant' ? 'Food Service' : 
                            sellerMode === 'retail' ? 'Retail' : 
                            sellerMode === 'wholesale' ? 'Wholesale' : 
                            'Multi-Category'} POS {detection ? `(${confidence}% confident)` : ''}
                </p>
              </div>
            </div>
            
            {/* Live Status Badges - Ghana Perfect */}
            <div className="flex items-center gap-2">
              {pendingCount > 0 && (
                <Badge variant="secondary" className="bg-orange-100 text-orange-800 text-xs font-medium">
                  Queue {pendingCount}
                </Badge>
              )}
              {readyCount > 0 && (
                <Badge variant="secondary" className="bg-green-100 text-green-800 text-xs font-medium">
                  Ready {readyCount}
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Content */}
        <div className="p-4">
          {activeTab === 'sell' && (
            <div className="space-y-4">
              {modeLoading ? (
                <div className="text-center py-8">
                  <div className="animate-pulse space-y-4">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mx-auto"></div>
                    <div className="h-20 bg-gray-200 rounded"></div>
                  </div>
                  <p className="text-sm text-gray-500 mt-2">Loading your business setup...</p>
                </div>
              ) : sellerMode === 'restaurant' ? (
                <FoodMenuManager 
                  sellerId={user?.id || 1}
                  isEditable={false}
                  displayMode="grid"
                  showStats={false}
                  isPOSMode={true}
                />
              ) : sellerMode === 'retail' ? (
                <div className="space-y-4">
                  <div className="bg-blue-50 p-3 rounded-lg border">
                    <p className="text-sm text-blue-800 font-medium flex items-center gap-2">
                      <Package className="w-4 h-4" />
                      Retail Mode ({confidence}% confidence)
                    </p>
                    <p className="text-xs text-blue-600 mt-1">Optimized for general merchandise</p>
                  </div>
                  <AdvancedInventoryDashboard 
                    sellerId={user?.id || 1}
                    isTabletMode={false}
                  />
                </div>
              ) : sellerMode === 'wholesale' ? (
                <div className="space-y-4">
                  <div className="bg-purple-50 p-3 rounded-lg border">
                    <p className="text-sm text-purple-800 font-medium flex items-center gap-2">
                      <Warehouse className="w-4 h-4" />
                      Wholesale Mode ({confidence}% confidence)
                    </p>
                    <p className="text-xs text-purple-600 mt-1">Optimized for bulk orders</p>
                  </div>
                  <AdvancedInventoryDashboard 
                    sellerId={user?.id || 1}
                    isTabletMode={false}
                  />
                </div>
              ) : sellerMode === 'mini_supermarket' ? (
                <div className="space-y-4">
                  <div className="bg-green-50 p-3 rounded-lg border">
                    <p className="text-sm text-green-800 font-medium flex items-center gap-2">
                      <Store className="w-4 h-4" />
                      Mini-Supermarket Mode ({confidence}% confidence)
                    </p>
                    <p className="text-xs text-green-600 mt-1">Optimized for diverse inventory</p>
                  </div>
                  <AdvancedInventoryDashboard 
                    sellerId={user?.id || 1}
                    isTabletMode={false}
                  />
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <p>Setting up your business interface...</p>
                  <p className="text-xs mt-1">Mode: {sellerMode} | Source: {source}</p>
                </div>
              )}
              <POSTransactionInterface 
                isTabletMode={false}
                screenSize={screenSize}
              />
            </div>
          )}

          {activeTab === 'live' && (
            <div className="space-y-4">
              {/* Segmented Control for Live Order Status */}
              <div className="bg-white rounded-lg p-2 flex gap-1 border">
                <Button
                  variant={pendingCount > 0 ? "default" : "ghost"}
                  size="sm"
                  className="flex-1 text-sm"
                  onClick={() => {/* Filter to pending/preparing */}}
                  data-testid="filter-pending"
                >
                  <Clock className="w-4 h-4 mr-1" />
                  Active ({pendingCount})
                </Button>
                <Button
                  variant={readyCount > 0 ? "default" : "ghost"}
                  size="sm"
                  className="flex-1 text-sm"
                  onClick={() => {/* Filter to ready */}}
                  data-testid="filter-ready"
                >
                  <ShoppingCart className="w-4 h-4 mr-1" />
                  Ready ({readyCount})
                </Button>
              </div>
              
              <QueueManagement 
                sellerId={user?.id || 1} 
                sellerName={user?.name || 'Ama Serwaa'}
              />
            </div>
          )}

          {activeTab === 'records' && (
            <SellerOrderManagement 
              sellerId={user?.id || 1} 
              sellerName={user?.name || 'Ama Serwaa'}
              mode={sellerMode}
            />
          )}
        </div>

        {/* Ghana-Perfect Bottom Navigation - Large Touch Targets */}
        <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 z-20">
          <div className="grid grid-cols-3 h-16">
            <button
              onClick={() => switchTab('sell')}
              className={`flex flex-col items-center justify-center space-y-1 text-xs font-medium transition-colors ${
                activeTab === 'sell' 
                  ? 'text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-900/20' 
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
              }`}
              data-testid="tab-sell"
            >
              <ShoppingCart className="w-5 h-5" />
              <span>Sell</span>
            </button>
            
            <button
              onClick={() => switchTab('live')}
              className={`flex flex-col items-center justify-center space-y-1 text-xs font-medium transition-colors relative ${
                activeTab === 'live' 
                  ? 'text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-900/20' 
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
              }`}
              data-testid="tab-live"
            >
              <Clock className="w-5 h-5" />
              <span>Live</span>
              {(pendingCount + readyCount) > 0 && (
                <Badge className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 text-xs bg-red-500 text-white">
                  {pendingCount + readyCount}
                </Badge>
              )}
            </button>
            
            <button
              onClick={() => switchTab('records')}
              className={`flex flex-col items-center justify-center space-y-1 text-xs font-medium transition-colors ${
                activeTab === 'records' 
                  ? 'text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-900/20' 
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
              }`}
              data-testid="tab-records"
            >
              <History className="w-5 h-5" />
              <span>Records</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Desktop/Tablet: Strategic Two-Pane Layout
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Desktop Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/seller">
              <Button variant="outline" size="sm" className="h-9 px-3" data-testid="button-back-dashboard">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            </Link>
            <div className="border-l border-gray-300 pl-4">
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                {sellerMode === 'restaurant' ? <Store className="w-6 h-6" /> : 
                 sellerMode === 'retail' ? <Package className="w-6 h-6" /> : 
                 sellerMode === 'wholesale' ? <Warehouse className="w-6 h-6" /> : 
                 <Store className="w-6 h-6" />}
                {sellerMode === 'restaurant' ? "Ama's Kitchen" :
                 sellerMode === 'retail' ? "Retail Store" :
                 sellerMode === 'wholesale' ? "Wholesale Operations" :
                 "Mini-Supermarket"} - Smart POS 🇬🇭
              </h1>
              <div className="flex items-center gap-2">
                <p className="text-sm text-amber-600 font-medium">
                  Akwaaba! {sellerMode === 'restaurant' ? 'Food service' : 
                            sellerMode === 'retail' ? 'Retail management' : 
                            sellerMode === 'wholesale' ? 'Bulk operations' : 
                            'Multi-category retail'} workflow for Ghana's market
                </p>
                {detection && (
                  <Badge variant="outline" className="text-xs">
                    {confidence}% {source === 'detection' ? 'detected' : source}
                  </Badge>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Desktop Navigation Tabs */}
            <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
              <Button
                variant={activeTab === 'sell' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => switchTab('sell')}
                className="px-4"
                data-testid="tab-sell-desktop"
              >
                🛒 Sell
              </Button>
              <Button
                variant={activeTab === 'live' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => switchTab('live')}
                className="px-4 relative"
                data-testid="tab-live-desktop"
              >
                ⚡ Live
                {(pendingCount + readyCount) > 0 && (
                  <Badge className="ml-1 h-5 w-5 rounded-full p-0 text-xs bg-red-500 text-white">
                    {pendingCount + readyCount}
                  </Badge>
                )}
              </Button>
              <Button
                variant={activeTab === 'records' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => switchTab('records')}
                className="px-4"
                data-testid="tab-records-desktop"
              >
                📊 Records
              </Button>
            </div>
            
            {/* Live Status Indicators */}
            <div className="flex items-center gap-2">
              {pendingCount > 0 && (
                <Badge variant="secondary" className="bg-orange-100 text-orange-800 text-sm font-medium">
                  📋 Queue: {pendingCount}
                </Badge>
              )}
              {readyCount > 0 && (
                <Badge variant="secondary" className="bg-green-100 text-green-800 text-sm font-medium">
                  ✅ Ready: {readyCount}
                </Badge>
              )}
            </div>
            
            <div className="text-right bg-gray-100 px-4 py-2 rounded-lg border">
              <p className="text-lg font-bold text-gray-900">Ama Serwaa</p>
              <p className="text-sm text-gray-700 font-medium">Active Session</p>
            </div>
          </div>
        </div>
      </div>

      {/* Desktop Content */}
      <div className="p-6">
        {activeTab === 'sell' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: Product Catalog */}
            <div className="bg-white rounded-lg border p-4">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                {sellerMode === 'restaurant' ? '🍽️ Menu' : 
                 sellerMode === 'retail' ? '📦 Products' : 
                 sellerMode === 'wholesale' ? '🏭 Inventory' : 
                 '🏪 Catalog'}
              </h2>
              {modeLoading ? (
                <div className="text-center py-8">
                  <div className="animate-pulse space-y-4">
                    <div className="h-6 bg-gray-200 rounded w-1/2 mx-auto"></div>
                    <div className="h-32 bg-gray-200 rounded"></div>
                  </div>
                  <p className="text-sm text-gray-500 mt-2">Configuring your business interface...</p>
                </div>
              ) : sellerMode === 'restaurant' ? (
                <FoodMenuManager 
                  sellerId={user?.id || 1}
                  isEditable={false}
                  displayMode="grid"
                  showStats={false}
                  isPOSMode={true}
                />
              ) : sellerMode === 'retail' ? (
                <div className="space-y-4">
                  <div className="mb-4 p-3 bg-blue-50 rounded-lg border">
                    <h3 className="font-medium text-blue-900 flex items-center gap-2">
                      <Package className="w-5 h-5" />
                      Retail Inventory ({confidence}% confidence)
                    </h3>
                    <p className="text-sm text-blue-700 mt-1">
                      Detected: General merchandise business
                    </p>
                  </div>
                  <AdvancedInventoryDashboard 
                    sellerId={user?.id || 1}
                    isTabletMode={false}
                  />
                </div>
              ) : sellerMode === 'wholesale' ? (
                <div className="space-y-4">
                  <div className="mb-4 p-3 bg-purple-50 rounded-lg border">
                    <h3 className="font-medium text-purple-900 flex items-center gap-2">
                      <Warehouse className="w-5 h-5" />
                      Wholesale Operations ({confidence}% confidence)
                    </h3>
                    <p className="text-sm text-purple-700 mt-1">
                      Detected: Bulk/B2B sales business
                    </p>
                  </div>
                  <AdvancedInventoryDashboard 
                    sellerId={user?.id || 1}
                    isTabletMode={true}
                  />
                </div>
              ) : sellerMode === 'mini_supermarket' ? (
                <div className="space-y-4">
                  <div className="mb-4 p-3 bg-green-50 rounded-lg border">
                    <h3 className="font-medium text-green-900 flex items-center gap-2">
                      <Store className="w-5 h-5" />
                      Mini-Supermarket ({confidence}% confidence)
                    </h3>
                    <p className="text-sm text-green-700 mt-1">
                      Detected: Multi-category retail business
                    </p>
                  </div>
                  <AdvancedInventoryDashboard 
                    sellerId={user?.id || 1}
                    isTabletMode={true}
                  />
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <p>Configuring your business interface...</p>
                  <p className="text-xs mt-1">Mode: {sellerMode} | Source: {source}</p>
                </div>
              )}
            </div>
            
            {/* Right: Transaction Interface */}
            <div className="bg-white rounded-lg border">
              <POSTransactionInterface 
                isTabletMode={true}
                screenSize={screenSize}
              />
            </div>
          </div>
        )}

        {activeTab === 'live' && (
          <div className="bg-white rounded-lg border p-4">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              ⚡ Live Order Management
              <span className="text-sm font-normal text-gray-500">- Update statuses & notify customers</span>
              {(pendingCount + readyCount) > 0 && (
                <Badge variant="secondary" className="bg-blue-100 text-blue-800 text-sm font-medium">
                  {pendingCount + readyCount} active
                </Badge>
              )}
            </h2>
            
            <QueueManagement 
              sellerId={user?.id || 1} 
              sellerName={user?.name || 'Ama Serwaa'}
            />
          </div>
        )}

        {activeTab === 'records' && (
          <div className="bg-white rounded-lg border p-4">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              📊 Order Records & Analytics
              <span className="text-sm font-normal text-gray-500">- View history & performance</span>
            </h2>
            
            <SellerOrderManagement 
              sellerId={user?.id || 1} 
              sellerName={user?.name || 'Ama Serwaa'}
              mode={sellerMode}
            />
          </div>
        )}
      </div>
    </div>
  );
}