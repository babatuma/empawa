import React from 'react';
import { Button } from '@/components/ui/button';
import { MessageSquare, Phone, MapPin, Star } from 'lucide-react';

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
}

interface UnifiedSellerCardProps {
  seller: SellerData;
  onMessage: (seller: SellerData) => void;
  onCall: (seller: SellerData) => void;
  onReserve?: (seller: SellerData) => void; // New reservation handler
  className?: string;
  showSpecialOffer?: boolean;
}

export function UnifiedSellerCardV1({ 
  seller, 
  onMessage, 
  onCall,
  onReserve, 
  className = "",
  showSpecialOffer = true 
}: UnifiedSellerCardProps) {
  return (
    <div className={`bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700 shadow-sm ${className}`}>
      {/* Header with name, verification, and price */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white truncate">
              {seller.name}
            </h3>
            {seller.isVerified && (
              <span className="bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 text-xs px-2 py-1 rounded font-medium flex-shrink-0">
                ✓ Verified
              </span>
            )}
            {seller.isPremium && (
              <span className="bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 text-xs px-2 py-1 rounded font-medium flex-shrink-0">
                Premium
              </span>
            )}
          </div>
          <div className="flex items-center text-sm text-gray-600 dark:text-gray-300 mb-1">
            <MapPin className="w-3 h-3 mr-1" />
            {seller.location}
          </div>
          <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
            <div className="flex items-center">
              <Star className="w-3 h-3 mr-1 text-yellow-400 fill-current" />
              {seller.rating} • {seller.distance} away
            </div>
          </div>
        </div>
        <div className="text-right flex-shrink-0">
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">
            {seller.price}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">per kg</div>
        </div>
      </div>

      {/* FOMO Special Offer Banner - Always show if exists */}
      {seller.specialOffer && (
        <div className="bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 border-l-4 border-orange-400 rounded-lg p-3 mb-4">
          <span className="text-sm font-semibold text-orange-700 dark:text-orange-300">
            {seller.specialOffer}
          </span>
        </div>
      )}

      {/* Action buttons - matching the compact design */}
      <div className="flex gap-3">
        <Button
          onClick={() => onReserve ? onReserve(seller) : onMessage(seller)}
          className="flex-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-full py-3 font-medium shadow-lg"
          data-testid={`button-reserve-${seller.id}`}
        >
          🎯 Reserve Now
        </Button>
        <Button
          onClick={() => onCall(seller)}
          className="bg-blue-500 hover:bg-blue-600 text-white rounded-full px-6 py-3 font-medium"
          data-testid={`button-alert-${seller.id}`}
        >
          🔔 Set Alert
        </Button>
      </div>
    </div>
  );
}