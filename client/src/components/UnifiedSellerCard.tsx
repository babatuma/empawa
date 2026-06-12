import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { MessageSquare, Phone, MapPin, Star, Clock, ShoppingBag, Shield, Package, MessageCircle, Zap, Users, TrendingDown } from 'lucide-react';

interface SellerData {
  id: string | number;
  name: string;
  location: string;
  price: string;
  rating: number;
  distance: string;
  isVerified?: boolean;
  isPremium?: boolean;
  responseTime?: string;
  lastActive?: string;
  transactions?: number;
  specialOffer?: string;
  trustScore?: number;
  availability?: string;
  // New moat fields
  stockLeft?: number;
  verifiedHoursAgo?: number;
  responseTimeMinutes?: number;
  pickupByTime?: string;
  queuePosition?: number;
  savingsAmount?: string;
  recentBuyers?: number;
  totalBuyers?: number;
  lastSaleMinutesAgo?: number;
  trustLevel?: 'high' | 'medium' | 'verified';
  guaranteedUntil?: string;
  verifiedBy?: string;
  verifiedAt?: string;
  onTimeRate?: number;
  dataFreshness?: string;
  reviewCount?: number;
  holdEndsIn?: number;
}

interface UnifiedSellerCardProps {
  seller: SellerData;
  onMessage: (seller: SellerData) => void;
  onCall: (seller: SellerData) => void;
  onReserve?: (seller: SellerData) => void;
  className?: string;
  showSpecialOffer?: boolean;
}

export function UnifiedSellerCard({ 
  seller, 
  onMessage, 
  onCall, 
  onReserve,
  className = "",
  showSpecialOffer = true 
}: UnifiedSellerCardProps) {
  const [showReserveModal, setShowReserveModal] = useState(false);

  // Calculate urgency level based on stock and time
  const getUrgencyLevel = () => {
    if (seller.stockLeft && seller.stockLeft <= 2) return 'high';
    if (seller.stockLeft && seller.stockLeft <= 5) return 'medium';
    return 'low';
  };

  const urgencyLevel = getUrgencyLevel();
  const urgencyColors = {
    high: 'bg-red-50 border-red-200 text-red-700 dark:bg-red-900/20 dark:border-red-800 dark:text-red-300',
    medium: 'bg-orange-50 border-orange-200 text-orange-700 dark:bg-orange-900/20 dark:border-orange-800 dark:text-orange-300',
    low: 'bg-green-50 border-green-200 text-green-700 dark:bg-green-900/20 dark:border-green-800 dark:text-green-300'
  };

  return (
    <div className={`bg-white dark:bg-gray-900 rounded-2xl p-5 border-0 shadow-[0_1px_3px_rgba(0,0,0,0.05)] hover:shadow-[0_8px_32px_rgba(0,0,0,0.12)] transition-all duration-500 ${className}`}>
      
      {/* Desktop-only trust indicators */}
      <div className="hidden sm:block bg-gradient-to-br from-gray-50 to-gray-100/50 dark:from-gray-800/50 dark:to-gray-800/30 rounded-3xl p-5 mb-6 border border-gray-200/50 dark:border-gray-700/30">
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 bg-emerald-100 dark:bg-emerald-900/40 rounded-2xl">
              <Clock className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <div className="text-sm font-bold text-gray-900 dark:text-white">Quick Reply</div>
              <div className="text-xs font-medium text-gray-600 dark:text-gray-400">{seller.responseTimeMinutes || 5} min avg</div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 bg-blue-100 dark:bg-blue-900/40 rounded-2xl">
              <Shield className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <div className="text-sm font-bold text-gray-900 dark:text-white">Fresh Info</div>
              <div className="text-xs font-medium text-gray-600 dark:text-gray-400">{seller.verifiedHoursAgo || 2}h ago</div>
            </div>
          </div>
        </div>
        
        {seller.stockLeft !== undefined && seller.stockLeft <= 3 && (
          <div className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-amber-100 to-orange-100 dark:from-amber-900/30 dark:to-orange-900/30 rounded-2xl border border-amber-200 dark:border-amber-800" data-testid={`pill-low-stock-${seller.id}`}>
            <div className="flex items-center justify-center w-8 h-8 bg-amber-200 dark:bg-amber-800 rounded-full">
              <Package className="w-4 h-4 text-amber-700 dark:text-amber-300" />
            </div>
            <div>
              <div className="text-sm font-bold text-amber-900 dark:text-amber-100">Low Stock</div>
              <div className="text-xs font-medium text-amber-700 dark:text-amber-300">Only {seller.stockLeft} left</div>
            </div>
          </div>
        )}
        
        {seller.queuePosition !== undefined && seller.queuePosition > 0 && (
          <div className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-orange-100 to-red-100 dark:from-orange-900/30 dark:to-red-900/30 rounded-2xl border border-orange-200 dark:border-orange-800 mt-3" data-testid={`pill-queue-${seller.id}`}>
            <div className="flex items-center justify-center w-8 h-8 bg-orange-200 dark:bg-orange-800 rounded-full">
              <Users className="w-4 h-4 text-orange-700 dark:text-orange-300" />
            </div>
            <div>
              <div className="text-sm font-bold text-orange-900 dark:text-orange-100">{seller.queuePosition} people ahead</div>
              <div className="text-xs font-medium text-orange-700 dark:text-orange-300">Pickup by {seller.pickupByTime}</div>
            </div>
          </div>
        )}
      </div>

      {/* Clean Header - Fixed overlap */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1 min-w-0 pr-4">
          <div className="mb-2">
            <h3 className="text-xl font-black text-gray-900 dark:text-white leading-tight truncate mb-1">
              {seller.name}
            </h3>
            {seller.isVerified && (
              <div className="inline-flex items-center gap-1 px-2 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 rounded-full text-xs font-bold">
                <Shield className="w-3 h-3" />
                <span>
                  {seller.trustLevel === 'high' ? 'Top Seller' : 'Verified'}
                  {seller.verifiedBy && ` by ${seller.verifiedBy}`}
                  {seller.verifiedAt && ` • ${seller.verifiedAt}`}
                </span>
              </div>
            )}
            
            {/* Amazon-style Review Count & Rating */}
            {seller.reviewCount && seller.reviewCount > 0 && (
              <div className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-xs font-bold">
                <span>★ {seller.rating}</span>
                <span>({seller.reviewCount} reviews)</span>
              </div>
            )}
            
            {/* Amazon-style Seller Performance */}
            {seller.onTimeRate && seller.onTimeRate >= 85 && (
              <div className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-full text-xs font-bold">
                <span>{seller.onTimeRate}% on-time</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
            <div className="flex items-center gap-1 font-medium">
              <MapPin className="w-4 h-4 flex-shrink-0" />
              <span className="truncate" data-testid={`text-location-${seller.id}`}>{seller.location}</span>
            </div>
            <div className="flex items-center gap-1 font-medium">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span>{seller.rating}</span>
            </div>
          </div>
        </div>
        <div className="text-right flex-shrink-0">
          <div className="text-3xl font-black bg-gradient-to-r from-emerald-600 via-green-600 to-teal-600 dark:from-emerald-400 dark:via-green-400 dark:to-teal-400 bg-clip-text text-transparent leading-none mb-1 whitespace-nowrap tabular-nums" data-testid={`text-price-${seller.id}`}>
            {seller.price}
          </div>
          <div className="text-xs font-bold text-gray-500 dark:text-gray-400 tracking-wider uppercase">
            per kg
          </div>
        </div>
      </div>


      {/* Trust & FOMO Messages */}
      <div className="space-y-1.5 mb-3">
        {/* Best Price / Savings Message */}
        {seller.savingsAmount && (
          <div className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 rounded-full border border-green-200 dark:border-green-800" data-testid={`pill-savings-${seller.id}`}>
            <TrendingDown className="w-3 h-3 text-green-700 dark:text-green-300" />
            <span className="text-xs font-bold text-green-800 dark:text-green-200">
              Best price! Save GH₵{seller.savingsAmount}
            </span>
          </div>
        )}
        
        {/* Amazon-style Data Freshness with Provenance */}
        {seller.dataFreshness && (
          <div className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-emerald-100 to-green-100 dark:from-emerald-900/30 dark:to-green-900/30 rounded-full border border-emerald-200 dark:border-emerald-800" data-testid={`pill-data-fresh-${seller.id}`}>
            <Clock className="w-3 h-3 text-emerald-700 dark:text-emerald-300" />
            <span className="text-xs font-bold text-emerald-800 dark:text-emerald-200">
              Price updated {seller.dataFreshness}
            </span>
          </div>
        )}
        
        {/* Recent Purchase Activity - Amazon Social Proof */}
        {seller.lastSaleMinutesAgo && seller.lastSaleMinutesAgo <= 30 && (
          <div className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-purple-100 to-indigo-100 dark:from-purple-900/30 dark:to-indigo-900/30 rounded-full border border-purple-200 dark:border-purple-800" data-testid={`pill-recent-sale-${seller.id}`}>
            <Users className="w-3 h-3 text-purple-700 dark:text-purple-300" />
            <span className="text-xs font-bold text-purple-800 dark:text-purple-200">
              Sold {seller.lastSaleMinutesAgo}m ago
            </span>
          </div>
        )}
        
        {/* Social Proof with Total Count - Reduces Risk */}
        {seller.recentBuyers && seller.recentBuyers > 0 && (
          <div className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 rounded-full border border-blue-200 dark:border-blue-800" data-testid={`pill-social-proof-${seller.id}`}>
            <Users className="w-3 h-3 text-blue-700 dark:text-blue-300" />
            <span className="text-xs font-bold text-blue-800 dark:text-blue-200">
              {seller.recentBuyers} bought today{seller.totalBuyers ? ` • ${seller.totalBuyers}+ total` : ''}
            </span>
          </div>
        )}
        
        {/* Instacart-style Precise Stock with Freshness */}
        {seller.stockLeft !== undefined && seller.stockLeft <= 5 && (
          <div className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-amber-100 to-orange-100 dark:from-amber-900/30 dark:to-orange-900/30 rounded-full border border-amber-200 dark:border-amber-800" data-testid={`pill-low-stock-${seller.id}`} aria-live="polite">
            <Package className="w-3 h-3 text-amber-700 dark:text-amber-300" />
            <span className="text-xs font-bold text-amber-900 dark:text-amber-100">
              {seller.stockLeft === 0 ? "Out of stock" : `${seller.stockLeft} in stock`}{seller.dataFreshness ? ` • updated ${seller.dataFreshness}` : ''}
            </span>
          </div>
        )}
        
        {/* Instacart-style Hold Countdown */}
        {seller.holdEndsIn && seller.holdEndsIn > 0 && (
          <div className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-red-100 to-pink-100 dark:from-red-900/30 dark:to-pink-900/30 rounded-full border border-red-200 dark:border-red-800" data-testid={`pill-countdown-${seller.id}`} aria-live="polite">
            <Clock className="w-3 h-3 text-red-700 dark:text-red-300" />
            <span className="text-xs font-bold text-red-800 dark:text-red-200">
              Hold ends in {Math.floor(seller.holdEndsIn / 60)}:{(seller.holdEndsIn % 60).toString().padStart(2, '0')}
            </span>
          </div>
        )}
      </div>

      {/* Compact Reserve Button */}
      <div className="mb-4">
        <Button
          onClick={() => onReserve ? onReserve(seller) : setShowReserveModal(true)}
          disabled={seller.stockLeft === 0}
          aria-disabled={seller.stockLeft === 0}
          className={`group relative w-full h-10 sm:h-12 ${seller.stockLeft === 0 ? 'bg-gray-400 dark:bg-gray-600 cursor-not-allowed opacity-60' : 'bg-gradient-to-r from-emerald-500 via-green-500 to-emerald-600 hover:from-emerald-600 hover:via-green-600 hover:to-emerald-700'} text-white rounded-xl sm:rounded-2xl text-sm sm:text-base font-black shadow-[0_6px_20px_-4px_rgba(16,185,129,0.3)] hover:shadow-[0_8px_25px_-4px_rgba(16,185,129,0.4)] motion-safe:transition-all motion-safe:duration-300 motion-safe:active:scale-[0.98] motion-reduce:transform-none motion-reduce:transition-none border-0 overflow-hidden`}
          data-testid={`button-reserve-${seller.id}`}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-white/20 via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent" />
          <div className="relative flex items-center justify-center gap-2">
            <div className="flex items-center justify-center w-6 h-6 bg-white/20 rounded-full group-hover:scale-110 transition-transform duration-300">
              <Zap className="w-4 h-4 drop-shadow-sm" />
            </div>
            <span className="drop-shadow-sm tracking-wide">{seller.stockLeft === 0 ? 'Out of Stock' : 'Reserve for GH₵2'}</span>
          </div>
        </Button>
        
        <div className="flex items-center justify-center gap-3 mt-2 text-xs text-gray-600 dark:text-gray-400">
          <div className="flex items-center gap-1">
            <div className="w-1 h-1 bg-emerald-500 rounded-full animate-pulse" />
            <span className="font-semibold">2hr hold</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-1 h-1 bg-emerald-500 rounded-full animate-pulse" />
            <span className="font-semibold">Quality guarantee</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-1 h-1 bg-emerald-500 rounded-full animate-pulse" />
            <span className="font-semibold">Full refund</span>
          </div>
        </div>
      </div>

      {/* Compact Secondary Actions */}
      <div className="flex gap-2">
        <Button
          onClick={() => onMessage(seller)}
          aria-label={`Message ${seller.name}`}
          variant="outline"
          className="flex-1 h-8 rounded-lg font-semibold text-xs border hover:bg-gray-50 dark:hover:bg-gray-800 motion-safe:transition-all motion-safe:duration-200 motion-reduce:transition-none"
          data-testid={`button-message-${seller.id}`}
        >
          <MessageCircle className="w-3 h-3 mr-1" />
          Message
        </Button>
        <Button
          onClick={() => onCall(seller)}
          aria-label={`Call ${seller.name}`}
          variant="outline"
          className="flex-1 h-8 rounded-lg font-semibold text-xs border hover:bg-gray-50 dark:hover:bg-gray-800 motion-safe:transition-all motion-safe:duration-200 motion-reduce:transition-none"
          data-testid={`button-call-${seller.id}`}
        >
          <Phone className="w-3 h-3 mr-1" />
          Call
        </Button>
      </div>
    </div>
  );
}