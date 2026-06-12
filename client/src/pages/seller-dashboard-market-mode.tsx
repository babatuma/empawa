import React from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { SellerMarketHeader } from '@/components/SellerMarketHeader';
import { SellerRegistryStatusCard } from '@/components/SellerRegistryStatusCard';
import { 
  DollarSign, 
  Plus, 
  MessageSquare,
  Sparkles
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';

// Format currency helper
const formatCurrency = (amount: number) => `GH₵${amount.toFixed(2)}`;

export default function SellerDashboardMarketMode() {
  // Fetch simple dashboard data
  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ['/api/seller'],
    queryFn: () => Promise.resolve({
      todaySales: 127.50,
      totalOwed: 340.75,
      overdueCount: 3,
      ambassadorName: 'Jennifer'
    }),
    staleTime: 30000
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white text-lg">Loading...</div>
      </div>
    );
  }
  
  const { todaySales, totalOwed, overdueCount, ambassadorName } = dashboardData || {};

  return (
    <div className="min-h-screen bg-black pb-24">
      <div className="max-w-md mx-auto">
        
        {/* Universal Header */}
        <SellerMarketHeader ambassadorName={ambassadorName} />
        
        {/* Cash App Balance Style - Giant Today's Earnings */}
        <div className="bg-black text-white p-8 text-center">
          <div className="mb-6">
            <h1 className="text-xl font-light text-gray-400">Today I Made</h1>
          </div>
          <div className="text-7xl font-light text-white tracking-tight mb-4">
            {formatCurrency(todaySales || 0)}
          </div>
          <div className="flex items-center justify-center space-x-2">
            <Sparkles className="w-4 h-4 text-green-400" />
            <span className="text-green-400 text-sm font-medium">Keep going!</span>
          </div>
        </div>

        <div className="px-6 space-y-6">
          
          {/* Main Action - Record Sale (Cash App Send Style) */}
          <Link href="/seller/record-sale">
            <Button 
              size="lg" 
              className="w-full h-20 bg-white text-black hover:bg-gray-100 text-2xl font-semibold rounded-full transition-all duration-200 active:scale-95 shadow-lg"
              data-testid="record-sale-main"
            >
              <Plus className="w-8 h-8 mr-4" />
              Record Sale
            </Button>
          </Link>

          {/* Money Summary - Cash App Card Style */}
          <div className="grid grid-cols-2 gap-3">
            <Link href="/seller/receivables">
              <div className="bg-gray-900 rounded-2xl p-4 text-center border border-gray-800 cursor-pointer hover:bg-gray-800 transition-colors">
                <div className="text-2xl font-bold text-white">{formatCurrency(totalOwed || 0)}</div>
                <div className="text-gray-400 text-sm">Owed to me</div>
                {overdueCount > 0 && (
                  <div className="text-orange-400 text-xs mt-1">{overdueCount} overdue</div>
                )}
              </div>
            </Link>
            <Link href="/seller/reference-management">
              <div className="bg-gray-900 rounded-2xl p-4 text-center border border-gray-800 cursor-pointer hover:bg-gray-800 transition-colors relative overflow-hidden">
                <div className="absolute top-1 right-1 bg-blue-600 text-white text-xs px-2 py-1 rounded-full">
                  Smart
                </div>
                <div className="flex items-center justify-center space-x-2 mb-1">
                  <Sparkles className="w-5 h-5 text-blue-400" />
                  <span className="text-white font-medium">References</span>
                </div>
                <div className="text-gray-400 text-sm">AI seller insights</div>
              </div>
            </Link>
          </div>

          {/* Seller Registry Status */}
          <SellerRegistryStatusCard variant="market" />

          {/* Confidence Building */}
          <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800 text-center">
            <div className="flex items-center justify-center space-x-2 mb-3">
              <DollarSign className="w-5 h-5 text-green-400" />
              <span className="text-white font-medium">You're building wealth</span>
            </div>
            <div className="text-gray-400 text-sm leading-relaxed">
              Every sale builds your business reputation.<br/>
              {ambassadorName || 'Your ambassador'} handles the technical details.
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}