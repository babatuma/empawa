import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { ArrowLeft, Bell, CheckCircle2, AlertCircle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";

interface Notification {
  id: string;
  type: 'price_alert' | 'message' | 'system';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export default function NotificationsSimple() {
  const { user } = useAuth();
  
  // Demo notifications
  const demoNotifications: Notification[] = [
    {
      id: '1',
      type: 'price_alert',
      title: 'Price Drop Alert',
      message: 'Gari is now GH₵5.50 in Accra - down from GH₵6.45!',
      read: false,
      createdAt: new Date(Date.now() - 3600000).toISOString()
    },
    {
      id: '2', 
      type: 'message',
      title: 'New Message',
      message: 'Kwame Seller replied to your inquiry about rice',
      read: false,
      createdAt: new Date(Date.now() - 7200000).toISOString()
    },
    {
      id: '3',
      type: 'system',
      title: 'Welcome to Empawa!',
      message: 'Start checking prices and setting alerts to save money',
      read: true,
      createdAt: new Date(Date.now() - 86400000).toISOString()
    }
  ];

  const { data: notifications = demoNotifications } = useQuery({
    queryKey: ['/api/notifications'],
    queryFn: () => Promise.resolve(demoNotifications),
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  const getIcon = (type: string) => {
    switch (type) {
      case 'price_alert':
        return <AlertCircle className="w-5 h-5 text-orange-500" />;
      case 'message':
        return <Bell className="w-5 h-5 text-blue-500" />;
      default:
        return <CheckCircle2 className="w-5 h-5 text-gray-500" />;
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 pb-24">
      <div className="max-w-md mx-auto">
        
        {/* Header - Clean like WhatsApp */}
        <div className="bg-white dark:bg-gray-900 border-b p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Link href="/me">
                <Button variant="ghost" size="sm" className="p-2">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-xl font-bold">Notifications</h1>
                <p className="text-sm text-muted-foreground">
                  {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
                </p>
              </div>
            </div>
            {unreadCount > 0 && (
              <Badge variant="destructive" className="text-xs">
                {unreadCount}
              </Badge>
            )}
          </div>
        </div>

        {/* Notifications List */}
        <div className="p-4">
          {notifications.length === 0 ? (
            <div className="text-center py-12">
              <Bell className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="text-lg font-semibold mb-2">No Notifications</h3>
              <p className="text-muted-foreground">
                You're all caught up! We'll notify you of price drops and messages.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((notification) => (
                <Card key={notification.id} className={`border-l-4 ${
                  notification.read 
                    ? 'border-l-gray-200' 
                    : notification.type === 'price_alert' 
                      ? 'border-l-orange-500' 
                      : 'border-l-blue-500'
                } ${!notification.read ? 'bg-blue-50/50 dark:bg-blue-900/20' : ''}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0 mt-0.5">
                        {getIcon(notification.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="font-medium text-sm">{notification.title}</h4>
                          <div className="flex items-center space-x-2">
                            <span className="text-xs text-muted-foreground">
                              {formatTime(notification.createdAt)}
                            </span>
                            {!notification.read && (
                              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                            )}
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {notification.message}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}