import { useState, useEffect, useRef } from 'react';
import { useParams } from 'wouter';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import PremiumInnerLayout from '@/components/PremiumInnerLayout';
import { 
  Search, 
  User, 
  Phone, 
  Clock, 
  ChefHat, 
  Package, 
  CreditCard,
  MapPin,
  PhoneCall,
  CheckCircle,
  AlertCircle,
  Loader
} from 'lucide-react';
import { Link } from 'wouter';

interface OrderItem {
  id: number;
  name: string;
  quantity: number;
  price: number;
}

interface GhanaOrderDetails {
  id: string;
  orderId: string;
  trackingToken: string;
  currentStatus: 'received' | 'payment_pending' | 'payment_confirmed' | 'queued' | 'preparing' | 'ready_for_pickup' | 'picked_up' | 'cancelled';
  paymentStatus: 'pending' | 'processing' | 'confirmed' | 'failed' | 'refunded';
  queuePosition: number;
  estimatedMinutes: number;
  customerName: string;
  customerPhone: string;
  notificationPreference: 'sms_only' | 'whatsapp_only' | 'both' | 'none';
  sellerName: string;
  sellerPhone: string;
  pickupLocation: string;
  orderItems: {
    name: string;
    quantity: number;
    price: number;
  }[];
  total: number;
  lastStatusUpdate: string;
  createdAt: string;
  queue?: {
    position: number;
    estimatedPrepTime: number;
    status: 'waiting' | 'active' | 'ready' | 'expired';
    estimatedReadyTime?: string;
    kitchenNotes?: string;
  };
}

const GHANA_ORDER_STATUS_CONFIG = {
  received: {
    color: 'bg-[#6B7280]',
    textColor: 'text-[#6B7280]',
    icon: AlertCircle,
    message: 'Order received - confirming payment',
    bgColor: 'bg-[#F3F4F6]'
  },
  payment_pending: {
    color: 'bg-[#F59E0B]',
    textColor: 'text-[#F59E0B]',
    icon: CreditCard,
    message: 'Waiting for Mobile Money payment',
    bgColor: 'bg-[#FEF3C7]'
  },
  payment_confirmed: {
    color: 'bg-[#059669]',
    textColor: 'text-[#059669]',
    icon: CheckCircle,
    message: 'Payment confirmed - joining queue',
    bgColor: 'bg-[#D1FAE5]'
  },
  queued: {
    color: 'bg-[#F59E0B]',
    textColor: 'text-[#F59E0B]',
    icon: Clock,
    message: 'In kitchen queue - waiting to start',
    bgColor: 'bg-[#FEF3C7]'
  },
  preparing: {
    color: 'bg-[#F59E0B]',
    textColor: 'text-[#F59E0B]',
    icon: ChefHat,
    message: 'Preparing and packaging your order...',
    bgColor: 'bg-[#FEF3C7]'
  },
  ready_for_pickup: {
    color: 'bg-[#059669]',
    textColor: 'text-[#059669]',
    icon: CheckCircle,
    message: 'Your order is ready for pickup!',
    bgColor: 'bg-[#D1FAE5]'
  },
  picked_up: {
    color: 'bg-[#059669]',
    textColor: 'text-[#059669]',
    icon: CheckCircle,
    message: 'Order completed - Thank you!',
    bgColor: 'bg-[#D1FAE5]'
  },
  cancelled: {
    color: 'bg-[#DC2626]',
    textColor: 'text-[#DC2626]',
    icon: AlertCircle,
    message: 'Order cancelled',
    bgColor: 'bg-[#FEE2E2]'
  }
};

export default function OrderTracking() {
  const { orderId } = useParams<{ orderId: string }>();
  const queryClient = useQueryClient();
  const wsRef = useRef<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  
  // Use Ghana Order Tracking API
  const { data: orderDetails, isLoading, error } = useQuery<GhanaOrderDetails>({
    queryKey: ['/api/ghana/track', orderId],
    queryFn: async () => {
      const response = await fetch(`/api/ghana/track/${orderId}`);
      if (!response.ok) {
        throw new Error('Order not found');
      }
      return response.json();
    },
    enabled: !!orderId,
    refetchInterval: 30000 // Refresh every 30 seconds as fallback
  });

  // WebSocket real-time updates
  useEffect(() => {
    if (!orderId) return;

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('📡 WebSocket connected for order tracking');
        setIsConnected(true);
        
        // Subscribe to order updates
        ws.send(JSON.stringify({
          type: 'subscribe',
          trackingToken: orderId
        }));
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log('📡 Received WebSocket update:', data);
          
          if (data.type === 'status_update' && data.trackingToken === orderId) {
            // Update the cached query data immediately
            queryClient.setQueryData(['/api/ghana/track', orderId], data.tracking);
            console.log('📡 Updated order data from WebSocket');
          }
        } catch (error) {
          console.error('📡 WebSocket message error:', error);
        }
      };

      ws.onerror = (error) => {
        console.error('📡 WebSocket error:', error);
        setIsConnected(false);
      };

      ws.onclose = () => {
        console.log('📡 WebSocket disconnected');
        setIsConnected(false);
      };
      
    } catch (error) {
      console.error('📡 WebSocket connection failed:', error);
      setIsConnected(false);
    }

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [orderId]);
  
  if (isLoading) {
    return (
      <PremiumInnerLayout
        title="Loading Order"
        subtitle="Fetching your order details..."
        backUrl="/"
        backLabel="Back to Home"
        seo={{
          description: "Track your order status with real-time updates and estimated delivery times",
          keywords: "Ghana order tracking, real-time status, Mobile Money, delivery tracking",
          ogTitle: "Order Tracking - Empawa",
          ogDescription: "Track your order with live updates and estimated delivery times"
        }}
      >
        <div className="flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-4">
            <Loader className="w-12 h-12 animate-spin text-green-600" />
            <span className="text-muted-foreground text-lg">Loading your order...</span>
          </div>
        </div>
      </PremiumInnerLayout>
    );
  }
  
  if (error || !orderDetails) {
    return (
      <PremiumInnerLayout
        title="Order Not Found"
        subtitle={`Could not find order: ${orderId}`}
        backUrl="/"
        backLabel="Back to Home"
        seo={{
          description: "Order not found. Please check your order ID and try again or contact support.",
          keywords: "Ghana order tracking, order not found, customer support",
          ogTitle: "Order Not Found - Empawa",
          ogDescription: "The requested order could not be found"
        }}
      >
        <div className="max-w-md mx-auto">
          <Card className="text-center border-0 shadow-lg">
            <CardContent className="p-8">
              <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertCircle className="w-8 h-8 text-red-600" />
              </div>
              <h2 className="text-2xl font-bold mb-4 text-foreground">Order Not Found</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                We couldn't find an order with token: <br/>
                <code className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-sm font-mono">
                  {orderId}
                </code>
              </p>
              <div className="space-y-3">
                <Link to="/shop" className="inline-block w-full">
                  <Button className="w-full bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white font-bold py-3 rounded-xl">
                    Browse Products
                  </Button>
                </Link>
                <Link to="/messages" className="inline-block w-full">
                  <Button variant="outline" className="w-full py-3 rounded-xl">
                    Contact Support
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </PremiumInnerLayout>
    );
  }

  const statusConfig = GHANA_ORDER_STATUS_CONFIG[orderDetails.currentStatus] || GHANA_ORDER_STATUS_CONFIG.received;
  const StatusIcon = statusConfig.icon;

  const formatPhoneForCall = (phone: string) => {
    return phone.replace(/\+233/, '0').replace(/\s/g, '');
  };

  const getPaymentStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <Badge className="bg-[#059669] text-white">✅ Paid</Badge>;
      case 'failed':
        return <Badge variant="destructive">❌ Failed</Badge>;
      case 'processing':
        return <Badge className="bg-[#F59E0B] text-white">🔄 Processing</Badge>;
      case 'refunded':
        return <Badge className="bg-[#6B7280] text-white">↩️ Refunded</Badge>;
      default:
        return <Badge variant="outline" className="border-[#F59E0B] text-[#F59E0B]">⏳ Pending</Badge>;
    }
  };

  return (
    <PremiumInnerLayout
      title={`Order #${orderDetails.id}`}
      subtitle={`${statusConfig.message} • ${orderDetails.estimatedMinutes} mins remaining`}
      backUrl="/"
      backLabel="Back to Home"
      seo={{
        description: `Track order #${orderDetails.id} status: ${orderDetails.currentStatus}. Real-time updates with estimated ${orderDetails.estimatedMinutes} minutes remaining.`,
        keywords: `Ghana order tracking, order ${orderDetails.id}, ${orderDetails.currentStatus}, Mobile Money payment, real-time updates`,
        ogTitle: `Order #${orderDetails.id} - ${orderDetails.currentStatus.replace('_', ' ')} | Empawa`,
        ogDescription: `${statusConfig.message} • ${orderDetails.estimatedMinutes} minutes remaining`
      }}
      headerActions={
        <div className="flex items-center space-x-2">
          {getPaymentStatusBadge(orderDetails.paymentStatus)}
          <Badge 
            variant={isConnected ? "default" : "secondary"}
            className={`text-xs px-2 py-1 ${
              isConnected 
                ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-100' 
                : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
            }`}
          >
            {isConnected ? '🟢 Live' : '🔴 Offline'}
          </Badge>
        </div>
      }
    >
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Customer Info Card */}
        <Card className="mb-6 shadow-lg border-0 bg-white">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-[#2B7A0B] rounded-full flex items-center justify-center">
                <User className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#111827]" data-testid="text-customer-name">
                  {orderDetails.customerName}
                </h2>
                <div className="flex items-center gap-2 text-[#6B7280]">
                  <Phone className="w-4 h-4" />
                  <span data-testid="text-customer-phone">{orderDetails.customerPhone}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Order Status Card */}
        <Card className="mb-6 shadow-lg border-0 bg-white">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-[#111827]">
              <MapPin className="w-5 h-5 text-[#2B7A0B]" />
              ORDER STATUS
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`p-6 rounded-lg ${statusConfig.bgColor} mb-4`}>
              <div className="text-center">
                <div className="flex items-center justify-center gap-3 mb-4">
                  <div className={`p-3 rounded-full ${statusConfig.color}`}>
                    <StatusIcon className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-left">
                    <div className={`text-lg font-bold uppercase ${statusConfig.textColor}`} data-testid="text-order-status">
                      {orderDetails.currentStatus.replace('_', ' ')}
                    </div>
                    <div className="text-sm text-[#374151]" data-testid="text-status-message">
                      {statusConfig.message}
                    </div>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-center gap-3">
                    <Clock className="w-5 h-5 text-[#F59E0B]" />
                    <span className="font-semibold text-[#111827]" data-testid="text-estimated-time">
                      Ready in ~{orderDetails.estimatedMinutes} minutes
                    </span>
                  </div>
                  
                  {orderDetails.queuePosition > 0 && (
                    <div className="flex items-center justify-center gap-3">
                      <Package className="w-5 h-5 text-[#059669]" />
                      <span className="font-semibold text-[#111827]" data-testid="text-queue-position">
                        Position #{orderDetails.queuePosition} in queue
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Order Details Card */}
        <Card className="mb-6 shadow-lg border-0 bg-white">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-[#111827]">
              <Package className="w-5 h-5 text-[#2B7A0B]" />
              YOUR ORDER
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 mb-4">
              {orderDetails.orderItems.map((item: { name: string; quantity: number; price: number }, index: number) => (
                <div key={index} className="flex justify-between items-center" data-testid={`order-item-${index}`}>
                  <span className="text-[#111827]">
                    {item.quantity}x {item.name}
                  </span>
                  <span className="font-semibold text-[#2B7A0B]">
                    GH₵{(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
            
            <div className="border-t pt-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-lg font-bold text-[#111827]">Total:</span>
                <span className="text-xl font-bold text-[#2B7A0B]" data-testid="text-order-total">
                  GH₵{orderDetails.total.toFixed(2)}
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-[#6B7280]">Payment:</span>
                <div data-testid="payment-status">
                  {getPaymentStatusBadge(orderDetails.paymentStatus)}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Payment Instructions (if pending) */}
        {orderDetails.paymentStatus === 'pending' && (
          <Card className="mb-6 shadow-lg border-2 border-[#F59E0B] bg-[#FFFBEB]">
            <CardContent className="p-6 text-center">
              <div className="flex items-center justify-center gap-2 mb-4">
                <CreditCard className="w-6 h-6 text-[#F59E0B]" />
                <h3 className="text-lg font-bold text-[#92400E]">Payment Required</h3>
              </div>
              <div className="bg-white p-4 rounded-lg border-2 border-[#F59E0B]">
                <div className="text-sm text-[#92400E] mb-2">Send Mobile Money Payment</div>
                <div className="text-lg font-bold text-[#92400E]" data-testid="text-payment-phone">
                  {orderDetails.sellerPhone}
                </div>
                <div className="text-xs text-[#6B7280] mt-1">
                  MTN Mobile Money
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Contact & Pickup Info */}
        <div className="space-y-4">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <PhoneCall className="w-5 h-5 text-[#2B7A0B]" />
              <span className="text-lg font-semibold text-[#111827]">Questions?</span>
            </div>
            <Button 
              variant="outline"
              className="border-2 border-[#2B7A0B] text-[#2B7A0B] hover:bg-[#F0FDF4] font-semibold"
              onClick={() => window.open(`tel:${formatPhoneForCall(orderDetails.sellerPhone)}`)}
              data-testid="button-call-seller"
            >
              Call {formatPhoneForCall(orderDetails.sellerPhone)}
            </Button>
          </div>
          
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <MapPin className="w-5 h-5 text-[#2B7A0B]" />
              <span className="text-lg font-semibold text-[#111827]">Pickup Location</span>
            </div>
            <p className="text-[#6B7280]" data-testid="text-pickup-location">
              {orderDetails.pickupLocation}
            </p>
            <p className="text-sm font-semibold text-[#2B7A0B]" data-testid="text-seller-name">
              {orderDetails.sellerName}
            </p>
          </div>
        </div>
      </div>
    </PremiumInnerLayout>
  );
}