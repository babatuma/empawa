import { useState, useEffect } from 'react';
import { useParams } from 'wouter';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  Clock, 
  MapPin, 
  Phone, 
  MessageSquare,
  Star,
  ChefHat,
  ArrowRight,
  Flame
} from 'lucide-react';
import { Link } from 'wouter';
import { apiRequest } from '@/lib/queryClient';

interface QueueStatus {
  peopleAhead: number;
  waitTime: string;
  status: string;
  position?: number;
}

interface SellerInfo {
  id: number;
  name: string;
  rating: number;
  reviewCount: number;
  phone: string;
  location: string;
  hours: string;
  isOpen: boolean;
}

export default function QRLanding() {
  const { sellerId: rawSellerId } = useParams<{ sellerId: string }>();
  const [qrCode, setQrCode] = useState<string>('');
  
  // Validate and fallback sellerId to prevent undefined errors
  const sellerId = rawSellerId && rawSellerId !== 'undefined' ? rawSellerId : '1';
  
  // Early return if sellerId is invalid to prevent render crashes
  if (!sellerId || sellerId === 'undefined') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-semibold mb-2">Invalid QR Code</h2>
            <p className="text-muted-foreground mb-4">This QR code link is not valid.</p>
            <Link href="/">
              <Button>Go Home</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }
  
  // Extract QR code from URL
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const qrParam = urlParams.get('qr') || `QR${sellerId}`;
    setQrCode(qrParam);
  }, [sellerId]);

  // Track QR code scan
  const trackScanMutation = useMutation({
    mutationFn: async (qrCode: string) => {
      return apiRequest(`/api/qr/${qrCode}/scan`, 'POST', {
        location: window.location.href,
        userAgent: navigator.userAgent,
        timestamp: new Date().toISOString(),
        referrer: document.referrer || null
      });
    },
    onSuccess: (response) => {
      console.log('📊 QR scan tracked:', response);
    },
    onError: (error) => {
      console.warn('Failed to track QR scan:', error);
      // Don't block user experience if tracking fails
    }
  });

  // Track scan when component mounts
  useEffect(() => {
    if (qrCode && sellerId) {
      // Small delay to ensure page load is complete
      const timer = setTimeout(() => {
        trackScanMutation.mutate(qrCode);
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [qrCode, sellerId]);

  // Fetch seller data from API
  const { data: sellerData } = useQuery({
    queryKey: ['/api/sellers', sellerId],
    queryFn: () => fetch(`/api/sellers/${sellerId}`).then(r => r.json()),
    enabled: !!sellerId
  });

  // Fetch live queue status
  const { data: liveQueueStatus } = useQuery({
    queryKey: ['/api/queue/status', sellerId],
    queryFn: () => fetch(`/api/queue/status/${sellerId}`).then(r => r.json()),
    enabled: !!sellerId,
    refetchInterval: 10000 // Poll every 10 seconds - sync with order page
  });

  // Normalize queue data for consistent display with order page
  const queueStatus: QueueStatus = liveQueueStatus ? {
    peopleAhead: liveQueueStatus.position ?? liveQueueStatus.currentQueueLength ?? 0,
    waitTime: liveQueueStatus.estimatedWaitTime != null ? 
      `${liveQueueStatus.estimatedWaitTime} minutes` : 
      "5-10 minutes",
    status: (liveQueueStatus.position ?? liveQueueStatus.currentQueueLength ?? 0) > 0 ? 
      "Kitchen busy - popular!" : "Kitchen ready!",
    position: liveQueueStatus.position ?? liveQueueStatus.currentQueueLength ?? 0
  } : {
    peopleAhead: 0,
    waitTime: "5-10 minutes", 
    status: "Kitchen ready!",
    position: 0
  };

  const sellerInfo: SellerInfo = sellerData || {
    id: parseInt(sellerId || '1'),
    name: "Loading...",
    rating: 0,
    reviewCount: 0,
    phone: "...",
    location: "...",
    hours: "7AM - 8PM",
    isOpen: true
  };

  const formatPhoneForCall = (phone: string | undefined) => {
    if (!phone || phone === '...' || phone === 'Loading...') return '0000000000';
    return phone.replace(/\+233/, '0').replace(/\s/g, '');
  };

  const formatPhoneForWhatsApp = (phone: string | undefined) => {
    if (!phone || phone === '...' || phone === 'Loading...') return '233000000000';
    return phone.replace(/\+/, '').replace(/\s/g, '');
  };

  const generateStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    
    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={i} className="w-4 h-4 fill-[#FFD700] text-[#FFD700]" />);
    }
    if (hasHalfStar) {
      stars.push(<Star key="half" className="w-4 h-4 fill-[#FFD700] text-[#FFD700] opacity-50" />);
    }
    return stars;
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] pb-6">
      {/* Header */}
      <div className="bg-[#2B7A0B] text-white px-6 pt-12 pb-8 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <ChefHat className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold mb-2" data-testid="text-seller-name">
          {sellerInfo.name}
        </h1>
        <div className="flex items-center justify-center gap-2 mb-1">
          {generateStars(sellerInfo.rating)}
          <span className="text-[#FFD700] font-semibold">({sellerInfo.rating})</span>
        </div>
        <p className="text-green-100 text-sm" data-testid="text-review-count">
          {sellerInfo.reviewCount} reviews
        </p>
      </div>

      <div className="px-6 -mt-4">
        {/* Queue Status Card */}
        <Card className="mb-6 shadow-lg border-0 bg-white">
          <CardContent className="p-6">
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-4">
                <Users className="w-6 h-6 text-[#2B7A0B]" />
                <h2 className="text-lg font-bold text-[#111827]">Current Queue Status</h2>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center justify-center gap-3">
                  <Users className="w-5 h-5 text-[#059669]" />
                  <span className="text-lg font-semibold text-[#111827]" data-testid="text-people-ahead">
                    {queueStatus.peopleAhead} people ahead of you
                  </span>
                </div>
                
                <div className="flex items-center justify-center gap-3">
                  <Clock className="w-5 h-5 text-[#F59E0B]" />
                  <span className="text-lg font-semibold text-[#111827]" data-testid="text-wait-time">
                    {queueStatus.waitTime} wait time
                  </span>
                </div>
                
                <div className="flex items-center justify-center gap-3">
                  <Flame className="w-5 h-5 text-[#DC2626]" />
                  <span className="text-base font-medium text-[#DC2626]" data-testid="text-queue-status">
                    {queueStatus.status}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Order & Join Queue Button - Connect to Unified Order Flow */}
        <Link href={`/order/${sellerId}?qr=QR${sellerId}&seller=${sellerId}&sellerId=${sellerId}`}>
          <Button className="w-full bg-[#2B7A0B] hover:bg-[#059669] text-white h-16 mb-6 shadow-lg text-lg font-bold" data-testid="button-order-join">
            <div className="flex items-center gap-3">
              <ChefHat className="w-6 h-6" />
              <span>ORDER & JOIN QUEUE</span>
              <ArrowRight className="w-6 h-6" />
            </div>
          </Button>
        </Link>

        {/* Skip the Wait Section */}
        <div className="text-center mb-6">
          <h3 className="text-lg font-bold text-[#111827] mb-4 flex items-center justify-center gap-2">
            🏃‍♀️ <span>OR SKIP THE WAIT</span>
          </h3>
          
          <div className="grid grid-cols-2 gap-4">
            {/* Call Now Button */}
            <Button 
              variant="outline"
              className="h-16 border-2 border-[#2B7A0B] text-[#2B7A0B] hover:bg-[#F0FDF4] font-semibold"
              onClick={() => window.open(`tel:${formatPhoneForCall(sellerInfo.phone)}`)}
              data-testid="button-call-now"
            >
              <div className="text-center">
                <Phone className="w-5 h-5 mx-auto mb-1" />
                <div className="text-sm font-bold">CALL NOW</div>
                <div className="text-xs">{formatPhoneForCall(sellerInfo.phone)}</div>
              </div>
            </Button>

            {/* WhatsApp Order Button */}
            <Button 
              variant="outline"
              className="h-16 border-2 border-[#059669] text-[#059669] hover:bg-[#F0FDF4] font-semibold"
              onClick={() => window.open(`https://wa.me/${formatPhoneForWhatsApp(sellerInfo.phone)}?text=Hi! I'd like to place an order from your menu.`)}
              data-testid="button-whatsapp-order"
            >
              <div className="text-center">
                <MessageSquare className="w-5 h-5 mx-auto mb-1" />
                <div className="text-sm font-bold">WHATSAPP</div>
                <div className="text-xs">ORDER</div>
              </div>
            </Button>
          </div>
        </div>

        {/* Seller Info Footer */}
        <div className="text-center space-y-2 text-[#374151]">
          <div className="flex items-center justify-center gap-2">
            <Clock className="w-4 h-4" />
            <span className="text-sm font-medium" data-testid="text-kitchen-hours">
              Kitchen Hours: {sellerInfo.hours}
            </span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <MapPin className="w-4 h-4" />
            <span className="text-sm font-medium" data-testid="text-location">
              {sellerInfo.location}
            </span>
          </div>
          {sellerInfo.isOpen ? (
            <Badge className="bg-[#059669] text-white">
              🟢 Open Now
            </Badge>
          ) : (
            <Badge variant="destructive">
              🔴 Closed
            </Badge>
          )}
        </div>
      </div>
    </div>
  );
}