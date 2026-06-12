import React from 'react';
import { useAuth } from '@/hooks/use-auth';
import { QueueManagement } from '@/components/QueueManagement';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'wouter';

export default function QueueManagementPage() {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-4">Access Restricted</h2>
          <p className="text-gray-600 mb-4">Please log in to view queue management</p>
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
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center space-x-4">
              <Link href="/seller/orders">
                <Button variant="ghost" size="sm" className="text-gray-900 hover:text-gray-700 font-medium">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Orders
                </Button>
              </Link>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Queue Management</h1>
                <p className="text-sm text-gray-600">Unified queue for digital and walk-in orders</p>
              </div>
            </div>
            
            {/* Quick Navigation Toggle */}
            <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
              <Link href="/pos-complete">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="text-gray-600 hover:bg-white hover:text-gray-900 font-medium px-4"
                  data-testid="button-pos-mode"
                >
                  💳 POS
                </Button>
              </Link>
              <Button 
                variant="default" 
                size="sm" 
                className="bg-blue-600 text-white hover:bg-blue-700 font-medium px-4"
                data-testid="button-queue-mode"
              >
                📋 Queue
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <QueueManagement 
        sellerId={sellerId} 
        sellerName={sellerName}
      />
    </div>
  );
}