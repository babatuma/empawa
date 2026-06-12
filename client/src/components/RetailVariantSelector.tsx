import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useFeatureFlag } from '@/lib/feature-flags';
import { 
  Palette, 
  Ruler, 
  Shirt, 
  Package, 
  Plus,
  Minus,
  DollarSign,
  AlertTriangle,
  ShoppingCart,
  Star
} from 'lucide-react';

interface ProductVariant {
  id: number;
  productId: number;
  variantSku: string;
  variantName: string;
  attributes: {
    size?: string;
    color?: string;
    style?: string;
    material?: string;
  };
  currentStock: number;
  lowStockThreshold: number;
  isActive: boolean;
  popularity: number;
  cashPrice: number;
  creditPrice: number;
}

interface VariantAttribute {
  id: number;
  attributeType: string;
  attributeValue: string;
  displayOrder: number;
  colorHex?: string;
  icon?: string;
  priceAdjustment: number;
}

interface RetailVariantSelectorProps {
  productId: number;
  onVariantSelect: (variant: ProductVariant, quantity: number) => void;
  selectedQuantity?: number;
  customerType?: 'cash' | 'credit';
  isTabletMode?: boolean;
}

export function RetailVariantSelector({
  productId,
  onVariantSelect,
  selectedQuantity = 1,
  customerType = 'cash',
  isTabletMode = false
}: RetailVariantSelectorProps) {
  const [selectedAttributes, setSelectedAttributes] = useState<{[key: string]: string}>({});
  const [quantity, setQuantity] = useState(selectedQuantity);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [showPriceBreakdown, setShowPriceBreakdown] = useState(false);

  const { toast } = useToast();
  const variantsEnabled = useFeatureFlag('FF_PRODUCT_VARIANTS');
  const bulkPricingEnabled = useFeatureFlag('FF_BULK_PRICING');

  // Fetch product variants
  const { data: variants = [], isLoading: variantsLoading, error: variantsError } = useQuery<ProductVariant[]>({
    queryKey: ['/api/pos/variants', productId],
    enabled: variantsEnabled,
  });

  // Fetch variant attributes
  const { data: attributes = [], isLoading: attributesLoading, error: attributesError } = useQuery<VariantAttribute[]>({
    queryKey: ['/api/pos/variant-attributes', productId],
    enabled: variantsEnabled,
  });

  // Fetch bulk pricing tiers for selected variant
  const { data: pricingTiers = [], error: pricingError } = useQuery<any[]>({
    queryKey: ['/api/pos/pricing-tiers', selectedVariant?.id],
    enabled: bulkPricingEnabled && !!selectedVariant,
  });

  // Group attributes by type
  const attributeGroups = attributes.reduce((acc: any, attr: VariantAttribute) => {
    if (!acc[attr.attributeType]) {
      acc[attr.attributeType] = [];
    }
    acc[attr.attributeType].push(attr);
    return acc;
  }, {});

  // Find matching variant based on selected attributes
  useEffect(() => {
    if (variants.length > 0) {
      const matchingVariant = variants.find((variant: ProductVariant) => {
        return Object.keys(selectedAttributes).every(attrType => {
          return variant.attributes[attrType as keyof typeof variant.attributes] === selectedAttributes[attrType];
        });
      });
      setSelectedVariant(matchingVariant || null);
    }
  }, [selectedAttributes, variants]);

  // Calculate final price with attribute adjustments and bulk pricing
  const calculatePrice = () => {
    if (!selectedVariant) return 0;
    
    let basePrice = customerType === 'cash' ? selectedVariant.cashPrice : selectedVariant.creditPrice;
    
    // Apply attribute price adjustments
    let attributeAdjustments = 0;
    Object.entries(selectedAttributes).forEach(([attributeType, selectedValue]) => {
      const attribute = attributes.find(attr => 
        attr.attributeType === attributeType && attr.attributeValue === selectedValue
      );
      if (attribute && attribute.priceAdjustment) {
        attributeAdjustments += attribute.priceAdjustment;
      }
    });
    
    // Add attribute adjustments to base price
    const adjustedBasePrice = basePrice + attributeAdjustments;
    
    if (!bulkPricingEnabled || pricingTiers.length === 0) {
      return adjustedBasePrice * quantity;
    }

    // Find applicable bulk pricing tier
    const applicableTier = pricingTiers
      .filter((tier: any) => quantity >= tier.minQuantity && tier.customerType === customerType)
      .sort((a: any, b: any) => b.minQuantity - a.minQuantity)[0];

    // If bulk pricing applies, use tier price plus attribute adjustments
    if (applicableTier) {
      return (applicableTier.price + attributeAdjustments) * quantity;
    }
    
    return adjustedBasePrice * quantity;
  };

  const handleAttributeSelect = (attributeType: string, value: string) => {
    setSelectedAttributes(prev => ({
      ...prev,
      [attributeType]: value
    }));
  };

  const handleAddToCart = () => {
    if (!selectedVariant) {
      toast({
        title: "Select Variant",
        description: "Please select all product options first",
        variant: "destructive",
      });
      return;
    }

    if (quantity > selectedVariant.currentStock) {
      toast({
        title: "Insufficient Stock",
        description: `Only ${selectedVariant.currentStock} units available`,
        variant: "destructive",
      });
      return;
    }

    onVariantSelect(selectedVariant, quantity);
    toast({
      title: "Added to Cart",
      description: `${quantity}x ${selectedVariant.variantName} added`,
    });
  };

  const getAttributeIcon = (attributeType: string) => {
    switch (attributeType.toLowerCase()) {
      case 'size': return <Ruler className="h-4 w-4" />;
      case 'color': return <Palette className="h-4 w-4" />;
      case 'style': return <Shirt className="h-4 w-4" />;
      default: return <Package className="h-4 w-4" />;
    }
  };

  if (!variantsEnabled) {
    return null;
  }

  if (variantsError || attributesError) {
    return (
      <Card>
        <CardContent className="p-4">
          <div className="text-center space-y-3" data-testid="variant-selector-error">
            <AlertTriangle className="h-8 w-8 text-red-500 mx-auto" />
            <h4 className="font-medium">Unable to Load Product Options</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {variantsError instanceof Error ? variantsError.message : 'Failed to load variant data'}
            </p>
            <Button onClick={() => window.location.reload()} variant="outline" size="sm">
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (variantsLoading || attributesLoading) {
    return (
      <Card>
        <CardContent className="p-4">
          <div className="animate-pulse space-y-3" data-testid="variant-selector-loading">
            <div className="h-4 bg-gray-200 rounded w-1/3"></div>
            <div className="h-10 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Package className="h-5 w-5" />
          Product Options
          {selectedVariant && (
            <Badge variant="secondary" className="ml-auto">
              {selectedVariant.currentStock} in stock
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Variant Attribute Selectors */}
        {Object.entries(attributeGroups).map(([attributeType, attrs]: [string, any]) => (
          <div key={attributeType} className="space-y-2">
            <Label className="flex items-center gap-2 text-sm font-medium capitalize">
              {getAttributeIcon(attributeType)}
              {attributeType}
            </Label>
            
            {/* Color attributes get special visual treatment */}
            {attributeType.toLowerCase() === 'color' ? (
              <div className="flex flex-wrap gap-2">
                {attrs.map((attr: VariantAttribute) => (
                  <button
                    key={attr.id}
                    data-testid={`color-option-${attr.attributeValue}`}
                    onClick={() => handleAttributeSelect(attributeType, attr.attributeValue)}
                    className={`
                      relative w-8 h-8 rounded-full border-2 transition-all
                      ${selectedAttributes[attributeType] === attr.attributeValue 
                        ? 'border-blue-500 ring-2 ring-blue-200' 
                        : 'border-gray-300 hover:border-gray-400'
                      }
                    `}
                    style={{ backgroundColor: attr.colorHex || '#ccc' }}
                    title={attr.attributeValue}
                  >
                    {selectedAttributes[attributeType] === attr.attributeValue && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-2 h-2 bg-white rounded-full shadow-sm"></div>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            ) : (
              <Select
                value={selectedAttributes[attributeType] || ''}
                onValueChange={(value) => handleAttributeSelect(attributeType, value)}
              >
                <SelectTrigger data-testid={`select-${attributeType}`}>
                  <SelectValue placeholder={`Choose ${attributeType}`} />
                </SelectTrigger>
                <SelectContent>
                  {attrs.map((attr: VariantAttribute) => (
                    <SelectItem key={attr.id} value={attr.attributeValue}>
                      {attr.attributeValue}
                      {attr.priceAdjustment !== 0 && (
                        <span className="text-green-600 ml-1">
                          (+GH₵{attr.priceAdjustment.toFixed(2)})
                        </span>
                      )}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        ))}

        {/* Selected Variant Info */}
        {selectedVariant && (
          <div className="bg-blue-50 dark:bg-blue-950 p-3 rounded-lg space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-medium" data-testid="selected-variant-name">
                {selectedVariant.variantName}
              </span>
              <Badge variant={selectedVariant.currentStock > selectedVariant.lowStockThreshold ? 'default' : 'destructive'}>
                {selectedVariant.currentStock > selectedVariant.lowStockThreshold ? 'In Stock' : 'Low Stock'}
              </Badge>
            </div>
            
            <div className="text-sm text-gray-600 dark:text-gray-300">
              SKU: {selectedVariant.variantSku}
            </div>

            {selectedVariant.currentStock <= selectedVariant.lowStockThreshold && (
              <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 text-sm">
                <AlertTriangle className="h-4 w-4" />
                Only {selectedVariant.currentStock} left - consider restocking
              </div>
            )}

            {selectedVariant.popularity > 80 && (
              <div className="flex items-center gap-2 text-green-600 dark:text-green-400 text-sm">
                <Star className="h-4 w-4 fill-current" />
                Popular item
              </div>
            )}
          </div>
        )}

        {/* Quantity and Price */}
        {selectedVariant && (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Label htmlFor="quantity" className="text-sm font-medium">
                Quantity
              </Label>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  data-testid="decrease-quantity"
                  className="h-8 w-8"
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <Input
                  id="quantity"
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-20 text-center"
                  min="1"
                  max={selectedVariant.currentStock}
                  data-testid="quantity-input"
                />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(Math.min(selectedVariant.currentStock, quantity + 1))}
                  data-testid="increase-quantity"
                  className="h-8 w-8"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Price Display */}
            <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Total Price</span>
                <div className="text-right">
                  <div className="text-lg font-bold text-green-600" data-testid="total-price">
                    GH₵{calculatePrice().toFixed(2)}
                  </div>
                  {bulkPricingEnabled && pricingTiers.length > 0 && (
                    <button
                      onClick={() => setShowPriceBreakdown(!showPriceBreakdown)}
                      className="text-xs text-blue-600 hover:underline"
                    >
                      View pricing tiers
                    </button>
                  )}
                </div>
              </div>

              {/* Bulk Pricing Breakdown */}
              {showPriceBreakdown && pricingTiers.length > 0 && (
                <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-600">
                  {pricingError ? (
                    <div className="text-center py-2" data-testid="pricing-error">
                      <p className="text-xs text-red-500">Unable to load pricing tiers</p>
                    </div>
                  ) : (
                    <div className="text-xs text-gray-600 dark:text-gray-300 space-y-1">
                      <div className="font-medium">Volume Pricing ({customerType}):</div>
                      {pricingTiers
                        .filter((tier: any) => tier.customerType === customerType)
                        .sort((a: any, b: any) => a.minQuantity - b.minQuantity)
                        .map((tier: any, index: number) => (
                          <div 
                            key={index} 
                            className={`flex justify-between ${
                              quantity >= tier.minQuantity ? 'text-green-600 font-medium' : ''
                            }`}
                            data-testid={`pricing-tier-${tier.minQuantity}`}
                          >
                            <span>{tier.minQuantity}+ units:</span>
                            <span>GH₵{tier.price.toFixed(2)} each</span>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Add to Cart Button */}
            <Button
              onClick={handleAddToCart}
              disabled={!selectedVariant || quantity > selectedVariant.currentStock}
              className="w-full"
              data-testid="add-to-cart-variant"
            >
              <ShoppingCart className="h-4 w-4 mr-2" />
              Add to Cart
              {quantity > 1 && ` (${quantity} items)`}
            </Button>
          </div>
        )}

        {/* Missing Selections */}
        {Object.keys(attributeGroups).length > Object.keys(selectedAttributes).length && (
          <div className="text-sm text-gray-500 dark:text-gray-400 text-center" data-testid="missing-selections-message">
            Please select all product options above
          </div>
        )}

        {/* No Variants Available */}
        {variants.length === 0 && !variantsLoading && (
          <div className="text-center py-4" data-testid="no-variants-message">
            <Package className="h-8 w-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-500 dark:text-gray-400">
              No product variants available
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}