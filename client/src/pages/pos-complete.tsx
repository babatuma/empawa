import React from 'react';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent } from '@/components/ui/card';
import { PosProductCatalog } from '@/components/PosProductCatalog';
import { SocialProductDiscovery } from '@/components/SocialProductDiscovery';
import { POSTransactionInterface } from '@/components/POSTransactionInterface';
import { ArrowLeft, AlertTriangle } from 'lucide-react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { isPOSEnabled, isTabletLayoutEnabled, useScreenSize } from '@/lib/feature-flags';
import { FoodMenuManager } from '@/components/FoodMenuManager';
import { useSellerPosMode } from '@/hooks/useSellerPosMode';

export default function POSComplete() {
  const { user } = useAuth();
  const screenSize = useScreenSize();
  
  // Get intelligent seller mode detection
  const {
    mode: sellerMode,
    confidence,
    isLoading: modeLoading,
    source,
    detection
  } = useSellerPosMode(user?.id || 1);

  // Enhanced access control with feature flags
  if (!isPOSEnabled()) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <AlertTriangle className="w-16 h-16 mx-auto text-orange-500 mb-4" />
            <h2 className="text-xl font-bold mb-2">POS System Unavailable</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              The POS system is temporarily disabled. Please try again later.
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

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Professional Header - Enterprise Grade */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/seller">
              <Button variant="outline" size="sm" className="h-9 px-3 border-gray-300 text-gray-600 hover:bg-gray-50">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            </Link>
            <div className="border-l border-gray-300 pl-4">
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
                Point of Sale
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Transaction Processing System
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {/* Quick Navigation Toggle */}
            <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
              <Button 
                variant="default" 
                size="sm" 
                className="bg-blue-600 text-white hover:bg-blue-700 font-medium px-4"
                data-testid="button-pos-mode"
              >
                💳 POS
              </Button>
              <Link href="/seller/console">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="text-gray-600 hover:bg-white hover:text-gray-900 font-medium px-4"
                  data-testid="button-unified-console"
                >
                  🏪 Unified Console
                </Button>
              </Link>
            </div>
            
            <div className="text-right bg-gray-100 px-4 py-2 rounded-lg border">
              <p className="text-xl font-bold text-gray-900">Ama Serwaa</p>
              <p className="text-sm text-gray-700 font-medium">POS Mode</p>
            </div>
          </div>
        </div>
      </div>

      {/* Square-Style Flexible Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 p-4 min-h-[calc(100vh-80px)]">
        
        {/* Adaptive Product Management - Phase 1 & 2 */}
        <div className="lg:col-span-2 max-h-[calc(100vh-120px)] overflow-y-auto">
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
              showStats={true}
              isPOSMode={true}
            />
          ) : (
            <PosProductCatalog 
              isTabletMode={isTabletLayoutEnabled() && screenSize === 'tablet'}
              screenSize={screenSize}
            />
          )}
        </div>
        
        {/* Transaction Interface - Flexible Right Panel */}
        <div className="lg:col-span-1 max-h-[calc(100vh-120px)] overflow-y-auto">
          <POSTransactionInterface 
            isTabletMode={isTabletLayoutEnabled() && screenSize === 'tablet'}
            screenSize={screenSize}
          />
        </div>
        
      </div>
    </div>
  );
}