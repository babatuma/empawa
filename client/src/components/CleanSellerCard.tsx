import { Button } from '@/components/ui/button';
import { Phone } from 'lucide-react';

interface SellerData {
  id: string | number;
  name: string;
  location: string;
  price: string;
  rating: number;
  distance: string;
  isVerified?: boolean;
  savingsAmount?: string;
  reviewCount?: number;
  phone?: string;
}

interface CleanSellerCardProps {
  seller: SellerData;
}

export function CleanSellerCard({ seller }: CleanSellerCardProps) {
  const handleCallSeller = () => {
    if (seller.phone) {
      window.location.href = `tel:${seller.phone}`;
    }
  };

  const handleMessageSeller = () => {
    console.log('Messaging seller:', seller.name);
  };

  return (
    <div className="bg-slate-800 rounded-2xl p-4 mb-4 border border-slate-700" data-testid={`seller-card-${seller.id}`}>
      {/* Top section - Name, verification, price */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <h3 className="text-white font-semibold text-lg">{seller.name}</h3>
          {seller.isVerified && (
            <div className="flex items-center gap-1 px-2 py-1 bg-blue-600 rounded text-white text-xs">
              <span>✓</span>
              <span>Verified</span>
            </div>
          )}
          {seller.savingsAmount && (
            <div className="px-2 py-1 bg-green-600 rounded text-white text-xs font-medium">
              Best Price
            </div>
          )}
        </div>
        <div className="text-right">
          <div className="text-emerald-400 text-2xl font-bold">{seller.price}</div>
          <div className="text-gray-400 text-sm">per kg</div>
        </div>
      </div>
      
      {/* Location and activity */}
      <div className="text-gray-300 text-sm mb-3">{seller.location}</div>
      <div className="text-emerald-400 text-sm mb-3">Active 2 min ago</div>
      
      {/* Rating and stats */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="flex items-center">
            {[...Array(4)].map((_, i) => (
              <span key={i} className="text-yellow-400">⭐</span>
            ))}
            <span className="text-gray-500">⭐</span>
            <span className="text-white text-sm ml-1">({seller.reviewCount || 45})</span>
          </div>
        </div>
        <div className="text-right text-sm text-gray-400">
          <div>5 min reply</div>
          <div className="text-emerald-400 font-medium">4.5/5 trust</div>
          <div>{seller.distance}</div>
        </div>
      </div>
      
      {/* Special savings message for best price */}
      {seller.savingsAmount && (
        <div className="bg-gradient-to-r from-orange-600 to-orange-500 rounded-lg p-3 mb-4 border border-orange-500">
          <div className="flex items-center gap-2">
            <span className="text-orange-200">🔥</span>
            <span className="text-orange-100 font-medium">
              Best price available! Save up to GH₵{seller.savingsAmount}
            </span>
          </div>
        </div>
      )}
      
      {/* Action buttons */}
      <div className="flex gap-3">
        <Button 
          onClick={handleMessageSeller}
          className="flex-1 bg-slate-700 hover:bg-slate-600 text-white rounded-full py-3 font-medium"
          data-testid={`button-message-${seller.id}`}
        >
          Message
        </Button>
        <Button 
          onClick={handleCallSeller}
          className="bg-emerald-500 hover:bg-emerald-600 text-white px-8 py-3 rounded-full font-medium"
          data-testid={`button-call-${seller.id}`}
        >
          Call
        </Button>
      </div>
    </div>
  );
}