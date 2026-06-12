import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  Clock, 
  Users, 
  TrendingUp, 
  Gavel, 
  Eye, 
  Heart, 
  Share2, 
  Zap,
  Timer,
  Crown,
  Gift,
  Flame,
  ChevronUp
} from "lucide-react";
import { formatCurrency } from "@/lib/auth-utils";

interface AuctionItem {
  id: number;
  title: string;
  description: string;
  imageUrl: string;
  startingPrice: number;
  currentBid: number;
  bidCount: number;
  timeRemaining: number; // seconds
  isLive: boolean;
  seller: {
    id: number;
    name: string;
    handle: string;
    isVerified: boolean;
  };
  highestBidder?: {
    id: number;
    name: string;
  };
  viewers: number;
}

export default function Auctions() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [selectedAuction, setSelectedAuction] = useState<AuctionItem | null>(null);
  const [bidAmount, setBidAmount] = useState("");
  const [sortBy, setSortBy] = useState<'ending_soon' | 'popular' | 'new'>('ending_soon');

  const { data: auctions = [], isLoading } = useQuery({
    queryKey: ['/api/auctions', sortBy],
    refetchInterval: 5000, // Refresh every 5 seconds for live updates
  });

  const placeBidMutation = useMutation({
    mutationFn: async ({ auctionId, amount }: { auctionId: number; amount: number }) => {
      return apiRequest(`/api/auctions/${auctionId}/bid`, 'POST', { amount });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/auctions'] });
      toast({
        title: "Bid placed!",
        description: "Your bid has been successfully placed",
      });
      setBidAmount("");
    },
    onError: (error) => {
      toast({
        title: "Bid failed",
        description: error instanceof Error ? error.message : "Could not place bid",
        variant: "destructive",
      });
    },
  });

  const formatTimeRemaining = (seconds: number) => {
    if (seconds <= 0) return "Ended";
    
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else if (minutes > 0) {
      return `${minutes}m ${secs}s`;
    } else {
      return `${secs}s`;
    }
  };

  const getMinimumBid = (currentBid: number) => {
    const increment = currentBid < 100 ? 5 : currentBid < 500 ? 10 : 25;
    return currentBid + increment;
  };

  const handlePlaceBid = (auction: AuctionItem) => {
    if (!user) {
      toast({
        title: "Login required",
        description: "Please log in to place bids",
        variant: "destructive",
      });
      return;
    }

    const amount = parseFloat(bidAmount);
    const minimumBid = getMinimumBid(auction.currentBid);

    if (isNaN(amount) || amount < minimumBid) {
      toast({
        title: "Invalid bid",
        description: `Minimum bid is ${formatCurrency(minimumBid)}`,
        variant: "destructive",
      });
      return;
    }

    placeBidMutation.mutate({ auctionId: auction.id, amount });
  };

  // Mock auction data - in real app this would come from API
  const mockAuctions: AuctionItem[] = [
    {
      id: 1,
      title: "iPhone 15 Pro Max - Brand New",
      description: "Latest iPhone 15 Pro Max, 256GB, Titanium finish. Factory sealed with warranty.",
      imageUrl: "/api/placeholder/400/300",
      startingPrice: 6000,
      currentBid: 7250,
      bidCount: 23,
      timeRemaining: 1847, // ~30 minutes
      isLive: true,
      seller: {
        id: 1,
        name: "Kofi's Electronics",
        handle: "@kofi_tech",
        isVerified: true,
      },
      highestBidder: {
        id: 2,
        name: "Ama K."
      },
      viewers: 156
    },
    {
      id: 2,
      title: "Traditional Kente Cloth - Authentic",
      description: "Hand-woven Kente cloth from Bonwire. Perfect for special occasions and ceremonies.",
      imageUrl: "/api/placeholder/400/300",
      startingPrice: 200,
      currentBid: 450,
      bidCount: 12,
      timeRemaining: 3600, // 1 hour
      isLive: true,
      seller: {
        id: 3,
        name: "Akosua's Textiles",
        handle: "@akosua_textiles",
        isVerified: true,
      },
      viewers: 89
    },
    {
      id: 3,
      title: "Samsung 55\" QLED Smart TV",
      description: "Brand new Samsung QLED TV with 4K resolution and smart features.",
      imageUrl: "/api/placeholder/400/300",
      startingPrice: 2500,
      currentBid: 3100,
      bidCount: 8,
      timeRemaining: 7200, // 2 hours
      isLive: false,
      seller: {
        id: 4,
        name: "Electronics Hub",
        handle: "@electronics_hub",
        isVerified: false,
      },
      viewers: 67
    }
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-ghana-green"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-ghana-green/5 to-ghana-gold/5 dark:bg-gray-900">
      <div className="p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-ghana-green to-ghana-gold bg-clip-text text-transparent">
              Live Auctions
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Bid on exclusive items from verified sellers
            </p>
          </div>
          
          {/* Sort Options */}
          <div className="flex space-x-2">
            {[
              { key: 'ending_soon', label: 'Ending Soon', icon: Timer },
              { key: 'popular', label: 'Popular', icon: TrendingUp },
              { key: 'new', label: 'New', icon: Zap }
            ].map(({ key, label, icon: Icon }) => (
              <Button
                key={key}
                variant={sortBy === key ? "default" : "outline"}
                size="sm"
                onClick={() => setSortBy(key as any)}
                className={sortBy === key ? "bg-ghana-green hover:bg-ghana-green/90" : ""}
              >
                <Icon className="w-4 h-4 mr-1" />
                {label}
              </Button>
            ))}
          </div>
        </div>

        {/* Live Auctions Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {mockAuctions.map((auction) => (
            <Card 
              key={auction.id} 
              className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden"
            >
              {/* Auction Image */}
              <div className="relative aspect-[4/3]">
                <img 
                  src={auction.imageUrl} 
                  alt={auction.title}
                  className="w-full h-full object-cover"
                />
                
                {/* Live Badge */}
                {auction.isLive && (
                  <div className="absolute top-3 left-3">
                    <Badge className="bg-red-500 text-white animate-pulse">
                      <div className="w-2 h-2 bg-white rounded-full mr-1"></div>
                      LIVE
                    </Badge>
                  </div>
                )}

                {/* Viewers Count */}
                <div className="absolute top-3 right-3">
                  <Badge variant="secondary" className="bg-black/50 text-white border-0">
                    <Eye className="w-3 h-3 mr-1" />
                    {auction.viewers}
                  </Badge>
                </div>

                {/* Time Remaining Overlay */}
                <div className="absolute bottom-3 left-3 right-3">
                  <div className="bg-black/70 backdrop-blur-sm rounded-lg px-3 py-2">
                    <div className="flex items-center justify-between text-white text-sm">
                      <div className="flex items-center space-x-1">
                        <Clock className="w-4 h-4" />
                        <span className={auction.timeRemaining < 3600 ? "text-red-300 font-semibold" : ""}>
                          {formatTimeRemaining(auction.timeRemaining)}
                        </span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Users className="w-4 h-4" />
                        <span>{auction.bidCount} bids</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <CardContent className="p-4">
                {/* Seller Info */}
                <div className="flex items-center space-x-2 mb-3">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-ghana-green text-white text-xs">
                      {auction.seller.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-1">
                      <p className="text-sm font-medium truncate">{auction.seller.name}</p>
                      {auction.seller.isVerified && (
                        <Crown className="w-4 h-4 text-ghana-gold" />
                      )}
                    </div>
                    <p className="text-xs text-gray-500">{auction.seller.handle}</p>
                  </div>
                </div>

                {/* Item Title */}
                <h3 className="font-semibold text-lg mb-2 line-clamp-2">
                  {auction.title}
                </h3>

                {/* Pricing Info */}
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Current Bid</span>
                    <span className="text-lg font-bold text-ghana-green">
                      {formatCurrency(auction.currentBid)}
                    </span>
                  </div>
                  
                  {auction.highestBidder && (
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-600">Highest Bidder</span>
                      <span className="font-medium">{auction.highestBidder.name}</span>
                    </div>
                  )}
                </div>

                <Separator className="my-3" />

                {/* Bidding Section */}
                {auction.timeRemaining > 0 ? (
                  <div className="space-y-3">
                    <div className="flex space-x-2">
                      <Input
                        type="number"
                        placeholder={`Min: ${formatCurrency(getMinimumBid(auction.currentBid))}`}
                        value={selectedAuction?.id === auction.id ? bidAmount : ""}
                        onChange={(e) => {
                          setSelectedAuction(auction);
                          setBidAmount(e.target.value);
                        }}
                        className="flex-1"
                        data-testid={`bid-input-${auction.id}`}
                      />
                      <Button
                        onClick={() => handlePlaceBid(auction)}
                        disabled={placeBidMutation.isPending || !bidAmount}
                        className="bg-ghana-green hover:bg-ghana-green/90"
                        data-testid={`bid-button-${auction.id}`}
                      >
                        {placeBidMutation.isPending ? (
                          <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                        ) : (
                          <>
                            <Gavel className="w-4 h-4 mr-1" />
                            Bid
                          </>
                        )}
                      </Button>
                    </div>

                    {/* Quick Bid Buttons */}
                    <div className="flex space-x-2">
                      {[
                        getMinimumBid(auction.currentBid),
                        getMinimumBid(auction.currentBid) + 25,
                        getMinimumBid(auction.currentBid) + 50
                      ].map((amount) => (
                        <Button
                          key={amount}
                          variant="outline"
                          size="sm"
                          className="flex-1 text-xs"
                          onClick={() => {
                            setSelectedAuction(auction);
                            setBidAmount(amount.toString());
                          }}
                        >
                          <ChevronUp className="w-3 h-3 mr-1" />
                          {formatCurrency(amount)}
                        </Button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <Badge variant="destructive" className="text-sm">
                      Auction Ended
                    </Badge>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex justify-center space-x-4 mt-4 pt-3 border-t">
                  <Button variant="ghost" size="sm">
                    <Heart className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Share2 className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Eye className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Empty State */}
        {mockAuctions.length === 0 && (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-ghana-green/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Gavel className="w-12 h-12 text-ghana-green" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No Active Auctions</h3>
            <p className="text-gray-600 mb-4">Check back later for exciting auction opportunities!</p>
            {user?.role === 'seller' && (
              <Button className="bg-ghana-green hover:bg-ghana-green/90">
                <Flame className="w-4 h-4 mr-2" />
                Start Live Auction
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}