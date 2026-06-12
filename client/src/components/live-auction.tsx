import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Gavel, Clock, Users, DollarSign, Send } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";

interface Auction {
  id: number;
  title: string;
  description: string;
  imageUrl: string;
  currentBid: number;
  highestBidder: string;
  endTime: string;
  totalBids: number;
  watchers: number;
}

interface Bid {
  id: number;
  bidder: string;
  amount: number;
  timestamp: string;
  avatar?: string;
}

interface LiveAuctionProps {
  auction: Auction;
  onClose: () => void;
}

export function LiveAuction({ auction, onClose }: LiveAuctionProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [connected, setConnected] = useState(false);
  const [bids, setBids] = useState<Bid[]>([]);
  const [bidAmount, setBidAmount] = useState("");
  const [timeLeft, setTimeLeft] = useState("");
  const [watchers, setWatchers] = useState(auction.watchers);
  const [currentBid, setCurrentBid] = useState(auction.currentBid);
  const ws = useRef<WebSocket | null>(null);
  const bidsEndRef = useRef<HTMLDivElement>(null);

  // WebSocket connection for real-time bidding
  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    ws.current = new WebSocket(wsUrl);
    
    ws.current.onopen = () => {
      setConnected(true);
      // Join auction room
      ws.current?.send(JSON.stringify({
        type: 'join_auction',
        auctionId: auction.id,
        userId: user?.id
      }));
    };

    ws.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      
      switch (data.type) {
        case 'new_bid':
          const newBid: Bid = {
            id: data.id,
            bidder: data.bidder,
            amount: data.amount,
            timestamp: data.timestamp,
            avatar: data.avatar
          };
          setBids(prev => [...prev, newBid]);
          setCurrentBid(data.amount);
          toast({
            title: "New Bid!",
            description: `${data.bidder} bid GHS ${data.amount}`,
          });
          break;
        case 'auction_ended':
          toast({
            title: "Auction Ended!",
            description: `Winning bid: GHS ${data.winningBid} by ${data.winner}`,
          });
          break;
        case 'watchers_update':
          setWatchers(data.count);
          break;
      }
    };

    ws.current.onerror = (error) => {
      console.error('WebSocket error:', error);
      setConnected(false);
    };

    ws.current.onclose = () => {
      setConnected(false);
    };

    return () => {
      ws.current?.close();
    };
  }, [auction.id, user?.id, toast]);

  // Auto-scroll to latest bid
  useEffect(() => {
    bidsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [bids]);

  // Countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date().getTime();
      const endTime = new Date(auction.endTime).getTime();
      const distance = endTime - now;

      if (distance > 0) {
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);
        setTimeLeft(`${hours}h ${minutes}m ${seconds}s`);
      } else {
        setTimeLeft("ENDED");
        clearInterval(timer);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [auction.endTime]);

  const placeBid = () => {
    if (!ws.current || !bidAmount || !connected) return;
    
    const amount = parseFloat(bidAmount);
    if (amount <= currentBid) {
      toast({
        title: "Invalid Bid",
        description: `Bid must be higher than GHS ${currentBid}`,
        variant: "destructive",
      });
      return;
    }

    // Send bid via WebSocket
    ws.current.send(JSON.stringify({
      type: 'place_bid',
      auctionId: auction.id,
      amount: amount,
      bidder: user?.name || 'Anonymous',
      userId: user?.id
    }));

    setBidAmount("");
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('en-US', { 
      hour12: false, 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <div className="space-y-1">
            <CardTitle className="flex items-center space-x-2">
              <Gavel className="w-5 h-5 text-ghana-green" />
              <span>Live Auction</span>
              {connected && <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />}
            </CardTitle>
            <CardDescription>{auction.title}</CardDescription>
          </div>
          <Button variant="ghost" onClick={onClose} data-testid="button-close-auction">
            ✕
          </Button>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Auction Image and Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <img 
                src={auction.imageUrl} 
                alt={auction.title}
                className="w-full h-48 object-cover rounded-lg"
              />
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                {auction.description}
              </p>
            </div>
            
            <div className="space-y-4">
              {/* Current Bid */}
              <div className="text-center p-4 bg-ghana-green/10 rounded-lg">
                <div className="text-3xl font-bold text-ghana-green">
                  GHS {currentBid.toFixed(2)}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Current Highest Bid</p>
              </div>

              {/* Auction Stats */}
              <div className="grid grid-cols-3 gap-2 text-center">
                <div>
                  <div className="flex items-center justify-center space-x-1 text-red-600">
                    <Clock className="w-4 h-4" />
                    <span className="font-medium">{timeLeft}</span>
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Time Left</p>
                </div>
                <div>
                  <div className="flex items-center justify-center space-x-1">
                    <Users className="w-4 h-4" />
                    <span className="font-medium">{watchers}</span>
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Watching</p>
                </div>
                <div>
                  <div className="flex items-center justify-center space-x-1">
                    <Gavel className="w-4 h-4" />
                    <span className="font-medium">{bids.length}</span>
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Total Bids</p>
                </div>
              </div>

              {/* Bidding Form */}
              {timeLeft !== "ENDED" && user && (
                <div className="space-y-2">
                  <div className="flex space-x-2">
                    <div className="flex-1 relative">
                      <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        type="number"
                        placeholder={`Min: ${currentBid + 1}`}
                        value={bidAmount}
                        onChange={(e) => setBidAmount(e.target.value)}
                        className="pl-10"
                        step="0.01"
                        min={currentBid + 1}
                        data-testid="input-bid-amount"
                      />
                    </div>
                    <Button 
                      onClick={placeBid}
                      disabled={!connected || !bidAmount || timeLeft === "ENDED"}
                      className="bg-ghana-green hover:bg-ghana-green/90"
                      data-testid="button-place-bid"
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Quick bids: 
                    {[5, 10, 25, 50].map(increment => (
                      <Button 
                        key={increment}
                        variant="ghost" 
                        size="sm"
                        className="ml-2 h-6 px-2 text-xs"
                        onClick={() => setBidAmount((currentBid + increment).toString())}
                        data-testid={`button-quick-bid-${increment}`}
                      >
                        +{increment}
                      </Button>
                    ))}
                  </p>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Bid History */}
          <div className="space-y-2">
            <h3 className="font-semibold flex items-center space-x-2">
              <Gavel className="w-4 h-4" />
              <span>Live Bidding</span>
              <Badge variant="secondary" className="ml-2">
                {bids.length} bids
              </Badge>
            </h3>
            
            <ScrollArea className="h-32 border rounded-lg p-2">
              <div className="space-y-2" data-testid="bid-history">
                {bids.length === 0 ? (
                  <p className="text-center text-gray-500 py-4">No bids yet. Be the first to bid!</p>
                ) : (
                  bids.map((bid, index) => (
                    <div key={bid.id} className={`flex items-center space-x-2 p-2 rounded ${
                      index === bids.length - 1 ? 'bg-ghana-green/10' : ''
                    }`}>
                      <Avatar className="w-6 h-6">
                        <AvatarImage src={bid.avatar} />
                        <AvatarFallback className="text-xs">
                          {bid.bidder.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium truncate">{bid.bidder}</span>
                          <span className="font-bold text-ghana-green">GHS {bid.amount}</span>
                        </div>
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                          {formatTime(bid.timestamp)}
                        </p>
                      </div>
                      {index === bids.length - 1 && (
                        <Badge variant="secondary" className="text-xs">Leading</Badge>
                      )}
                    </div>
                  ))
                )}
                <div ref={bidsEndRef} />
              </div>
            </ScrollArea>
          </div>

          {/* Connection Status */}
          {!connected && (
            <div className="text-center text-red-600 bg-red-50 dark:bg-red-900/20 p-2 rounded">
              ⚠️ Connection lost. Trying to reconnect...
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}