import React from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PosProductCatalog } from '@/components/PosProductCatalog';
import { useAuth } from '@/hooks/use-auth';
import { useFeatureFlag } from '@/lib/feature-flags';
import { ArrowLeft, Package, Tablet } from 'lucide-react';

export default function SellerPosCatalog() {
  const { user } = useAuth();
  const productCatalogEnabled = useFeatureFlag('FF_PRODUCT_CATALOG');
  const posInterfaceEnabled = useFeatureFlag('FF_POS_INTERFACE');


  // Access control
  if (!user || user.role !== 'seller') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
            <p className="text-muted-foreground">This page is only available to sellers.</p>
            <Link href="/">
              <Button>Go Home</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Feature flag check
  if (!productCatalogEnabled) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <Package className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <h2 className="text-xl font-semibold mb-2">Product Catalog Coming Soon</h2>
            <p className="text-gray-700 dark:text-gray-300 mb-4">
              This feature is not available yet. We're working hard to bring you advanced product management tools.
            </p>
            <Link href="/seller">
              <Button>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Link href="/seller">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>
              </Link>
              
              <div className="flex items-center space-x-2">
                <Package className="w-6 h-6 text-purple-600" />
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">Product Catalog</h1>
              </div>
            </div>

            {/* POS Mode Indicator */}
            {posInterfaceEnabled && (
              <div className="hidden md:flex items-center space-x-2 text-sm text-gray-800 dark:text-gray-100 font-medium">
                <Tablet className="w-4 h-4" />
                <span>POS Ready</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <PosProductCatalog 
          selectionMode={false}
          forceMobileLayout={false}
        />
      </div>
    </div>
  );
}