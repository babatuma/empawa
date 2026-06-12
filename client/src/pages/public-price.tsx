import { useEffect, useState } from "react";
import { useRoute } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Share2, TrendingUp, MapPin, Calendar, Star, Users, ShoppingCart, ExternalLink } from "lucide-react";
import { format } from "date-fns";
import { useAuth } from "@/hooks/use-auth";
import { Link } from "wouter";

interface PriceData {
  id: number;
  product: string;
  city: string;
  averagePrice: string;
  lowestPrice: string;
  highestPrice: string;
  currency: string;
  lastUpdated: string;
  listings: Array<{
    id: number;
    sellerId: number;
    sellerName: string;
    sellerHandle: string;
    price: string;
    condition: string;
    availability: string;
    location: string;
    rating: number;
    reviewCount: number;
    verified: boolean;
    lastActive: string;
  }>;
  marketTrends: {
    priceChange30d: string;
    demandLevel: 'low' | 'medium' | 'high';
    popularityScore: number;
  };
  relatedProducts: Array<{
    product: string;
    city: string;
    averagePrice: string;
    slug: string;
  }>;
}

export default function PublicPricePage() {
  const [match, params] = useRoute("/price/:slug");
  const { user } = useAuth();
  const [shareUrl, setShareUrl] = useState('');

  // Parse slug format: "product-name-city"
  const parseSlug = (slug: string) => {
    const parts = slug.split('-');
    if (parts.length < 2) return null;
    
    // Last part is city, everything else is product
    const city = parts[parts.length - 1];
    const product = parts.slice(0, -1).join(' ');
    
    return { product: product.replace(/-/g, ' '), city: city.replace(/-/g, ' ') };
  };

  const parsed = params?.slug ? parseSlug(params.slug) : null;

  const { data: priceData, isLoading, error } = useQuery<PriceData>({
    queryKey: ['/api/price-check/public', parsed?.product, parsed?.city],
    enabled: !!parsed,
    queryFn: async () => {
      const response = await apiRequest(`/api/price-check/public?product=${encodeURIComponent(parsed!.product)}&city=${encodeURIComponent(parsed!.city)}`, 'GET');
      return response.json();
    }
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setShareUrl(window.location.href);
    }
  }, []);

  // Generate page meta tags for SEO
  useEffect(() => {
    if (priceData && parsed) {
      const title = `${parsed.product} Price in ${parsed.city} - ₵${priceData.averagePrice} Average | Empawa`;
      const description = `Find the best prices for ${parsed.product} in ${parsed.city}. Average price: ₵${priceData.averagePrice}. Compare ${priceData.listings.length} listings from verified sellers on Ghana's marketplace.`;
      
      // Update page title
      document.title = title;
      
      // Update meta description
      let metaDesc = document.querySelector('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.setAttribute('name', 'description');
        document.head.appendChild(metaDesc);
      }
      metaDesc.setAttribute('content', description);

      // Add Open Graph tags for social sharing
      const ogTags = [
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
        { property: 'og:type', content: 'website' },
        { property: 'og:url', content: shareUrl },
        { property: 'og:site_name', content: 'Empawa' },
        { property: 'og:image', content: '/favicon.ico' }, // In production, this would be a proper image
      ];

      ogTags.forEach(tag => {
        let ogTag = document.querySelector(`meta[property="${tag.property}"]`);
        if (!ogTag) {
          ogTag = document.createElement('meta');
          ogTag.setAttribute('property', tag.property);
          document.head.appendChild(ogTag);
        }
        ogTag.setAttribute('content', tag.content);
      });
    }
  }, [priceData, parsed, shareUrl]);

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${parsed?.product} Price in ${parsed?.city}`,
          text: `Check out the latest prices for ${parsed?.product} in ${parsed?.city} on Empawa`,
          url: shareUrl,
        });
      } catch (err) {
        // Fallback to copying URL
        navigator.clipboard.writeText(shareUrl);
      }
    } else {
      navigator.clipboard.writeText(shareUrl);
    }
  };

  const getDemandColor = (level: string) => {
    switch (level) {
      case 'high': return 'text-red-600 bg-red-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      case 'low': return 'text-green-600 bg-green-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getPriceChangeColor = (change: string) => {
    const value = parseFloat(change);
    if (value > 0) return 'text-red-600';
    if (value < 0) return 'text-green-600';
    return 'text-gray-600';
  };

  if (!match || !parsed) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Invalid Price Page</h1>
        <p className="text-gray-600 mt-2">The price page URL format is invalid.</p>
        <Link href="/">
          <Button className="mt-4">Go Home</Button>
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-3/4"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-24 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !priceData) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Price Data Not Found</h1>
        <p className="text-gray-600 mt-2">
          We couldn't find price data for {parsed.product} in {parsed.city}.
        </p>
        <Link href="/">
          <Button className="mt-4">Explore Other Products</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2" data-testid="heading-price-page">
              {parsed.product} Price in {parsed.city}
            </h1>
            <div className="flex items-center text-gray-600 space-x-4">
              <div className="flex items-center">
                <MapPin className="w-4 h-4 mr-1" />
                <span>{parsed.city}, Ghana</span>
              </div>
              <div className="flex items-center">
                <Calendar className="w-4 h-4 mr-1" />
                <span>Updated {format(new Date(priceData.lastUpdated), 'MMM d, yyyy')}</span>
              </div>
            </div>
          </div>
          <Button variant="outline" onClick={handleShare} data-testid="button-share-price">
            <Share2 className="w-4 h-4 mr-2" />
            Share
          </Button>
        </div>

        {/* Price Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card data-testid="card-average-price">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-ghana-green" data-testid="text-average-price">
                ₵{priceData.averagePrice}
              </div>
              <div className="text-sm text-gray-600">Average Price</div>
            </CardContent>
          </Card>
          <Card data-testid="card-price-range">
            <CardContent className="p-4 text-center">
              <div className="text-lg font-semibold">
                ₵{priceData.lowestPrice} - ₵{priceData.highestPrice}
              </div>
              <div className="text-sm text-gray-600">Price Range</div>
            </CardContent>
          </Card>
          <Card data-testid="card-market-demand">
            <CardContent className="p-4 text-center">
              <Badge className={getDemandColor(priceData.marketTrends.demandLevel)}>
                {priceData.marketTrends.demandLevel.toUpperCase()} DEMAND
              </Badge>
              <div className="text-sm text-gray-600 mt-1">Market Demand</div>
            </CardContent>
          </Card>
        </div>

        {/* Market Trends */}
        <Card className="mb-6" data-testid="card-market-trends">
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="w-5 h-5 mr-2" />
              Market Trends
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-gray-600">30-Day Price Change</div>
                <div className={`text-lg font-semibold ${getPriceChangeColor(priceData.marketTrends.priceChange30d)}`}>
                  {priceData.marketTrends.priceChange30d}%
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-600">Popularity Score</div>
                <div className="text-lg font-semibold">
                  {priceData.marketTrends.popularityScore}/100
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Seller Listings */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-4" data-testid="heading-listings">
          Available from {priceData.listings.length} Sellers
        </h2>
        <div className="grid gap-4">
          {priceData.listings.map((listing) => (
            <div key={listing.id} className="bg-white dark:bg-gray-700 rounded-lg p-4 border border-gray-200 dark:border-gray-600 shadow-sm active:shadow-lg transition-shadow">
              {/* Mobile-optimized header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1 min-w-0 pr-3">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white truncate">{listing.sellerName}</h3>
                    {listing.verified && (
                      <span className="bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 text-xs px-2 py-1 rounded font-medium flex-shrink-0">
                        ✓ Verified
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-300">
                    {listing.location} • 2.3km away
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-2xl font-bold text-green-600 dark:text-green-400">₵{listing.price}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">per kg</div>
                </div>
              </div>

              {/* Mobile-optimized status and ratings */}
              <div className="space-y-3 mb-4">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-medium text-green-600 dark:text-green-400">
                    Active {format(new Date(listing.lastActive), 'MMM d')}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 px-2 py-0.5 rounded-full">
                      📦 {listing.availability}
                    </span>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      5 min reply
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex text-yellow-400">
                      {[...Array(Math.floor(listing.rating))].map((_, i) => (
                        <span key={i} className="text-lg">⭐</span>
                      ))}
                    </div>
                    <span className="text-sm text-gray-600 dark:text-gray-300">
                      ({listing.reviewCount})
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-green-600 dark:text-green-400">
                      {listing.rating}/5 trust
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {listing.condition}
                    </div>
                  </div>
                </div>
              </div>

              {/* Message and Call buttons - Fatima's style */}
              <div className="flex gap-3">
                <button 
                  onClick={() => {
                    if (user) {
                      const params = new URLSearchParams({
                        sellerId: listing.sellerId.toString(),
                        sellerName: listing.sellerName,
                        message: `I want to buy ${priceData.product}`,
                        product: priceData.product,
                        price: listing.price,
                        context: 'public_price'
                      });
                      window.location.href = `/fatima-chat?${params.toString()}`;
                    } else {
                      window.location.href = '/login';
                    }
                  }}
                  className="flex-1 bg-black dark:bg-gray-900 hover:bg-gray-800 dark:hover:bg-gray-700 text-white rounded-full py-3 font-medium flex items-center justify-center"
                  data-testid={`button-message-${listing.id}`}
                >
                  Message
                </button>
                <button 
                  onClick={() => {
                    window.location.href = `tel:+233200000000`; // Would be seller's actual phone
                  }}
                  className="bg-green-500 hover:bg-green-600 text-white rounded-full px-6 py-3 font-medium flex items-center justify-center"
                  data-testid={`button-call-${listing.id}`}
                >
                  Call
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Related Products */}
      {priceData.relatedProducts.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold mb-4" data-testid="heading-related">
            Related Products in {parsed.city}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {priceData.relatedProducts.map((related, index) => (
              <Link key={index} href={`/price/${related.slug}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer" data-testid={`card-related-${index}`}>
                  <CardContent className="p-4">
                    <h3 className="font-semibold mb-2" data-testid={`text-related-product-${index}`}>
                      {related.product}
                    </h3>
                    <div className="flex items-center justify-between">
                      <div className="text-lg font-bold text-ghana-green">
                        ₵{related.averagePrice}
                      </div>
                      <div className="text-sm text-gray-600">
                        Avg. price
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Call to Action */}
      {!user && (
        <div className="mt-12 text-center bg-gray-50 rounded-lg p-8">
          <h3 className="text-xl font-bold mb-2">Join Ghana's Marketplace</h3>
          <p className="text-gray-600 mb-4">
            Get access to thousands more products, create price alerts, and connect directly with sellers.
          </p>
          <div className="space-x-4">
            <Link href="/login">
              <Button data-testid="button-login">
                <Users className="w-4 h-4 mr-2" />
                Sign In
              </Button>
            </Link>
            <Link href="/signup">
              <Button variant="outline" data-testid="button-signup">
                <ShoppingCart className="w-4 h-4 mr-2" />
                Join as Seller
              </Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}