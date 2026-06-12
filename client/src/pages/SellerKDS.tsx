import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  ChefHat, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  Package,
  Phone,
  CreditCard,
  Loader,
  RefreshCw
} from 'lucide-react';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

interface KDSOrderItem {
  trackingToken: string;
  orderId: string;
  customerName: string;
  status: 'received' | 'payment_pending' | 'payment_confirmed' | 'queued' | 'preparing' | 'ready_for_pickup' | 'picked_up' | 'cancelled';
  queuePosition: number;
  estimatedMinutes: number;
  total: number;
  orderItems: {
    name: string;
    quantity: number;
    price: number;
  }[];
  queue: {
    orderId: string;
    position: number;
    estimatedPrepTime: number;
    status: 'waiting' | 'active' | 'ready' | 'expired';
    enteredQueueAt: string;
    startedPrepAt?: string;
    kitchenNotes?: string;
  };
}

interface KDSData {
  success: boolean;
  queue: KDSOrderItem[];
  metrics: {
    totalOrders: number;
    activeOrders: number;
    readyOrders: number;
    avgWaitTime: number;
  };
}

const STATUS_COLORS = {
  received: 'bg-gray-100 text-gray-800',
  payment_pending: 'bg-red-100 text-red-800',
  payment_confirmed: 'bg-green-100 text-green-800',
  queued: 'bg-yellow-100 text-yellow-800',
  preparing: 'bg-blue-100 text-blue-800',
  ready_for_pickup: 'bg-green-100 text-green-800',
  picked_up: 'bg-gray-100 text-gray-800',
  cancelled: 'bg-red-100 text-red-800'
};

const NEXT_STATUS_MAP = {
  received: 'queued',
  payment_pending: 'payment_confirmed',
  payment_confirmed: 'queued',
  queued: 'preparing',
  preparing: 'ready_for_pickup',
  ready_for_pickup: 'picked_up',
} as const;

const STATUS_ACTIONS = {
  received: 'Add to Queue',
  payment_pending: 'Confirm Payment',
  payment_confirmed: 'Start Cooking',
  queued: 'Start Cooking',
  preparing: 'Mark Ready',
  ready_for_pickup: 'Mark Picked Up',
} as const;

export default function SellerKDS() {
  const { toast } = useToast();
  const [sellerId] = useState('aunty-ama'); // In real app, get from auth context
  
  // Fetch seller queue data
  const { data: kdsData, isLoading, error, refetch } = useQuery<KDSData>({
    queryKey: ['/api/ghana/seller', sellerId, 'queue'],
    queryFn: async () => {
      const response = await fetch(`/api/ghana/seller/${sellerId}/queue`);
      if (!response.ok) {
        throw new Error('Failed to fetch orders');
      }
      return response.json();
    },
    refetchInterval: 10000, // Refresh every 10 seconds
  });

  // Update order status mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({ trackingToken, newStatus }: { trackingToken: string; newStatus: string }) => {
      return apiRequest(`/api/ghana/track/${trackingToken}/status`, 'PATCH', { status: newStatus });
    },
    onSuccess: () => {
      // Invalidate and refetch queue data
      queryClient.invalidateQueries({ queryKey: ['/api/ghana/seller', sellerId, 'queue'] });
      toast({
        title: "Status Updated",
        description: "Order status has been updated successfully!",
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Update Failed",
        description: error.message || "Failed to update order status",
      });
    },
  });

  const handleStatusUpdate = (trackingToken: string, currentStatus: string) => {
    const nextStatus = NEXT_STATUS_MAP[currentStatus as keyof typeof NEXT_STATUS_MAP];
    if (nextStatus) {
      updateStatusMutation.mutate({ trackingToken, newStatus: nextStatus });
    }
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-GB', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader className="w-8 h-8 animate-spin text-[#2B7A0B]" />
          <span className="text-[#6B7280]">Loading kitchen display...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center px-6">
        <Card className="w-full max-w-md text-center">
          <CardContent className="p-6">
            <AlertCircle className="w-12 h-12 text-[#DC2626] mx-auto mb-4" />
            <h2 className="text-xl font-bold text-[#111827] mb-2">Connection Error</h2>
            <p className="text-[#6B7280] mb-4">Unable to load orders. Please check your connection.</p>
            <Button onClick={() => refetch()} className="bg-[#2B7A0B] hover:bg-[#1F5F08] text-white">
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const orders = kdsData?.queue || [];
  const metrics = kdsData?.metrics || { totalOrders: 0, activeOrders: 0, readyOrders: 0, avgWaitTime: 0 };

  return (
    <div className="min-h-screen bg-[#F9FAFB] pb-6">
      {/* Header */}
      <div className="bg-[#2B7A0B] text-white px-6 pt-12 pb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold mb-2" data-testid="text-kds-title">
              Kitchen Display
            </h1>
            <p className="text-[#A7F3D0]">Aunty Ama's Kitchen</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => refetch()}
            className="text-white hover:bg-[#1F5F08]"
            data-testid="button-refresh"
          >
            <RefreshCw className="w-5 h-5" />
          </Button>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <div className="bg-white/10 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold" data-testid="metric-total-orders">{metrics.totalOrders}</div>
            <div className="text-sm text-[#A7F3D0]">Total Orders</div>
          </div>
          <div className="bg-white/10 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold" data-testid="metric-active-orders">{metrics.activeOrders}</div>
            <div className="text-sm text-[#A7F3D0]">Active</div>
          </div>
          <div className="bg-white/10 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold" data-testid="metric-ready-orders">{metrics.readyOrders}</div>
            <div className="text-sm text-[#A7F3D0]">Ready</div>
          </div>
          <div className="bg-white/10 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold" data-testid="metric-avg-wait">{metrics.avgWaitTime}min</div>
            <div className="text-sm text-[#A7F3D0]">Avg Wait</div>
          </div>
        </div>
      </div>

      {/* Orders List */}
      <div className="px-6 -mt-4">
        {orders.length === 0 ? (
          <Card className="shadow-lg border-0 bg-white text-center">
            <CardContent className="p-8">
              <ChefHat className="w-12 h-12 text-[#6B7280] mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-[#111827] mb-2">No Orders Yet</h3>
              <p className="text-[#6B7280]">New orders will appear here automatically.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {orders.map((order, index) => (
              <Card key={order.trackingToken} className="shadow-lg border-0 bg-white" data-testid={`order-card-${index}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg text-[#111827]">
                      #{order.trackingToken}
                    </CardTitle>
                    <Badge className={STATUS_COLORS[order.status]} data-testid={`order-status-${index}`}>
                      {order.status.replace('_', ' ').toUpperCase()}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-[#6B7280]">
                    <div className="flex items-center gap-1">
                      <Package className="w-4 h-4" />
                      <span>Position #{order.queuePosition}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      <span>~{order.estimatedMinutes}min</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <CreditCard className="w-4 h-4" />
                      <span>GH₵{order.total}</span>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent>
                  {/* Customer Info */}
                  <div className="mb-4">
                    <h4 className="font-semibold text-[#111827] mb-2">Customer</h4>
                    <div className="text-[#6B7280]" data-testid={`customer-name-${index}`}>
                      {order.customerName}
                    </div>
                  </div>

                  {/* Order Items */}
                  <div className="mb-4">
                    <h4 className="font-semibold text-[#111827] mb-2">Items</h4>
                    <div className="space-y-1">
                      {order.orderItems.map((item, itemIndex) => (
                        <div key={itemIndex} className="flex justify-between text-sm" data-testid={`order-item-${index}-${itemIndex}`}>
                          <span>{item.quantity}x {item.name}</span>
                          <span className="text-[#2B7A0B] font-semibold">GH₵{(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Kitchen Notes */}
                  {order.queue.kitchenNotes && (
                    <div className="mb-4">
                      <h4 className="font-semibold text-[#111827] mb-2">Special Instructions</h4>
                      <div className="bg-[#FEF3C7] p-3 rounded-lg text-[#92400E] text-sm">
                        {order.queue.kitchenNotes}
                      </div>
                    </div>
                  )}

                  {/* Action Button */}
                  {order.status !== 'picked_up' && order.status !== 'cancelled' && (
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleStatusUpdate(order.trackingToken, order.status)}
                        disabled={updateStatusMutation.isPending}
                        className="flex-1 bg-[#2B7A0B] hover:bg-[#1F5F08] text-white"
                        data-testid={`action-button-${index}`}
                      >
                        {updateStatusMutation.isPending ? (
                          <Loader className="w-4 h-4 animate-spin mr-2" />
                        ) : (
                          <CheckCircle className="w-4 h-4 mr-2" />
                        )}
                        {STATUS_ACTIONS[order.status as keyof typeof STATUS_ACTIONS] || 'Update Status'}
                      </Button>
                      
                      {order.status === 'payment_pending' && (
                        <Button
                          variant="outline"
                          size="icon"
                          className="border-[#2B7A0B] text-[#2B7A0B] hover:bg-[#2B7A0B] hover:text-white"
                          data-testid={`call-button-${index}`}
                        >
                          <Phone className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  )}

                  {/* Queue Time Info */}
                  {order.queue.enteredQueueAt && (
                    <div className="mt-3 pt-3 border-t border-[#E5E7EB] text-xs text-[#6B7280]">
                      <div className="flex justify-between">
                        <span>Queued: {formatTime(order.queue.enteredQueueAt)}</span>
                        {order.queue.startedPrepAt && (
                          <span>Started: {formatTime(order.queue.startedPrepAt)}</span>
                        )}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}