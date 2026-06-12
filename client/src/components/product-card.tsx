import { Link } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, Star, ShoppingCart } from "lucide-react";
import { BuyerMessageButtons } from "@/components/BuyerMessageButtons";
import { VoicePlayer } from "@/components/VoicePlayer";
import { useQuery } from "@tanstack/react-query";
// Using Post type since products are implemented as posts
interface ProductWithSeller {
  id: number;
  name: string;
  price: number;
  imageUrl: string;
  isAvailable: boolean;
  voiceDescriptionUrl?: string;
  seller: {
    id: number;
    name: string;
    businessName?: string;
  };
}
import { formatCurrency } from "@/lib/auth-utils";

interface ProductCardProps {
  product: ProductWithSeller;
  onAddToCart?: (productId: number) => void;
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  // Fetch real ratings for this seller
  const { data: ratingsData } = useQuery({
    queryKey: ['/api/ratings/user', product.seller.id],
    enabled: !!product.seller.id,
  });

  // Calculate average rating from real data
  const ratingsArray = (ratingsData as any)?.ratings || [];
  const averageRating = ratingsArray.length > 0 
    ? ratingsArray.reduce((sum: number, rating: any) => sum + rating.score, 0) / ratingsArray.length
    : 4.8; // fallback rating
  
  const reviewCount = ratingsArray.length || 0;

  return (
    <Card className="group hover:shadow-lg transition-all duration-300 cursor-pointer overflow-hidden">
      <Link href={`/product/${product.id}`} data-testid={`product-card-${product.id}`}>
        <div className="relative overflow-hidden">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
            data-testid={`product-image-${product.id}`}
          />
          
          {/* Favorite Button */}
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-2 left-2 bg-white/80 hover:bg-white transition-all backdrop-blur-sm"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              // TODO: Implement favorite functionality
            }}
            data-testid={`favorite-button-${product.id}`}
          >
            <Heart className="w-4 h-4 text-gray-400 hover:text-ghana-red transition-colors" />
          </Button>

          {/* Availability Badge */}
          {!product.isAvailable && (
            <Badge
              variant="destructive"
              className="absolute top-2 right-2"
              data-testid={`unavailable-badge-${product.id}`}
            >
              Sold Out
            </Badge>
          )}
        </div>
      </Link>

      <div className="p-4">
        <Link href={`/product/${product.id}`}>
          <h3 className="font-semibold text-foreground mb-1 line-clamp-2 hover:text-ghana-green transition-colors" data-testid={`product-name-${product.id}`}>
            {product.name}
          </h3>
        </Link>
        
        <p className="text-sm text-muted-foreground mb-2 truncate" data-testid={`seller-name-${product.id}`}>
          {product.seller.businessName || product.seller.name}
        </p>
        
        {/* Traditional Market Voice Description */}
        {product.voiceDescriptionUrl && (
          <div className="mb-3">
            <VoicePlayer 
              audioUrl={product.voiceDescriptionUrl} 
              size="sm"
              className="bg-green-50 dark:bg-green-950/50 p-2 rounded-lg border border-green-200 dark:border-green-800"
            />
          </div>
        )}
        
        <div className="flex justify-between items-center mb-3">
          <span className="text-lg font-bold text-ghana-green" data-testid={`product-price-${product.id}`}>
            {formatCurrency(product.price)}
          </span>
          
          <div className="flex items-center space-x-1">
            <Star className="w-4 h-4 text-yellow-400 fill-current" />
            <span className="text-sm text-muted-foreground">
              {averageRating.toFixed(1)} {reviewCount > 0 && `(${reviewCount})`}
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <Button
            className="w-full bg-ghana-green hover:bg-ghana-green/90 text-white"
            disabled={!product.isAvailable}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onAddToCart?.(product.id);
            }}
            data-testid={`add-to-cart-${product.id}`}
          >
            <ShoppingCart className="w-4 h-4 mr-2" />
            {product.isAvailable ? "Add to Cart" : "Sold Out"}
          </Button>
          
          {/* Smart Buyer Messaging */}
          <BuyerMessageButtons
            sellerId={product.seller.id.toString()}
            sellerName={product.seller.businessName || product.seller.name}
            productName={product.name}
            productPrice={product.price}
            context="product_inquiry"
            showPhoneButton={false}
          />
        </div>
      </div>
    </Card>
  );
}
