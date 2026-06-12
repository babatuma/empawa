import { useState, useEffect } from "react";
import { Star, MapPin, MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { isFeatureEnabled } from "@shared/featureFlags";

interface Seller {
  id: number;
  name: string;
  businessName?: string;
  avatar?: string;
  rating: number;
  reviewCount: number;
  distance: number; // in km
  price: number;
  inStock: boolean;
  responseTime?: string;
  phone?: string;
}

interface CompareStripProps {
  product: string;
  sellers: Seller[];
  onContactSeller: (sellerId: number, method: 'chat' | 'call') => void;
}

export function CompareStrip({ product, sellers, onContactSeller }: CompareStripProps) {
  const [expandedSeller, setExpandedSeller] = useState<number | null>(null);

  // Feature flag check
  if (!isFeatureEnabled('FF_BUYER_COMPARE3')) {
    return null;
  }

  // Show top 3 sellers sorted by price, then rating
  const topSellers = sellers
    .filter(s => s.inStock)
    .sort((a, b) => {
      if (a.price !== b.price) return a.price - b.price;
      return b.rating - a.rating;
    })
    .slice(0, 3);

  if (topSellers.length === 0) return null;

  const handleContactClick = (sellerId: number, method: 'chat' | 'call') => {
    // Analytics tracking for compare strip usage
    console.log('compare3_contact_clicked', {
      sellerId,
      method,
      product,
      position: topSellers.findIndex(s => s.id === sellerId) + 1
    });
    onContactSeller(sellerId, method);
  };

  const handleStripView = () => {
    // Analytics tracking for compare strip views
    console.log('compare3_viewed', {
      product,
      sellerCount: topSellers.length,
      priceRange: {
        min: Math.min(...topSellers.map(s => s.price)),
        max: Math.max(...topSellers.map(s => s.price))
      }
    });
  };

  // Track view on mount
  useEffect(() => {
    handleStripView();
  }, []);

  return (
    <div className="space-y-4" data-testid="compare-strip">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-foreground">
          Compare Sellers
        </h3>
        <Badge variant="secondary" className="text-xs">
          Top 3 for {product}
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {topSellers.map((seller, index) => (
          <Card 
            key={seller.id} 
            className={`p-4 cursor-pointer transition-all hover:shadow-md ${
              index === 0 ? 'ring-2 ring-ghana-green ring-opacity-50' : ''
            }`}
            onClick={() => setExpandedSeller(
              expandedSeller === seller.id ? null : seller.id
            )}
            data-testid={`seller-card-${seller.id}`}
          >
            {/* Best Price Badge */}
            {index === 0 && (
              <Badge className="absolute -top-2 -right-2 bg-ghana-green text-white">
                Best Price
              </Badge>
            )}

            {/* Seller Header */}
            <div className="flex items-start gap-3 mb-3">
              <Avatar className="h-12 w-12">
                <AvatarImage src={seller.avatar} alt={seller.name} />
                <AvatarFallback className="bg-ghana-green text-white">
                  {seller.name.substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-sm text-foreground truncate">
                  {seller.businessName || seller.name}
                </h4>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    <span>{seller.rating.toFixed(1)}</span>
                    <span>({seller.reviewCount})</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Price & Distance */}
            <div className="space-y-2 mb-3">
              <div className="flex items-center justify-between">
                <span className="text-xl font-bold text-ghana-green">
                  GH₵{seller.price.toFixed(2)}
                </span>
                {seller.responseTime && (
                  <Badge variant="outline" className="text-xs">
                    {seller.responseTime}
                  </Badge>
                )}
              </div>
              
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin className="h-3 w-3" />
                <span>{seller.distance.toFixed(1)}km away</span>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex gap-2">
              <Button
                size="sm"
                className="flex-1 h-8"
                onClick={(e) => {
                  e.stopPropagation();
                  handleContactClick(seller.id, 'chat');
                }}
                data-testid={`chat-seller-${seller.id}`}
              >
                <MessageCircle className="h-3 w-3 mr-1" />
                Message
              </Button>
              
              {seller.phone && (
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleContactClick(seller.id, 'call');
                  }}
                  data-testid={`call-seller-${seller.id}`}
                >
                  <Phone className="h-3 w-3" />
                </Button>
              )}
            </div>

            {/* Expanded Details */}
            {expandedSeller === seller.id && (
              <div className="mt-3 pt-3 border-t border-border">
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-muted-foreground">Stock:</span>
                    <span className="ml-1 text-ghana-green font-medium">Available</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Delivery:</span>
                    <span className="ml-1">Same day</span>
                  </div>
                </div>
              </div>
            )}
          </Card>
        ))}
      </div>

      {/* Compare Summary */}
      {topSellers.length > 1 && (
        <div className="bg-muted/50 rounded-lg p-3 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Price difference:</span>
            <span className="font-medium text-foreground">
              GH₵{(topSellers[topSellers.length - 1].price - topSellers[0].price).toFixed(2)}
            </span>
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            You save GH₵{(topSellers[topSellers.length - 1].price - topSellers[0].price).toFixed(2)} choosing the best price
          </div>
        </div>
      )}
    </div>
  );
}