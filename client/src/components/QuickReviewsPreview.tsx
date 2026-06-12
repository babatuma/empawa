import React from 'react';
import { X, Star, ThumbsUp, Phone, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Review {
  id: string;
  buyerName: string;
  rating: number;
  comment: string;
  date: string;
  verified: boolean;
}

interface QuickReviewsPreviewProps {
  sellerName: string;
  rating: number;
  totalReviews: number;
  recentReviews: Review[];
  onClose: () => void;
  onViewAll?: () => void;
  onCall?: () => void;
  onMessage?: () => void;
}

export function QuickReviewsPreview({ 
  sellerName, 
  rating, 
  totalReviews, 
  recentReviews, 
  onClose,
  onViewAll,
  onCall,
  onMessage
}: QuickReviewsPreviewProps) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-sm w-full shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              {sellerName} Reviews
            </h3>
            <div className="flex items-center gap-2">
              <div className="flex text-yellow-400">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={`w-4 h-4 ${i < Math.floor(rating) ? 'fill-current' : ''}`}
                  />
                ))}
              </div>
              <span className="text-sm text-gray-600 dark:text-gray-300">
                {rating}/5 from {totalReviews} reviews
              </span>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose} className="p-2">
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Quick Trust Indicators */}
        <div className="flex gap-2 mb-4">
          <div className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-xs px-2 py-1 rounded-full flex items-center gap-1">
            <ThumbsUp className="w-3 h-3" />
            {Math.round((rating / 5) * 100)}% positive
          </div>
          <div className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs px-2 py-1 rounded-full">
            Active today
          </div>
        </div>

        {/* Recent Reviews Sample */}
        <div className="space-y-3 mb-4">
          <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">Recent feedback:</h4>
          {recentReviews.slice(0, 2).map((review) => (
            <div key={review.id} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {review.buyerName}
                </span>
                <div className="flex text-yellow-400">
                  {[...Array(review.rating)].map((_, i) => (
                    <Star key={i} className="w-3 h-3 fill-current" />
                  ))}
                </div>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                "{review.comment}"
              </p>
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {review.date}
                </span>
                {review.verified && (
                  <span className="text-xs bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 px-2 py-0.5 rounded">
                    ✓ Verified
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Action Buttons - Drive toward business action */}
        <div className="flex gap-3">
          <Button 
            size="sm" 
            onClick={onCall}
            className="flex-1 bg-green-500 hover:bg-green-600 text-white flex items-center justify-center gap-2"
          >
            <Phone className="w-4 h-4" />
            Call {sellerName.split(' ')[0]}
          </Button>
          <Button 
            variant="outline"
            size="sm" 
            onClick={onMessage}
            className="flex-1 flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-4 h-4" />
            Message
          </Button>
        </div>
        
        {/* Simple close option */}
        <div className="mt-3 text-center">
          <button 
            onClick={onClose}
            className="text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}