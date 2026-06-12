import React from 'react';
import { CustomerFoodOrdering } from '@/components/CustomerFoodOrdering';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'wouter';

export default function CustomerFoodOrderingPage() {
  const handleOrderPlaced = (order: any) => {
    console.log('Order placed successfully:', order);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b px-4 py-3">
        <div className="flex items-center space-x-3">
          <Link href="/pos">
            <Button variant="ghost" size="sm" className="p-2">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-lg font-semibold text-gray-900">Order Food</h1>
            <p className="text-sm text-gray-600">Browse menu and place your order</p>
          </div>
        </div>
      </div>

      {/* Customer Ordering Interface */}
      <div className="max-w-6xl mx-auto p-4">
        <CustomerFoodOrdering
          sellerId={1}
          sellerName="Mama Fati's Kitchen"
          sellerLocation="Osu, Accra"
          sellerPhone="+233501234567"
          onOrderPlaced={handleOrderPlaced}
        />
      </div>
    </div>
  );
}