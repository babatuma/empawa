import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Search, MapPin, Phone, Star, Filter, Users, Package, Store } from "lucide-react";
import { Link, useLocation } from "wouter";

interface SellerRegistry {
  id: number;
  sellerId: number;
  businessName: string;
  marketLocation: string;
  generalLocation?: string;
  primaryProducts: string[];
  phoneNumber: string;
  description?: string;
  registryLevel: 'basic' | 'verified' | 'premium';
  sellerCode?: string;
  status: string;
  registeredAt: string;
}

interface DirectoryResponse {
  success: boolean;
  registries: SellerRegistry[];
  total: number;
  pagination: {
    page: number;
    limit: number;
    hasMore: boolean;
  };
}

const REGISTRY_LEVEL_CONFIG = {
  basic: {
    label: 'Level 1 - Basic',
    color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200',
    icon: '🟦'
  },
  verified: {
    label: 'Level 2 - Verified',
    color: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-200',
    icon: '✅'
  },
  premium: {
    label: 'Level 3 - Premium',
    color: 'bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-200',
    icon: '⭐'
  }
};

export default function SellerDirectory() {
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [levelFilter, setLevelFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  // Build query parameters
  const queryParams = useMemo(() => {
    const params = new URLSearchParams();
    if (locationFilter) params.append('location', locationFilter);
    if (levelFilter) params.append('level', levelFilter);
    if (searchTerm) params.append('products', searchTerm);
    params.append('page', currentPage.toString());
    params.append('limit', '20');
    return params.toString();
  }, [locationFilter, levelFilter, searchTerm, currentPage]);

  // Fetch seller directory
  const { data: directoryData, isLoading, error } = useQuery<DirectoryResponse>({
    queryKey: ['/api/seller-registry/directory', queryParams],
    queryFn: async () => {
      const response = await fetch(`/api/seller-registry/directory?${queryParams}`);
      if (!response.ok) {
        throw new Error('Failed to fetch seller directory');
      }
      return response.json();
    },
    retry: false,
  });

  const handleSearch = () => {
    setCurrentPage(1); // Reset to first page when searching
  };

  const clearFilters = () => {
    setSearchTerm("");
    setLocationFilter("");
    setLevelFilter("");
    setCurrentPage(1);
  };

  const handleSellerContact = (seller: SellerRegistry) => {
    // For now, just copy phone to clipboard or open phone app
    if (navigator.clipboard) {
      navigator.clipboard.writeText(seller.phoneNumber);
    }
    // Could also open phone dialer
    window.location.href = `tel:${seller.phoneNumber}`;
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6 space-y-6" data-testid="seller-directory">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/" data-testid="link-back-home">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </Link>
      </div>

      <div className="text-center space-y-2">
        <div className="flex items-center justify-center gap-2 mb-4">
          <div className="bg-primary/10 p-3 rounded-lg">
            <Store className="h-8 w-8 text-primary" />
          </div>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Find Local Sellers</h1>
        <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
          Discover trusted sellers in Ghana's Empawa Registry. Find quality products from verified local businesses.
        </p>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col space-y-4">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search for products (e.g., rice, tomatoes, yam)..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="pl-10"
                  data-testid="input-search-products"
                />
              </div>
              <Button onClick={handleSearch} data-testid="button-search">
                Search
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setShowFilters(!showFilters)}
                data-testid="button-toggle-filters"
              >
                <Filter className="h-4 w-4 mr-2" />
                Filters
              </Button>
            </div>

            {showFilters && (
              <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t">
                <div className="flex-1">
                  <label className="text-sm font-medium mb-2 block">Location</label>
                  <Select value={locationFilter} onValueChange={setLocationFilter}>
                    <SelectTrigger data-testid="select-location-filter">
                      <SelectValue placeholder="Any location" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Any location</SelectItem>
                      <SelectItem value="accra">Accra</SelectItem>
                      <SelectItem value="kumasi">Kumasi</SelectItem>
                      <SelectItem value="tamale">Tamale</SelectItem>
                      <SelectItem value="cape coast">Cape Coast</SelectItem>
                      <SelectItem value="makola">Makola Market</SelectItem>
                      <SelectItem value="kejetia">Kejetia Market</SelectItem>
                      <SelectItem value="kaneshie">Kaneshie Market</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex-1">
                  <label className="text-sm font-medium mb-2 block">Registry Level</label>
                  <Select value={levelFilter} onValueChange={setLevelFilter}>
                    <SelectTrigger data-testid="select-level-filter">
                      <SelectValue placeholder="Any level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Any level</SelectItem>
                      <SelectItem value="basic">Level 1 - Basic</SelectItem>
                      <SelectItem value="verified">Level 2 - Verified</SelectItem>
                      <SelectItem value="premium">Level 3 - Premium</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-end">
                  <Button variant="outline" onClick={clearFilters} data-testid="button-clear-filters">
                    Clear
                  </Button>
                </div>
              </div>
            )}
          </div>
        </CardHeader>
      </Card>

      {/* Loading State */}
      {isLoading && (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="animate-pulse space-y-3">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Error State */}
      {error && (
        <Card className="border-red-200 bg-red-50 dark:bg-red-900/20">
          <CardContent className="p-6 text-center">
            <p className="text-red-600 dark:text-red-400">
              Failed to load seller directory. Please try again later.
            </p>
            <Button variant="outline" onClick={() => window.location.reload()} className="mt-4">
              Retry
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Results */}
      {directoryData && (
        <>
          {/* Results Summary */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600 dark:text-gray-300" data-testid="text-results-count">
              Found {directoryData.total} seller{directoryData.total !== 1 ? 's' : ''}
              {searchTerm && ` for "${searchTerm}"`}
              {locationFilter && ` in ${locationFilter}`}
            </p>
            {directoryData.total > 0 && (
              <p className="text-sm text-gray-500">
                Page {directoryData.pagination.page} • Showing {directoryData.registries.length} results
              </p>
            )}
          </div>

          {/* Seller Cards */}
          <div className="space-y-4">
            {directoryData.registries.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No sellers found</h3>
                  <p className="text-gray-600 dark:text-gray-300 mb-4">
                    Try adjusting your search terms or filters to find more sellers.
                  </p>
                  <Button variant="outline" onClick={clearFilters}>
                    Clear filters
                  </Button>
                </CardContent>
              </Card>
            ) : (
              directoryData.registries.map((seller) => (
                <Card key={seller.id} className="hover:shadow-md transition-shadow" data-testid={`card-seller-${seller.id}`}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <CardTitle className="text-lg" data-testid={`text-business-name-${seller.id}`}>
                            {seller.businessName}
                          </CardTitle>
                          <Badge 
                            className={REGISTRY_LEVEL_CONFIG[seller.registryLevel].color}
                            data-testid={`badge-level-${seller.id}`}
                          >
                            {REGISTRY_LEVEL_CONFIG[seller.registryLevel].icon} {REGISTRY_LEVEL_CONFIG[seller.registryLevel].label}
                          </Badge>
                        </div>
                        
                        <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-300">
                          <div className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            <span data-testid={`text-location-${seller.id}`}>{seller.marketLocation}</span>
                            {seller.generalLocation && (
                              <span className="text-gray-400">• {seller.generalLocation}</span>
                            )}
                          </div>
                          {seller.sellerCode && (
                            <div className="flex items-center gap-1">
                              <Star className="h-4 w-4 text-yellow-500" />
                              <span className="font-mono text-xs" data-testid={`text-seller-code-${seller.id}`}>
                                {seller.sellerCode}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="pt-0">
                    {/* Products */}
                    <div className="mb-4">
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Products</p>
                      <div className="flex flex-wrap gap-1">
                        {seller.primaryProducts.map((product, index) => (
                          <Badge key={index} variant="secondary" className="text-xs" data-testid={`badge-product-${seller.id}-${index}`}>
                            {product}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Description */}
                    {seller.description && (
                      <div className="mb-4">
                        <p className="text-sm text-gray-600 dark:text-gray-300" data-testid={`text-description-${seller.id}`}>
                          {seller.description}
                        </p>
                      </div>
                    )}

                    <Separator className="my-4" />
                    
                    {/* Actions */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                        <Phone className="h-4 w-4" />
                        <span className="font-medium" data-testid={`text-phone-${seller.id}`}>{seller.phoneNumber}</span>
                      </div>
                      
                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          onClick={() => handleSellerContact(seller)}
                          data-testid={`button-contact-${seller.id}`}
                        >
                          <Phone className="h-4 w-4 mr-1" />
                          Contact
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {/* Pagination */}
          {directoryData.total > 0 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <Button 
                variant="outline" 
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage(currentPage - 1)}
                data-testid="button-prev-page"
              >
                Previous
              </Button>
              <span className="mx-4 text-sm text-gray-600 dark:text-gray-300">
                Page {currentPage}
              </span>
              <Button 
                variant="outline" 
                disabled={!directoryData.pagination.hasMore}
                onClick={() => setCurrentPage(currentPage + 1)}
                data-testid="button-next-page"
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}