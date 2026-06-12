import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Star, MessageSquare } from 'lucide-react';
import { DataEfficientImage } from '@/components/DataEfficientImage';
import { useDataAwareComponent } from '@/hooks/useDataAwareComponent';

interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image?: string;
  seller: {
    name: string;
    location: string;
    rating: number;
  };
  category: string;
}

interface DataAwareProductCardProps {
  product: Product;
  onContact?: () => void;
  onWhatsApp?: () => void;
}

/**
 * Example of data-aware component following the new architecture pattern
 * All future components should use similar bundle-awareness
 */
export function DataAwareProductCard({ product, onContact, onWhatsApp }: DataAwareProductCardProps) {
  const { 
    getComponentVariant, 
    dataAware, 
    isWhatsAppMode, 
    trackFeatureUsage,
    getActionRoute 
  } = useDataAwareComponent();
  
  const variant = getComponentVariant('product-card');
  const hasDiscount = product.originalPrice && product.originalPrice > product.price;
  const discountPercent = hasDiscount 
    ? Math.round(((product.originalPrice! - product.price) / product.originalPrice!) * 100)
    : 0;

  const handleContact = () => {
    trackFeatureUsage('product-card-contact');
    const route = getActionRoute('seller-contact');
    
    if (route === 'whatsapp' && onWhatsApp) {
      onWhatsApp();
    } else if (onContact) {
      onContact();
    }
  };

  // Bundle-aware rendering
  if (variant === 'text-only') {
    return (
      <Card className="border border-green-200 dark:border-green-800">
        <CardContent className="p-4">
          {/* Text-only version for social bundle users */}
          <div className="space-y-3">
            <div>
              <h3 className="font-semibold text-lg text-foreground">{product.name}</h3>
              <Badge variant="secondary" className="text-xs">{product.category}</Badge>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-green-600">
                  GH₵{product.price.toFixed(2)}
                </div>
                {hasDiscount && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground line-through">
                      GH₵{product.originalPrice!.toFixed(2)}
                    </span>
                    <Badge variant="destructive" className="text-xs">-{discountPercent}%</Badge>
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="w-4 h-4" />
              <span>{product.seller.location}</span>
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span>{product.seller.rating}</span>
            </div>
            
            <Button 
              onClick={handleContact}
              className="w-full"
              data-testid={`contact-seller-${product.id}`}
            >
              <MessageSquare className="w-4 h-4 mr-2" />
              {isWhatsAppMode ? 'WhatsApp Seller' : 'Contact Seller'}
            </Button>
            
            {dataAware.suggestWhatsApp && (
              <div className="text-xs text-green-600 text-center">
                💚 Free via WhatsApp - no data cost
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  // Full or compact version with images
  return (
    <Card className="border border-green-200 dark:border-green-800 overflow-hidden">
      <CardContent className="p-0">
        {/* Image section */}
        {dataAware.shouldLoadImages && product.image && (
          <div className="relative aspect-square">
            <DataEfficientImage
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
              priority="low"
            />
            {hasDiscount && (
              <Badge 
                variant="destructive" 
                className="absolute top-2 left-2 text-xs font-bold"
              >
                -{discountPercent}% OFF
              </Badge>
            )}
            
            {/* Silent compression like TikTok - no visible badges */}
          </div>
        )}
        
        {/* Content section */}
        <div className="p-4 space-y-3">
          <div>
            <h3 className="font-semibold text-lg text-foreground line-clamp-2">{product.name}</h3>
            <Badge variant="secondary" className="text-xs">{product.category}</Badge>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-green-600">
                GH₵{product.price.toFixed(2)}
              </div>
              {hasDiscount && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground line-through">
                    GH₵{product.originalPrice!.toFixed(2)}
                  </span>
                  <span className="text-sm text-green-600 font-medium">
                    Save GH₵{(product.originalPrice! - product.price).toFixed(2)}
                  </span>
                </div>
              )}
            </div>
          </div>
          
          {/* Seller info */}
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              <span>{product.seller.location}</span>
            </div>
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span>{product.seller.rating}</span>
            </div>
          </div>
          
          {/* Action button */}
          <Button 
            onClick={handleContact}
            className="w-full"
            data-testid={`contact-seller-${product.id}`}
          >
            <MessageSquare className="w-4 h-4 mr-2" />
            {isWhatsAppMode ? 'WhatsApp Seller' : 'Contact Seller'}
          </Button>
          
          {/* Silent bundle optimization - no user-facing hints like WhatsApp */}
        </div>
      </CardContent>
    </Card>
  );
}

// Export the pattern for reuse
export default DataAwareProductCard;