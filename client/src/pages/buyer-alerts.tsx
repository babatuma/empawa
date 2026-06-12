import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Bell, Plus, Trash2, Edit, MapPin, Search } from "lucide-react";
import { useLocation, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface PriceAlert {
  id: number;
  product: string;
  targetPrice: number;
  currentPrice: number;
  city: string;
  isActive: boolean;
  createdAt: string;
  lastNotified?: string;
  sellersCount?: number;
}

export default function BuyerAlertsDashboard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();
  
  // Track analytics for alerts viewed
  const trackAnalyticsMutation = useMutation({
    mutationFn: async (data: { event: string; data?: any }) => {
      return apiRequest('/api/analytics', 'POST', data);
    },
  });
  
  // Track page view on mount
  useState(() => {
    trackAnalyticsMutation.mutate({
      event: 'alerts_viewed',
      data: { timestamp: new Date().toISOString() }
    });
  });
  
  // Demo alerts for MVP launch (no auth required)
  const demoAlerts: PriceAlert[] = [
    {
      id: 1,
      product: "Gari",
      targetPrice: 5.50,
      currentPrice: 6.45,
      city: "Accra",
      isActive: true,
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      sellersCount: 12
    },
    {
      id: 2,
      product: "Rice (Local)",
      targetPrice: 8.00,
      currentPrice: 7.25,
      city: "Kumasi", 
      isActive: true,
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      lastNotified: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      sellersCount: 8
    },
    {
      id: 3,
      product: "Tomatoes",
      targetPrice: 12.00,
      currentPrice: 15.50,
      city: "Accra",
      isActive: false,
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      sellersCount: 15
    }
  ];

  const { data: alerts = demoAlerts, isLoading } = useQuery<PriceAlert[]>({
    queryKey: ['/api/price-alerts'],
    refetchOnWindowFocus: false,
    queryFn: async () => {
      try {
        const response = await apiRequest('/api/price-alerts', 'GET');
        return response.json();
      } catch (error) {
        // Fall back to demo data if API fails
        return demoAlerts;
      }
    },
    enabled: true, // Enable API call for proper functionality
  });

  const toggleAlertMutation = useMutation({
    mutationFn: async ({ alertId, isActive }: { alertId: number; isActive: boolean }) => {
      return apiRequest(`/api/price-alerts/${alertId}/toggle`, 'PATCH', { isActive });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/price-alerts'] });
      toast({
        title: "Alert Updated",
        description: "Price alert status updated successfully.",
      });
    },
  });

  const deleteAlertMutation = useMutation({
    mutationFn: async (alertId: number) => {
      return apiRequest(`/api/price-alerts/${alertId}`, 'DELETE');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/price-alerts'] });
      toast({
        title: "Alert Deleted",
        description: "Price alert removed successfully.",
      });
    },
  });

  const handleToggleAlert = (alertId: number, isActive: boolean) => {
    toggleAlertMutation.mutate({ alertId, isActive });
  };

  const handleDeleteAlert = (alertId: number) => {
    if (confirm('Are you sure you want to delete this price alert?')) {
      // Track alert deletion
      trackAnalyticsMutation.mutate({
        event: 'alert_deleted',
        data: { alertId, timestamp: new Date().toISOString() }
      });
      deleteAlertMutation.mutate(alertId);
    }
  };
  
  const handleNavigateToPrices = (product: string, city: string) => {
    // Navigate to prices with pre-filled search
    navigate(`/prices?product=${encodeURIComponent(product)}&city=${encodeURIComponent(city)}`);
  };

  const formatCurrency = (amount: number) => `GH₵${amount.toFixed(2)}`;
  
  const getAlertStatus = (alert: PriceAlert) => {
    if (!alert.isActive) return { status: 'inactive', color: 'secondary' };
    if (alert.currentPrice <= alert.targetPrice) return { status: 'triggered', color: 'destructive' };
    return { status: 'monitoring', color: 'default' };
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background pb-nav">
        <div className="max-w-4xl mx-auto px-4 py-6 space-y-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-32 w-full" />
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-nav">
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Link href="/buyer">
              <Button 
                variant="ghost" 
                data-testid="back-button"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-foreground" data-testid="page-title">
                Price Alerts
              </h1>
              <p className="text-muted-foreground">Manage your product price notifications</p>
            </div>
          </div>
          <Link href="/price-check-hub">
            <Button 
              data-testid="create-alert-button"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Alert
            </Button>
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Alerts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{alerts.length}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Active Alerts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-ghana-green">
                {alerts.filter(a => a.isActive).length}
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Triggered Today</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-ghana-red">
                {alerts.filter(a => a.isActive && a.currentPrice <= a.targetPrice).length}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Alerts List */}
        {alerts.length > 0 ? (
          <div className="space-y-4">
            {alerts.map((alert) => {
              const { status, color } = getAlertStatus(alert);
              
              return (
                <Card key={alert.id} data-testid={`alert-card-${alert.id}`}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-4 mb-2">
                          <h3 className="text-lg font-semibold text-foreground capitalize">
                            {alert.product}
                          </h3>
                          <Badge variant={color as any} data-testid={`alert-status-${alert.id}`}>
                            {status}
                          </Badge>
                          <div className="flex items-center text-sm text-muted-foreground">
                            <MapPin className="w-3 h-3 mr-1" />
                            {alert.city}
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">Target Price:</span>
                            <div className="font-semibold text-ghana-green">
                              {formatCurrency(alert.targetPrice)}
                            </div>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Current Price:</span>
                            <div className={`font-semibold ${
                              alert.currentPrice <= alert.targetPrice 
                                ? 'text-ghana-red' 
                                : 'text-foreground'
                            }`}>
                              {formatCurrency(alert.currentPrice)}
                            </div>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Available Sellers:</span>
                            <div className="font-semibold text-blue-600">
                              {alert.sellersCount || 0} sellers
                            </div>
                          </div>
                        </div>
                        
                        {alert.lastNotified && (
                          <p className="text-xs text-muted-foreground mt-2">
                            Last notified: {new Date(alert.lastNotified).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">Active</span>
                          <Switch
                            checked={alert.isActive}
                            onCheckedChange={(checked) => handleToggleAlert(alert.id, checked)}
                            data-testid={`alert-toggle-${alert.id}`}
                          />
                        </div>
                        
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleNavigateToPrices(alert.product, alert.city)}
                          data-testid={`check-prices-${alert.id}`}
                          className="flex items-center gap-2"
                        >
                          <Search className="w-4 h-4" />
                          Check Prices
                        </Button>
                        
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteAlert(alert.id)}
                          data-testid={`delete-alert-${alert.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card>
            <CardContent className="text-center py-12">
              <Bell className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Price Alerts</h3>
              <p className="text-muted-foreground mb-4">
                Create your first price alert to get notified when prices drop
              </p>
              <Button 
                onClick={() => window.location.href = '/?tab=alerts'}
                data-testid="create-first-alert-button"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Alert
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}