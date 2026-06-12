import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { useFeatureFlag } from "@/lib/feature-flags";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Bell, CheckCircle, Clock, AlertCircle, Package, Store, User } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { formatDistanceToNow } from "date-fns";

interface Notification {
  id: string;
  type: string;
  channel: string;
  payload: any;
  status: string;
  read: boolean;
  createdAt: string;
  sentAt: string | null;
}

export default function NotificationsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isNotificationCenterEnabled = useFeatureFlag('FF_NOTIF_CENTER');
  const [selectedTab, setSelectedTab] = useState<"all" | "unread">("all");

  // Redirect if feature flag is disabled
  if (!isNotificationCenterEnabled) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-6 text-center">
            <Bell className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">Notifications Center</h2>
            <p className="text-muted-foreground">
              This feature is not yet available. Please check back later!
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-6 text-center">
            <User className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">Login Required</h2>
            <p className="text-muted-foreground mb-4">
              Please log in to view your notifications.
            </p>
            <Button onClick={() => window.location.href = '/login'}>
              Log In
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Fetch notifications
  const { data: notifications = [], isLoading, refetch } = useQuery<Notification[]>({
    queryKey: ['/api/notifications', selectedTab === "unread" ? "unread" : undefined],
    queryFn: () => apiRequest(selectedTab === "unread" ? '/api/notifications?status=unread' : '/api/notifications'),
    enabled: !!user,
  });

  // Mark notification as read
  const markReadMutation = useMutation({
    mutationFn: async (notificationId: string) => {
      await apiRequest(`/api/notifications/${notificationId}`, {
        method: 'PATCH',
        body: { read: true }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notifications'] });
      queryClient.invalidateQueries({ queryKey: ['/api/notifications/unread-count'] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to mark notification as read",
        variant: "destructive",
      });
    }
  });

  // Mark all as read
  const markAllReadMutation = useMutation({
    mutationFn: async () => {
      await apiRequest('/api/notifications/mark-all-read', { method: 'POST' });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notifications'] });
      queryClient.invalidateQueries({ queryKey: ['/api/notifications/unread-count'] });
      toast({
        title: "Success",
        description: "All notifications marked as read",
      });
    },
    onError: () => {
      toast({
        title: "Error", 
        description: "Failed to mark all notifications as read",
        variant: "destructive",
      });
    }
  });

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'price_alert':
        return <AlertCircle className="w-5 h-5 text-blue-500" />;
      case 'order_status':
        return <Package className="w-5 h-5 text-green-500" />;
      case 'stand_update':
        return <Store className="w-5 h-5 text-purple-500" />;
      case 'payment_received':
        return <CheckCircle className="w-5 h-5 text-emerald-500" />;
      default:
        return <Bell className="w-5 h-5 text-gray-500" />;
    }
  };

  const getNotificationMessage = (notification: Notification) => {
    const { type, payload } = notification;
    
    switch (type) {
      case 'price_alert':
        return `Price for ${payload.product || 'product'} in ${payload.city || 'your area'} is now ₵${payload.price || 'updated'}`;
      case 'order_status':
        return `Order #${payload.orderId || 'unknown'} has been ${payload.status || 'updated'}`;
      case 'stand_update':
        return `${payload.standName || 'A seller'} posted a new item`;
      case 'payment_received':
        return `Payment of ₵${payload.amount || '0'} received`;
      default:
        return 'You have a new notification';
    }
  };

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.read) {
      markReadMutation.mutate(notification.id);
    }
    
    // Deep link based on notification type
    const { type, payload } = notification;
    switch (type) {
      case 'price_alert':
        if (payload.productSlug && payload.city) {
          window.location.href = `/price/${payload.productSlug}-${payload.city}`;
        }
        break;
      case 'order_status':
        if (payload.orderId) {
          window.location.href = `/orders/${payload.orderId}`;
        }
        break;
      case 'stand_update':
        if (payload.standHandle) {
          window.location.href = `/s/${payload.standHandle}`;
        }
        break;
      default:
        break;
    }
  };

  const unreadNotifications = notifications.filter(n => !n.read);

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-8">
      <div className="max-w-4xl mx-auto p-4">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <Bell className="w-6 h-6 text-ghana-green" />
            <h1 className="text-2xl font-bold" data-testid="notifications-title">
              Notifications
            </h1>
            {unreadNotifications.length > 0 && (
              <Badge variant="secondary">
                {unreadNotifications.length} unread
              </Badge>
            )}
          </div>
          
          {unreadNotifications.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => markAllReadMutation.mutate()}
              disabled={markAllReadMutation.isPending}
              data-testid="mark-all-read-button"
            >
              {markAllReadMutation.isPending ? "Marking..." : "Mark All Read"}
            </Button>
          )}
        </div>

        <Tabs value={selectedTab} onValueChange={(value) => setSelectedTab(value as "all" | "unread")}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="all" data-testid="tab-all">
              All ({notifications.length})
            </TabsTrigger>
            <TabsTrigger value="unread" data-testid="tab-unread">
              Unread ({unreadNotifications.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value={selectedTab} className="mt-6">
            {isLoading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-4">
                      <div className="flex items-start space-x-3">
                        <div className="w-5 h-5 bg-gray-200 rounded"></div>
                        <div className="flex-1 space-y-2">
                          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                          <div className="h-3 bg-gray-100 rounded w-1/2"></div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : notifications.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Bell className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">
                    {selectedTab === "unread" ? "No unread notifications" : "No notifications yet"}
                  </h3>
                  <p className="text-muted-foreground">
                    {selectedTab === "unread" 
                      ? "All caught up! You have no unread notifications." 
                      : "We'll notify you when something important happens."}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-2">
                {notifications.map((notification) => (
                  <Card
                    key={notification.id}
                    className={`cursor-pointer transition-colors hover:bg-muted/50 ${
                      !notification.read ? 'border-l-4 border-l-ghana-green bg-muted/20' : ''
                    }`}
                    onClick={() => handleNotificationClick(notification)}
                    data-testid={`notification-${notification.id}`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start space-x-3">
                        <div className="flex-shrink-0 mt-0.5">
                          {getNotificationIcon(notification.type)}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm ${!notification.read ? 'font-medium' : ''}`}>
                            {getNotificationMessage(notification)}
                          </p>
                          
                          <div className="flex items-center space-x-2 mt-2 text-xs text-muted-foreground">
                            <Clock className="w-3 h-3" />
                            <span>
                              {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                            </span>
                            
                            {notification.channel && (
                              <>
                                <span>•</span>
                                <span className="capitalize">{notification.channel}</span>
                              </>
                            )}
                          </div>
                        </div>

                        {!notification.read && (
                          <div className="flex-shrink-0">
                            <div className="w-2 h-2 bg-ghana-green rounded-full"></div>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}