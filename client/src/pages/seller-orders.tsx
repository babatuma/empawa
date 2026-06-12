import React from 'react';
import { useAuth } from '@/hooks/use-auth';
import { SellerOrderManagement } from '@/components/SellerOrderManagement';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'wouter';

export default function SellerOrdersPage() {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-4">Access Restricted</h2>
          <p className="text-gray-600 mb-4">Please log in to view order management</p>
          <Link href="/login">
            <Button>Log In</Button>
          </Link>
        </div>
      </div>
    );
  }

  // For now, use seller ID 1 for demo purposes
  // In real implementation, this would come from user context
  const sellerId = user?.role === 'seller' ? user.id : 1;
  const sellerName = user?.name || 'Demo Food Seller';

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-3">
          <div className="flex items-center space-x-4">
            <Link href="/seller-dashboard">
              <Button variant="ghost" size="sm" className="text-gray-900 hover:text-gray-700 font-medium">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Order Management</h1>
              <p className="text-sm text-gray-600">Manage your food orders in real-time</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <SellerOrderManagement 
        sellerId={sellerId} 
        sellerName={sellerName}
      />
    </div>
  );
}