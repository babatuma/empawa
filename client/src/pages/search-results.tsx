import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation, Link, useRoute } from "wouter";
import { ArrowLeft, MapPin, Phone, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { QuickReviewsPreview } from "@/components/QuickReviewsPreview";

interface SearchResult {
  id: string;
  productName: string;
  price: number;
  sellerName: string;
  sellerPhone: string;
  location: string;
  distance: string;
  rating: number;
  verified: boolean;
}

const formatCurrency = (amount: number) => `GH₵${amount.toFixed(2)}`;

export default function SearchResults() {
  const [location, navigate] = useLocation();
  const [searchParams, setSearchParams] = useState<URLSearchParams | null>(null);
  const [showReviewsPreview, setShowReviewsPreview] = useState<string | null>(null);
  
  useEffect(() => {
    setSearchParams(new URLSearchParams(window.location.search));
  }, []);

  const query = searchParams?.get('q') || '';
  const city = searchParams?.get('city') || 'Accra';

  // Demo search results
  const demoResults: SearchResult[] = [
    {
      id: '1',
      productName: query || 'Gari',
      price: 6.45,
      sellerName: 'Kwame Store',
      sellerPhone: '+233 24 123 4567',
      location: 'Kaneshie Market, Accra',
      distance: '2.3 km away',
      rating: 4.5,
      verified: true
    },
    {
      id: '2',
      productName: query || 'Gari',
      price: 5.90,
      sellerName: 'Ama\'s Shop',
      sellerPhone: '+233 26 987 6543',
      location: 'Makola Market, Accra',
      distance: '3.1 km away',
      rating: 4.8,
      verified: true
    },
    {
      id: '3',
      productName: query || 'Gari',
      price: 6.80,
      sellerName: 'Kojo Ventures',
      sellerPhone: '+233 55 246 8135',
      location: 'Tema Station, Accra',
      distance: '5.2 km away',
      rating: 4.2,
      verified: false
    }
  ];

  const { data: results = demoResults } = useQuery({
    queryKey: ['/api/search', query, city],
    queryFn: () => Promise.resolve(demoResults),
    enabled: !!query
  });

  const lowestPrice = Math.min(...results.map(r => r.price));

  // Mock reviews data - would come from API in real implementation
  const getReviewsData = (sellerId: string) => ({
    recentReviews: [
      {
        id: '1',
        buyerName: 'Ama K.',
        rating: 5,
        comment: 'Fresh tomatoes, fair price, quick delivery',
        date: '2 days ago',
        verified: true
      },
      {
        id: '2', 
        buyerName: 'Kwame O.',
        rating: 4,
        comment: 'Good quality, will buy again',
        date: '1 week ago',
        verified: true
      }
    ]
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 pb-24">
      <div className="max-w-md mx-auto">
        
        {/* Header */}
        <div className="bg-white dark:bg-gray-900 border-b p-4">
          <div className="flex items-center space-x-3 mb-3">
            <Link href="/">
              <Button variant="ghost" size="sm" className="p-2">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div className="flex-1">
              <h1 className="text-xl font-bold">{query} in {city}</h1>
              <p className="text-sm text-muted-foreground">
                {results.length} sellers found
              </p>
            </div>
          </div>
          
          {/* Best Price Banner */}
          {results.length > 0 && (
            <div className="bg-green-100 dark:bg-green-900/30 p-3 rounded-lg">
              <div className="text-sm text-green-700 dark:text-green-300 font-medium">
                💰 Best price: {formatCurrency(lowestPrice)}
              </div>
              <div className="text-xs text-green-600 dark:text-green-400">
                Save up to {formatCurrency(Math.max(...results.map(r => r.price)) - lowestPrice)}
              </div>
            </div>
          )}
        </div>

        {/* Results */}
        <div className="p-4 space-y-4">
          {results.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-lg font-semibold mb-2">No Results Found</h3>
              <p className="text-muted-foreground mb-4">
                Try searching for "{query}" in a different city or check your spelling.
              </p>
              <Link href="/">
                <Button>Try Another Search</Button>
              </Link>
            </div>
          ) : (
            results.map((result, index) => (
              <div key={result.id} className={`bg-white dark:bg-gray-700 rounded-lg p-4 border-2 shadow-sm active:shadow-lg transition-shadow ${
                result.price === lowestPrice ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-gray-200 dark:border-gray-600'
              }`}>
                {/* Mobile-optimized header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1 min-w-0 pr-3">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white truncate">{result.sellerName}</h3>
                      {result.verified && (
                        <span className="bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 text-xs px-2 py-1 rounded font-medium flex-shrink-0">
                          ✓ Verified
                        </span>
                      )}
                      {result.price === lowestPrice && (
                        <span className="bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 text-xs px-2 py-1 rounded font-medium flex-shrink-0">
                          Best Price
                        </span>
                      )}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-300">
                      {result.location}
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-2xl font-bold text-green-600 dark:text-green-400">{formatCurrency(result.price)}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">per kg</div>
                  </div>
                </div>

                {/* Mobile-optimized status and ratings */}
                <div className="space-y-3 mb-4">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-medium text-green-600 dark:text-green-400">
                      Active 2 min ago
                    </div>
                    <div className="flex items-center gap-2">
                      {result.price === lowestPrice && (
                        <span className="text-xs bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 px-2 py-0.5 rounded-full">
                          🔥 Lowest Price
                        </span>
                      )}
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        5 min reply
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => setShowReviewsPreview(result.id)}
                        className="flex text-yellow-400 hover:scale-105 transition-transform"
                      >
                        {[...Array(Math.floor(result.rating))].map((_, i) => (
                          <span key={i} className="text-lg">⭐</span>
                        ))}
                      </button>
                      <button 
                        onClick={() => setShowReviewsPreview(result.id)}
                        className="text-sm text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100"
                      >
                        (45)
                      </button>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-green-600 dark:text-green-400">
                        {result.rating}/5 trust
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {result.distance}
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Special offer for best price */}
                {result.price === lowestPrice && (
                  <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-3 mb-4">
                    <span className="text-sm font-medium text-orange-700 dark:text-orange-300">
                      🎁 Best price available! Save up to {formatCurrency(Math.max(...results.map(r => r.price)) - result.price)}
                    </span>
                  </div>
                )}

                {/* Message and Call buttons - Fatima's style */}
                <div className="flex gap-3">
                  <button 
                    onClick={() => {
                      const params = new URLSearchParams({
                        sellerId: result.id,
                        sellerName: result.sellerName,
                        message: `I want to buy ${result.productName}`,
                        product: result.productName,
                        price: result.price.toString(),
                        context: 'search_results'
                      });
                      window.location.href = `/fatima-chat?${params.toString()}`;
                    }}
                    className="flex-1 bg-black dark:bg-gray-900 hover:bg-gray-800 dark:hover:bg-gray-700 text-white rounded-full py-3 font-medium flex items-center justify-center"
                  >
                    Message
                  </button>
                  <button 
                    onClick={() => window.open(`tel:${result.sellerPhone}`, '_self')}
                    className="bg-green-500 hover:bg-green-600 text-white rounded-full px-6 py-3 font-medium flex items-center justify-center"
                  >
                    Call
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Quick Reviews Preview Modal */}
        {showReviewsPreview && (
          <QuickReviewsPreview
            sellerName={results.find(r => r.id === showReviewsPreview)?.sellerName || ''}
            rating={results.find(r => r.id === showReviewsPreview)?.rating || 0}
            totalReviews={45}
            recentReviews={getReviewsData(showReviewsPreview).recentReviews}
            onClose={() => setShowReviewsPreview(null)}
            onViewAll={() => {
              console.log('View all reviews for seller:', showReviewsPreview);
              setShowReviewsPreview(null);
            }}
            onCall={() => {
              const seller = results.find(r => r.id === showReviewsPreview);
              if (seller) {
                // Direct phone call action
                window.location.href = `tel:${seller.sellerPhone || '+233244567890'}`;
                setShowReviewsPreview(null);
              }
            }}
            onMessage={() => {
              const seller = results.find(r => r.id === showReviewsPreview);
              if (seller) {
                // Navigate to messaging flow
                navigate(`/fatima-chat?sellerId=${seller.id}&sellerName=${encodeURIComponent(seller.sellerName)}&product=${encodeURIComponent(seller.productName)}&price=${seller.price}&context=search_contact`);
                setShowReviewsPreview(null);
              }
            }}
          />
        )}
      </div>
    </div>
  );
}