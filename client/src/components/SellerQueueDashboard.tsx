import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { 
  Clock, 
  Phone, 
  MessageSquare, 
  Smartphone, 
  QrCode, 
  Monitor, 
  Crown,
  Eye,
  CheckCircle2,
  XCircle,
  PlayCircle,
  Timer,
  Users
} from 'lucide-react';
import { queryClient } from '@/lib/queryClient';

interface QueueOrder {
  id: string;
  customerName: string;
  customerPhone: string;
  channel: 'qr' | 'app' | 'pos' | 'phone' | 'whatsapp' | 'vip';
  items: {
    menuItemId: number;
    name: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
  }[];
  totalAmount: number;
  status: 'pending' | 'preparing' | 'ready' | 'completed' | 'cancelled';
  priority: 'normal' | 'medium' | 'urgent' | 'vip';
  queuePosition: number;
  estimatedReadyTime: string;
  actualReadyTime?: string;
  specialInstructions?: string;
  orderType: 'pickup' | 'delivery';
  timeInQueue?: number;
  createdAt: string;
  updatedAt: string;
}

interface SellerQueueDashboardProps {
  sellerId: number;
}

export function SellerQueueDashboard({ sellerId }: SellerQueueDashboardProps) {
  const [activeTab, setActiveTab] = useState<'queue' | 'ready' | 'analytics'>('queue');
  const [selectedOrder, setSelectedOrder] = useState<QueueOrder | null>(null);

  // Fetch active queue orders
  const { data: activeOrders = [], isLoading: loadingActive, refetch: refetchActive } = useQuery({
    queryKey: ['/api/queue/active', sellerId],
    queryFn: () => fetch(`/api/queue/active/${sellerId}`).then(r => r.json()),
    refetchInterval: 3000, // Real-time updates every 3 seconds
  });

  // Fetch ready orders
  const { data: readyOrders = [], isLoading: loadingReady, refetch: refetchReady } = useQuery({
    queryKey: ['/api/queue/ready', sellerId],
    queryFn: () => fetch(`/api/queue/ready/${sellerId}`).then(r => r.json()),
    refetchInterval: 5000,
  });

  // Fetch queue analytics
  const { data: analytics, isLoading: loadingAnalytics } = useQuery({
    queryKey: ['/api/queue/analytics', sellerId],
    queryFn: () => fetch(`/api/queue/analytics/${sellerId}`).then(r => r.json()),
    refetchInterval: 30000, // Update analytics every 30 seconds
  });

  // Update order status mutation
  const updateStatusMutation = useMutation({
    mutationFn: ({ orderId, status }: { orderId: string; status: string }) => 
      fetch(`/api/queue/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      }).then(r => r.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/queue/active'] });
      queryClient.invalidateQueries({ queryKey: ['/api/queue/ready'] });
      setSelectedOrder(null);
    }
  });

  // Get channel icon and label - Ghana Edition
  const getChannelInfo = (channel: string) => {
    const channelMap = {
      qr: { icon: QrCode, label: 'QR Walk-in', color: 'bg-blue-500', emoji: '📱' },
      app: { icon: Smartphone, label: 'Empawa App', color: 'bg-green-500', emoji: '📲' },
      pos: { icon: Monitor, label: 'Counter Order', color: 'bg-gray-500', emoji: '🏪' },
      phone: { icon: Phone, label: 'Phone Call', color: 'bg-orange-500', emoji: '☎️' },
      whatsapp: { icon: MessageSquare, label: 'WhatsApp', color: 'bg-green-600', emoji: '💬' },
      vip: { icon: Crown, label: 'VIP Customer', color: 'bg-purple-500', emoji: '👑' }
    };
    return channelMap[channel as keyof typeof channelMap] || channelMap.app;
  };

  // Get priority badge style
  const getPriorityStyle = (priority: string) => {
    const priorityStyles = {
      normal: 'bg-gray-100 text-gray-800',
      medium: 'bg-blue-100 text-blue-800',
      urgent: 'bg-orange-100 text-orange-800',
      vip: 'bg-purple-100 text-purple-800 border-purple-200'
    };
    return priorityStyles[priority as keyof typeof priorityStyles] || priorityStyles.normal;
  };

  // Format time remaining
  const getTimeRemaining = (estimatedReadyTime: string) => {
    const now = new Date();
    const estimated = new Date(estimatedReadyTime);
    const diffInMinutes = Math.ceil((estimated.getTime() - now.getTime()) / 60000);
    
    if (diffInMinutes <= 0) return 'Ready now';
    if (diffInMinutes <= 5) return `${diffInMinutes}m (Almost ready!)`;
    return `${diffInMinutes}m remaining`;
  };

  return (
    <div className="max-w-6xl mx-auto p-4 space-y-6">
      {/* Header - Ghana Style */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 flex items-center gap-2" data-testid="text-dashboard-title">
            🍽️ Live Queue Dashboard
          </h1>
          <p className="text-gray-600">Manage orders from all customer entry points</p>
          <p className="text-sm text-amber-700 font-medium">Akwaaba! Welcome to your smart POS 🇬🇭</p>
        </div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
            Live Updates
          </Badge>
          <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
            🇬🇭 Ghana Edition
          </Badge>
        </div>
      </div>

      {/* Quick Stats - Mobile First */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-600">Active Queue</p>
                <p className="text-xl sm:text-2xl font-bold text-gray-900" data-testid="text-active-count">
                  {activeOrders.length}
                </p>
                <p className="text-xs text-blue-600 font-medium">📋 Processing</p>
              </div>
              <div className="bg-blue-100 p-2 rounded-full">
                <Users className="w-6 h-6 sm:w-8 sm:h-8 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-600">Ready for Pickup</p>
                <p className="text-xl sm:text-2xl font-bold text-green-600" data-testid="text-ready-count">
                  {readyOrders.length}
                </p>
                <p className="text-xs text-green-600 font-medium">✅ Completed</p>
              </div>
              <div className="bg-green-100 p-2 rounded-full">
                <CheckCircle2 className="w-6 h-6 sm:w-8 sm:h-8 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500">
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-600">Avg Wait Time</p>
                <p className="text-xl sm:text-2xl font-bold text-orange-600">
                  {analytics?.averageQueueTime || '12'}m
                </p>
                <p className="text-xs text-orange-600 font-medium">⏱️ Service Time</p>
              </div>
              <div className="bg-orange-100 p-2 rounded-full">
                <Timer className="w-6 h-6 sm:w-8 sm:h-8 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-600">Today's Orders</p>
                <p className="text-xl sm:text-2xl font-bold text-purple-600">
                  {analytics?.totalOrders || '0'}
                </p>
                <p className="text-xs text-purple-600 font-medium">💰 Revenue: GH₵{analytics?.totalRevenue?.toFixed(0) || '0'}</p>
              </div>
              <div className="bg-purple-100 p-2 rounded-full">
                <Eye className="w-6 h-6 sm:w-8 sm:h-8 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Queue */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Active Queue ({activeOrders.length})</span>
                <div className="flex space-x-2">
                  {/* Channel legend */}
                  <div className="flex items-center space-x-1 text-xs">
                    <QrCode className="w-3 h-3 text-blue-500" />
                    <Smartphone className="w-3 h-3 text-green-500" />
                    <Phone className="w-3 h-3 text-orange-500" />
                    <MessageSquare className="w-3 h-3 text-green-600" />
                    <Crown className="w-3 h-3 text-purple-500" />
                  </div>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {loadingActive ? (
                <div className="space-y-3">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="animate-pulse">
                      <div className="bg-gray-200 h-20 rounded-lg"></div>
                    </div>
                  ))}
                </div>
              ) : activeOrders.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-6xl mb-4">🍽️</div>
                  <p className="text-gray-600 font-medium">Queue is empty</p>
                  <p className="text-sm text-gray-500">New orders from all channels will appear here</p>
                  <p className="text-xs text-amber-600 mt-2">💡 Share your QR code to get more walk-in orders!</p>
                </div>
              ) : (
                activeOrders.map((order: QueueOrder) => {
                  const channelInfo = getChannelInfo(order.channel);
                  const ChannelIcon = channelInfo.icon;
                  
                  return (
                    <Card key={order.id} 
                          className={`cursor-pointer transition-all hover:shadow-md border-l-4 border-l-${channelInfo.color.replace('bg-', '')}`}
                          onClick={() => setSelectedOrder(order)}
                          data-testid={`card-order-${order.id}`}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-2">
                              <Badge className={`${getPriorityStyle(order.priority)} text-xs`}>
                                #{order.queuePosition}
                              </Badge>
                              <Badge variant="outline" className="flex items-center space-x-1">
                                <span>{channelInfo.emoji}</span>
                                <span>{channelInfo.label}</span>
                              </Badge>
                              <span className="font-medium text-gray-900" data-testid={`text-customer-${order.id}`}>
                                {order.customerName}
                              </span>
                            </div>
                            
                            <div className="space-y-1">
                              <p className="text-sm text-gray-600">
                                {order.items.map(item => `${item.quantity}x ${item.name}`).join(', ')}
                              </p>
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-4 text-xs text-gray-500">
                                  <span>GH₵{order.totalAmount}</span>
                                  <span>{order.orderType === 'pickup' ? '🏃‍♂️ Pickup' : '🚚 Delivery'}</span>
                                  <span className="flex items-center space-x-1">
                                    <Clock className="w-3 h-3" />
                                    <span>{getTimeRemaining(order.estimatedReadyTime)}</span>
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex space-x-2">
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={(e) => {
                                e.stopPropagation();
                                updateStatusMutation.mutate({ orderId: order.id, status: 'preparing' });
                              }}
                              disabled={order.status === 'preparing'}
                              data-testid={`button-start-${order.id}`}
                            >
                              <PlayCircle className="w-4 h-4 mr-1" />
                              Start
                            </Button>
                            <Button 
                              size="sm" 
                              onClick={(e) => {
                                e.stopPropagation();
                                updateStatusMutation.mutate({ orderId: order.id, status: 'ready' });
                              }}
                              data-testid={`button-ready-${order.id}`}
                            >
                              <CheckCircle2 className="w-4 h-4 mr-1" />
                              Ready
                            </Button>
                          </div>
                        </div>
                        
                        {order.status === 'preparing' && (
                          <div className="mt-3 pt-3 border-t">
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-orange-600 font-medium">🍳 Preparing...</span>
                              <Progress value={65} className="w-32" />
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </CardContent>
          </Card>
        </div>

        {/* Side Panel */}
        <div className="space-y-6">
          {/* Ready for Pickup */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <CheckCircle2 className="w-5 h-5 text-green-500" />
                <span>Ready for Pickup</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {readyOrders.length === 0 ? (
                <p className="text-gray-500 text-sm text-center py-4">No orders ready</p>
              ) : (
                readyOrders.slice(0, 5).map((order: QueueOrder) => (
                  <div key={order.id} 
                       className="flex items-center justify-between p-3 bg-green-50 rounded-lg border"
                       data-testid={`ready-order-${order.id}`}>
                    <div>
                      <p className="font-medium text-sm">{order.customerName}</p>
                      <p className="text-xs text-gray-600">
                        Order {order.id} • GH₵{order.totalAmount}
                      </p>
                    </div>
                    <Button 
                      size="sm" 
                      variant="outline"
                      className="text-green-700 hover:bg-green-100"
                      onClick={() => updateStatusMutation.mutate({ orderId: order.id, status: 'completed' })}
                      data-testid={`button-complete-${order.id}`}
                    >
                      Complete
                    </Button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Channel Analytics */}
          <Card>
            <CardHeader>
              <CardTitle>Today's Orders by Channel</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { channel: 'app', count: analytics?.appOrders || 0, icon: Smartphone, color: 'text-green-500' },
                { channel: 'qr', count: analytics?.qrOrders || 0, icon: QrCode, color: 'text-blue-500' },
                { channel: 'whatsapp', count: analytics?.whatsappOrders || 0, icon: MessageSquare, color: 'text-green-600' },
                { channel: 'phone', count: analytics?.phoneOrders || 0, icon: Phone, color: 'text-orange-500' },
                { channel: 'pos', count: analytics?.posOrders || 0, icon: Monitor, color: 'text-gray-500' },
                { channel: 'vip', count: analytics?.vipOrders || 0, icon: Crown, color: 'text-purple-500' }
              ].map(({ channel, count, icon: Icon, color }) => (
                <div key={channel} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Icon className={`w-4 h-4 ${color}`} />
                    <span className="text-sm capitalize">{channel}</span>
                  </div>
                  <span className="font-medium" data-testid={`count-${channel}`}>{count}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}